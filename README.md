# Graft Bank

> Trabalho escolar: **Grupo 4**, 2º ano do Técnico em Informática.
> Banco **fictício**, feito só para fins didáticos. Não tem nenhum uso real.

Sistema de controle de acesso de um banco, com interface minimalista em preto, branco e tons de cinza, com tema claro e escuro.

## Requisitos atendidos

1. **Cadastro de usuário**: nome, e-mail e senha, com validação.
2. **Login validado**: senha guardada como hash SHA-256 com *salt*. A conta é bloqueada depois de 5 tentativas erradas (administradores são imunes ao bloqueio, para o sistema nunca ficar sem ninguém que possa desbloquear contas).
3. **Perfis de acesso**: Cliente, Gerente e Administrador.
4. **Painel do administrador**: altera perfis, bloqueia, desbloqueia e exclui usuários, e mostra o registro de acessos.
5. **Restrições por permissão**: cada perfil só acessa o que tem permissão, e isso é verificado no servidor.

| Permissão                     | Cliente | Gerente | Admin |
| ----------------------------- | :-----: | :-----: | :---: |
| Ver a própria conta           |    ✓    |    ✓    |   ✓   |
| Consultar lista de clientes   |         |    ✓    |   ✓   |
| Gerenciar usuários            |         |         |   ✓   |
| Ver registro de acessos       |         |         |   ✓   |

## Como rodar

Precisa do [Node.js](https://nodejs.org) instalado.

```bash
npm install
npm start
```

Depois é só abrir **http://localhost:3000**.

**Admin padrão:** `admin@graft.bank` / `admin123`

Os dados ficam salvos em `data/db.json`.

## Limpar os dados

```bash
npm run limpar
```

Apaga todos os usuários e registros de acesso e recria o admin padrão.

## Tecnologias

Node.js, Express, HTML, CSS e JavaScript puro.

## Integrantes

1. Keyrrison Vinícius
2. Lívina Emilly
3. Natanael Felix
4. Davi Heineken
5. Nicolas Emanoel
6. Nicolas Luan
7. Marcos Gabriel: *não se manifestou em momento algum e não contribuiu com nada no trabalho.*

## Licença

[MIT](LICENSE) © Keyrrison Vinícius de Freitas Costa
