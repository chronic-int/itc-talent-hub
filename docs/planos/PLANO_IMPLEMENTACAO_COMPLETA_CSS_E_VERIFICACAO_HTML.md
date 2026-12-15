# Plano de Implementação Completa de CSS e Verificação em Todas as Páginas HTML — ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Este plano preserva a implementação visual e as decisões da altura. Referências a perfis ou identidade visual que divirjam das regras actuais estão suplantadas; consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md) e [as regras de design actuais](../rules/DESIGN.md). Não reactivar instruções deste plano sem aprovação específica.

## Estado

**Implementado em 17 de Agosto de 2026, após aprovação do utilizador**

100% do CSS implementado, todas as 46 classes em falta adicionadas e verificadas em todas as 30 páginas e componentes HTML com 0 erros.

---

## 1. Diagnóstico e Auditoria Inicial

Foi realizada uma análise exaustiva a **todas as 30 páginas e componentes HTML** (`frontend/pages/` e `frontend/components/`), bem como aos **4 ficheiros CSS** (`main.css`, `components.css`, `forms.css`, `responsive.css`) e **15 ficheiros JavaScript** do projecto ITC Talent Hub.

### 1.1 Inventário de Ficheiros Analisados

* **Páginas Públicas (8):**
  1. `frontend/pages/index.html` (Landing Page)
  2. `frontend/pages/community/public-profile.html` (Perfil Público)
  3. `frontend/pages/projects/projects.html` (Directório de Projectos)
  4. `frontend/pages/projects/project-details.html` (Detalhes do Projecto)
  5. `frontend/pages/opportunities/opportunities.html` (Directório de Oportunidades)
  6. `frontend/pages/opportunities/opportunity-details.html` (Detalhes da Oportunidade)
  7. `frontend/pages/mentorship/mentors.html` (Directório de Mentores)
  8. `frontend/pages/mentorship/mentor-profile.html` (Perfil Público de Mentor)

* **Páginas de Autenticação (2):**
  9. `frontend/pages/login.html` (Entrar)
  10. `frontend/pages/register.html` (Criar Conta)

* **Dashboards e Áreas Autenticadas (16):**
  11. `frontend/pages/dashboard.html` (Dashboard Estudante)
  12. `frontend/pages/feed.html` (Feed da Comunidade)
  13. `frontend/pages/profile/profile.html` (Perfil do Estudante)
  14. `frontend/pages/profile/edit-profile.html` (Editar Perfil)
  15. `frontend/pages/projects/create-project.html` (Publicar Projecto)
  16. `frontend/pages/opportunities/applications.html` (Minhas Candidaturas)
  17. `frontend/pages/opportunities/create-opportunity.html` (Publicar Oportunidade)
  18. `frontend/pages/company/company-dashboard.html` (Dashboard Empresa)
  19. `frontend/pages/company/company-profile.html` (Perfil da Empresa)
  20. `frontend/pages/company/candidates.html` (Gestão de Candidatos)
  21. `frontend/pages/mentorship/mentor-dashboard.html` (Dashboard Mentor)
  22. `frontend/pages/mentorship/mentorship-requests.html` (Pedidos de Mentoria)
  23. `frontend/pages/admin/admin-dashboard.html` (Dashboard Administrador)
  24. `frontend/pages/admin/moderation.html` (Fila de Moderação)
  25. `frontend/pages/admin/suspicious-accounts.html` (Contas Sinalizadas)
  26. `frontend/pages/admin/audit-logs.html` (Logs e Auditoria)

* **Componentes Reutilizáveis (4):**
  27. `frontend/components/navbar.html`
  28. `frontend/components/sidebar.html`
  29. `frontend/components/footer.html`
  30. `frontend/components/cards.html`

---

## 2. Gaps e Inconsistências de CSS Identificados

A auditoria identificou **46 classes CSS e componentes visuais** utilizados no HTML ou gerados dinamicamente via JS que carecem de estilização completa e dedicada no Design System:

| Categoria | Ficheiros Afectados | Classes / Elementos em Falta | Impacto Visual |
|---|---|---|---|
| **Navegação & Breadcrumbs** | 11 páginas (`public-profile`, `opportunity-details`, `project-details`, `company-profile`, `mentor-profile`, `mentors`, `projects`, `opportunities`, `create-project`, `create-opportunity`, `edit-profile`) | `.breadcrumbs` | Navegação estrutural sem espaçamento, contraste e hover padronizados nos temas claro e escuro |
| **Listas de Actividade & Timelines** | `admin-dashboard`, `dashboard`, `company-dashboard`, `mentor-dashboard`, `profile` | `.lista-actividade`, `.item-actividade`, `.item-actividade__icone` | Entradas de actividade recente desformatadas ou com alinhamento genérico |
| **Métricas, Progresso & Gráficos** | `admin-dashboard`, `mentor-dashboard` | `.barra-progresso`, `.barra-progresso__valor`, `.barra-progresso__valor--96`, `.grafico-actividade`, `.progresso-mentor` | Barras de SLA e gráfico de actividade semanal sem dimensões, cores e animações fluidas |
| **Páginas de Detalhes & Artigos** | `project-details`, `opportunity-details`, `company-profile`, `mentor-profile` | `.painel--artigo`, `.detalhe-conteudo`, `.texto-artigo`, `.resumo-chave`, `.nota-demonstracao`, `.lista-definicao`, `.empresa-marca--grande`, `.autor-miniatura--grande` | Artigos com tipografia não polida, metadados sem estrutura de grelha limpa e notas de aviso sem card refinado |
| **Perfil Público & Comunidade** | `public-profile.html` | `.perfil-publico-pagina`, `.perfil-publico__identidade`, `.perfil-publico__bio`, `.perfil-publico__actividade`, `.seccao__cabecalho--linha`, `.grelha-cartoes--tres`, `.conteudo-principal`, `.seccao--primeira` | Falta da classe `pagina-publica` no `<body>` e blocos de bio/contribuições sem acabamento *Obsidian Dark* |
| **Perfil de Mentor no Contexto Público** | `mentor-profile.html` | `.perfil-cabecalho--mentor` | Header de mentor que herdava fundo branco de dashboard sobre o fundo escuro da página pública (efeito zebra proibido) |
| **Feed & Sugestões Laterais** | `feed.html` | `.feed-destaque`, `.lista-sugestoes` | Card de oportunidade em destaque e lista de sugestões de conexões sem estilos de cartões refinados |
| **Tabelas sem Espaçamento Duplo** | `audit-logs.html`, `suspicious-accounts.html`, `candidates.html` | `.painel__corpo--sem-padding`, `.tabela--auditoria` | Tabelas embutidas com margens internas redundantes |
| **Cartões e Variações de Logótipo** | `cards.html`, `sidebar.html`, `index.html`, `applications.html` | `.cartao-projecto`, `.marca--compacta`, `.estado-vazio--compacto`, `.preview-produto__saudacao` | Ajustes de proporção, selos de saudação e estados vazios compactos |
| **Estados Dinâmicos JS & Notificações** | `area-autenticada.js`, `mentorship.js`, `main.js` | `.app-conteudo--vista`, `.app-conteudo--a-carregar`, `.cartao-pedido`, `.toast--tipo`, `.revelado`, `.interface-carregando`, `.erro-componentes` | Transições suaves de páginas SPA, cards de pedidos de mentoria e feedback de toasts |

---

## 3. Plano de Implementação

### 3.1 Fase 1: Padronização e Enriquecimento do Design System CSS

* **Em `frontend/assets/css/components.css`**:
  * Implementar componente `.breadcrumbs` adaptativo (fundo escuro com links em `#64748B` / `#FFFFFF` e fundo claro com links em `#475569` / `#0F172A`).
  * Implementar `.lista-actividade` e `.item-actividade` com avatar/ícone circular, alinhamento flexível, tipografia hierárquica e estados de hover discretos.
  * Implementar `.barra-progresso` e `.barra-progresso__valor` com gradiente Laranja/Azul e transição suave.
  * Implementar `.grafico-actividade` com barras estilizadas e etiquetas dos dias da semana.
  * Implementar `.resumo-chave`, `.nota-demonstracao` e `.lista-definicao` para todas as páginas de detalhe e painéis laterais.
  * Implementar `.cartao-pedido` para o fluxo de pedidos de mentoria.
  * Implementar `.feed-destaque` e `.lista-sugestoes` para o painel lateral do feed.
  * Implementar `.painel__corpo--sem-padding` para que as tabelas fiquem perfeitamente alinhadas com as bordas dos cartões.
  * Implementar variante `.perfil-cabecalho--mentor` adaptada ao tema escuro (*Obsidian Tech Dark*).
  * Implementar `.empresa-marca--grande` (64x64px com tipografia de destaque) e `.autor-miniatura--grande`.
  * Implementar utilitários `.estado-vazio--compacto`, `.texto-artigo`, `.texto-secundario`, `.sem-margem`, `.texto-pequeno`.

* **Em `frontend/assets/css/main.css`**:
  * Adicionar `.marca--compacta` com proporções optimizadas para cabeçalhos e sidebars compactas.
  * Implementar estilos para `.perfil-publico-pagina`, `.perfil-publico__identidade`, `.perfil-publico__apreciacao`, `.perfil-publico__grelha`, `.perfil-publico__bio`, `.perfil-publico__actividade`.
  * Implementar estados de transição SPA `.app-conteudo--vista` e `.app-conteudo--a-carregar`.
  * Implementar classes de feedback e toasts `.toast--sucesso`, `.toast--erro`, `.toast--aviso`, `.toast--info`.

* **Em `frontend/assets/css/responsive.css`**:
  * Adicionar media queries para as novas classes (`.perfil-publico__cabecalho`, `.feed-destaque`, `.grafico-actividade`, `.lista-actividade`).

### 3.2 Fase 2: Harmonização das Páginas HTML

* Adicionar `class="pagina-publica"` ao `<body>` de `frontend/pages/community/public-profile.html`.
* Garantir inclusão correta dos 4 ficheiros CSS na ordem padrão (`main.css` -> `components.css` -> `forms.css` -> `responsive.css`) em todas as 26 páginas.
* Substituir caracteres Unicode soltos nas métricas do dashboard administrativo e dashboard do estudante por marcação semântica com ícones SVG ou pills de status.

### 3.3 Fase 3: Verificação e Validação Automatizada

* Executar script de validação de cobertura CSS em todos os 30 ficheiros HTML e 15 ficheiros JS.
* Garantir 0 classes ausentes ou não estilizadas no projecto.
* Verificar alinhamento visual, contraste, ausência de efeito zebra e cumprimento estrito de `docs/rules/DESIGN.md`.
* Actualizar o estado deste documento para **Implementado**.

---

## 4. Critérios de Aceitação

1. [x] Todas as 30 páginas e componentes HTML possuem ligação aos 4 ficheiros CSS e utilizam tokens do Design System.
2. [x] Zero classes CSS órfãs ou não definidas em todas as páginas HTML e templates dinâmicos de JavaScript.
3. [x] Cumprimento integral de `docs/rules/DESIGN.md`: Cores 60-30-10, Obsidian Tech Dark na área pública, Clean Workspace nos dashboards, 10% Laranja exclusivo para conversão e foco.
4. [x] Sem efeito zebra em nenhuma página pública ou dashboard.
5. [x] Total responsividade em ecrãs móveis (≤ 900px, ≤ 600px) e desktops (≥ 1080px).
6. [x] Relatório de verificação automatizada (`tests/verificar_html_css.js`) com 100% de sucesso (30/30 aprovados).
