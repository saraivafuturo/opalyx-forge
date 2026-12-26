# Memória e operação

Três memórias, cada uma para uma pergunta:

| Pergunta | Onde |
|---|---|
| O que mudou e quando? | Git |
| Por quê, em que pé está, qual a regra? | `.ai/` |
| Quem usa isto? | busca no código ou grafo (graphify) |

## Arquivos de `.ai/`

| Arquivo | Entra | Não entra |
|---|---|---|
| `START_HERE.md` | o que é e o que ler, até 40 linhas | detalhe |
| `CURRENT_STATE.md` | situação, pendências, próximos passos | histórico. Resolveu, apague |
| `MEMORY.md` | padrões e armadilhas estáveis | estado |
| `ARCHITECTURE.md` | o que existe no código | o que se imagina |
| `BUSINESS_RULES.md` | regra, onde é imposta, qual teste protege | preferência visual |
| `INFRASTRUCTURE.md` | serviços e nomes de variáveis | valores |
| `SECURITY.md` | modelo de acesso e decisões | chaves |
| `NEEDS_OWNER_DECISION.md` | o que só o dono resolve | o que o agente pode fazer |
| `decisions/` | uma ADR por decisão | rascunho |
| `handoffs/` | passagem de trabalho | diário |
| `incidents/` | falha em produção, causa e prevenção | bug de desenvolvimento |
| `audits/` | resultado de revisão | lista de ideias |

Dado pessoal e segredo não entram em nenhum deles.

## Comandos

```
node scripts/memoria.mjs adr <assunto>
node scripts/memoria.mjs handoff <agente> <assunto>
node scripts/memoria.mjs incidente <assunto>
node scripts/memoria.mjs check
```

## Regras

- ADR não se reescreve. Mudou a decisão, crie outra e marque a antiga como "substituída pela ADR-NNN".
- O handoff permite continuar sem a conversa. Quem recebe confere antes se branch e commit batem com o Git.
- **O que o sistema faz** se responde pelo código e pelo banco. **O que deveria fazer**, pela ADR e pelas regras. Divergiu, é defeito ou documento velho: descubra qual e corrija, sem escolher em silêncio.

## Operação

- **De tempos em tempos:** falhas de tarefas e integrações, avisos do Supabase, dependências com alerta de segurança, `NEEDS_OWNER_DECISION.md`.
- **Pedido de cliente:** entenda o problema por trás dele. Serve a várias empresas? Vira fatia. Serve a uma só? É decisão do dono.
- **Incidente:** pare o dano, corrija a causa, escreva o teste que teria pegado e registre.
- **Cobrar que a memória seja atualizada:** rode `node scripts/memoria.mjs check` no fim da sessão. No Claude Code dá para automatizar com um hook `Stop`.
