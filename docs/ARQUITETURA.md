# Arquitetura e decisões

```
Navegador (React) ── HTTP/JSON + JWT ──> API Express ──> PostgreSQL (usuários, categorias, produtos)
      │                                      ├─────────> MongoDB (pedidos)
      └── cartão, direto para ──> Stripe <───┘ cria e consulta o pagamento
```

## Backend (`backend/src`)

Uma requisição percorre `routes.js` → `middlewares` → `controllers` → `models`/`schemas`. Regras de pedido e pagamento ficam em `services/orderService.js`, porque são usadas por mais de um controller.

| Decisão | Motivo |
| --- | --- |
| PostgreSQL para o catálogo | produto pertence a uma categoria: relação garantida por chave estrangeira |
| MongoDB para pedidos | o pedido é um documento fechado, com cópia dos itens. Se o preço mudar amanhã, o pedido antigo não muda |
| Preço em centavos (inteiro) | `0.1 + 0.2 !== 0.3`; com inteiros a soma é exata |
| Senha com bcrypt | só o hash é gravado; não dá para voltar à senha original |
| Admin conferido no banco a cada requisição | se a permissão for retirada, vale na hora, sem esperar o token vencer |
| Imagem validada pelos primeiros bytes | a extensão e o tipo informados pelo navegador podem mentir |

## Fluxo do pagamento

1. O carrinho envia **só ids e quantidades** para `POST /orders`.
2. A API busca os preços no banco, calcula o total, salva o pedido como `pending` e cria a intenção de pagamento no Stripe.
3. O cliente digita o cartão no iframe do Stripe. O número nunca passa pela nossa API.
4. A tela de retorno chama `POST /orders/:id/verify-payment`. A API pergunta ao Stripe e confere pedido, valor e moeda.
5. Só então o pedido vira `paid` e aparece para o administrador.

Por isso, alterar o preço no navegador ou abrir a URL de sucesso manualmente não aprova nada. Os dois casos têm teste.

## Frontend (`frontend/src`)

| Pasta | Papel |
| --- | --- |
| `pages`, `layouts`, `components` | telas, molduras (cliente, admin, autenticação) e peças reutilizáveis |
| `contexts` | sessão (`AuthContext`) e carrinho (`CartContext`), salvos no `localStorage` |
| `services` | Axios e `useFetch`, que padroniza carregando / erro / dados |
| `utils` | funções puras (dinheiro, carrinho, validação), fáceis de testar |
| `routes` | rotas e proteção de telas |

Os guardas de rota são conveniência. A segurança está na API: um cliente que se marque como admin no navegador recebe 403.

O JWT fica no `localStorage`, como no curso. É simples, mas um script malicioso na página conseguiria lê-lo; em produção, um cookie `httpOnly` seria mais seguro.

## Perguntas prováveis na avaliação

- **Autenticação x autorização?** 401 é "não sei quem você é"; 403 é "sei, mas você não pode".
- **Para que servem migrations?** Versionam o banco: qualquer pessoa recria as mesmas tabelas com `npm run migrate`.
- **Por que validar nos dois lados?** No frontend, para avisar rápido; na API, porque o frontend pode ser burlado.
- **O que é CORS?** O navegador só deixa outra origem ler a API se ela autorizar; as permitidas estão em `CORS_ORIGINS`.
- **Por que Context no carrinho?** Cabeçalho, cardápio e carrinho usam o mesmo dado sem passar props por todos os níveis.
