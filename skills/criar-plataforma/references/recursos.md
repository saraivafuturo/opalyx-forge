# Recursos sob demanda

Leia só a seção do que o escopo pediu. Nenhum destes itens entra "por garantia".

## Modelos de receita

- **Mensalidade:** ver [integracoes.md](integracoes.md).
- **Saldo pré-pago ou pacote de créditos:**
  - O extrato é a verdade: cada movimento é uma linha, que não se altera nem se apaga. Correção é lançamento contrário.
  - O débito trava a carteira (`for update`), confere o saldo e grava na mesma transação, com chave de idempotência única. Dois cliques não cobram duas vezes.
  - Recarga e receita são coisas diferentes: o crédito comprado vira receita quando é consumido.
  - Preço mostrado é o preço cobrado, vindo do banco. Falhou o fornecedor, o estorno é automático.
- **Comissão de parceiro:** congele percentual e base no momento da venda. Defina antes o que acontece no estorno e o prazo para sacar.
- Custo que você não sabe fica vazio e marcado. Estimativa nunca aparece como número real.

## Marca própria do cliente (white-label)

- Nome, logo e cor ficam na empresa e são lidos no servidor. Valide o contraste da cor antes de aceitar.
- Endereço por subdomínio ou domínio próprio identifica só a **marca** da tela. Quem dá acesso continua sendo a sessão.
- A marca vale também em e-mail, PDF, ícone do app e página pública. Faça a lista no escopo.

## Página pública sem login (link para o cliente final)

- O link leva um token aleatório. O banco guarda só o hash, com validade e revogação.
- A escrita passa pelo servidor, que descobre a empresa pelo token. Nunca crie policy de escrita para `anon`.
- Mostre o mínimo de dado pessoal, e deixe a página fora dos buscadores.

## App no celular (PWA)

- `app/manifest.ts`, ícones 192, 512 e maskable, área segura e zoom liberado.
- Navegação embaixo, ao alcance do polegar, com caminho para todas as funções.
- O service worker guarda **só** a página "sem conexão". Tela logada, resposta de API e envio em cache vazam dado e repetem operação.
- Convide a instalar depois de um toque da pessoa. No iPhone, mostre os passos do Safari.

## Documento e contrato em PDF

- Gere no servidor a partir de um retrato congelado dos dados. Editar o cadastro depois não muda o documento.
- Guarde o SHA-256, em bucket privado. Aceite eletrônico registra quem, quando, IP e o hash.
- O texto jurídico é revisado por advogado.

## Planilha

- **Importar:** mostre a prévia com os erros por linha e só grave depois da confirmação, numa transação. Reenviar o mesmo período substitui, não soma.
- **Exportar:** rota no servidor, colunas escolhidas uma a uma. Célula de texto que começa com `=`, `+`, `-` ou `@` é neutralizada, para não virar fórmula. Exportação não é backup.

## Equipamento ou serviço que obedece a comando

- "Mandei" e "está" são colunas diferentes. A tela não afirma o que o aparelho não confirmou.
- Erro temporário mantém o comando na fila. Só recusa definitiva encerra.
- Desfazer é mais fácil que fazer: liberar exige menos permissão que bloquear.
- Defina o que **nunca** para, nem com a empresa suspensa: receber pagamento, dar baixa e liberar quem já quitou.

## API para terceiros

Chave por cliente, guardada como hash e mostrada uma vez. Versão na URL, limite de uso, idempotência em quem grava e contrato documentado.

## Bibliotecas que já serviram

PDF: `pdf-lib`. QR do Pix: `qrcode`. Mapa: `maplibre-gl`. Excel: `exceljs`. 3D em página pública: `three` com React Three Fiber, com imagem estática de reserva. Teste de navegador: Playwright. Acessibilidade: `axe-core`. Vídeo por código: Remotion (confira a licença para empresas).
