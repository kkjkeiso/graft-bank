const express = require('express');
const { ler, salvar, criarUsuario, registrarLog, publico } = require('./db');
const { conferirSenha } = require('./hash');
const { criarSessao, encerrarSessao, exigirLogin, exigirPermissao } = require('./sessao');
const { PERFIS, perfilValido, listarPermissoes } = require('./permissoes');

const rotas = express.Router();
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITE_TENTATIVAS = 5;

const texto = valor => String(valor ?? '').trim();
const somenteAdmin = [exigirLogin, exigirPermissao('gerenciar_usuarios')];

rotas.use((req, res, next) => {
  req.body ??= {};
  next();
});

rotas.post('/cadastro', (req, res) => {
  const nome = texto(req.body.nome);
  const email = texto(req.body.email).toLowerCase();
  const senha = String(req.body.senha ?? '');
  const confirmacao = String(req.body.confirmacao ?? '');

  if (nome.length < 3) return res.status(400).json({ erro: 'Informe seu nome completo.' });
  if (!FORMATO_EMAIL.test(email)) return res.status(400).json({ erro: 'E-mail inválido.' });
  if (senha.length < 6) return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres.' });
  if (senha !== confirmacao) return res.status(400).json({ erro: 'As senhas não coincidem.' });

  const dados = ler();
  if (dados.usuarios.some(u => u.email === email)) {
    return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
  }

  dados.usuarios.push(criarUsuario({ nome, email, senha }));
  registrarLog(dados, 'cadastro', email);
  salvar(dados);
  res.status(201).json({ mensagem: 'Conta criada com sucesso.' });
});

rotas.post('/login', (req, res) => {
  const email = texto(req.body.email).toLowerCase();
  const senha = String(req.body.senha ?? '');

  if (!email || !senha) return res.status(400).json({ erro: 'Preencha e-mail e senha.' });

  const dados = ler();
  const usuario = dados.usuarios.find(u => u.email === email);

  if (!usuario) {
    registrarLog(dados, 'login_falhou', email);
    salvar(dados);
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
  }

  if (usuario.bloqueado) {
    registrarLog(dados, 'login_negado', email);
    salvar(dados);
    return res.status(403).json({ erro: 'Conta bloqueada. Procure um administrador.' });
  }

  if (!conferirSenha(senha, usuario)) {
    if (usuario.perfil === 'admin') {
      registrarLog(dados, 'login_falhou', email);
      salvar(dados);
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }

    usuario.tentativas += 1;
    const restantes = LIMITE_TENTATIVAS - usuario.tentativas;

    if (restantes <= 0) {
      usuario.bloqueado = true;
      registrarLog(dados, 'bloqueio', email, `${LIMITE_TENTATIVAS} tentativas erradas`);
      salvar(dados);
      return res.status(403).json({ erro: 'Muitas tentativas erradas. Sua conta foi bloqueada.' });
    }

    registrarLog(dados, 'login_falhou', email);
    salvar(dados);
    return res.status(401).json({ erro: `E-mail ou senha incorretos. ${restantes} tentativa(s) restante(s).` });
  }

  usuario.tentativas = 0;
  usuario.ultimoAcesso = new Date().toISOString();
  registrarLog(dados, 'login', email);
  salvar(dados);
  criarSessao(res, usuario.id);
  res.json({ perfil: usuario.perfil });
});

rotas.post('/logout', exigirLogin, (req, res) => {
  const dados = ler();
  registrarLog(dados, 'logout', req.usuario.email);
  salvar(dados);
  encerrarSessao(req, res);
  res.json({ mensagem: 'Sessão encerrada.' });
});

rotas.get('/eu', exigirLogin, (req, res) => {
  res.json({ usuario: publico(req.usuario), permissoes: listarPermissoes(req.usuario.perfil) });
});

rotas.get('/clientes', exigirLogin, exigirPermissao('ver_clientes'), (req, res) => {
  const clientes = ler().usuarios.filter(u => u.perfil === 'cliente').map(publico);
  res.json(clientes);
});

rotas.get('/admin/usuarios', somenteAdmin, (req, res) => {
  res.json(ler().usuarios.map(publico));
});

rotas.patch('/admin/usuarios/:id', somenteAdmin, (req, res) => {
  if (req.params.id === req.usuario.id) {
    return res.status(400).json({ erro: 'Você não pode alterar a própria conta.' });
  }

  const dados = ler();
  const alvo = dados.usuarios.find(u => u.id === req.params.id);
  if (!alvo) return res.status(404).json({ erro: 'Usuário não encontrado.' });

  const { perfil, bloqueado } = req.body;

  if (perfil !== undefined && !perfilValido(perfil)) {
    return res.status(400).json({ erro: 'Perfil inválido.' });
  }

  if (bloqueado === true && (perfil ?? alvo.perfil) === 'admin') {
    return res.status(400).json({ erro: 'Administradores não podem ser bloqueados.' });
  }

  if (perfil !== undefined) {
    alvo.perfil = perfil;
    registrarLog(dados, 'perfil_alterado', alvo.email, PERFIS[perfil].nome);
    if (perfil === 'admin') {
      alvo.bloqueado = false;
      alvo.tentativas = 0;
    }
  }

  if (typeof bloqueado === 'boolean') {
    alvo.bloqueado = bloqueado;
    if (!bloqueado) alvo.tentativas = 0;
    registrarLog(dados, bloqueado ? 'usuario_bloqueado' : 'usuario_desbloqueado', alvo.email);
  }

  salvar(dados);
  res.json(publico(alvo));
});

rotas.delete('/admin/usuarios/:id', somenteAdmin, (req, res) => {
  if (req.params.id === req.usuario.id) {
    return res.status(400).json({ erro: 'Você não pode excluir a própria conta.' });
  }

  const dados = ler();
  const alvo = dados.usuarios.find(u => u.id === req.params.id);
  if (!alvo) return res.status(404).json({ erro: 'Usuário não encontrado.' });

  dados.usuarios = dados.usuarios.filter(u => u.id !== alvo.id);
  registrarLog(dados, 'usuario_excluido', alvo.email);
  salvar(dados);
  res.json({ mensagem: 'Usuário excluído.' });
});

rotas.get('/admin/logs', exigirLogin, exigirPermissao('ver_logs'), (req, res) => {
  res.json(ler().logs);
});

module.exports = rotas;
