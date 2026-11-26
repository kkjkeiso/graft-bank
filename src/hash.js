const crypto = require('crypto');

function gerarHash(senha, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.createHash('sha256').update(salt + senha).digest('hex');
  return { hash, salt };
}

function conferirSenha(senha, usuario) {
  const { hash } = gerarHash(senha, usuario.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(usuario.hash, 'hex'));
}

module.exports = { gerarHash, conferirSenha };
