# Mapa de Páginas do Front-end

## Estado

Implementado e integrado em `main` com dados locais fictícios, controlo demonstrativo por perfil e painel persistente. As rotas Flask continuam propostas para integração futura.

Quando existe sessão, as páginas funcionais são abertas no `<main>` do dashboard correspondente através de `?area=<nome>`. As páginas anteriores permanecem como entradas públicas ou rotas de compatibilidade e encaminham o utilizador autenticado para a vista interna equivalente.

## Páginas públicas e partilhadas

| Página | Público | Acção principal |
|---|---|---|
| `pages/index.html` | Todos | Conhecer a plataforma |
| `pages/login.html` | Todos | Escolher um dos quatro perfis de entrada rápida ou utilizar credenciais demonstrativas |
| `pages/register.html` | Estudante, empresa e mentor | Criar um perfil temporário |
| `pages/privacy.html` | Todos | Consultar a política de privacidade e analytics da demonstração |
| `pages/feed.html` | Quatro perfis autenticados | Acompanhar e publicar actividade profissional |
| `pages/projects/projects.html` | Comunidade | Explorar projectos |
| `pages/projects/project-details.html` | Comunidade | Consultar um projecto |
| `pages/opportunities/opportunities.html` | Comunidade | Explorar oportunidades |
| `pages/opportunities/opportunity-details.html` | Comunidade | Consultar uma oportunidade |
| `pages/mentorship/mentors.html` | Comunidade | Encontrar mentores |
| `pages/mentorship/mentor-profile.html` | Comunidade | Consultar um mentor |
| `pages/community/public-profile.html` | Todos; apreciação exige sessão | Consultar informação pública de estudante, empresa, mentor ou instituição |

## Área do estudante

| Página | Acção principal |
|---|---|
| `pages/dashboard.html` | Acompanhar perfil, projectos e carreira |
| `pages/profile/profile.html` | Consultar o perfil e portfólio |
| `pages/profile/edit-profile.html` | Editar o próprio perfil |
| `pages/projects/create-project.html` | Publicar um projecto |
| `pages/opportunities/applications.html` | Acompanhar as próprias candidaturas |

## Área da empresa

| Página | Acção principal |
|---|---|
| `pages/company/company-dashboard.html` | Acompanhar recrutamento e oportunidades |
| `pages/company/company-profile.html` | Consultar a apresentação pública da empresa |
| `pages/company/candidates.html` | Filtrar e avaliar candidatos |
| `pages/opportunities/create-opportunity.html` | Publicar uma oportunidade |

## Área do mentor

| Página | Acção principal |
|---|---|
| `pages/mentorship/mentor-dashboard.html` | Acompanhar sessões e projectos |
| `pages/mentorship/mentorship-requests.html` | Aceitar ou recusar pedidos recebidos |

## Área administrativa

| Página | Acção principal |
|---|---|
| `pages/admin/admin-dashboard.html` | Consultar o estado geral e atalhos de segurança |
| `pages/admin/moderation.html` | Ocultar, remover ou restaurar conteúdo com motivo |
| `pages/admin/suspicious-accounts.html` | Suspender, banir ou reactivar acessos |
| `pages/admin/audit-logs.html` | Consultar o histórico imutável da demonstração |

## Permissões demonstrativas

| Área | Estudante | Empresa | Mentor | Administrador |
|---|---:|---:|---:|---:|
| Feed | Sim | Sim | Sim | Sim |
| Dashboard e perfil de estudante | Sim | Não | Não | Não |
| Criação de projecto | Sim | Não | Não | Não |
| Candidaturas pessoais | Sim | Não | Não | Não |
| Dashboard, perfil e candidatos da empresa | Não | Sim | Não | Não |
| Publicação de oportunidade | Não | Sim | Não | Não |
| Dashboard e pedidos de mentor | Não | Não | Sim | Não |
| Moderação, contas sinalizadas e auditoria | Não | Não | Não | Sim |
| Perfis públicos somente de leitura | Sim | Sim | Sim | Sim |

As permissões no cliente melhoram a demonstração, mas não substituem autorização no servidor.

## Componentes e JavaScript

- `components/navbar.html`: navegação pública e acesso à área da sessão activa;
- `components/sidebar.html`: estrutura comum preenchida por `navigation.js`;
- `session-demo.js`: autenticação local, sessão, perfil e protecção visual de rotas;
- `rotas-internas.js`: matriz de áreas partilhadas e áreas específicas por perfil;
- `area-autenticada.js`: troca do conteúdo central, histórico, foco e compatibilidade das ligações;
- `feed.js`: renderização e interacções locais do feed;
- `perfil-publico.js`: campos públicos permitidos, contribuições e apreciação demonstrativa;
- `company.js`: dashboard e candidatos da empresa;
- `mentorship.js`: directório, perfil, dashboard e pedidos de mentoria;
- `admin.js`: moderação, contas sinalizadas e auditoria;
- `main.js`: componentes, cartões, mensagens e comportamento transversal.
- `analytics.js`: activação de visualizações agregadas apenas no domínio de Production, com normalização da URL.

## Responsividade

- até `900px`, a sidebar passa a painel lateral;
- até `720px`, grelhas e painéis passam a uma coluna;
- em telemóvel, tabelas recebem rótulos de campo e o feed mantém uma única coluna;
- a coluna contextual do feed passa para depois das publicações;
- foram ensaiadas as dimensões `390 × 844`, `768 × 1024`, `1024 × 768` e `1440 × 900`.
