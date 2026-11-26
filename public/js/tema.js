(() => {
  const raiz = document.documentElement;
  let salvo = null;
  try { salvo = localStorage.getItem('tema'); } catch {}
  raiz.dataset.theme = salvo || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.tema').forEach(botao => botao.addEventListener('click', () => {
      raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('tema', raiz.dataset.theme); } catch {}
    }));
  });
})();
