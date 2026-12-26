# Fase 4: revisão adversarial

Rode quando o ciclo central estiver pronto, antes de publicar, e depois de cada mudança em dinheiro, acesso ou estado.

## Rodada

1. **Revisores com contexto limpo**, um por dimensão, só leitura. Dê o código e as regras, não a sua opinião.

| Dimensão | O que procurar |
|---|---|
| Segurança | ler ou gravar em outra empresa, função que confia em parâmetro, segredo exposto |
| Dinheiro | cobrança dupla, estorno, arredondamento, pagamento parcial, cancelamento |
| Concorrência | duplo clique, tarefa rodando junto com o usuário, webhook repetido |
| Datas | virada do dia, fuso, fim de mês, data retroativa e futura |
| Regras | cada linha de `BUSINESS_RULES.md` tem barreira e teste? |
| Aplicação | erro engolido, mensagem que não ajuda, campo que apaga vínculo ao salvar |
| Testes | teste que passaria mesmo com a regra removida |

2. **Achado** tem gravidade, `arquivo:linha`, passos para reproduzir e impacto.
3. **Confirme** cada um tentando derrubá-lo. O que não se reproduz é descartado, com o motivo.
4. **Corrija por grupo**: primeiro o teste que falha, depois a correção mínima, um commit por grupo.
5. **Nova rodada**, em outro contexto, sobre o que mudou. Correção também traz defeito.
6. **Pare** quando uma rodada não trouxer achado grave ou médio confirmado.

Registre em `.ai/audits/AAAA-MM-DD-<assunto>.md` e termine com `Achados: N · Corrigidos: M · Testes adicionados: K`.

Sem subagentes, abra uma sessão nova por dimensão. O que importa é o contexto limpo.

## Prova dos testes

Escolha regras críticas, quebre cada uma de propósito numa cópia e rode os testes. Se continuarem verdes, falta teste.

## Quando sobrar capacidade

Tempo ocioso de agente vai para auditoria com resultado permanente: segurança, bugs, regressões, regras, testes, dívida técnica, desempenho, documentação, nessa ordem. Nunca para inventar função nova.
