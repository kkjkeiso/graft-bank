const crypto = require('crypto');
const { ler } = require('./db');
const { temPermissao } = require('./permissoes');

const COOKIE = 'grafite_sessao';
const sessoes = new Map();

function lerToken(req) {
  const cookies = (req.headers.cookie || '').split(';').map(c => c.trim().split('='));
  const encontrado = cookies.find(([nome]) => nome === COOKIE);
  return encontrado?.[1];
}

function criarSessao(res, usuarioId) {
  const token = crypto.randomBytes(32).toString('hex');
  sessoes.set(token, usuarioId);
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict' });
}

function encerrarSessao(req, res) {
  sessoes.delete(lerToken(req));
  res.clearCookie(COOKIE);
}

function usuarioDaSessao(req) {
  const id = sessoes.get(lerToken(req));
  if (!id) return null;
  const usuario = ler().usuarios.find(u => u.id === id);
  return usuario && !usuario.bloqueado ? usuario : null;
}

function exigirLogin(req, res, next) {
  const usuario = usuarioDaSessao(req);
  if (!usuario) return res.status(401).json({ erro: 'Faça login para continuar.' });
  req.usuario = usuario;
  next();
}

function exigirPermissao(permissao) {
  return (req, res, next) => {
    if (!temPermissao(req.usuario.perfil, permissao)) {
      return res.status(403).json({ erro: 'Seu perfil não tem permissão para isso.' });
    }
    next();
  };
}

module.exports = { criarSessao, encerrarSessao, usuarioDaSessao, exigirLogin, exigirPermissao };
