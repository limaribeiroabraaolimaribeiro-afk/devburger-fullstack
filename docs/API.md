# Contratos da API

Base: `http://localhost:3001`. Preços em **centavos**. Rotas protegidas exigem `Authorization: Bearer <token>`.
Erros seguem sempre `{ "error": "mensagem", "details": ["..."] }` (`details` só em validação).

| Método e rota | Acesso | Envio | Resposta |
| --- | --- | --- | --- |
| `POST /users` | público | `name, email, password` (6 a 72) | 201 `{ id, name, email }` · 409 e-mail repetido |
| `POST /sessions` | público | `email, password` | `{ id, name, email, admin, token }` · 401 |
| `GET /categories` | público | — | `[{ id, name, url }]` |
| `POST /categories` | admin | multipart `name, file` | 201 · 409 nome repetido |
| `PUT /categories/:id` | admin | multipart, campos opcionais | categoria |
| `GET /products` | público | — | `[{ id, name, price, offer, url, category }]` |
| `GET /products/:id` | público | — | produto · 404 |
| `POST /products` | admin | multipart `name, price, category_id, offer, file` | 201 |
| `PUT /products/:id` | admin | multipart, campos opcionais | produto |
| `GET /delivery-fee` | público | — | `{ deliveryFee }` |
| `POST /orders` | cliente | `{ products: [{ id, quantity }] }` | 201 `{ order, clientSecret }` · 502/503 Stripe |
| `GET /orders/:id` | dono ou admin | — | pedido · 404 se for de outra pessoa |
| `POST /orders/:id/verify-payment` | dono ou admin | — | pedido com o pagamento conferido no Stripe |
| `GET /orders` | admin | — | pedidos pagos, do mais novo ao mais antigo |
| `PATCH /orders/:id/status` | admin | `{ status }` | pedido |
| `POST /webhooks/stripe` | Stripe (assinado) | evento | `{ received: true }` |

Imagens: PNG, JPG ou WEBP, até 5 MB, servidas em `/files`.

## Entidades

- **users** (PostgreSQL): `id` uuid, `name`, `email` único, `password_hash`, `admin`
- **categories** (PostgreSQL): `id`, `name` único, `path`
- **products** (PostgreSQL): `id` uuid, `name`, `price`, `path`, `offer`, `category_id` → categories
- **orders** (MongoDB): `user {id, name}`, `products [{id, name, price, category, path, quantity}]`, `subtotal`, `deliveryFee`, `total`, `status`, `payment {intentId, status}`, datas

Situações: Pedido Realizado, Em Preparação, Pedido Pronto, Pedido a Caminho, Entregue.
Pagamento: `pending`, `processing`, `paid`, `failed`, `canceled`.
