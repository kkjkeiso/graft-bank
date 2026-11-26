const { resetar, ADMIN_PADRAO } = require('./src/db');

resetar();
console.log('Banco limpo: todos os usuários e registros de acesso foram apagados.');
console.log(`Admin padrão recriado -> ${ADMIN_PADRAO.email} / ${ADMIN_PADRAO.senha}`);
