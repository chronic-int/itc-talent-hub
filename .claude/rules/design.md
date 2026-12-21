---
paths:
  - "frontend/**/*.html"
  - "frontend/**/*.css"
  - "frontend/assets/js/**/*.js"
---

# Design

Fonte: `docs/rules/DESIGN.md`. Os valores em uso estão em `:root` no `frontend/assets/css/main.css`.

## Identidade
- Moderna, profissional e própria do ITC. Base clara. Na dúvida, simplificar.
- Azul `--itc-azul` (#364C93) para acções, links activos e foco. Preto `--itc-preto` (#221E1E) para títulos.
- O logótipo não se altera.

## Tokens
- Usar sempre as variáveis existentes; não escrever cores soltas no CSS.
- Público: `--publico-*`. Áreas autenticadas: `--dashboard-*`. Estados: `--sucesso*`, `--aviso*`, `--erro*`.
- Fonte `--fonte-principal`; raios `--raio-*`; transição `--transicao`; largura `--contentor`.
- Corpo entre 14 e 16 px.

## Composição
- Uma acção principal por área.
- Reutilizar componentes antes de criar novos.
- Estados aplicáveis: hover, foco, activo, desactivado, carregamento, vazio, erro, sucesso.

## Proibido
- Roxo, verde ou arco-íris como estrutura; neon; sombras exageradas; glassmorphism generalizado.
- Imagens genéricas de escritório e cópia do LinkedIn ou de templates SaaS.

## Divergências conhecidas
- O `DESIGN.md` indica fundo `#F7F8FC` e sidebar `#364C93`; o CSS usa `#E9EEF7` e `#293B78`.
- A página inicial (`landing.css`, classe `.pagina-inicio`) tem tema próprio azul-escuro com variáveis `--inicio-*` e cores escritas directamente. É excepção só dessa página: não a copiar para outras.

Não mudar estas cores sem decisão da equipa.
