const express = require('express');
const path = require('path');
const rotas = require('./src/api');
const { garantirAdmin } = require('./src/db');
const { usuarioDaSessao } = require('./src/sessao');
const { temPermissao } = require('./src/permissoes');

const app = express();
const PORTA = process.env.PORT || 3000;
const pagina = nome => path.join(__dirname, 'views', nome);

app.use(express.json());
app.use('/api', rotas);

app.get(['/', '/cadastro'], (req, res, next) => {
  if (usuarioDaSessao(req)) return res.redirect('/painel');
  next();
});

app.get('/painel', (req, res) => {
  if (!usuarioDaSessao(req)) return res.redirect('/');
  res.sendFile(pagina('painel.html'));
});

app.get('/admin', (req, res) => {
  const usuario = usuarioDaSessao(req);
  if (!usuario) return res.redirect('/');
  if (!temPermissao(usuario.perfil, 'gerenciar_usuarios')) {
    return res.status(403).sendFile(pagina('negado.html'));
  }
  res.sendFile(pagina('admin.html'));
});

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

garantirAdmin();
app.listen(PORTA, () => console.log(`Grafite Bank rodando em http://localhost:${PORTA}`));
