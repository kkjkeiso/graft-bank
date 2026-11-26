const PERMISSOES = {
  ver_conta: 'Ver a própria conta e saldo',
  ver_clientes: 'Consultar a lista de clientes',
  gerenciar_usuarios: 'Alterar perfis, bloquear e excluir usuários',
  ver_logs: 'Ver o registro de acessos',
};

const PERFIS = {
  cliente: { nome: 'Cliente', permissoes: ['ver_conta'] },
  gerente: { nome: 'Gerente', permissoes: ['ver_conta', 'ver_clientes'] },
  admin: { nome: 'Administrador', permissoes: Object.keys(PERMISSOES) },
};

function perfilValido(perfil) {
  return Object.hasOwn(PERFIS, perfil);
}

function temPermissao(perfil, permissao) {
  return perfilValido(perfil) && PERFIS[perfil].permissoes.includes(permissao);
}

function listarPermissoes(perfil) {
  return Object.entries(PERMISSOES).map(([chave, descricao]) => ({
    chave,
    descricao,
    permitido: temPermissao(perfil, chave),
  }));
}

module.exports = { PERFIS, perfilValido, temPermissao, listarPermissoes };
