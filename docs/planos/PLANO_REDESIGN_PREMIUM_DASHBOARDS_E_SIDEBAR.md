# Plano de Redesign Premium dos Dashboards, Alinhamento da Sidebar e Correção de Navegação — ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Este plano preserva o redesign aprovado na altura. As referências à quantidade de perfis, a funcionalidades removidas e à identidade visual anterior estão suplantadas. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md) e [as regras de design actuais](../rules/DESIGN.md).

## Estado

**Implementado em 16 de Agosto de 2026, após aprovação do utilizador.**

O redesign dos dashboards, o alinhamento da sidebar, os ícones vectoriais e a defesa da navegação interna foram aplicados aos quatro perfis demonstrativos.

---

## 1. Diagnóstico dos Problemas Identificados

Com base na imagem fornecida e na inspeção do código, identificámos as seguintes falhas críticas:

### 1.1 Sidebar Desalinhada ("Meio Torta")
* **Falta de Classes e Alinhamento:** O ficheiro `navigation.js` criava links `<a>` sem a classe `.sidebar__item`, herdando espaçamentos genéricos e desalinhando o indicador activo à esquerda.
* **Ícones em Caracteres Unicode Quebrados:** O uso de caracteres como `◫`, `⌂`, `○`, `◇`, `□`, `✓`, `◎` causava renderização inconsistente no Windows (ex.: `|||Feed`, `OPerfil`, `⧠Oportunidades`), com larguras diferentes que desalinhavam o texto.
* **Solução:** Substituir todos os caracteres por **ícones vectoriais SVG nativos e perfeitamente centralizados**, garantindo grelha de 20x20px fixa para cada ícone e alinhamento vertical milimétrico.

### 1.2 Layout do Perfil e Dashboards Genéricos e Vazio
* **Cabeçalho de Perfil Desestruturado (`.perfil-cabecalho`):** Os elementos (avatar, nome, curso, tags e botão "Editar perfil") flutuavam soltos num fundo branco sem card, sem banner de capa e sem hierarquia.
* **Solução:** Criar um **Card de Perfil de Assinatura**:
  * Banner superior suave com gradiente tecnológico;
  * Avatar destacado com anel de foco e badge de disponibilidade ("Disponível para estágio");
  * Metadados organizados em pills discretas (Curso, Ano, Localização);
  * Grid de competências com tags refinadas e botão "Editar perfil" perfeitamente posicionado.

### 1.3 Falhas de Interacção ao Clicar em Algumas Áreas
* **Erros não tratados em scripts JS:** Alguns ficheiros (`projects.js`, `mentorship.js`, `opportunities.js`) tentavam adicionar `addEventListener` a elementos que não existiam na vista actual (ex.: inputs de pesquisa ausentes na listagem de resumo), lançando exceções `TypeError` que interrompiam a execução do JavaScript e bloqueavam os cliques subsequentes.
* **Solução:** Adicionar *optional chaining* e verificações defensivas rigorosas em todos os ficheiros de script, garantindo que a navegação SPA nunca seja interrompida por elementos ausentes.

---

## 2. Nova Arquitetura Visual dos Dashboards (Design de Assinatura)

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                               ESTRUTURA DO DASHBOARD                                │
├────────────────────────┬─────────────────────────────────────────────────────────────┤
│ SIDEBAR (Midnight Navy)│ ÁREA DE TRABALHO (Off-White #F8FAFC & Cards Brancos #FFFFFF) │
│                        ├─────────────────────────────────────────────────────────────┤
│ • Logo ITC Talent Hub  │ TOPBAR: Pesquisa com Ícone SVG + CTA "Publicar" + Avatar    │
│                        ├─────────────────────────────────────────────────────────────┤
│ • Categorias em Caixa  │ GREETING BANNER / PERFIL HEADER CARD                        │
│   Alta (0.68rem)       │ • Avatar com anel de gradiente + Status pulse               │
│ • Ícones SVG Nítidos   │ • Nome, Curso, Ano, Localização em pills                    │
│ • Barra Laranja de     │ • Ações principais alinhadas                                │
│   Item Activo          ├─────────────────────────────────────────────────────────────┤
│ • Card de Utilizador   │ GRELHA DE MÉTRICAS 4-COL                                    │
│   no Rodapé            │ • [Perfil 84%] [Projectos 02] [Candidaturas 03] [Mentoria]  │
│                        ├─────────────────────────────────────────────────────────────┤
│                        │ GRELHA PRINCIPAL                                            │
│                        │ • Painel de Actividade Recente / Portfólio                  │
│                        │ • Barra Lateral de Próximos Passos e Ligações               │
└────────────────────────┴─────────────────────────────────────────────────────────────┘
```

---

## 3. Detalhes das Melhorias Propostas

### 3.1 Sidebar Impecável e Perfeitamente Alinhada
* **Ícones SVG Nativos:**
  * **Feed:** Ícone de grelha/actividade;
  * **Dashboard:** Ícone de casa/painel;
  * **Perfil:** Ícone de utilizador com contorno fino;
  * **Projectos:** Ícone de pasta/código;
  * **Oportunidades:** Ícone de maleta/vagas;
  * **Candidaturas:** Ícone de lista com checkmark;
  * **Mentoria:** Ícone de bússola/orientação;
  * **Administração / Moderação / Auditoria:** Ícones de escudo, bandeira e histórico.
* **Tipografia e Espaçamento:**
  * Títulos de grupo (`.sidebar__rotulo`) com `font-size: 0.68rem`, `font-weight: 700`, `letter-spacing: 0.08em`, `color: #64748B`, `text-transform: uppercase`.
  * Itens de navegação com altura mínima de 44px, cantos arredondados (10px), espaçamento de 12px entre ícone e texto, e transição suave no hover (`#101A2E`).
  * Item activo com barra lateral laranja de 3px, fundo em gradiente navy translúcido e texto branco cristalino.
* **Perfil do Utilizador no Rodapé:**
  * Card com borda sutil `rgba(255, 255, 255, 0.08)`, iniciais com gradiente laranja/navy, nome do utilizador em branco, cargo em cinza suave e botão de logout em hover iluminado.

### 3.2 Topbar e Barra de Pesquisa do Dashboard
* Campo de pesquisa integrado com ícone de lupa SVG centralizado, cantos suaves (10px), fundo `#F8FAFC` que transiciona para `#FFFFFF` com foco em Laranja (`#FF5E14`).
* Botão rápido "Publicar projecto" / "Nova oportunidade" estilizado como botão primário compacto ou secundário refinado.

### 3.3 Cabeçalho de Perfil (`.perfil-cabecalho`)
* Card estruturado com borda `#E2E8F0` e fundo branco `#FFFFFF`.
* Foto/Avatar com tamanho de 96px, borda dupla e sombra de profundidade.
* Tag de status verde com ponto de pulsação (`Disponível para estágio`).
* Bloco de informações com metadados alinhados e tags de competências limpas em cinza neutro.
* Botão "Editar perfil" integrado no canto superior direito do card.

### 3.4 Correção Integral dos Cliques e Navegação SPA
* Defesa contra valores nulos em `projects.js`, `opportunities.js`, `mentorship.js`, `company.js`, `admin.js` e `profile.js`.
* Atualização de `rotas-internas.js` para garantir que todos os links de ações (ex.: `Editar perfil`, `Novo projecto`, `Publicar vaga`, `Ver todas as candidaturas`) sejam capturados e resolvidos sem recarregamentos indesejados.

---

## 4. Ficheiros a Alterar

1. [frontend/assets/js/navigation.js](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/js/navigation.js) — Inclusão de ícones SVG e classe `.sidebar__item`.
2. [frontend/assets/css/main.css](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/css/main.css) — Estilização do `.perfil-cabecalho`, layout dos dashboards e alinhamento da sidebar.
3. [frontend/assets/css/components.css](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/css/components.css) — Refinamento dos cards de métricas, painéis e itens de actividade.
4. [frontend/assets/js/projects.js](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/js/projects.js), [mentorship.js](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/js/mentorship.js), [opportunities.js](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/js/opportunities.js), [area-autenticada.js](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/frontend/assets/js/area-autenticada.js) — Correcção defensiva contra erros de clique.
5. [ESTADO_DO_PROJECTO.md](file:///d:/ITC/Kendol%20Team%20-%20ITC%20HUB%20TALENT/ESTADO_DO_PROJECTO.md) — Registo das melhorias.

---

## 5. Resultado da Execução

> [!IMPORTANT]
> **Plano aprovado e implementado.** Os dashboards e a sidebar adoptam agora o sistema visual premium e a navegação interna prevista.
