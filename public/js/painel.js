const $ = id => document.getElementById(id);

async function iniciar() {
  let eu;
  try {
    eu = await api('/api/eu');
  } catch {
    location.href = '/';
    return;
  }

  const { usuario, permissoes } = eu;
  const pode = chave => permissoes.some(p => p.chave === chave && p.permitido);

  $('saudacao').textContent = `Olá, ${usuario.nome.split(' ')[0]}`;
  $('perfil').textContent = usuario.perfilNome;
  $('saldo').textContent = moeda(usuario.saldo);
  $('conta').textContent = `Agência ${usuario.agencia} · Conta ${usuario.conta}`;

  $('permissoes').innerHTML = permissoes.map(p => `
    <li class="${p.permitido ? 'permitido' : 'negado'}">
      <span class="marca">${p.permitido ? '✓' : '×'}</span>${escapar(p.descricao)}
    </li>`).join('');

  $('link-admin').hidden = !pode('gerenciar_usuarios');
  if (pode('ver_clientes')) carregarClientes();
}

async function carregarClientes() {
  const clientes = await api('/api/clientes');
  $('secao-clientes').hidden = false;
  $('total-clientes').textContent = `${clientes.length} cliente(s)`;

  $('clientes').innerHTML = clientes.length
    ? clientes.map(c => `
      <tr>
        <td><strong>${escapar(c.nome)}</strong></td>
        <td class="muted">${escapar(c.email)}</td>
        <td>${escapar(c.conta)}</td>
        <td>${moeda(c.saldo)}</td>
        <td><span class="selo ${c.bloqueado ? 'escuro' : ''}">${c.bloqueado ? 'Bloqueado' : 'Ativo'}</span></td>
      </tr>`).join('')
    : '<tr><td colspan="5" class="vazio">Nenhum cliente cadastrado.</td></tr>';
}

iniciar();
