# Publicação

GitHub Pages só entrega arquivos estáticos. Por isso a API roda no Render e os bancos ficam no Neon (PostgreSQL) e no MongoDB Atlas. Todos têm plano gratuito (confira as condições atuais ao criar a conta). Nunca coloque senhas ou chaves no repositório.

## 1. Bancos

1. **Neon** (https://neon.tech): crie um projeto e copie a *connection string* (`postgresql://...`).
2. **MongoDB Atlas** (https://www.mongodb.com/atlas): crie um cluster gratuito e um usuário do banco. Em *Network Access*, libere `0.0.0.0/0` (o Render não tem IP fixo no plano gratuito; a proteção é a senha, então use uma forte). Copie a URL `mongodb+srv://...` e acrescente `/devburger` antes do `?`.

## 2. API (Render)

1. https://dashboard.render.com > **New** > **Blueprint** > escolha este repositório. O arquivo `render.yaml` configura o serviço.
2. Preencha:

| Variável | Valor |
| --- | --- |
| `DATABASE_URL` | do Neon |
| `MONGO_URL` | do Atlas |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | administrador do site (senha forte) |
| `STRIPE_SECRET_KEY` | `sk_test_...` (pode ficar vazia; só o pagamento deixa de funcionar) |

3. Aguarde o deploy e abra `https://SEU-SERVICO.onrender.com/categories`: deve aparecer uma lista em JSON.

## 3. Frontend (GitHub Pages)

No repositório, em **Settings**:

1. **Pages** > *Build and deployment* > **Source: GitHub Actions** (não "Deploy from a branch", que publica a raiz do repositório).
2. **Secrets and variables** > **Actions** > aba **Variables** > *New repository variable*:
   - `VITE_API_URL` = endereço do Render, sem barra no final
   - `VITE_STRIPE_PUBLISHABLE_KEY` = `pk_test_...` (opcional)
3. **Actions** > *Publicar frontend no GitHub Pages* > **Run workflow**.

Repita o passo 3 sempre que mudar uma variável: ela entra no site durante o build.

## 4. Conferir o site

```bash
cd frontend
npm install && npx playwright install chromium
SITE_URL=https://limaribeiroabraaolimaribeiro-afk.github.io/devburger-fullstack/ npm run smoke
```

O teste faz cadastro, login, cardápio e carrinho (e cria uma conta de teste no banco publicado).

## Limites do plano gratuito

- A API "dorme" sem uso; a primeira visita pode levar cerca de 1 minuto.
- O disco do Render é apagado a cada reinício. As imagens do catálogo de exemplo voltam sozinhas (o `seed` roda na partida), mas **fotos enviadas pelo painel admin se perdem**. Para mantê-las seria preciso um armazenamento externo de imagens ou um disco pago.
