const form = document.getElementById('form-cadastro');
const aviso = document.getElementById('aviso');

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  aviso.hidden = true;
  const botao = form.querySelector('button[type="submit"]');
  botao.disabled = true;

  try {
    await api('/api/cadastro', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    location.href = '/?cadastro=ok';
  } catch (erro) {
    mostrarAviso(aviso, erro.message);
    botao.disabled = false;
  }
});
