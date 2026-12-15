# Proposta de Solução: Harmonização Visual e Resolução de Conflitos de Design nos Dashboards e Vistas Internas — ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Esta proposta preserva o diagnóstico e as decisões visuais da altura. Referências à paleta, ao feed ou a quatro perfis estão suplantadas. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md) e [as regras de design actuais](../rules/DESIGN.md).

## Estado

**Implementado e verificado em 17 de Agosto de 2026.**

## 1. Resumo Executivo e Objectivo

Esta proposta detalha a solução puramente visual e arquitectural para resolver os problemas de contraste, filtros ilegíveis e sobreposição de temas identificados nas áreas administrativas e nas vistas carregadas dentro do painel autenticado.

O documento não contém código pré-renderizado nem blocos de código executável, focando-se estritamente no diagnóstico, nos princípios de design aplicáveis e nas soluções conceituais.

---

## 2. Diagnóstico Detalhado dos Problemas Identificados

### 2.1 Problema 1: Botão de Filtro Activo com Texto Invisível (Área de Moderação)
* **Comportamento Observado:** Na barra de filtros da moderação, o primeiro botão activo ("Todos") apresenta um contorno laranja sobre um rectângulo vazio, com o texto completamente invisível (branco sobre fundo branco/transparente). Os outros botões utilizam cinzento escuro sem ligação com o design system.
* **Causa do Problema:** Falta de estilização coordenada para botões de filtro no contexto claro. A classe activa alterou a cor do texto para uma tonalidade clara sem preencher o fundo com uma cor de contraste suficiente, tornando o rótulo ilegível.
* **Impacto:** O administrador não consegue identificar qual é a categoria activa nem ler a opção selecionada.

### 2.2 Problema 2: Conflito de Temas e Texto Escuro sobre Fundo Preto (Projectos e Oportunidades)
* **Comportamento Observado:** Ao abrir as secções de "Projectos" ou "Oportunidades" dentro da área autenticada:
  1. Surge uma caixa preta isolada no topo da página, quebrando a harmonia do espaço de trabalho claro.
  2. O título principal e a descrição aparecem em azul-marinho escuro sobre fundo preto, tornando o texto praticamente ilegível por falta de contraste.
  3. A navegação estrutural ("Início / Projectos") fica com baixo contraste.
  4. Os cartões de projectos abaixo apresentam uma divisão estranha, com o topo preto e a base branca.
* **Causa do Problema:** Conflito de herança entre os dois contextos da plataforma (Público Escuro vs Autenticado Claro). Quando a navegação SPA carrega o conteúdo de uma página desenhada originalmente para o portal público dentro do painel autenticado, o cabeçalho escuro herda a cor de texto escura do tema da aplicação, resultando em preto sobre preto.
* **Impacto:** Experiência visual degradada, quebra da continuidade de navegação e violação severa de acessibilidade e legibilidade.

### 2.3 Problema 3: Inconsistência nos Restantes Dashboards e Vistas Internas
* **Comportamento Observado:** Este mesmo fenómeno de herança inadequada e quebra de contraste manifesta-se quando qualquer perfil autenticado (Administrador, Estudante, Empresa ou Mentor) navega para páginas transversais como feed, detalhes de projectos ou listagens de oportunidades.
* **Impacto:** Falta de identidade coesa e sensação de interface inacabada.

---

## 3. Princípios e Regras de Design Aplicáveis

Para resolver estes problemas em definitivo, serão aplicadas as regras oficiais do projecto:

1. **Separação Clara dos Dois Contextos:**
   * **Contexto Público (Portal Externo):** Tema contínuo escuro (Obsidian Tech Dark), títulos em branco puro, textos secundários em cinzento claro e acentos em laranja de assinatura.
   * **Contexto Autenticado (Espaço de Trabalho):** Tema claro profissional e anti-fadiga, sidebar fixa em azul-noite, fundo contínuo claro, títulos em azul-escuro com excelente contraste e cartões brancos com bordas sutis.

2. **Regra de Ouro do Contraste:**
   * Qualquer elemento com fundo escuro terá obrigatoriamente tipografia em branco ou cinzento de alto contraste, sem excepções ou heranças acidentais.
   * Qualquer elemento com fundo claro terá tipografia escura de alta legibilidade.

3. **Regra dos 10% de Laranja:**
   * O laranja vibrante é reservado estritamente para estados activos, indicadores de foco, alertas prioritários e chamadas de acção principal, nunca como cor de fundo de leitura ou elemento dominante.

---

## 4. Soluções Propostas por Área

### 4.1 Solução para os Filtros e Controlos Interactivos
* **Botão Activo:** O botão selecionado terá preenchimento sólido em azul-noite com texto em branco cristalino e uma linha sutil em laranja na base ou borda de foco.
* **Botões Inactivos:** Fundo neutro suave com texto em azul-escuro legível e borda discreta, mudando suavemente de tom ao passar o rato (hover).
* **Consistência:** Este mesmo padrão de filtros em pílula será partilhado uniformemente por Moderação, Feed, Projectos, Oportunidades e Mentoria.

### 4.2 Solução para o Cabeçalho de Páginas Carregadas no Painel Autenticado
* **Harmonização Contextual:**
  * Quando o utilizador está dentro do painel autenticado (qualquer perfil), as páginas como Projectos e Oportunidades carregarão com um cabeçalho integrado no espaço de trabalho claro (fundo claro contínuo, título em azul-escuro nítido, sobretítulo em laranja com traço decorativo e subtítulo em cinzento suave).
  * Elimina-se a "caixa preta" isolada no topo da área de trabalho clara.
* **Blindagem do Tema Público:**
  * Nas páginas públicas directas, o cabeçalho escuro terá todas as suas regras de cor tipográfica blindadas para garantir que títulos sejam sempre branco puro e descrições em cinzento claro, prevenindo qualquer sobreposição com estilos do dashboard.

### 4.3 Solução para os Cartões de Projectos e Oportunidades
* **Unificação Visual:**
  * No painel autenticado, os cartões de projectos apresentarão superfície uniforme em cartão branco com borda suave, avatar integrado, metadados legíveis e etiquetas de tecnologia neutras, integrando-se perfeitamente com a grelha de trabalho.
  * No portal público, mantêm a estética tecnológica escura com iluminação sutil.

### 4.4 Solução para a Gestão de Estado SPA
* **Isolamento de Estilos por Contexto:**
  * O router da aplicação aplicará uma classe identificadora de vista autenticada que garantirá que todos os estilos filhos respondam adequadamente ao contexto de iluminação do painel sem misturar propriedades públicas com privadas.

---

## 5. Roteiro de Execução Proposto

1. **Fase 1: Padronização dos Filtros e Estados Interactivos**
   * Ajustar a hierarquia visual dos botões de filtro para assegurar contraste imediato do botão activo e dos botões inactivos em todas as páginas.

2. **Fase 2: Blindagem do Contraste de Cabeçalhos e Tipografia**
   * Definir a tipografia explícita e regras de contraste de alta prioridade para qualquer cabeçalho com fundo escuro, garantindo que títulos nunca fiquem escuros sobre fundo preto.

3. **Fase 3: Harmonização das Vistas Internas no Espaço de Trabalho**
   * Garantir que as vistas de Projectos, Oportunidades e detalhes apresentem cabeçalho leve e integrado quando acedidas através do painel autenticado de Estudante, Empresa, Mentor ou Administrador.

4. **Fase 4: Validação Visual Multi-Dispositivo e Multi-Perfil**
   * Verificação manual e automatizada em todos os quatro perfis demonstrativos e nas quatro resoluções obrigatórias (computador, tablet e telemóvel), confirmando 0 quebras de contraste e legibilidade perfeita.

---

## 6. Critérios de Aceitação da Solução

* **Contraste 100% Legível:** Nenhum texto escuro sobre fundo escuro em nenhuma página do sistema.
* **Filtros Claros e Intuitivos:** O filtro activo deve ser imediatamente identificável com texto visível e fundo contrastante.
* **Eliminação de Faixas Desconexas:** O painel autenticado não apresentará blocos escuros desconectados no topo das páginas internas.
* **Identidade Consistente:** Todos os 4 dashboards (Admin, Estudante, Empresa, Mentor) e todas as 26 páginas partilharão uma estética harmoniosa, profissional e acessível.
