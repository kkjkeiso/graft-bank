async function api(url, { method = 'GET', body } = {}) {
  const resposta = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Algo deu errado.');
  return dados;
}

function escapar(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const moeda = valor => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataHora = iso => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function mostrarAviso(elemento, texto, tipo = 'erro') {
  elemento.textContent = texto;
  elemento.dataset.tipo = tipo;
  elemento.hidden = false;
}

document.getElementById('sair')?.addEventListener('click', async () => {
  await api('/api/logout', { method: 'POST' }).catch(() => {});
  location.href = '/';
});
