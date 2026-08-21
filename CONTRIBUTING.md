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

- `main`: único ramo permanente, reservado a versões estáveis e marcos aprovados;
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

Não efectuar desenvolvimento, commits, pushes ou merges directos em `main`. Todo o trabalho deve ser integrado através de Pull Request a partir de um ramo temporário.

## Fluxo de trabalho

1. Actualizar `main` local sem introduzir alterações.
2. Criar um ramo curto e descritivo a partir de `main`.
3. Implementar uma alteração coerente de cada vez.
4. Executar as verificações relevantes.
5. Rever os ficheiros alterados e confirmar que não existem segredos.
6. Criar commits pequenos e claros.
7. Publicar o ramo temporário e abrir um Pull Request para `main`.
8. Registar no Pull Request o âmbito, os riscos, as verificações executadas e o impacto em segurança ou privacidade, quando aplicável.
9. Resolver todas as conversas de revisão e obter a aprovação de pelo menos um colaborador diferente do autor.
10. Integrar apenas depois de todas as verificações obrigatórias passarem e de existir autorização explícita para o merge.
11. Eliminar o ramo temporário depois do merge, mantendo `main` como único ramo permanente.

## Regra obrigatória de Pull Request

- nenhum colaborador ou agente pode aprovar o próprio Pull Request;
- o template `.github/pull_request_template.md` é obrigatório e deve reflectir verificações realmente executadas;
- um Pull Request com verificações falhadas ou conversas por resolver não pode ser integrado;
- não é permitido contornar protecções de `main`, mesmo quando a plataforma conceda essa permissão;
- alterações urgentes seguem o mesmo fluxo de ramo, Pull Request, verificação e revisão;
- qualquer excepção exige uma decisão explícita e registada do responsável pelo projecto antes da integração.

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

## Revisão de Pull Request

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
