# Estado do Projecto - ITC Talent Hub

## Ponto de controlo

- **Data:** 14 de Agosto de 2026
- **Estado:** marco Git `v0.1` e execução prioritária do front-end aprovados
- **Código funcional:** ainda não iniciado

Este relatório regista a fundação aprovada do repositório e a autorização para iniciar o front-end. A publicação remota continua separada e não foi autorizada.

## 1. Trabalho concluído

### Auditoria inicial

- Confirmado o repositório local na pasta `Kendol Team - ITC HUB TALENT`.
- Confirmado o ramo `main`.
- Confirmada a ausência de commits, etiquetas e remotos.
- Confirmado que `user.name` e `user.email` estão configurados no Git, sem alterar a configuração global.
- Não foram encontrados segredos ou credenciais no conteúdo inicial.
- Registado o SHA-256 do PDF original para controlo de integridade.

### Estrutura criada

```text
frontend/
  pages/
    profile/
    projects/
    opportunities/
    mentorship/
    admin/
  assets/
    css/
    js/
    images/
  components/

backend/
  routes/
  models/
  services/
  utils/

database/
uploads/
  profiles/
  projects/
tests/
docs/
```

As pastas ainda vazias contêm apenas `.gitkeep`. Não foram criados ficheiros Python, HTML, CSS, JavaScript ou SQL.

### Documentação criada

- `README.md`: apresentação do projecto, âmbito, perfis, tecnologias previstas, estrutura, segurança e estratégia Git.
- `CONTRIBUTING.md`: regras de ramos, commits, revisão, integração, formatação e segurança.
- `docs/features.md`: núcleo obrigatório, funcionalidades secundárias, elementos fora do MVP e fluxo de aceitação.
- `docs/database-model.md`: modelo conceptual, relações, regras mínimas e decisões pendentes.
- `docs/presentation.md`: história, sequência, dados mínimos e preparação da demonstração.
- `PLANO_DE_EXECUCAO_INICIAL.md`: plano aprovado e respectivos pontos de controlo.
- `PLANO_REGRAS_DESIGN_CODIGO_AGENTES.md`: plano aprovado para o contrato documental do projecto.
- `PLANO_DESENVOLVIMENTO_FRONTEND.md`: execução prioritária do front-end, ainda a aguardar aprovação específica.

### Regras do projecto criadas

- `AGENTS.md`: regras operacionais para agentes e colaboradores automatizados.
- `docs/rules/README.md`: índice, obrigatoriedade e precedência das regras.
- `docs/rules/DESIGN.md`: identidade branca, azul e azul-escuro, interacção, responsividade e acessibilidade.
- `docs/rules/CODE_STYLE.md`: Clean Code humano e identificadores de domínio em português.
- `docs/rules/SECURITY.md`: controlos proporcionais contra SQL Injection, DoS, CSRF, XSS e Code Injection.
- `docs/rules/QUALITY.md`: critérios bloqueadores e Definition of Done.

### Referências preservadas

- `docs/references/ITC_Talent_Hub_Guia_Design_UI_UX.md`: cópia exacta do guia fornecido.
- `docs/references/ui-ux-visual-reference.png`: cópia exacta da imagem fornecida.

As referências ficaram dentro do repositório para evitar dependência da pasta de transferências ou de um caminho temporário. O design deve adaptar a linguagem visual à identidade azul do ITC Talent Hub, sem copiar literalmente a referência.

### Preparação Git criada

- `.gitignore`: exclui ambientes locais, segredos, caches, bases locais, temporários, dependências e uploads privados.
- `.gitattributes`: normaliza ficheiros de texto e identifica PDFs e outros formatos binários.
- `.editorconfig`: define UTF-8, indentação e finais de linha consistentes.
- `.env.example`: documenta apenas variáveis previstas e valores de exemplo.
- Estratégia documentada para `main`, `develop` e `feature/*`.

## 2. Resultados das verificações

| Verificação | Resultado |
|---|---|
| Ramo principal | `main` |
| Identidade Git | Configurada |
| Remoto Git | Nenhum |
| Commits | Nenhum |
| Etiquetas | Nenhuma |
| Ficheiros de código funcional | 0 |
| Ficheiros de texto inválidos em UTF-8 | 0 |
| Ficheiros de texto com CR/CRLF inesperado | 0 |
| Ficheiros UTF-8 com BOM | 0 |
| Espaços finais detectados | 0 |
| Assinaturas comuns de segredos detectadas | 0 |
| Valores sensíveis em `.env.example` | Apenas marcadores de substituição |
| Ligações locais do `README.md` | Válidas |
| Regras de `.gitignore` testadas | Aprovadas |
| Regras de `.gitattributes` testadas | Aprovadas |
| Ligações Markdown locais | 0 ligações quebradas |
| Cobertura de SQL Injection, DoS, CSRF, XSS e Code Injection | Confirmada |
| Integridade do guia UI/UX | Cópia idêntica à origem |
| Integridade da imagem de referência | Cópia idêntica à origem |
| SHA-256 do PDF | `C7EB8C5C924073A1C47EA7C59716377CF5BCF548F993459768EA037148D5EFB8` |
| SHA-256 do guia UI/UX | `EB96207E2EA4CEFE926258F65FF915E6E87B93868929C6306DC2D89253CFEB23` |
| SHA-256 da imagem de referência | `D150F4E3B3F04A2DFBD5D15845A8E49A4D461B124C1534941DC32B06ACCE2B1A` |

O SHA-256 final do PDF coincide com o valor registado antes das alterações. O documento original não foi modificado.

Os hashes das duas referências internas coincidem com os respectivos ficheiros de origem.

## 3. Estado do marco Git `v0.1`

- O primeiro commit foi criado com a mensagem `chore: preparar estrutura inicial do projecto`.
- A estrutura inicial foi marcada com a etiqueta anotada `v0.1`.
- O ramo `main` permanece a base estável.
- O ramo `develop` foi criado para integração.
- O ramo `feature/frontend` foi criado para executar o plano aprovado.
- Não existe remoto configurado.
- Não foi efectuada qualquer publicação ou envio externo.

## 4. Decisões ainda pendentes

Para o front-end:

1. confirmar o logótipo oficial e respectivas permissões;
2. confirmar fotografias e imagens de demonstração;
3. seleccionar fonte e ícones locais;
4. confirmar conteúdos institucionais finais.

Até essas decisões existirem, serão utilizadas uma marca textual própria, ilustrações CSS e alternativas tipográficas locais, sem depender da Internet.

Antes de uma publicação remota, ainda devem ser confirmados:

1. **Destino:** GitHub ou outro serviço Git.
2. **Nome remoto:** nome final a utilizar no serviço de alojamento.
3. **Visibilidade:** repositório público ou privado.
4. **Licença:** necessária para definir claramente as condições de reutilização se o repositório for público.
5. **Organização ou conta:** proprietário remoto do repositório.

## 5. Execução prioritária do front-end

O front-end foi aprovado como primeira prioridade. A sequência activa é:

1. mapa de páginas, navegação, conteúdo e estados;
2. sistema visual e componentes globais;
3. landing page, autenticação visual, dashboard e perfil;
4. projectos, oportunidades, candidaturas e mentoria;
5. responsividade, acessibilidade e QA;
6. documentação para integração;
7. apresentação do ponto de controlo antes de integrar o ramo.

## 6. Trabalho ainda não efectuado

- o front-end ainda não foi implementado;
- não foram instaladas dependências;
- não foi criado o esquema MySQL;
- não foi iniciado o back-end;
- não foi configurado um remoto;
- não foi publicado conteúdo;
- o PDF original não foi alterado.

## 7. Próximo ponto de controlo

Apresentar o front-end navegável, os testes visuais e a documentação de integração antes de criar o commit da funcionalidade ou integrar `feature/frontend` em `develop`.
