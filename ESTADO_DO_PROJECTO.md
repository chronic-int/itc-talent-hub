# Estado do Projecto — ITC Talent Hub

## Estado oficial actual — 14 de Dezembro de 2026

Este é o documento oficial do estado actual do ITC Talent Hub. As decisões funcionais vigentes também estão resumidas em `docs/features.md`; planos e referências históricas não substituem este estado.

### Decisões de produto actuais

- Os únicos perfis autenticados são **TALENTO**, **EMPRESA** e **ADMINISTRADOR**.
- **Visitante** designa apenas uma pessoa sem autenticação; não é um perfil ou tipo de conta.
- Mentor, Auditor, Super Administrador e Administrador Operacional não são perfis do âmbito actual.
- A mentoria não faz parte do produto actual. O feed da comunidade voltou ao âmbito com o plano dos dashboards: é a página inicial do talento e da empresa e uma área do administrador.
- A auditoria continua a ser uma funcionalidade administrativa demonstrativa; não existe um perfil Auditor.
- As páginas públicas continuam acessíveis sem autenticação.

### Estado técnico actual

- O front-end é independente e utiliza exclusivamente HTML5, CSS3 e JavaScript puro, sem frameworks ou bibliotecas externas.
- O futuro backend está definido como PHP e MySQL; ainda não existe integração, API, autenticação no servidor ou persistência definitiva.
- As sessões, permissões e alterações de dados permanecem demonstrativas no navegador.
- A estrutura da base de dados não foi implementada nem alterada.
- A identidade visual actual é institucional: azul e preto amostrados do logótipo oficial, com superfícies claras, conforme `docs/rules/DESIGN.md`.

### Fases e estado de autorização

- **Fase 1:** alinhamento dos perfis, navegação e funcionalidades concluído; as áreas de feed e mentoria foram removidas.
- **Fase 2A:** actualização da identidade visual aceite. As correcções autorizadas de contraste e pesquisa de candidaturas foram aplicadas e verificadas.
- **Fase actual:** reconciliação documental e actualização pontual autorizada da página inicial, com composição azul e branca, prévia interactiva e navegação responsiva. Em curso no ramo `feature/landing-demo-interactiva`: nova página inicial com demonstração interactiva de TALENTO e EMPRESA, a rever antes do merge. O âmbito funcional dos três perfis e a identidade das restantes páginas mantêm-se.
- **Dashboards (ramo `feature/dashboards`):** a Fase 1 (base comum) está no commit `204c93d`. As Fases 2 a 5 do plano dos dashboards foram implementadas sem commit, à espera de revisão: feed, perfis, galeria, vagas e candidaturas com documentos para o talento; vagas, quadro, análise e talentos para a empresa; visão geral, utilizadores, empresas, conteúdo, denúncias, auditoria e acessos para o administrador. Os dados demonstrativos passaram à versão 3 (`itcTalentHubDadosV3`), por isso os dados antigos do navegador são substituídos.
- **Fase 2B:** ainda não tem âmbito aprovado ou definição documental. Não foi iniciada; exige um plano específico e aprovação antes de qualquer implementação.

### Fontes activas

- `README.md`: índice e resumo do projecto;
- `docs/features.md`: âmbito funcional;
- `docs/frontend-page-map.md`: páginas, áreas e permissões;
- `docs/rules/DESIGN.md`: identidade visual e regras de design;
- `docs/frontend-handoff.md`: limites e preparação da futura integração;
- `docs/database-model.md`: modelo conceptual futuro, não um esquema aprovado.

Os documentos em `docs/planos/` e `docs/references/`, bem como o PDF original do MVP, são registos históricos. O conteúdo histórico foi preservado abaixo; quando divergir das decisões actuais desta secção, prevalece esta secção.

## Registo histórico — fotografia de 21 de Agosto de 2026

> O conteúdo seguinte descreve o estado e as decisões registados naquela data. Mantém-se como histórico e não representa os perfis, funcionalidades, identidade ou fase actuais.

<details>
<summary>Consultar o registo histórico completo</summary>

## Ponto de controlo

- **Data:** 21 de Agosto de 2026
- **Ramo estável publicado:** `main`
- **Marco estável:** `v0.1` no commit `4e15f1f`
- **Front-end inicial:** commit `1cb294e`, integrado em `develop` por `5745f12`
- **Estado:** front-end demonstrativo, refinamento mobile e nova landing implementados, verificados e publicados no GitHub Pages
- **Configuração da publicação:** commit `7aab5b3`
- **Publicação remota:** [demonstração pública no GitHub Pages](https://chronic-int.github.io/itc-talent-hub/); a publicação na Vercel deixou de estar disponível
- **Remoto Git:** `origin` em `https://github.com/chronic-int/itc-talent-hub.git`

## Resultado actual

O front-end possui 26 páginas navegáveis, quatro perfis demonstrativos e uma sessão local estável na mesma aba. Cada perfil mantém o respectivo dashboard-base enquanto o conteúdo central muda através de áreas internas:

```text
Login por perfil
  Estudante -> Dashboard pessoal -> Feed -> Projectos -> Oportunidades -> Candidaturas -> Mentoria
  Empresa   -> Dashboard da empresa -> Feed -> Oportunidades -> Candidatos
  Mentor    -> Dashboard de mentoria -> Feed -> Projectos -> Pedidos recebidos
  Admin     -> Visão geral -> Moderação -> Contas sinalizadas -> Auditoria
```

## Trabalho concluído no ramo de refinamento mobile

- nova landing premium com conceito artístico próprio, «Mapa de Trajectos do Talento», sem imagens de banco nem aspecto genérico de template;
- hero editorial assimétrico, percurso visual, faixa de movimento e hierarquia distinta para cada grupo de destaques;
- componente comum `mobile-navigation.html`, montado automaticamente nas páginas públicas e autenticadas, excepto autenticação focada;
- barra inferior pública e quatro matrizes autenticadas para Estudante, Empresa, Mentor e Administrador;
- folha «Mais» com destinos secundários, identidade da sessão, término da sessão, `Escape`, controlo e retorno de foco;
- topbar móvel reduzida a título contextual e avatar, aproximando o painel de uma aplicação profissional;
- áreas seguras, espaço inferior, toasts e alvos tácteis adaptados;
- filtros de feed e tabs com deslocamento horizontal controlado;
- eliminação das referências CSS indefinidas `--azul-noite`, `--linha` e `--texto-suave`;
- correcção do excesso horizontal de painéis do dashboard em smartphone;
- novos testes `verificar_css_componentes.js` e `verificar_navegacao_movel.js`.

Estas alterações são publicadas no GitHub Pages a partir de `main`, depois das verificações obrigatórias do workflow `.github/workflows/pages.yml`.

## Publicação no GitHub Pages

- **URL:** [https://chronic-int.github.io/itc-talent-hub/](https://chronic-int.github.io/itc-talent-hub/)
- **Origem:** workflow `.github/workflows/pages.yml`, executado em cada push para `main` ou manualmente
- **Verificações:** os três testes em `tests/` correm antes da publicação; se falharem, nada é publicado
- **Conteúdo servido:** apenas `frontend/`, com a raiz a redireccionar para `pages/index.html`
- **Indexação:** bloqueada por `<meta name="robots" content="noindex, nofollow">` em todas as páginas. O `robots.txt` de `frontend/` não tem efeito, porque o Pages só o lê na raiz do domínio
- **Limitação:** o GitHub Pages não permite cabeçalhos HTTP próprios, por isso os cabeçalhos de segurança da Vercel (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) deixaram de ser enviados. Aceitável para uma demonstração só com dados fictícios; a rever quando houver backend

## Publicação demonstrativa na Vercel (registo histórico)

> Desactivada. Em Dezembro de 2026 o endereço passou a responder `DEPLOYMENT_NOT_FOUND`; a publicação passou para o GitHub Pages e o `vercel.json` foi retirado.

- **URL de produção:** [https://itc-talent-hub.vercel.app](https://itc-talent-hub.vercel.app)
- **Ambiente:** Production, plano Hobby, ligado ao ramo `main` do repositório privado `chronic-int/itc-talent-hub`
- **Conteúdo servido:** apenas `frontend/`, com redireccionamento temporário de `/` para `/pages/index.html`
- **Dados:** exclusivamente fictícios e processados no navegador
- **Acesso convidado:** quatro opções de entrada rápida para Estudante, Empresa, Mentor e Administrador
- **Integrações inactivas:** backend PHP, MySQL, autenticação real, API, emails e uploads persistentes
- **Indexação:** bloqueada por `robots.txt` e pelo cabeçalho `X-Robots-Tag`

A Deployment é pública para fins de demonstração. O aviso visível na página inicial identifica o ambiente como demonstração do front-end. As variáveis exemplificativas de `.env.example` não foram adicionadas ao projecto Vercel.

## Trabalho concluído no acesso rápido à demonstração

- quatro cartões de entrada no lado direito da página de login, sem apresentação de emails ou palavras-passe;
- criação imediata da sessão fictícia correspondente, com encaminhamento para o painel próprio de cada perfil;
- manutenção do formulário de credenciais como alternativa;
- nomes acessíveis, foco visível, estado de carregamento e mensagens de falha;
- grelha de duas colunas em tablet e computador e uma coluna em smartphone;
- aviso explícito de que os dados são fictícios e não são guardados num servidor.

## Trabalho concluído na Melhoria Estrutural e Visual do Dashboard Administrativo

- **Restabelecimento da Grelha Base de Métricas:**
  - Adicionada a regra base `display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px;` a `.grelha-metricas` em `components.css`, corrigindo o empilhamento indevido de cartões em desktop.
- **Isolamento CSS Administrativo (`admin.css`):**
  - Criação do ficheiro dedicado `frontend/assets/css/admin.css`, carregado exclusivamente nas quatro páginas administrativas (`admin-dashboard.html`, `moderation.html`, `suspicious-accounts.html` e `audit-logs.html`) sob o escopo `.app-conteudo--admin` e `.pagina-admin`;
  - Prevenção de regressões ou poluição de cascata nos dashboards de estudante, empresa e mentor.
- **Harmonização das 4 Áreas Administrativas:**
  - **Visão Geral:** Quatro colunas compactas, destaque prioritário semântico para "Para rever" (`.metrica--prioridade`), fila de moderação e limites em duas colunas na primeira dobra a 1440px, gráfico semanal com barras proporcionais e dias (Seg-Dom) acessíveis;
  - **Moderação de Conteúdo:** Cartões sem corte indevido de autor, botões de acção diferenciados ("Ocultar", "Remover", "Restaurar") e sincronização de `aria-pressed` nos filtros;
  - **Contas Sinalizadas:** Nota de limites administrativos estruturada em lista legível, acções semânticas de precaução, perigo e recuperação;
  - **Logs e Auditoria:** Células separadas para acção, alvo e alteração de estado (`.admin-log__accao-alvo`, `.admin-log__alteracao`), eliminando texto concatenado, data formatada em PT-PT e imutabilidade assegurada.
- **Acessibilidade e Foco:**
  - Eliminação do contorno agressivo no título focado programaticamente pela SPA (`h1[tabindex="-1"]:focus { outline: none; }`), preservando `:focus-visible` em todos os controlos interactivos reais;
  - Verificação de 100% de conformidade com `tests/verificar_html_css.js`.

## Trabalho concluído no Redesign dos Dashboards, Alinhamento da Sidebar e Correcção de Cliques

- **Alinhamento e Modernização da Sidebar:**
  - Substituição de todos os glifos de texto por ícones vectoriais SVG nativos, perfeitamente centrados (18x18px) para todas as categorias de navegação (Feed, Dashboard, Perfil, Projectos, Oportunidades, Candidaturas, Mentoria, Administração, Moderação, Contas, Auditoria);
  - Aplicação estrita da classe `.sidebar__item` a todos os links gerados por `navigation.js`;
  - Rótulos de grupo (`.sidebar__rotulo`) em caixa alta refinada (`0.68rem`, `letter-spacing: 0.08em`, `#64748B`);
  - Item activo destacado com barra lateral de 3px em Laranja `#FF5E14`, fundo translúcido e texto branco cristalino;
  - Cartão de utilizador no rodapé alinhado com botão de logout iluminado.
- **Card de Perfil de Assinatura (`.perfil-cabecalho`):**
  - Redesign do cabeçalho de perfil em cartão fechado `#FFFFFF` com borda `#E2E8F0` e sombra leve;
  - Avatar de 96px com anel de gradiente suave e badge de disponibilidade ("Disponível para estágio");
  - Metadados organizados em pills discretas (Curso, Ano, Localização) e tags de competências neutras;
  - Botão "Editar perfil" perfeitamente posicionado.
- **Blindagem e Defesa de Cliques na Navegação SPA:**
  - Protecção de *event listeners* contra elementos ausentes (`optional chaining`) em `projects.js`, `opportunities.js`, `mentorship.js`, `company.js`, `admin.js` e `area-autenticada.js`;
  - Mapeamento completo dos 4 dashboards principais em `rotas-internas.js`, assegurando transições instantâneas sem recargas completas da página.

## Trabalho concluído no Plano de Design de Assinatura, Harmonização e Testes

- centralização de todos os ficheiros de planeamento no directório dedicado `docs/planos/`;
- validação da matriz de 12 Casos de Uso (UC-01 a UC-12) com 100% de aprovação estática e funcional;
- eliminação total do "efeito zebra" (cortes abruptos de contraste e cabeçalhos brancos em páginas escuras);
- definição estrita de **2 contextos 100% coesos**:
  - **Contexto Público (Obsidian Tech Dark):** fundo contínuo `#060913`, cabeçalhos integrados com gradiente, cartões escuros com elevação suave, filtros integrados e botões de acção principal em Laranja `#FF5E14` com iluminação sutil (*glow*);
  - **Contexto Autenticado (Clean Professional Workspace):** fundo anti-fadiga `#F8FAFC`, sidebar fixa em Azul-Noite `#080E1A` com indicador activo em Laranja, cartões brancos puros `#FFFFFF` e tipografia nítida `#0F172A`;
- aplicação rigorosa da **Regra dos 10% de Laranja** (reservado a CTAs, foco e selecção activa; tags e secundários neutros);
- actualização das directrizes em `docs/rules/DESIGN.md` com proibição explícita de faixas desconexas e poluição visual;
- total consistência responsiva em telemóvel, tablet, portátil e ecrã largo.

## Trabalho concluído na Fase 3

- dashboard-base persistente para estudante, empresa, mentor e administrador;
- navegação de projectos, oportunidades, mentoria, feed, detalhes e formulários dentro do mesmo painel;
- histórico interno com `pushState`, `popstate`, foco no título e última área autorizada;
- página inicial, navbar, rodapé e chamadas principais conscientes da sessão activa;
- logout com limpeza das chaves da aplicação, `location.replace()` e nova validação em `pageshow`;
- bloqueio do painel restaurado pelo botão “Voltar” depois do logout;
- revelação automática de cartões inseridos dinamicamente;
- comentários com nome, iniciais, função e perfil público do autor autenticado;
- perfil público somente de leitura para estudantes, empresas, mentores e instituição;
- apreciações demonstrativas de perfis, sem seguidores ou mensagens privadas;
- acções de criação ocultadas quando não pertencem ao perfil autenticado.

## Trabalho concluído na Fase 2

- quatro contas demonstrativas com credenciais distintas e rotas iniciais próprias;
- login exacto, mensagem genérica para credenciais inválidas e sessão em `sessionStorage`;
- sidebar gerada por perfil, sem funções administrativas para estudante, empresa ou mentor;
- redireccionamento de acesso indevido sem terminar a sessão;
- feed profissional do ITC com filtros, apreciações, guardados, comentários, partilha de ligação e publicação local;
- área principal e painéis mais claros, mantendo a sidebar em azul-noite;
- dashboard, perfil e candidatos próprios da empresa;
- dashboard e pedidos recebidos próprios do mentor;
- administração isolada, com moderação de conteúdo e controlo de acesso de contas suspeitas;
- ocultação, remoção e restauração de conteúdo mediante justificação;
- suspensão, banimento e reactivação demonstrativos;
- página de logs e auditoria somente para leitura;
- separação entre candidaturas do estudante e candidatos da empresa;
- tabelas, feed e navegação adaptados a telemóvel, tablet, portátil e ecrã largo.

## Limites administrativos preservados

O administrador não dispõe de funções para:

- consultar ou alterar palavras-passe;
- alterar email, telefone ou contactos privados;
- entrar como outro utilizador;
- editar conteúdo como se fosse o autor;
- apagar definitivamente uma conta;
- editar ou apagar logs de auditoria.

## Verificações executadas

| Verificação | Resultado |
|---|---|
| HTML e classes CSS desta entrega | 31 ficheiros, 507 classes, sem falhas |
| Integridade dos componentes CSS | 6 ficheiros, 70 variáveis, sem referências indefinidas |
| Contrato da navegação móvel | Quatro perfis e estado público aprovados |
| Sintaxe JavaScript desta entrega | 15 ficheiros aprovados por `node --check` |
| Referências locais desta entrega | 323 referências, nenhuma em falta |
| Dashboard a `320px` e `390px` | Sem excesso horizontal inesperado |
| Folha «Mais» do Estudante | Abertura, conteúdo, estado expandido e identidade aprovados |
| Nova landing em desktop e `390px` | Hierarquia, CTA e composição visual aprovadas localmente |
| Sintaxe dos ficheiros JavaScript | Aprovada |
| Ligações e recursos locais das 26 páginas | Aprovados |
| Identificadores HTML duplicados | Nenhum |
| Login inválido e quatro logins por perfil | Aprovados |
| Menus e rotas iniciais por perfil | Aprovados |
| Acesso directo não autorizado com sessão preservada | Aprovado |
| Filtros e interacções do feed | Aprovados |
| Filtro de candidatos e pedidos de mentoria | Aprovados |
| Remoção e restauração de conteúdo | Aprovadas |
| Banimento, recusa de login e reactivação | Aprovados |
| Registo das acções na auditoria | Aprovado |
| Consola nas rotas ensaiadas | Sem erros |
| `390 × 844`, `768 × 1024`, `1024 × 768`, `1440 × 900` | Sem rolagem horizontal inesperada |
| Painel persistente por perfil | Aprovado para estudante, empresa, mentor e administrador |
| Projectos e oportunidades dinâmicos | 8 e 6 cartões apresentados, respectivamente |
| Deployment de produção na Vercel | Concluída a partir de `main` |
| Redireccionamento `/` para `/pages/index.html` | `307`, seguido de `200` |
| Páginas HTML na Deployment | 30 de 30 com resposta `200` |
| Login demonstrativo remoto | Aprovado para o perfil de estudante |
| Consola da Deployment nas rotas ensaiadas | Sem erros ou avisos |
| Cabeçalhos de segurança e bloqueio de indexação | Presentes |
| Formato remoto `390 × 844` | Sem rolagem horizontal inesperada |
| Quatro entradas rápidas da página de login | Estudante, Empresa, Mentor e Administrador encaminhados correctamente |
| Login rápido em `390 × 844`, `768 × 1024`, `1024 × 768` e `1440 × 900` | Sem corte ou rolagem horizontal inesperada |
| Página inicial com sessão | Apenas “Minha área”; chamadas e rodapé adaptados |
| Comentário com identidade da sessão | Aprovado |
| Perfil público e apreciação | Aprovados |
| Logout seguido de “Voltar” | Login mantido e painel não exposto |

Durante o QA, o controlo de logout foi tornado independente do carregamento assíncrono da sidebar e as tabelas administrativas receberam rótulos móveis explícitos.

## Segurança e limites desta demonstração

Os dados são inteiramente fictícios. A sessão, as permissões, a moderação e os logs no navegador são demonstrações e podem ser alterados por quem controla o cliente. A futura versão PHP deverá repetir no servidor todas as validações e autorizações, utilizar CSRF, consultas parametrizadas no MySQL, limites de pedidos, tratamento seguro de saída e auditoria protegida contra alteração.

Não existem ainda autenticação no servidor, MySQL, API, upload real ou persistência duradoura.

## Estado Git

- `main` contém o histórico consolidado do marco `v0.1`, do front-end demonstrativo, das Fases 2 e 3 e do redesign premium;
- os antigos ramos `develop`, `feature/frontend` e `feature/frontend-perfis-feed` foram integrados e removidos;
- `origin` aponta para o repositório privado `chronic-int/itc-talent-hub`;
- apenas o ramo `main` está publicado no GitHub.

## Próximo ponto de controlo

Preparar a integração do backend PHP e da persistência MySQL em fase futura, mantendo `main` estável e seguindo a estratégia de ramos definida em `CONTRIBUTING.md` para novo desenvolvimento.

</details>
