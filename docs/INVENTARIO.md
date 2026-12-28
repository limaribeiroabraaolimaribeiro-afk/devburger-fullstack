# Inventário e fidelidade ao design

## Fontes consultadas

| Fonte | Situação |
| --- | --- |
| Dossiê de referências e índice das 110 aulas (43 de backend, 67 de frontend) | lidos por completo |
| Figma oficial | **não verificado**: exige login (erro 403). Só foi visto o trecho de CHECKOUT_PRODUTOS que aparece na aula 41 |
| Cinco quadros das aulas React 10, 20, 24, 41 e 44 | vistos: login, cadastro, início, carrinho no Figma e carrinho na aplicação |
| Vídeos completos | **não verificados**: exigem login no DevClub |
| Capturas públicas de MVSDias/devburger-interface | vistas; é o projeto de outro aluno, então serve de indício, não de prova do design oficial |

## Telas

Todas estão implementadas e ligadas à API.

| Tela | Rota | Aulas (React) | Prancheta provável |
| --- | --- | --- | --- |
| Login | `/login` | I 6–11, 20 | LOGIN |
| Cadastro | `/cadastro` | I 16–18 | CADASTRAR_USUÁRIO |
| Início | `/` | I 21–24, II 25–26, 35–37 | HOME, HOME_CARROSSEL |
| Cardápio | `/cardapio?categoria=` | II 27–31 | CATEGORIA_HAMBÚRGUER |
| Carrinho | `/carrinho` | II 37–39, III 41–44 | CHECKOUT_PRODUTOS |
| Pagamento | `/checkout` | III 45–49 | CHECKOUT_FINALIZAR |
| Retorno do pagamento | `/pagamento/retorno` | III 49 | CHECKOUT_AGRADECER |
| Pedidos (admin) | `/admin/pedidos` | III 52–58, IV 1–4 | GERENCIAR |
| Produtos (admin) | `/admin/produtos` | IV 8 | LISTAR_PRODUTOS |
| Novo produto | `/admin/produtos/novo` | IV 5–8 | CADASTRAR_PRODUTO |
| Editar produto | `/admin/produtos/:id/editar` | IV 9 | — |

As rotas `/cardapio` e `/carrinho` constam no dossiê; as demais foram escolhidas aqui.

## Confirmado nos quadros das aulas

- Autenticação em duas metades: concreto com o logo (60% da largura) e painel escuro com padrão.
- Logo com colchetes roxos e o texto "dev Burguer"; padrão de `</>`, notebook e hambúrguer.
- Road Rage nos títulos da autenticação, em "Bem-vindo!" e nos botões; Poppins no restante.
- Carrinho: faixa de concreto com logo, título verde, tabela, resumo separado, taxa de R$ 5,00 e "Finalizar Pedido".
- Link "Adicionar mais produtos" e rodapé roxo-escuro, vistos no Figma.

No Figma o botão do carrinho diz "Continuar" e o cabeçalho, "Pedidos". Foi seguida a versão final da aula 44 no botão e o ícone de carrinho no cabeçalho.

## Falta conferir no Figma

- [ ] Logotipo, foto do banner, padrão de fundo e fotos dos produtos. Arte atual: 24 imagens originais regeneradas (18 de catálogo, 6 de interface), seguindo os quadros das aulas e a referência de layout. A equivalência exata com o Figma continua não verificada. Os arquivos estão versionados em `frontend/src/assets` e `backend/src/database/seed-images` para persistir em novos deploys.
- [ ] Cores exatas (`frontend/src/styles/theme.js`). O roxo `#9758a6` veio das capturas públicas; nos vídeos ele aparece como `#8b4c9b`, possivelmente pela compressão; verde, laranja e vermelho foram escurecidos para dar contraste de leitura.
- [ ] Tamanhos, espaçamentos e raios.
- [ ] Fontes das telas que não aparecem nos quadros.
- [ ] Desenho de CHECKOUT_FINALIZAR e CHECKOUT_AGRADECER, e das versões para celular.
- [ ] Banco relacional da aula 13 do Node I. Foi usado o PostgreSQL, opção sugerida no enunciado.

## Não implementado de propósito

- Excluir produto ou categoria: nenhuma aula do índice trata disso.
- Tela para cadastrar categorias: não confirmada no curso. A API permite.

## Além do que o curso confirma (opcional)

- Navegar e montar o carrinho sem login; o login é pedido ao finalizar.
- Webhook do Stripe e limite de tentativas de login.
- Atualização automática enquanto o pagamento está em processamento.
- Coluna Categoria na lista de produtos (pedida no enunciado) e testes automatizados.

## Segunda revisão visual

Referências comparadas: cinco quadros capturados das aulas (login, cadastro, home, carrinho no Figma e carrinho na aplicação) e dez capturas de uma implementação pública de aluno. Os estados do Stripe e da administração foram exercitados em ambiente isolado, com dados fictícios, sem pedidos reais ou pagamentos.

| Tela | Revisão desta entrega |
| --- | --- |
| Login | Proporção 60/40, campos com exemplos, tipografia e identidade preservadas. |
| Cadastro | Quatro placeholders, confirmação de senha e formulário compacto no celular. |
| Home | Categorias na ordem Entradas, Hambúrgueres, Bebidas, Sobremesas; texto centralizado verticalmente nas fotos. |
| Cardápio | Mesma ordem das categorias; título do banner em caixa alta, mantendo o texto acessível. |
| Carrinho | Conferência da faixa de concreto, título, tabela, quantidades, resumo e link de retorno. |
| Pagamento | Fundo branco conforme referência; resumo do pedido e integração Stripe preservados. |
| Confirmação | Cartão centralizado em fundo branco, sem alterar a confirmação de pagamento pela API. |
| Pedidos (admin) | Conferência das abas, tabela, situações, expansão e miniaturas. |
| Produtos (admin) | Conferência da lista, categorias, preços, fotos e edição. |
| Novo produto | Exemplo no nome, preço, upload, categoria e oferta. |
| Editar produto | Formulário compartilhado, com os valores do produto e prévia preservados. |

A revisão é orientada pelas referências disponíveis, não uma homologação pixel a pixel do Figma. Os placeholders foram adicionados a pedido do usuário; o formulário de pagamento oficial depende da chave de teste Stripe, e as proporções e estilos exatos do UI-kit ainda não foram disponibilizados.

Validação local desta revisão: 23 testes unitários, lint e build aprovados; 33 verificações de tela em Chromium (11 rotas × 1440×900, 768×900 e 360×640), com API/Stripe simulados e catálogo fictício, sem imagens quebradas ou overflow horizontal do documento. Tabelas administrativas mantêm rolagem interna no celular.
