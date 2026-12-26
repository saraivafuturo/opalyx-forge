# Fase 3: fatias

## O que é uma fatia

Algo que um usuário consegue fazer do começo ao fim, em um a três dias de trabalho de agente ou menos. "Registrar a retirada do veículo" é fatia. "Criar todas as tabelas" não é.

## Sequência

1. **Spec** em `docs/specs/AAAA-MM-DD-<fatia>.md`: objetivo, fluxo, regras, erros, o que fica fora. Uma página basta.
2. **Plano**, se a fatia toca mais de um módulo: tarefas pequenas, cada uma com arquivo, teste e critério de pronto. É o que permite entregar a outro agente.
3. **Migration** com RLS e regras ([banco.md](banco.md)).
4. **pgTAP** do isolamento e de cada regra. Veja falhar antes de passar.
5. **Domínio**: funções puras em `src/modules/<x>/domain/`, com teste antes do código.
6. **Serviço** em `service/`: valida com Zod, usa o client da sessão, traduz erro de constraint em frase para o usuário.
7. **Server Action**: permissão primeiro, serviço depois, redireciona com a mensagem. No erro, o que foi digitado continua na tela.
8. **Tela**: carregando, vazio, erro e sucesso. Funciona a 390 px de largura e pelo teclado.
9. **Checagens**: `npm run check` e `npm run db:test:local`.
10. **Uso real** no navegador, como o usuário faria, com dados fictícios.
11. **Memória e commit** juntos.

## Ordem usual

1. Acesso: login, convite, empresa ativa.
2. Cadastros que o ciclo central exige, e só eles.
3. Ciclo central, com os estados e as transições no banco.
4. Dinheiro lançado à mão: gerar, receber, estornar. A cobrança automática entra na fase 8 sobre isso.
5. Despesas e relatórios.
6. Painel inicial: o que precisa de atenção hoje, com link para resolver.
7. Equipe e permissões.

## Trabalho em paralelo

Fatias independentes podem ter um agente cada, em worktrees separadas. Duas fatias que mexem na mesma tabela vão em sequência. A numeração das migrations é o ponto de conflito mais comum: confira ao juntar.

## Sinais de desvio

- Terceira tentativa no mesmo erro: pare e investigue a causa antes de tentar de novo.
- Opção, camada ou configuração "para o futuro": tire.
- Teste alterado para passar: volte e entenda se a regra mudou de verdade.
- A tela confere e o banco não: a regra ainda não existe.
