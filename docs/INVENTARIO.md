# Inventário e fidelidade ao design

## Fontes consultadas

| Fonte | Situação |
| --- | --- |
| Dossiê de referências e índice das 110 aulas (43 de backend, 67 de frontend) | lidos por completo |
| Figma oficial | **não verificado**: sem acesso durante o desenvolvimento |
| Vídeos e miniaturas das aulas | **não verificados**: sem acesso; usada a descrição do dossiê |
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

## Falta conferir no Figma

- [ ] Logotipo, foto do banner, padrão de fundo e fotos dos produtos. **Os atuais são ilustrações provisórias** em `frontend/src/assets` e `backend/src/database/seed-images`; para trocar, mantenha os nomes dos arquivos.
- [ ] Cores exatas (`frontend/src/styles/theme.js`). O roxo `#9758a6` e os cinzas foram medidos nas capturas; verde, laranja e vermelho foram escurecidos para dar contraste de leitura.
- [ ] Tamanhos, espaçamentos e raios.
- [ ] Onde exatamente cada fonte (Road Rage e Poppins) é usada.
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
