---
name: web-dev
description: Usar em trabalho de front-end do ITC Talent Hub (HTML, JavaScript, navegação, carregamento de scripts, desempenho) e antes de publicar no GitHub Pages.
---

# Desenvolvimento Web

Ler `docs/rules/CODE_STYLE.md` e `docs/frontend-page-map.md`.

## Regras

- HTML semântico; JavaScript puro; `const` por defeito, sem `var`.
- Preferir `textContent` a `innerHTML`, sobretudo com dados do utilizador.
- Ao criar um script, confirmar que todas as páginas que dependem dele o carregam, pela ordem certa.
- Os componentes partilhados são carregados por `fetch`: testar com servidor local, não com `file://`.
- A sessão no navegador é uma demonstração, não é segurança.

## Verificação

1. Correr os três testes em `tests/` e `node --check` nos ficheiros alterados.
2. Percorrer o fluxo no navegador com os três perfis e sem sessão.
3. Confirmar que a consola não tem erros.
4. Dar imagens dimensionadas (`width` e `height`) e evitar scripts desnecessários.

## Publicação

Só com autorização explícita. Depois de publicar, verificar o site real antes de o declarar concluído.
