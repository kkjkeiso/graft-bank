const form = document.getElementById('form-login');
const aviso = document.getElementById('aviso');

if (new URLSearchParams(location.search).get('cadastro') === 'ok') {
  mostrarAviso(aviso, 'Conta criada! Agora é só entrar.', 'sucesso');
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  aviso.hidden = true;
  const botao = form.querySelector('button[type="submit"]');
  botao.disabled = true;

  try {
    await api('/api/login', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    location.href = '/painel';
  } catch (erro) {
    mostrarAviso(aviso, erro.message);
    botao.disabled = false;
  }
});
