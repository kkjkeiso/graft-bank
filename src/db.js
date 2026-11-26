const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { gerarHash } = require('./hash');
const { PERFIS } = require('./permissoes');

const ARQUIVO = path.join(__dirname, '..', 'data', 'db.json');
const LIMITE_LOGS = 200;
const ADMIN_PADRAO = { nome: 'Administrador', email: 'admin@grafite.bank', senha: 'admin123', perfil: 'admin' };

function salvar(dados) {
  fs.mkdirSync(path.dirname(ARQUIVO), { recursive: true });
  fs.writeFileSync(ARQUIVO, JSON.stringify(dados, null, 2));
}

function ler() {
  if (!fs.existsSync(ARQUIVO)) salvar({ usuarios: [], logs: [] });
  return JSON.parse(fs.readFileSync(ARQUIVO, 'utf-8'));
}

function criarUsuario({ nome, email, senha, perfil = 'cliente' }) {
  const { hash, salt } = gerarHash(senha);
  return {
    id: crypto.randomUUID(),
    nome,
    email,
    hash,
    salt,
    perfil,
    bloqueado: false,
    tentativas: 0,
    agencia: '0001',
    conta: `${crypto.randomInt(10000, 100000)}-${crypto.randomInt(0, 10)}`,
    saldo: 1000,
    criadoEm: new Date().toISOString(),
    ultimoAcesso: null,
  };
}

function registrarLog(dados, tipo, email, detalhe = '') {
  dados.logs.unshift({ tipo, email, detalhe, data: new Date().toISOString() });
  dados.logs = dados.logs.slice(0, LIMITE_LOGS);
}

function publico({ hash, salt, tentativas, ...usuario }) {
  return { ...usuario, perfilNome: PERFIS[usuario.perfil].nome };
}

function garantirAdmin() {
  const dados = ler();
  if (dados.usuarios.some(u => u.perfil === 'admin')) return;
  dados.usuarios.push(criarUsuario(ADMIN_PADRAO));
  salvar(dados);
}

function resetar() {
  salvar({ usuarios: [], logs: [] });
  garantirAdmin();
}

module.exports = { ler, salvar, criarUsuario, registrarLog, publico, garantirAdmin, resetar, ADMIN_PADRAO };
