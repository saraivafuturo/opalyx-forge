# Fase 7: publicação

Criar projeto, contratar plano, comprar domínio e gravar segredo é com o dono. Deixe cada passo pronto e peça tudo de uma vez, dizendo quantos passos são.

## Ordem

1. **Supabase.** Projeto na região do público (São Paulo: `sa-east-1`). Comece com um ambiente. Separe produção de ensaio quando houver cliente real.
2. **Banco.** `npx supabase link`, confira o projeto e, com autorização, `npm run db:push`. Depois rode os avisos de segurança do painel do Supabase.
3. **Vercel.** Importe o repositório. A região das funções fica perto do banco (`gru1`, já em `vercel.json`).
4. **Variáveis.** Os nomes estão em `.env.example`. O dono cola os valores. Variável `NEXT_PUBLIC_` aparece no navegador e só muda com novo deploy: segredo nunca leva esse prefixo.
5. **Domínio.** Aponte o DNS como a Vercel indicar e redirecione `www`.
6. **Login.** No Supabase Auth, configure a Site URL e as Redirect URLs com o domínio novo. Esquecer isto quebra o link mágico. Configure também um SMTP próprio, porque o envio padrão é limitado.
7. **Primeiro acesso.** Crie o administrador e uma empresa de teste, e percorra o ciclo central em produção.

## Dia a dia

- Uma branch por tarefa, PR com CI verde e prévia da Vercel. O dono faz o merge, e o merge publica.
- Mudança de banco compatível com o código antigo: aplique a migration **antes** do merge. Para remover coluna, publique primeiro o código que não a usa.
- Nada de `push --force` na principal nem deploy de produção para testar.

## Tarefas agendadas

Rota em `app/api/jobs/<nome>`, autenticada por `CRON_SECRET` em comparação de tempo constante. Sem segredo configurado, responde 503. Tem de poder rodar duas vezes sem efeito dobrado. O horário na Vercel é UTC: 9h UTC são 6h em Brasília.

## Antes do primeiro cliente

- [ ] fluxo central feito num celular de verdade
- [ ] termos de uso e política de privacidade revisados por profissional
- [ ] backup: o plano do Supabase cobre? A restauração foi testada?
- [ ] quem recebe o alerta quando uma tarefa falha
- [ ] canal de suporte e resposta combinados
