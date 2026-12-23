# Mapa de Páginas do Front-end

## Estado

O front-end é uma demonstração estática em HTML, CSS e JavaScript puro. Visitantes podem consultar o conteúdo público sem autenticação; as áreas privadas são apresentadas de acordo com TALENTO, EMPRESA ou ADMINISTRADOR. A sessão e as permissões são simuladas no navegador.

Visitante é apenas o estado de uma pessoa sem sessão autenticada, não um perfil. O caminho legado `pages/community/public-profile.html` contém uma página de perfil público preservada; não representa feed ou funcionalidade de comunidade.

Quando existe sessão, as páginas funcionais são abertas no `<main>` do dashboard correspondente através de `?area=<nome>`.

## Páginas públicas e partilhadas

| Página | Público | Acção principal |
|---|---|---|
| `pages/index.html` | Todos | Conhecer a plataforma |
| `pages/login.html` | Todos | Iniciar sessão demonstrativa |
| `pages/register.html` | Todos; registo para TALENTO ou EMPRESA | Criar um perfil demonstrativo |
| `pages/projects/projects.html` | Todos | Explorar projectos |
| `pages/projects/project-details.html` | Todos | Consultar um projecto |
| `pages/opportunities/opportunities.html` | Todos | Explorar oportunidades |
| `pages/opportunities/opportunity-details.html` | Todos | Consultar uma oportunidade |
| `pages/community/public-profile.html` | Todos | Consultar portfólio de TALENTO ou perfil público de EMPRESA |
| `pages/community/feed.html` | Os três perfis | Publicar, comentar, votar e guardar publicações |
| `pages/community/member.html` | Os três perfis | Ver o perfil de outro membro (`?area=ver-perfil&tipo=…&id=…`) |

## Área TALENTO

| Página | Acção principal |
|---|---|
| `pages/dashboard.html` | Feed, com as candidaturas e as vagas compatíveis ao lado |
| `pages/profile/profile.html` | Perfil próprio: banner, foto, edição, publicações, projectos e sobre |
| `pages/projects/portfolio.html` | Galeria de projectos: criar, editar e apagar num diálogo, e «Partilhar no feed». Com `?novo=1` abre o diálogo de novo projecto |
| `pages/opportunities/vacancies.html` | Vagas com compatibilidade e candidatura com documentos |
| `pages/profile/edit-profile.html` | Editar o próprio perfil |
| `pages/opportunities/applications.html` | Acompanhar o percurso das candidaturas (Enviada, Análise, Entrevista, Resposta) e retirá-las antes da Resposta |

## Área EMPRESA

| Página | Acção principal |
|---|---|
| `pages/company/company-dashboard.html` | Feed, com as candidaturas recentes ao lado |
| `pages/company/company-profile.html` | Perfil da empresa: banner, logótipo, vagas e sobre |
| `pages/company/candidates.html` | Quadro de candidaturas (arrastar ou setas) e análise com documentos e nota privada |
| `pages/company/talents.html` | Procurar e guardar talentos |
| `pages/opportunities/create-opportunity.html` | Vagas da empresa: publicar, fechar e reabrir, escolher os documentos pedidos |

## Área administrativa

| Página | Acção principal |
|---|---|
| `pages/admin/admin-dashboard.html` | Visão geral: números e actividade recente |
| `pages/admin/suspicious-accounts.html` | Utilizadores: suspender, libertar, reactivar, aprovar ou rejeitar |
| `pages/admin/companies.html` | Aprovar ou suspender empresas |
| `pages/admin/moderation.html` | Conteúdo: ocultar ou restaurar publicações, projectos e vagas |
| `pages/admin/reports.html` | Resolver denúncias |
| `pages/admin/audit-logs.html` | Auditoria filtrada por categoria |
| `pages/admin/access.html` | Sessões activas e limites do administrador |

Todas as decisões do administrador pedem uma justificação, que fica no registo de auditoria. O administrador não vê palavras-passe, documentos de candidatura nem notas privadas das empresas; quando uma empresa abre uma candidatura, a auditoria só regista que houve consulta.

## Permissões demonstrativas

| Área | Visitante | TALENTO | EMPRESA | ADMINISTRADOR |
|---|---:|---:|---:|---:|
| Landing, projectos, oportunidades e perfis públicos | Sim | Sim | Sim | Sim |
| Dashboard e perfil de talento | Não | Sim | Não | Não |
| Criação de projecto e candidaturas pessoais | Não | Sim | Não | Não |
| Dashboard, perfil e candidatos da empresa | Não | Não | Sim | Não |
| Publicação de oportunidade | Não | Não | Sim | Não |
| Administração, moderação, contas e auditoria | Não | Não | Não | Sim |

As permissões no cliente melhoram a demonstração, mas não substituem autorização no servidor.

## Componentes e JavaScript

- `components/navbar.html`: navegação pública e acesso à área da sessão activa;
- `components/sidebar.html`: estrutura comum preenchida por `navigation.js`;
- `components/mobile-navigation.html`: navegação pública e barra de baixo da área autenticada;
- `landing.css` e `landing.js`: página inicial com topo escuro e rede animada, demonstração interactiva de TALENTO e EMPRESA mantida só em memória, e um percurso com quatro paragens (o encontro entre projectos e empresas, o quadro de partidas com filtros, projectos em destaque e os três passos de embarque), última paragem e rodapé;
- `session-demo.js`: autenticação local, sessão, perfil e protecção visual de rotas;
- `rotas-internas.js`: matriz de áreas partilhadas e áreas específicas por perfil;
- `area-autenticada.js`: troca do conteúdo central, histórico, foco, posição de cada separador e compatibilidade das ligações;
- `perfil-publico.js`: campos públicos permitidos e portfólios demonstrativos;
- `painel-ui.js` (`ITCPainel`): registo de vistas, elementos comuns, janelas com foco preso e justificação (no telemóvel, painéis que sobem de baixo e fecham com o botão «voltar»), leitura de imagens limitada (PNG, JPEG, WebP até 5 MB);
- `servicos-comunidade.js` (`ITCComunidade`): regras do feed, perfis, candidaturas com documentos, quadro da empresa e acções do administrador;
- `vistas-comunidade.js`, `vistas-talento.js`, `vistas-empresa.js`, `vistas-admin.js`: o desenho de cada vista. Cada página interior tem `<div class="vista" data-vista="…">` e a vista volta a desenhar-se quando os dados mudam (`dados:alterados`);
- `main.js`: componentes, cartões, mensagens, controlos acessíveis e barra de topo do telemóvel (título, pesquisa e conta);
- `navigation.js`: configuração única dos destinos da sidebar e dos cinco separadores da barra de baixo, com «Mais» só para o administrador.

## Responsividade

- entre `761px` e `1080px`, a sidebar da área autenticada passa a painel lateral;
- até `760px`, nas áreas autenticadas, a sidebar dá lugar a uma barra de baixo com cinco separadores; o administrador tem «Mais» para Empresas, Auditoria, Acessos e Feed (ver `docs/rules/DESIGN.md`);
- até `760px`, a barra de topo mostra o logótipo ou o título da página, a pesquisa, as notificações e a conta, onde fica «Sair»;
- até `760px`, as vistas desenham uma versão própria do feed (compositor em ecrã inteiro, «⋯», comentários em painel) e dos candidatos (uma etapa de cada vez), e voltam a desenhar-se quando a largura passa esse limite;
- os diálogos abrem como painéis que sobem de baixo, com foco preso, `Escape` e o botão «voltar» do telemóvel;
- em telemóvel, tabelas recebem rótulos de campo e os conteúdos adaptam-se à largura disponível;
- a página inicial passa a uma coluna abaixo de 860 px; o menu do telemóvel usa `aria-expanded` e fecha com `Escape` ou ao escolher uma ligação. A demonstração não grava dados nem altera os dados demonstrativos das outras páginas; sem JavaScript, mostra ligações para projectos e oportunidades. «Entrar» leva a `login.html` e as chamadas de registo a `register.html`, com o perfil indicado quando aplicável.
- a revisão dos URLs de `landing.css` e `landing.js` deve avançar em conjunto quando estes ficheiros forem alterados. O canvas utiliza as dimensões do contentor e uma resolução limitada, e a animação pára quando não está visível ou com movimento reduzido.
- o trilho do percurso preenche-se com o scroll; sem JavaScript ou com movimento reduzido aparece completo. O quadro de partidas partilha as oportunidades da demonstração, por isso uma vaga publicada na demonstração aparece no quadro, e «Ver na demonstração» abre essa vaga. No telemóvel, o encontro perde as linhas e mostra os rótulos «Projectos» e «Empresas», e o quadro passa a duas colunas.
