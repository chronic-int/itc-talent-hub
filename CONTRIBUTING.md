# Contribuir para o ITC Talent Hub

## Leitura obrigatória

Antes de alterar código ou design, consultar:

- [Regras para agentes](AGENTS.md), quando aplicável;
- [Regras de design](docs/rules/DESIGN.md);
- [Regras de código](docs/rules/CODE_STYLE.md);
- [Regras de segurança](docs/rules/SECURITY.md);
- [Regras de qualidade](docs/rules/QUALITY.md).

Os conceitos de domínio devem usar identificadores em português, sem acentos. Nomes oficiais de APIs, bibliotecas, protocolos e elementos exigidos por frameworks devem ser preservados.

## Princípios

- Trabalhar em alterações pequenas e verificáveis.
- Manter `main` estável.
- Não adicionar credenciais, dados pessoais ou uploads locais.
- Rever o impacto de cada alteração no fluxo principal do MVP.
- Actualizar a documentação quando uma decisão técnica ou funcional mudar.

## Estratégia de ramos

- `main`: versões estáveis e marcos aprovados;
- `develop`: integração contínua do trabalho aprovado;
- `feature/<nome-curto>`: nova funcionalidade;
- `fix/<nome-curto>`: correcção de defeito;
- `docs/<nome-curto>`: alteração exclusivamente documental.

Exemplos:

```text
feature/auth
feature/projects
fix/application-duplicate
docs/database-model
```

Não efectuar desenvolvimento directo em `main`.

## Fluxo de trabalho

1. Actualizar o ramo `develop` local.
2. Criar um ramo curto e descritivo a partir de `develop`.
3. Implementar uma alteração coerente de cada vez.
4. Executar as verificações relevantes.
5. Rever os ficheiros alterados e confirmar que não existem segredos.
6. Criar commits pequenos e claros.
7. Pedir revisão antes de integrar em `develop`.
8. Integrar em `main` apenas marcos estáveis e aprovados.

## Mensagens de commit

Utilizar um prefixo que identifique a natureza da alteração:

```text
feat: adicionar criação de projectos
fix: impedir candidaturas duplicadas
docs: actualizar modelo de dados
test: cobrir login inválido
refactor: separar validação de perfis
chore: preparar estrutura inicial
```

A primeira linha deve ser curta, específica e escrita no infinitivo.

## Revisão

Antes de integrar uma alteração:

- confirmar que o âmbito corresponde ao MVP;
- confirmar que o design segue a identidade branca, azul e azul-escuro;
- verificar estados interactivos, responsividade e acessibilidade;
- confirmar que os identificadores de domínio estão em português;
- verificar permissões por tipo de utilizador quando aplicável;
- verificar os controlos de segurança aplicáveis, incluindo SQL Injection, DoS, CSRF, XSS e Code Injection;
- executar testes relevantes;
- confirmar que a documentação continua correcta;
- verificar `git diff --check`;
- confirmar que `.env`, uploads e outros dados locais não foram adicionados.

## Ficheiros e formatação

- utilizar UTF-8;
- respeitar `.editorconfig` e `.gitattributes`;
- utilizar finais de linha LF, excepto nos ficheiros Windows indicados;
- manter nomes de ficheiros técnicos em inglês, conforme a estrutura aprovada;
- não criar ficheiros vazios sem finalidade.

## Segurança

Se uma credencial for adicionada por engano, não basta removê-la num commit posterior. A equipa deve interromper a integração, invalidar a credencial e limpar o histórico antes da publicação.
