const $ = id => document.getElementById(id);
const PERFIS = { cliente: 'Cliente', gerente: 'Gerente', admin: 'Administrador' };
const EVENTOS = {
  cadastro: 'Cadastro',
  login: 'Login',
  logout: 'Logout',
  login_falhou: 'Falha de login',
  login_negado: 'Login negado',
  bloqueio: 'Bloqueio automático',
  perfil_alterado: 'Perfil alterado',
  usuario_bloqueado: 'Bloqueado pelo admin',
  usuario_desbloqueado: 'Desbloqueado pelo admin',
  usuario_excluido: 'Excluído pelo admin',
};

let meuId;

async function carregar() {
  try {
    const [eu, usuarios, logs] = await Promise.all([
      api('/api/eu'),
      api('/api/admin/usuarios'),
      api('/api/admin/logs'),
    ]);
    meuId = eu.usuario.id;
    mostrarEstatisticas(usuarios);
    mostrarUsuarios(usuarios);
    mostrarLogs(logs);
  } catch {
    location.href = '/painel';
  }
}

function mostrarEstatisticas(usuarios) {
  const contar = filtro => usuarios.filter(filtro).length;
  const itens = [
    ['Usuários', usuarios.length],
    ['Clientes', contar(u => u.perfil === 'cliente')],
    ['Gerentes', contar(u => u.perfil === 'gerente')],
    ['Admins', contar(u => u.perfil === 'admin')],
    ['Bloqueados', contar(u => u.bloqueado)],
  ];
  $('estatisticas').innerHTML = itens.map(([rotulo, valor]) => `
    <article class="cartao"><p class="rotulo">${rotulo}</p><p class="numero">${valor}</p></article>`).join('');
}

function seletorPerfil(usuario) {
  const opcoes = Object.entries(PERFIS)
    .map(([chave, nome]) => `<option value="${chave}" ${chave === usuario.perfil ? 'selected' : ''}>${nome}</option>`)
    .join('');
  return `<select data-acao="perfil" data-id="${usuario.id}" aria-label="Perfil">${opcoes}</select>`;
}

function mostrarUsuarios(usuarios) {
  $('usuarios').innerHTML = usuarios.map(u => {
    const proprio = u.id === meuId;
    return `
      <tr>
        <td><strong>${escapar(u.nome)}</strong>${proprio ? ' <span class="muted">(você)</span>' : ''}<br><span class="muted pequeno">${escapar(u.email)}</span></td>
        <td>${proprio ? PERFIS[u.perfil] : seletorPerfil(u)}</td>
        <td><span class="selo ${u.bloqueado ? 'escuro' : ''}">${u.bloqueado ? 'Bloqueado' : 'Ativo'}</span></td>
        <td class="muted">${u.ultimoAcesso ? dataHora(u.ultimoAcesso) : 'Nunca'}</td>
        <td>${proprio ? '' : `
          <div class="linha-acoes">
            ${u.perfil === 'admin' ? '' : `<button class="botao-fantasma" data-acao="bloquear" data-id="${u.id}" data-bloqueado="${u.bloqueado}">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button>`}
            <button class="botao-fantasma" data-acao="excluir" data-id="${u.id}">Excluir</button>
          </div>`}
        </td>
      </tr>`;
  }).join('');
}

function mostrarLogs(logs) {
  $('logs').innerHTML = logs.length
    ? logs.map(l => `
      <tr>
        <td class="muted">${dataHora(l.data)}</td>
        <td>${EVENTOS[l.tipo] ?? escapar(l.tipo)}</td>
        <td>${escapar(l.email)}</td>
        <td class="muted">${escapar(l.detalhe)}</td>
      </tr>`).join('')
    : '<tr><td colspan="4" class="vazio">Nenhum registro ainda.</td></tr>';
}

async function executar(acao) {
  $('aviso').hidden = true;
  try {
    await acao();
    await carregar();
  } catch (erro) {
    mostrarAviso($('aviso'), erro.message);
  }
}

$('usuarios').addEventListener('change', evento => {
  const alvo = evento.target;
  if (alvo.dataset.acao !== 'perfil') return;
  executar(() => api(`/api/admin/usuarios/${alvo.dataset.id}`, { method: 'PATCH', body: { perfil: alvo.value } }));
});

$('usuarios').addEventListener('click', evento => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;
  const url = `/api/admin/usuarios/${botao.dataset.id}`;

  if (botao.dataset.acao === 'bloquear') {
    const bloqueado = botao.dataset.bloqueado !== 'true';
    executar(() => api(url, { method: 'PATCH', body: { bloqueado } }));
  }

  if (botao.dataset.acao === 'excluir' && confirm('Excluir este usuário? Essa ação não pode ser desfeita.')) {
    executar(() => api(url, { method: 'DELETE' }));
  }
});

carregar();
