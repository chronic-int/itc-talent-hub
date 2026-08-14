# Mapa de Páginas do Front-end

## Estado

Implementado no ramo `feature/frontend` com dados locais fictícios. As rotas Flask desta página são propostas para a futura integração e ainda não existem.

## Fluxo principal

```text
Início -> Registo/Login -> Dashboard -> Perfil -> Projectos
                                      -> Oportunidades -> Candidaturas
                                      -> Mentoria
```

## Inventário

| Página | Público principal | Acção principal | Origem dos dados | Rota Flask futura |
|---|---|---|---|---|
| `pages/index.html` | Público | Criar conta ou explorar talento | `dados-demo.js` | `/` |
| `pages/login.html` | Todos os perfis | Iniciar sessão | Simulação local | `/login` |
| `pages/register.html` | Todos os perfis | Criar conta | Simulação local | `/registo` |
| `pages/dashboard.html` | Estudante | Continuar perfil ou publicar projecto | `dados-demo.js` | `/dashboard` |
| `pages/profile/profile.html` | Estudante | Consultar o perfil e portfólio | `estudanteActual`, `projectos` | `/perfil/<id>` |
| `pages/profile/edit-profile.html` | Estudante | Guardar alterações do perfil | `estudanteActual` | `/perfil/editar` |
| `pages/projects/projects.html` | Comunidade e empresas | Explorar ou publicar projecto | `projectos` | `/projectos` |
| `pages/projects/project-details.html` | Comunidade e empresas | Consultar demonstração e repositório | `projectos` | `/projectos/<id>` |
| `pages/projects/create-project.html` | Estudante autenticado | Publicar projecto | Formulário local | `/projectos/novo` |
| `pages/opportunities/opportunities.html` | Estudante | Explorar oportunidades | `oportunidades` | `/oportunidades` |
| `pages/opportunities/opportunity-details.html` | Estudante | Apresentar candidatura | `oportunidades` | `/oportunidades/<id>` |
| `pages/opportunities/create-opportunity.html` | Empresa autenticada | Publicar oportunidade | Formulário local | `/oportunidades/nova` |
| `pages/opportunities/applications.html` | Estudante e empresa | Acompanhar candidaturas e candidatos | `candidaturas`, `estudantes` | `/candidaturas` |
| `pages/mentorship/mentors.html` | Estudante | Encontrar mentor | `mentores` | `/mentores` |
| `pages/mentorship/mentor-profile.html` | Estudante | Pedir mentoria | `mentores` | `/mentores/<id>` |
| `pages/admin/admin-dashboard.html` | Administrador | Rever conteúdo sinalizado | Valores demonstrativos | `/admin` |

## Componentes partilhados

| Componente | Ficheiro | Utilização |
|---|---|---|
| Navegação pública | `frontend/components/navbar.html` | Páginas públicas e de descoberta |
| Navegação autenticada | `frontend/components/sidebar.html` | Dashboard, perfil, criação, candidaturas e administração |
| Rodapé | `frontend/components/footer.html` | Páginas públicas |
| Cartões | `frontend/components/cards.html` | Projectos, oportunidades e mentores |
| Mensagens breves | Criadas por `main.js` | Sucesso, erro e simulações de acções |

Os fragmentos são carregados com `fetch` a partir do próprio repositório. Por isso, o front-end deve ser aberto através de um servidor HTTP local e não directamente com `file://`.

## Perfis e limites visuais

- O estudante possui dashboard, perfil, projectos, candidaturas e acesso à mentoria.
- A empresa possui o formulário de oportunidade e a vista demonstrativa de candidatos.
- O mentor possui um perfil público e disponibilidade, sem chat.
- O administrador possui somente uma visão de moderação; os controlos não alteram dados.
- As diferenças visuais não constituem controlo de acesso. As permissões reais serão aplicadas no servidor.

## Estados cobertos

- carregamento dos componentes e listas;
- conteúdo normal, hover, foco e activo;
- botões desactivados durante submissões;
- erros de validação junto dos campos;
- confirmações por mensagem breve;
- listas vazias após pesquisa ou filtro;
- candidatura repetida impedida visualmente durante a sessão;
- movimento reduzido respeitado pelo CSS.

## Navegação responsiva

- Até `1080px`: cartões e métricas reduzem o número de colunas.
- Até `900px`: a sidebar torna-se um painel lateral e a navegação pública torna-se expansível.
- Até `720px`: grelhas passam a uma coluna, formulários deixam de comprimir campos e tabelas recebem deslocamento interno.
- Até `480px`: acções passam a ocupar a largura disponível e o dashboard fica numa única coluna.
