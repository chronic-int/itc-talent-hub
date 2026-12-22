# ITC Talent Hub

Plataforma web de empregabilidade e portfólios digitais para estudantes finalistas e antigos alunos do Instituto de Transportes e Comunicações (ITC), aproximando talentos e empresas.

## Estado do projecto

O front-end demonstrativo é uma aplicação estática em HTML5, CSS3 e JavaScript puro. A navegação distingue os três perfis oficiais — TALENTO, EMPRESA e ADMINISTRADOR — e mantém páginas públicas acessíveis a visitantes sem autenticação. Visitante é um estado não autenticado, não um perfil. As sessões, permissões e alterações de dados são simuladas no navegador; não existe ainda backend, API ou persistência definitiva.

As Fases 1 e 2A estão concluídas e preservadas. A Fase 2A foi aceite após as correcções autorizadas. A actualização documental regista o estado actual; o âmbito da Fase 2B ainda não foi definido nem autorizado.

### Estado e documentos activos

- [Estado oficial do projecto](ESTADO_DO_PROJECTO.md) — fonte de verdade do estado actual;
- [Âmbito funcional](docs/features.md);
- [Mapa de páginas e permissões](docs/frontend-page-map.md);
- [Regras de design e identidade ITC](docs/rules/DESIGN.md);
- [Preparação para a integração futura](docs/frontend-handoff.md);
- [Modelo de dados conceptual futuro](docs/database-model.md);
- [Regras para agentes](AGENTS.md) e [regras do projecto](docs/rules/README.md);
- [Plano da demonstração](docs/presentation.md).

### Registos históricos

Os documentos seguintes preservam propostas, decisões e resultados de fases anteriores. Não são especificações activas; as notas no início de cada plano identificam os pressupostos substituídos.

- [Plano de execução inicial](docs/planos/PLANO_DE_EXECUCAO_INICIAL.md);
- [Plano das regras de design, código e agentes](docs/planos/PLANO_REGRAS_DESIGN_CODIGO_AGENTES.md);
- [Plano prioritário do front-end](docs/planos/PLANO_DESENVOLVIMENTO_FRONTEND.md);
- [Plano de melhoria do front-end — Fase 2](docs/planos/PLANO_MELHORIA_FRONTEND_FASE_2.md);
- [Plano de correcções do front-end — Fase 3](docs/planos/PLANO_CORRECCOES_FRONTEND_FASE_3.md);
- [Plano de implementação CSS e verificação HTML](docs/planos/PLANO_IMPLEMENTACAO_COMPLETA_CSS_E_VERIFICACAO_HTML.md);
- [Plano de organização, testes e design premium](docs/planos/PLANO_ORGANIZACAO_TESTES_DESIGN_PREMIUM.md);
- [Plano de balanceamento de cores e design premium](docs/planos/PLANO_BALANCEAMENTO_CORES_DESIGN_PREMIUM.md);
- [Plano de redesign dos dashboards e da sidebar](docs/planos/PLANO_REDESIGN_PREMIUM_DASHBOARDS_E_SIDEBAR.md);
- [Plano de harmonização dos dashboards](docs/planos/PLANO_SOLUCAO_DESIGN_HARMONIZACAO_DASHBOARDS.md);
- [Plano de melhoria do dashboard administrativo](docs/planos/PLANO_MELHORIA_CSS_DASHBOARD_ADMIN.md);
- [Plano de publicação e integração futura](docs/planos/PLANO_PUBLICACAO_VERCEL_FRONTEND_E_INTEGRACAO_BACKEND.md);
- [Plano de refinamento do design e experiência mobile](docs/planos/PLANO_REFINAMENTO_DESIGN_COMPONENTES_E_EXPERIENCIA_MOBILE_APP.md).

O [plano original do MVP](ITC_Talent_Hub_Plano_MVP_Equipa.pdf) e o [guia de design UI/UX original](docs/references/ITC_Talent_Hub_Guia_Design_UI_UX.md) também são referências históricas. Quando divergirem, prevalecem as decisões activas acima.

## Objectivo

Manter um MVP demonstrativo, estável, acessível e visualmente alinhado com a identidade institucional do ITC, aproximando talentos e empresas sem depender de um backend nesta fase.

## Perfis demonstrativos oficiais

- **TALENTO:** gere o perfil e portfólio, publica projectos, consulta oportunidades e acompanha candidaturas.
- **EMPRESA:** cria o perfil, publica oportunidades e acompanha candidatos e candidaturas.
- **ADMINISTRADOR:** acompanha a plataforma, modera projectos e oportunidades, gere contas sinalizadas e consulta auditoria.

O visitante é qualquer pessoa sem sessão autenticada e pode consultar páginas públicas; não é um perfil ou tipo de conta. O registo demonstrativo está disponível para TALENTO e EMPRESA. O ADMINISTRADOR é uma conta de demonstração e não uma opção de registo público. As opções de acesso rápido no login criam sessões fictícias apenas no navegador.

## Núcleo obrigatório do MVP

- registo, login e logout;
- controlo de sessão e permissões por perfil;
- visualização e edição de perfis;
- publicação e consulta de projectos;
- publicação e consulta de oportunidades;
- candidaturas de talentos a oportunidades;
- áreas de acompanhamento para TALENTO e EMPRESA;
- portfólios públicos para talentos e empresas;
- moderação demonstrativa de projectos e oportunidades, gestão de contas sinalizadas e auditoria;
- interface responsiva.

O fluxo principal previsto é:

```text
Perfil TALENTO -> Projectos -> Oportunidades -> Candidaturas
```

## Tecnologias previstas

- **Front-end:** HTML5, CSS3 e JavaScript puro, sem frameworks ou bibliotecas externas;
- **Back-end futuro:** PHP;
- **Base de dados futura:** MySQL.

O front-end funciona independentemente do futuro backend. PHP e MySQL não estão implementados; esta fase não altera a estrutura da base de dados nem introduz persistência definitiva.

## Regras do projecto

O trabalho futuro deve seguir o [estado oficial do projecto](ESTADO_DO_PROJECTO.md), o âmbito funcional e os documentos activos em [`docs/rules/`](docs/rules/README.md). Os planos em `docs/planos/` são registos históricos e não autorizam trabalho novo por si só.

Agentes e colaboradores automatizados devem também cumprir [`AGENTS.md`](AGENTS.md). A Fase 2B permanece por definir e exige um plano e aprovação próprios.

## Estrutura do repositório

```text
frontend/       Páginas, recursos visuais e componentes do front-end
backend/        Reservado para o futuro backend PHP
database/       Reservado para a futura base de dados
uploads/        Conteúdo local carregado durante o desenvolvimento
tests/          Testes automatizados
docs/           Documentação funcional e técnica
```

As pastas vazias contêm `.gitkeep` apenas para poderem ser acompanhadas pelo Git. Esses marcadores serão removidos quando cada pasta receber conteúdo real.

## Estratégia Git

- `main`: único ramo permanente, estável e publicado automaticamente no GitHub Pages;
- `feature/*`, `fix/*` e `docs/*`: ramos temporários para alterações isoladas, eliminados depois da integração.

Não se deve desenvolver directamente em `main`. As regras completas encontram-se em [CONTRIBUTING.md](CONTRIBUTING.md).

## Execução local do front-end

A partir da raiz do repositório, iniciar o servidor HTTP local:

```powershell
python servidor_frontend.py
```

Depois, abrir `http://127.0.0.1:8765/pages/index.html` ou `http://127.0.0.1:8765/pages/login.html`. O servidor serve a pasta `frontend` no endereço local com `Cache-Control: no-store`. A página inicial tem uma revisão comum nos URLs do CSS e JavaScript específicos para invalidar cópias antigas. Os componentes HTML partilhados são carregados por `fetch`.

As contas utilizam identidades e credenciais exclusivamente demonstrativas. Não guardar palavras-passe reais ou dados privados nos ficheiros do projecto.

## Verificação local

Antes de abrir um Pull Request, executar:

```powershell
node tests/verificar_html_css.js
node tests/verificar_css_componentes.js
node tests/verificar_navegacao_movel.js
Get-ChildItem frontend/assets/js -Filter *.js | ForEach-Object { node --check $_.FullName }
git diff --check
```

Os dois testes adicionais verificam a integridade das variáveis e blocos CSS, as fundações responsivas, os três perfis oficiais e os contratos de acessibilidade da navegação móvel.

## Configuração local futura

O ficheiro `.env.example` contém nomes de variáveis exemplificativos para uma futura aplicação PHP e ligação MySQL, sem credenciais reais.

Não é necessária instalação para o front-end. Nenhum backend é iniciado nesta fase.

## Segurança e privacidade

- nunca adicionar `.env`, chaves, palavras-passe ou dados privados;
- utilizar apenas valores fictícios nos dados de demonstração;
- manter uploads locais fora do controlo de versão;
- validar sempre os ficheiros antes de cada commit.

## Publicação

A demonstração pública está disponível em [https://chronic-int.github.io/itc-talent-hub/](https://chronic-int.github.io/itc-talent-hub/). O workflow `.github/workflows/pages.yml` corre, em cada push para `main`, os três testes estáticos de HTML/CSS, integridade dos componentes e navegação móvel, e só depois publica no GitHub Pages o conteúdo estático de `frontend/`. A raiz redirecciona para `pages/index.html`.

O endereço é público e contém apenas dados fictícios. O GitHub Pages não permite cabeçalhos HTTP próprios, por isso a indexação é bloqueada com `<meta name="robots">` em cada página. O backend PHP, a base de dados MySQL, a autenticação real, os uploads persistentes e o processamento de formulários no servidor continuam inactivos.
