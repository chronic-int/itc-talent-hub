# ITC Talent Hub

Plataforma profissional interna para a comunidade do Instituto de Transporte e Comunicação (ITC). O projecto pretende reunir perfis de estudantes, projectos, oportunidades profissionais, candidaturas e mentoria num único ambiente.

## Estado do projecto

O marco estrutural `v0.1` está concluído e o front-end demonstrativo, incluindo as Fases 2 e 3, encontra-se integrado em `main` e publicado na Vercel. A versão actual inclui quatro perfis demonstrativos, painel persistente por perfil, feed profissional, perfis públicos, áreas próprias de empresa e mentor, moderação e auditoria. A autenticação e as permissões continuam a ser simulações do cliente; a persistência, base de dados e autorização real ainda não foram implementadas.

O P0 de conclusão funcional dos dashboards está implementado e validado localmente no ramo `codex/dashboard-p0`, ainda sem Pull Request, integração em `main` ou publicação. Os testes automáticos, HTTP e interactivos passam. A pré-visualização Vercel permanece para revisão no Pull Request e o P1 foi autorizado para desenvolvimento num ramo separado.

O marco B0 do back-end foi fechado no commit `a24caa1`. O B1 e o endurecimento estão implementados no ramo `codex/backend-database`, com 15 tabelas de domínio, duas migrações reversíveis aplicadas ao Aiven e autenticação HTTP protegida por sessão opaca, CSRF e limitação persistente. A entrada da API para uma Preview Vercel está preparada, mas estas alterações ainda aguardam commit, Pull Request e configuração segura das variáveis Preview. O front-end publicado continua demonstrativo e não consome a API real.

Consulte:

- [Plano de execução inicial](docs/planos/PLANO_DE_EXECUCAO_INICIAL.md)
- [Plano das regras do projecto](docs/planos/PLANO_REGRAS_DESIGN_CODIGO_AGENTES.md)
- [Plano prioritário do front-end](docs/planos/PLANO_DESENVOLVIMENTO_FRONTEND.md)
- [Plano de melhoria do front-end — Fase 2](docs/planos/PLANO_MELHORIA_FRONTEND_FASE_2.md)
- [Plano de correcções do front-end — Fase 3](docs/planos/PLANO_CORRECCOES_FRONTEND_FASE_3.md)
- [Plano de organização, testes e design premium](docs/planos/PLANO_ORGANIZACAO_TESTES_DESIGN_PREMIUM.md)
- [Plano de balanceamento de cores e design premium](docs/planos/PLANO_BALANCEAMENTO_CORES_DESIGN_PREMIUM.md)
- [Plano de redesign premium dos dashboards e da sidebar](docs/planos/PLANO_REDESIGN_PREMIUM_DASHBOARDS_E_SIDEBAR.md)
- [Plano de publicação do front-end na Vercel e integração futura do back-end](docs/planos/PLANO_PUBLICACAO_VERCEL_FRONTEND_E_INTEGRACAO_BACKEND.md)
- [Plano de refinamento do design, componentes e experiência mobile app](docs/planos/PLANO_REFINAMENTO_DESIGN_COMPONENTES_E_EXPERIENCIA_MOBILE_APP.md)
- [Plano de expansão da identidade «Mapa de Trajectos» para todo o site](docs/planos/PLANO_EXPANSAO_IDENTIDADE_MAPA_TRAJECTOS_TODO_SITE.md)
- [Plano de conclusão dos dashboards funcionais e preparação para Aiven](docs/planos/PLANO_CONCLUSAO_DASHBOARDS_FUNCIONAIS_PROTEGIDOS_E_PREPARACAO_AIVEN.md)
- [Plano de desenvolvimento do back-end Flask e integração com Aiven MySQL](docs/planos/PLANO_DESENVOLVIMENTO_BACKEND_FLASK_AIVEN.md)
- [Arquitectura do back-end](docs/arquitectura-backend.md)
- [Estado actual do projecto](ESTADO_DO_PROJECTO.md)
- [Regras para agentes](AGENTS.md)
- [Regras de design, código, segurança e qualidade](docs/rules/README.md)
- [Âmbito funcional](docs/features.md)
- [Modelo de dados previsto](docs/database-model.md)
- [Plano da demonstração](docs/presentation.md)
- [Plano original do MVP](ITC_Talent_Hub_Plano_MVP_Equipa.pdf)
- [Mapa de páginas do front-end](docs/frontend-page-map.md)
- [Preparação para integração](docs/frontend-handoff.md)

## Objectivo

Entregar um MVP pequeno, integrado, estável e visualmente profissional para a feira do ITC, prevista para Setembro de 2026. O prazo indicado no plano é de três semanas para uma equipa de três membros.

## Perfis demonstrativos

- **Estudante:** cria e edita o perfil, publica projectos, consulta oportunidades, apresenta candidaturas e encontra mentores.
- **Empresa:** cria o perfil, publica oportunidades e acompanha candidatos e candidaturas.
- **Mentor ou antigo estudante:** apresenta experiência, competências, disponibilidade e contacto profissional.
- **Administrador:** acompanha a plataforma, modera conteúdo público, controla o acesso de contas suspeitas e consulta auditoria, sem alterar credenciais ou dados privados.

Na demonstração pública, a página de login apresenta quatro opções de entrada rápida. Um convidado pode explorar imediatamente o sistema como Estudante, Empresa, Mentor ou Administrador, sem introduzir credenciais. Estas opções criam apenas uma sessão demonstrativa no navegador e não enviam dados a um servidor.

## Núcleo obrigatório do MVP

- registo, login e logout;
- controlo de sessão e permissões por perfil;
- visualização e edição de perfis;
- publicação e consulta de projectos;
- publicação e consulta de oportunidades;
- candidaturas de estudantes a oportunidades;
- áreas de acompanhamento para estudante e empresa;
- directório e perfil de mentores;
- interface responsiva.

O fluxo principal previsto é:

```text
Perfil -> Projectos -> Oportunidades -> Candidaturas -> Mentoria
```

## Tecnologias previstas

- **Front-end:** HTML5, CSS3 e JavaScript;
- **Back-end:** Python com Flask;
- **Base de dados:** MySQL Server;
- **Administração da base de dados:** MySQL Workbench.

O front-end utiliza actualmente apenas HTML, CSS e JavaScript, sem dependências externas. Flask possui modelos, migrações e o núcleo real de autenticação; a integração funcional das vistas e dos quatro perfis com a API entra no B2.

## Regras do projecto

O trabalho futuro deve seguir os documentos em [`docs/rules/`](docs/rules/README.md). Estes definem a identidade visual, Clean Code com identificadores de domínio em português, segurança proporcional ao MVP e critérios de conclusão.

Agentes e colaboradores automatizados devem também cumprir [`AGENTS.md`](AGENTS.md). O front-end será a primeira fase de desenvolvimento, depois de o respectivo plano e o marco Git inicial serem aprovados.

## Estrutura do repositório

```text
frontend/       Páginas, recursos visuais e componentes do front-end
backend/        Rotas, modelos, serviços e utilitários do back-end
database/       Esquema, dados de demonstração e consultas SQL
uploads/        Conteúdo local carregado durante o desenvolvimento
tests/          Testes automatizados
docs/           Documentação funcional e técnica
```

As pastas vazias contêm `.gitkeep` apenas para poderem ser acompanhadas pelo Git. Esses marcadores serão removidos quando cada pasta receber conteúdo real.

## Estratégia Git

- `main`: único ramo permanente, estável e publicado automaticamente na Vercel;
- `feature/*`, `fix/*` e `docs/*`: ramos temporários para alterações isoladas, eliminados depois da integração.

Não se deve desenvolver directamente em `main`. As regras completas encontram-se em [CONTRIBUTING.md](CONTRIBUTING.md).

## Execução local do front-end

A partir da pasta `frontend`, iniciar um servidor HTTP local:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Depois, abrir `http://127.0.0.1:8765/pages/index.html` ou `http://127.0.0.1:8765/pages/login.html`. O servidor local é necessário porque os componentes HTML partilhados são carregados por `fetch`.

As quatro contas utilizam identidades e credenciais exclusivamente demonstrativas. As palavras-passe não são registadas na documentação do repositório; devem ser partilhadas directamente no ponto de controlo de testes.

## Execução local do back-end

As instruções de criação do ambiente, configuração, arranque e testes encontram-se em [`backend/README.md`](backend/README.md). A rota `/api/v1/saude` não depende da base de dados; `/api/v1/pronto` confirma a ligação MySQL sem expor detalhes da falha.

## Verificação local

Antes de abrir um Pull Request, executar:

```powershell
node tests/verificar_html_css.js
node tests/verificar_css_componentes.js
node tests/verificar_navegacao_movel.js
node tests/verificar_identidade_global.js
node tests/verificar_dashboards_p0.js
Get-ChildItem frontend/assets/js -Filter *.js | ForEach-Object { node --check $_.FullName }
git diff --check
```

Os testes adicionais verificam a integridade das variáveis e blocos CSS, as fundações responsivas, a matriz dos quatro perfis, os contratos de acessibilidade da navegação móvel, a identidade «Mapa de Trajectos» e os resumos funcionais P0 dos quatro dashboards.

## Configuração local futura

O ficheiro `.env.example` documenta variáveis previstas, sem conter credenciais reais. Quando a aplicação for criada, cada membro deverá copiar esse modelo para `.env` e preencher apenas valores locais. O ficheiro `.env` está excluído do Git.

Não é necessária instalação para o front-end. A aplicação Flask utiliza as variáveis documentadas em `.env.example`; os testes do back-end usam SQLite descartável e não exigem MySQL nem Aiven.

## Segurança e privacidade

- nunca adicionar `.env`, chaves, palavras-passe ou dados privados;
- utilizar apenas valores fictícios nos dados de demonstração;
- manter uploads locais fora do controlo de versão;
- validar sempre os ficheiros antes de cada commit.

## Publicação

A demonstração pública está disponível em [https://itc-talent-hub.vercel.app](https://itc-talent-hub.vercel.app). A Vercel publica o conteúdo estático de `frontend/` a partir de `main` e executa cinco testes estáticos antes de cada Deployment. No ramo de back-end, a configuração prepara adicionalmente `/api/v1/*` como Flask Function para validação isolada em Preview.

O repositório permanece privado no GitHub em [`chronic-int/itc-talent-hub`](https://github.com/chronic-int/itc-talent-hub), com `main` como único ramo permanente. O endereço de Production continua público e contém apenas dados fictícios. A API Flask e a base Aiven permanecem fora da Production até a Preview, as variáveis secretas e os fluxos B2 serem aprovados. Uploads persistentes ainda não estão implementados. Ainda não foi seleccionada uma licença.
