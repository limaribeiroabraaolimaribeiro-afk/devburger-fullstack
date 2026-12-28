# DevBurger — Full Stack

Hamburgueria online com cardápio, carrinho, pagamento e painel administrativo.
Projeto final de estudo do curso Full Stack do DevClub.

| Início | Carrinho | Pedidos (admin) |
| --- | --- | --- |
| ![Início](docs/screenshots/desktop/03-home.png) | ![Carrinho](docs/screenshots/desktop/05-carrinho.png) | ![Pedidos](docs/screenshots/desktop/08-admin-pedidos.png) |

Todas as telas, em 1440×900 e 360×640, estão em [`docs/screenshots`](docs/screenshots).
Nelas, o formulário de cartão é o **simulado** dos testes.

## Tecnologias

- **Backend:** Node.js, Express (MVC), Sequelize + PostgreSQL, Mongoose + MongoDB, Yup, bcrypt, JWT, Multer, Stripe, Biome, Vitest.
- **Frontend:** React, Vite, Styled Components, React Router, React Hook Form, Yup, Axios, Context API, React Toastify, react-multi-carousel, Material UI, Phosphor Icons, Stripe, ESLint + Prettier, Vitest, Playwright.

## Como rodar

Você precisa de Node.js 22.12+ e Docker.

### 1. API

```bash
cd backend
npm install
cp .env.example .env
```

No `.env`, preencha:

| Variável | Valor |
| --- | --- |
| `JWT_SECRET` | gere com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |
| `POSTGRES_PASSWORD` | uma senha local qualquer |
| `ADMIN_PASSWORD` | senha do administrador de demonstração (6 a 72 caracteres) |
| `STRIPE_SECRET_KEY` | sua chave **de teste** (`sk_test_...`) |

```bash
npm run db:up     # PostgreSQL e MongoDB no Docker
npm run migrate   # cria as tabelas
npm run seed      # administrador e catálogo de exemplo
npm run dev       # http://localhost:3001
```

### 2. Interface

```bash
cd frontend
npm install
cp .env.example .env   # informe VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...)
npm run dev            # http://localhost:5173
```

O administrador entra com `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `backend/.env`. Clientes se cadastram pela tela.

### 3. Stripe em modo de teste

1. Crie uma conta no [Stripe](https://dashboard.stripe.com/test/apikeys) e copie as duas chaves de **teste**. A secreta vai no backend e a publicável no frontend, ambas da mesma conta.
2. Pague com o cartão de teste `4242 4242 4242 4242`, validade futura e CVC qualquer. O `4000 0000 0000 0002` simula recusa.
3. Nunca use cartão real. Chaves `live` são recusadas pelos dois lados.

Opcional: `stripe listen --forward-to localhost:3001/webhooks/stripe` mostra o `STRIPE_WEBHOOK_SECRET`. Com ele, o pagamento é confirmado mesmo que o cliente feche a aba.

Sem chaves, tudo funciona exceto finalizar o pedido.

## Publicação

Frontend no GitHub Pages e API no Render, com PostgreSQL e MongoDB externos.
Passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md).

## Testes

```bash
cd backend  && npm run lint && npm test                          # precisa de db:up
cd frontend && npm run lint && npm test && npm run build
cd frontend && npx playwright install chromium && npm run test:e2e   # precisa de db:up
```

Os testes usam bancos próprios (`devburger_test_*` e `devburger_e2e`) e não tocam nos dados de desenvolvimento. API, PostgreSQL e MongoDB são reais; **o Stripe é simulado**.

## Documentação

- [Arquitetura e decisões](docs/ARQUITETURA.md): como explicar o projeto na avaliação.
- [Contratos da API](docs/API.md)
- [Inventário e fidelidade ao design](docs/INVENTARIO.md): o que foi confirmado e o que falta conferir no Figma.

## Créditos

Projeto didático, nome e identidade: DevClub. As fotografias ilustrativas deste repositório foram produzidas para este projeto e substituem as artes provisórias, sem copiar os arquivos do Figma. As telas foram comparadas com quadros das aulas e com as capturas públicas de [MVSDias/devburger-interface](https://github.com/MVSDias/devburger-interface); nenhum código ou arquivo de lá foi copiado. O desenvolvimento teve auxílio de IA (Claude Code). Fontes Road Rage, Poppins e Lobster (logotipo): licença OFL.
