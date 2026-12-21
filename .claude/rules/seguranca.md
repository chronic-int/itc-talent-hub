# Segurança

Fonte: `docs/rules/SECURITY.md`.

- Validar e autorizar no servidor (perfil e propriedade). Esconder um botão não protege.
- SQL sempre parametrizado. Nunca `eval`.
- Escapar o conteúdo do utilizador; em JavaScript preferir `textContent`.
- CSRF em tudo o que altera estado; nunca alterar dados com GET.
- Limitar tentativas de login e tamanho de uploads.
- O repositório é público: sem `.env`, chaves, palavras-passe reais ou dados pessoais.
