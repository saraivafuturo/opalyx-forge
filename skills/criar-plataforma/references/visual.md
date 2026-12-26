# Fase 5: visual

## Classifique a tela

- **Pública** (home, página de produto): tem direção própria e pode ter momentos de destaque.
- **Logada** (painel, cadastro): densa, calma, previsível. A pessoa passa o dia nela.
- **Utilitária** (login, checkout, formulário): a convenção da categoria, bem feita. Sem invenção.

## Ordem

1. **Direção.** Nome, cores, tipografia, ícones e tom saem do produto e do público, não de um modelo. Mostre duas ou três opções no navegador e deixe o dono escolher. Registre em ADR e em `DESIGN.md`.
2. **Sistema.** Tokens num lugar só, no `@theme` de `app/globals.css`. Um conjunto de botões, campos, cartões e tabelas em `src/ui`.
3. **Peças.** Procure o componente pronto (React Bits, shadcn) antes de escrever. Confira peso, dependência nova, acessibilidade e movimento reduzido.
4. **Movimento.** Uma escala de duração e curva para o projeto inteiro. O movimento explica o que mudou.
5. **Conferência.** 1440, 1024, 390 e 320 px, teclado, foco visível, contraste AA, `prefers-reduced-motion`, sem rolagem lateral. Compare com capturas de antes.

## O que denuncia tela genérica

Gradiente roxo, brilho em tudo, emoji como ícone, três cartões iguais em fila, texto em maiúsculas espaçadas, "revolucione sua gestão". Troque por imagem real do produto, números com rótulo e frase que só esse produto diria.

## Texto

- Botão diz o que acontece: "Registrar pagamento", não "Enviar".
- Erro diz como resolver.
- Vazio convida à primeira ação.
- Nunca publique depoimento, número ou cliente que não existe.

Efeito bonito com muito código para pouco uso fica de fora, com o motivo na ADR.
