# ITC Talent Hub

@AGENTS.md

Plataforma de empregabilidade e portfólios do ITC. Projecto escolar, para apresentar no projecto integrado.

## Estado

- Front-end demonstrativo em HTML, CSS e JavaScript puro, sem bibliotecas.
- Backend previsto: PHP e MySQL. No `main` só existem as pastas vazias `backend/` e `database/`.
- Objectivo actual: organizar o projecto e substituir o Python por PHP.
- O ramo `codex/backend-database` (Flask) serve apenas de referência. Não o integrar.
- Perfis: TALENTO, EMPRESA e ADMINISTRADOR. Não existe Mentor.

## Comandos

    python servidor_frontend.py     # temporário, até haver o equivalente em PHP
    node tests/verificar_html_css.js
    node tests/verificar_css_componentes.js
    node tests/verificar_navegacao_movel.js
    git diff --check

## Regras

- `.claude/rules/` e `.claude/skills/` resumem `docs/rules/` para o Claude Code.
- Em caso de diferença, vale `docs/rules/`, pela ordem definida no `AGENTS.md`.

## Como trabalhar

- Confirmar o problema antes de o corrigir.
- Fazer a menor alteração que o resolve por inteiro.
- Dizer o que foi testado e o que não foi.
