# Fase 8: integrações e cobrança

## Interface primeiro

A interface fica em `src/lib/<assunto>-provider.ts` e cada provedor é um adaptador em `src/integrations/`. O mock é o primeiro adaptador e responde pelo mesmo webhook do real. Uma variável escolhe qual vale (`SAAS_BILLING_PROVIDER=mock`). Tela nenhuma chama provedor. Trocar de fornecedor vira um arquivo novo.

## Webhook

1. Leia os **bytes crus** e confira a assinatura sobre eles, em tempo constante. JSON reescrito muda a assinatura.
2. Grave o id do evento com `unique`. Repetido, responda 200 e não faça nada.
3. Aplique o efeito numa transação, conferindo valor e estado.
4. Escolha a resposta com cuidado:

| Situação | Resposta |
|---|---|
| Tratado, repetido ou irrelevante conhecido | 200 |
| Assinatura não confere | 401 |
| Não consegui conferir: chave ausente, rede, evento desconhecido | 503, para o provedor reenviar |

Um 401 por erro de configuração seu faz o provedor desistir e perde a confirmação de um pagamento real.

5. Nunca registre corpo, cabeçalho ou chave em log.

Tenha também uma conciliação agendada que pergunta ao provedor o que ficou em aberto: webhook se perde.

## Dois dinheiros diferentes

- **Assinatura do SaaS**: a empresa paga à plataforma. Uma conta no provedor, a sua.
- **Cobrança do cliente final**: o cliente paga à empresa. O dinheiro é dela, na conta dela, conectada por OAuth. Guardar dinheiro de terceiros traz obrigação regulatória: consulte um profissional antes.

Use nomes diferentes no código e na tela para as duas.

## Assinatura do plano

- `planos` (catálogo), `assinaturas` (uma por empresa, com o preço congelado na contratação) e `faturas` (uma por competência, `unique`).
- Situação calculada: cancelada, suspensa, vencida, em teste, ativa.
- Tarefa diária: gera a fatura dias antes, cria o Pix, avisa, marca a vencida e suspende depois da tolerância.
- Suspensa, a empresa ainda vê e paga a fatura. O pagamento reativa sozinho.
- Preço, dias de teste e tolerância são do dono.

## WhatsApp

- Uma conexão por empresa. O token fica no servidor, fora do alcance da sessão do usuário.
- Mensagem só para quem espera recebê-la, com horário permitido, limite por dia e saída fácil.
- Trava por cobrança e etapa, para o lembrete não sair duas vezes.
- Clique em botão pode chegar com o texto vazio: leia o id do botão. Aceite também a resposta digitada.
- Provedor não oficial pode cair ou ter o número bloqueado. O produto precisa continuar funcionando sem ele.

## IA no produto

Desligada por padrão, com limite de tamanho da pergunta e de tokens da resposta, sem dado pessoal desnecessário no prompt. O que a IA sugere passa pelas mesmas permissões e validações de um usuário.

## Virada para o real

1. Teste no ambiente de testes do provedor, se houver.
2. Com autorização do dono, uma cobrança real de valor baixo, paga por ele.
3. Confira: baixa automática, valor, auditoria e o mesmo evento reenviado sem efeito.
4. Registre em `INFRASTRUCTURE.md` os nomes das variáveis, os eventos assinados e a URL do webhook.
