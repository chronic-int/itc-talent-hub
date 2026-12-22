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

## Área TALENTO

| Página | Acção principal |
|---|---|
| `pages/dashboard.html` | Acompanhar perfil, projectos e carreira |
| `pages/profile/profile.html` | Consultar o perfil e portfólio |
| `pages/profile/edit-profile.html` | Editar o próprio perfil |
| `pages/projects/create-project.html` | Publicar um projecto |
| `pages/opportunities/applications.html` | Acompanhar as próprias candidaturas |

## Área EMPRESA

| Página | Acção principal |
|---|---|
| `pages/company/company-dashboard.html` | Acompanhar recrutamento e oportunidades |
| `pages/company/company-profile.html` | Consultar a apresentação pública da empresa |
| `pages/company/candidates.html` | Filtrar e avaliar candidatos |
| `pages/opportunities/create-opportunity.html` | Publicar uma oportunidade |

## Área administrativa

| Página | Acção principal |
|---|---|
| `pages/admin/admin-dashboard.html` | Consultar o estado geral e atalhos de segurança |
| `pages/admin/moderation.html` | Ocultar, remover ou restaurar projectos e oportunidades |
| `pages/admin/suspicious-accounts.html` | Suspender, banir ou reactivar acessos |
| `pages/admin/audit-logs.html` | Consultar o histórico imutável da demonstração |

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
- `components/mobile-navigation.html`: navegação pública, menus por perfil e folha móvel «Mais»;
- `landing.css` e `landing.js`: página inicial com topo escuro e rede animada, demonstração interactiva de TALENTO e EMPRESA mantida só em memória, e um percurso com quatro paragens (o encontro entre projectos e empresas, o quadro de partidas com filtros, projectos em destaque e os três passos de embarque), última paragem e rodapé;
- `session-demo.js`: autenticação local, sessão, perfil e protecção visual de rotas;
- `rotas-internas.js`: matriz de áreas partilhadas e áreas específicas por perfil;
- `area-autenticada.js`: troca do conteúdo central, histórico, foco e compatibilidade das ligações;
- `perfil-publico.js`: campos públicos permitidos e portfólios demonstrativos;
- `company.js`: dashboard e candidatos da empresa;
- `admin.js`: moderação, contas sinalizadas e auditoria;
- `main.js`: componentes, cartões, mensagens e controlos acessíveis;
- `navigation.js`: configuração única dos destinos da sidebar, barra inferior, folha «Mais» e título contextual.

## Responsividade

- entre `721px` e `900px`, a sidebar passa a painel lateral;
- em telemóveis, a sidebar deixa de ser a navegação principal e os destinos são agrupados na navegação móvel e na folha «Mais»;
- nas áreas autenticadas, o cabeçalho móvel apresenta o contexto actual e o avatar;
- os destinos secundários abrem numa folha «Mais» com controlo de foco e `Escape`;
- em telemóvel, tabelas recebem rótulos de campo e os conteúdos adaptam-se à largura disponível;
- a página inicial passa a uma coluna abaixo de 860 px; o menu do telemóvel usa `aria-expanded` e fecha com `Escape` ou ao escolher uma ligação. A demonstração não grava dados nem altera os dados demonstrativos das outras páginas; sem JavaScript, mostra ligações para projectos e oportunidades. «Entrar» leva a `login.html` e as chamadas de registo a `register.html`, com o perfil indicado quando aplicável.
- a revisão dos URLs de `landing.css` e `landing.js` deve avançar em conjunto quando estes ficheiros forem alterados. O canvas utiliza as dimensões do contentor e uma resolução limitada, e a animação pára quando não está visível ou com movimento reduzido.
- o trilho do percurso preenche-se com o scroll; sem JavaScript ou com movimento reduzido aparece completo. O quadro de partidas partilha as oportunidades da demonstração, por isso uma vaga publicada na demonstração aparece no quadro, e «Ver na demonstração» abre essa vaga. No telemóvel, o encontro perde as linhas e mostra os rótulos «Projectos» e «Empresas», e o quadro passa a duas colunas.
