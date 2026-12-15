# Plano de Refinamento do Design, Componentes e Experiência Mobile App

> **Registo histórico — não é especificação vigente.** Este plano regista a direcção mobile aprovada na altura. Referências a quatro perfis, feed, mentoria e identidade visual anterior estão suplantadas pelas decisões actuais. A “Fase 2 — Componentes transversais” da secção 10 não é uma definição da Fase 2B. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [as regras de design actuais](../rules/DESIGN.md).

## Estado

**Direcção mobile aprovada, implementada e verificada em 21 de Agosto de 2026. A integração em `main` e a publicação foram autorizadas pelo utilizador.**

Este plano define uma evolução visual e estrutural do front-end do ITC Talent Hub, com três objectivos ligados entre si:

1. refinar o design das páginas públicas e autenticadas;
2. transformar padrões repetidos em componentes reutilizáveis;
3. criar uma experiência móvel própria, com comportamento e aparência próximos de uma aplicação, sem construir ainda uma aplicação nativa.

A implementação foi autorizada posteriormente pelo utilizador. A entrega segue o fluxo de ramo temporário, Pull Request e integração em `main`; alterações futuras continuam dependentes de nova autorização e revisão proporcional ao risco.

### Resultado da primeira entrega

- landing page redesenhada com a identidade artística «Mapa de Trajectos do Talento»;
- composição editorial assimétrica, percurso visual e hierarquia distinta para projectos, oportunidades e mentores;
- barra inferior pública e autenticada, injectada pelo núcleo comum da interface;
- quatro destinos primários por perfil e botão «Mais», a partir da mesma configuração da sidebar;
- folha móvel com foco inicial, `Escape`, retorno de foco, destinos secundários e término da sessão;
- cabeçalho autenticado compacto e contextual em smartphone;
- suporte a `safe-area`, espaço reservado para a barra e toasts posicionados acima da navegação;
- filtros horizontais em ecrãs pequenos;
- correcção das variáveis CSS indefinidas e do excesso horizontal dos painéis do dashboard;
- testes permanentes para classes, ligações CSS, integridade de variáveis e contrato da navegação móvel.

Continuam fora desta primeira entrega a pesquisa móvel dedicada, a apresentação dos filtros numa folha própria, a PWA e qualquer integração com back-end.

---

## 1. Direcção aprovada

Adoptar uma estratégia **mobile-first progressiva**, preservando HTML, CSS e JavaScript actuais e evoluindo a arquitectura existente por etapas.

Fica aprovada como requisito central uma **barra de navegação inferior com design profissional** na versão móvel do site. A navegação deve aproximar a experiência de uma aplicação moderna, sem copiar uma aplicação existente nem simular capacidades que o site não possui.

A barra inferior será usada nas principais páginas públicas e em todas as áreas autenticadas. Login, registo, formulários focados e diálogos podem ocultá-la temporariamente quando a sua presença prejudicar a concentração, o teclado virtual ou a conclusão segura de uma acção.

A versão móvel não será apenas uma redução do desktop. Terá uma estrutura de navegação própria:

- cabeçalho compacto e contextual;
- barra de navegação inferior nas áreas autenticadas;
- no máximo cinco destinos principais visíveis;
- folha móvel «Mais» para destinos secundários e término da sessão;
- acções principais fixas ou próximas do polegar quando isso melhorar o fluxo;
- filtros apresentados numa folha móvel em vez de ocuparem toda a página;
- listas e cartões desenhados para leitura vertical;
- suporte a áreas seguras de dispositivos com recorte ou indicador de início;
- transições discretas que reforcem continuidade, sem imitar uma aplicação nativa de forma artificial.

Não se recomenda migrar para React, Vue, Angular ou outra framework nesta fase. A base actual já possui fragmentos HTML, modelos de cartões, navegação por perfil e uma área autenticada persistente. A prioridade é organizar esses mecanismos, reduzir duplicação e estabilizar a experiência antes de considerar uma mudança tecnológica.

---

## 2. Resultado pretendido

No final da execução aprovada:

- o site mantém a identidade Obsidian Tech Dark nas páginas públicas;
- os painéis continuam a usar o espaço de trabalho claro e a sidebar azul-noite no desktop;
- em smartphone, a sidebar deixa de ser o mecanismo principal e dá lugar a navegação inferior;
- o mesmo modelo de permissões alimenta sidebar, barra móvel e folha «Mais»;
- botões, campos, painéis, filtros, cartões, estados vazios, mensagens e diálogos seguem contratos visuais comuns;
- os quatro perfis demonstrativos conservam destinos próprios;
- o conteúdo deixa de parecer um conjunto de páginas desktop comprimidas;
- a interface permanece rápida, acessível e adequada à futura integração do back-end.

---

## 3. Diagnóstico da base actual

### Pontos fortes a preservar

- dois contextos visuais definidos: público escuro e autenticado claro;
- tokens de cor, raios, sombras e transições já centralizados em `main.css`;
- fragmentos partilhados para navbar, sidebar, rodapé e modelos de cartões;
- matriz de navegação por Estudante, Empresa, Mentor e Administrador;
- área autenticada com navegação interna e manutenção do painel-base;
- estados vazios, toasts, filtros, tabs, cartões e tabelas já existentes;
- breakpoints em `1080px`, `900px`, `720px` e `480px`;
- tabelas adaptadas para apresentação vertical em ecrãs pequenos.

### Limitações a corrigir

- em tablet e smartphone, a sidebar apenas se transforma num painel escondido;
- a navegação móvel exige abrir menu, escolher destino e fechar menu em quase todos os percursos;
- a topbar autenticada continua organizada como uma barra de computador;
- a pesquisa perde espaço, mas não recebe um fluxo móvel próprio;
- filtros complexos são empilhados verticalmente e ocupam demasiado espaço;
- tabelas convertidas em blocos mantêm, por vezes, densidade e linguagem de tabela;
- cada página resolve espaçamentos e acções móveis de forma parcialmente isolada;
- os padrões visuais existem, mas ainda não possuem contratos de componente documentados;
- alguns elementos são gerados por HTML, outros por funções JavaScript e outros por marcação repetida, sem fronteiras consistentes;
- não existe navegação inferior nem tratamento explícito de `safe-area`;
- não existe uma matriz formal de comportamento por largura, orientação e perfil.

---

## 4. Princípios de design

### 4.1 Identidade

- preservar preto refinado, azul-escuro, branco anti-fadiga e laranja como acento de 10%;
- evitar copiar LinkedIn, plataformas escolares ou templates genéricos de aplicação;
- usar profundidade, tipografia e hierarquia antes de acrescentar decoração;
- manter páginas públicas integralmente escuras e painéis autenticados integralmente claros;
- reservar laranja a acções principais, foco, selecção activa e prioridade real.

### 4.2 Experiência móvel

- desenhar primeiro para larguras entre `360px` e `430px`;
- garantir funcionamento mínimo em `320px` sem rolagem horizontal;
- usar alvos interactivos com pelo menos `44 × 44px`;
- colocar destinos frequentes na zona inferior e acções destrutivas fora do alcance acidental;
- respeitar `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)`;
- utilizar `100dvh` ou alternativa segura quando a altura dinâmica do navegador for relevante;
- evitar interacções dependentes apenas de hover;
- não esconder informação essencial para obter um aspecto mais limpo;
- manter texto entre `14px` e `16px`, salvo metadados não essenciais;
- reduzir movimento quando `prefers-reduced-motion` estiver activo.

### 4.3 Componentização

- criar um componente apenas quando existir responsabilidade e repetição estáveis;
- não transformar cada `div` num componente;
- evitar duplicar a matriz de permissões entre desktop e mobile;
- separar estrutura, comportamento e dados demonstrativos;
- usar HTML semântico e atributos `data-*` apenas como contrato de comportamento;
- nunca inserir conteúdo do utilizador por `innerHTML`;
- documentar estados e variantes de cada componente partilhado.

---

## 5. Arquitectura responsiva pretendida

| Faixa | Estrutura principal | Navegação autenticada | Conteúdo |
|---|---|---|---|
| `320px–479px` | Mobile App Shell | barra inferior + folha «Mais» | uma coluna, acções próximas do polegar |
| `480px–767px` | Mobile App Shell largo | barra inferior + folha «Mais» | uma coluna com maior respiração |
| `768px–899px` | Tablet compacto | sidebar em painel + atalhos contextuais | uma ou duas colunas |
| `900px–1199px` | Desktop compacto | sidebar fixa ou compacta | duas colunas quando útil |
| `1200px+` | Desktop completo | sidebar fixa | densidade e grelhas completas |

A transição não deverá depender apenas da largura. Devem ser ensaiados também orientação, altura disponível, teclado virtual, zoom e conteúdo longo.

---

## 6. Mobile App Shell autenticado

### 6.1 Cabeçalho móvel

O cabeçalho deve ser fixo ou aderente no topo e conter apenas o necessário:

- título ou contexto da área actual;
- botão de voltar quando existir uma hierarquia real;
- acesso a pesquisa contextual quando suportada;
- avatar ou acesso à folha de conta;
- uma única acção principal quando indispensável.

O campo de pesquisa completo não deve permanecer comprimido na topbar. Ao ser accionado, pode expandir para uma vista própria ou folha móvel com foco imediato e botão de cancelar.

### 6.2 Barra de navegação inferior

Regras:

- no máximo cinco itens;
- ícone e rótulo sempre visíveis;
- item activo com `aria-current="page"`;
- área segura inferior incluída no cálculo da altura;
- nenhum item exclusivamente decorativo;
- conteúdo principal com `padding-bottom` suficiente;
- a barra não pode cobrir botões, toasts, diálogos ou o último elemento de uma lista;
- actualização do estado activo durante a navegação interna por `pushState`.

Direcção visual:

- altura estrutural entre `64px` e `72px`, acrescida da área segura inferior;
- superfície clara nos painéis autenticados e azul-noite/obsidiana nas páginas públicas;
- separação por borda subtil e sombra curta, sem glassmorphism excessivo;
- ícones vectoriais coerentes entre `22px` e `24px`;
- rótulos curtos sempre visíveis, entre `11px` e `12px`;
- estado activo distinguido por cor, peso e indicador laranja discreto;
- transições entre `160ms` e `220ms`, removidas ou reduzidas quando o utilizador preferir menos movimento;
- espaçamento equilibrado e comportamento estável, sem saltos quando o item activo muda;
- acabamento semelhante a uma aplicação profissional pela precisão, consistência e resposta imediata, não por efeitos decorativos.

### 6.3 Destinos por perfil

| Perfil | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Visitante | Início | Projectos | Oportunidades | Mentoria | Entrar |
| Estudante | Início | Feed | Projectos | Oportunidades | Mais |
| Empresa | Início | Feed | Oportunidades | Candidatos | Mais |
| Mentor | Início | Feed | Projectos | Pedidos | Mais |
| Administrador | Início | Moderação | Contas | Auditoria | Mais |

A folha «Mais» apresenta apenas destinos autorizados que ficaram fora da barra principal, identidade da sessão e término da sessão. A mesma fonte de configuração deverá gerar sidebar e navegação móvel para impedir divergências de permissão.

### 6.4 Folha móvel «Mais»

Comportamento obrigatório:

- abre a partir da margem inferior;
- possui título acessível e botão de fechar;
- mantém foco dentro da folha enquanto aberta;
- fecha com `Escape`, botão explícito e toque no fundo;
- devolve foco ao controlo que a abriu;
- bloqueia a rolagem do conteúdo de fundo;
- não mistura acções destrutivas com destinos de navegação;
- mostra término da sessão com tratamento visual de precaução.

### 6.5 Áreas públicas e autenticação

- a navbar pública passa a uma app bar compacta, com marca, contexto e acções secundárias;
- landing page, projectos, oportunidades e mentoria usam a barra inferior pública com cinco destinos;
- quando existir sessão, a barra pública é substituída pela barra correspondente ao perfil autenticado;
- o item «Entrar» é substituído por «Minha área» quando a sessão estiver activa;
- login e registo usam altura dinâmica, marca compacta, formulário prioritário e acesso fácil à demonstração;
- login e registo podem ocultar a barra inferior para evitar competição com o formulário e com o teclado virtual;
- o bloco visual do login pode ser reduzido em smartphone, mas não eliminado quando transmitir contexto útil;
- chamadas principais devem ocupar a largura disponível sem criar botões excessivamente altos;
- detalhes de projecto, oportunidade e mentor podem usar uma acção principal aderente no fundo, desde que não cubra conteúdo.

---

## 7. Sistema de componentes proposto

### 7.1 Camadas

1. **Tokens:** cores, tipografia, espaçamento, elevação, raios, duração, camadas e alturas estruturais.
2. **Primitivos:** botão, ligação, ícone, avatar, badge, campo, painel e divisor.
3. **Componentes:** cabeçalho, barra inferior, folha móvel, filtros, tabs, estado vazio, toast, diálogo e cartão.
4. **Composições:** feed, grelha de métricas, lista de candidaturas, fila de moderação e perfil.
5. **Páginas:** composição final sem duplicar regras internas dos componentes.

### 7.2 Componentes prioritários

| Componente | Responsabilidade | Estados mínimos |
|---|---|---|
| `cabecalho-aplicacao` | contexto e acções da área autenticada | normal, aderente, com retorno, com pesquisa |
| `navegacao-movel` | destinos principais por perfil | normal, activo, foco, desactivado |
| `folha-movel` | opções secundárias e filtros | fechada, aberta, a fechar |
| `barra-filtros` | pesquisa, filtros activos e limpeza | normal, filtrado, vazio, carregamento |
| `campo-formulario` | rótulo, controlo, ajuda e erro | normal, foco, válido, inválido, desactivado |
| `cartao-entidade` | projecto, oportunidade, mentor ou candidato | normal, hover, seleccionado, indisponível |
| `estado-vazio` | explicar ausência e próxima acção | informativo, filtrado, erro recuperável |
| `esqueleto` | indicar carregamento sem salto visual | cartão, lista, cabeçalho |
| `toast` | feedback temporário | sucesso, erro, aviso, informação |
| `dialogo-confirmacao` | confirmar acção sensível | neutro, precaução, destrutivo |
| `barra-accao-movel` | acção principal em detalhe ou formulário | normal, carregamento, desactivado |

### 7.3 Reutilização sem framework

Manter o carregamento de fragmentos já usado pelo projecto:

- fragmentos HTML para estruturas globais estáveis;
- `<template>` para modelos repetidos de entidades;
- funções JavaScript pequenas para componentes com dados e estados dinâmicos;
- CSS por componente, com variantes explícitas e sem dependência da página;
- eventos personalizados documentados para sincronizar navegação e vistas.

Não adoptar Shadow DOM, Custom Elements ou uma biblioteca de componentes sem um problema concreto que justifique a complexidade.

---

## 8. Organização técnica prevista

Ficheiros a criar ou rever durante a implementação, sujeitos ao âmbito de cada fase:

```text
frontend/
  components/
    navbar.html
    sidebar.html
    app-header.html
    mobile-navigation.html
    mobile-sheet.html
    cards.html
    footer.html
  assets/
    css/
      main.css
      components.css
      forms.css
      responsive.css
      admin.css
    js/
      main.js
      navigation.js
      interface.js
      area-autenticada.js
      rotas-internas.js
```

Responsabilidades recomendadas:

- `navigation.js`: configuração única de destinos, ícones e estado activo de sidebar e barra móvel;
- `interface.js`: folha móvel, diálogo, foco, bloqueio de rolagem, toast e utilitários de estado;
- `main.js`: carregamento de fragmentos e inicialização transversal;
- `area-autenticada.js`: mudança de vistas, histórico, título e foco;
- `responsive.css`: apenas composição entre larguras, sem redefinir toda a identidade dos componentes;
- `components.css`: contratos visuais e variantes dos componentes;
- `forms.css`: campos, validação, formulários e barras de acção de formulário.

Antes de criar ficheiros novos, deverá confirmar-se se uma responsabilidade pode ser separada com clareza. Não serão criados módulos vazios ou simples encaminhadores.

---

## 9. Refinamento visual por área

### 9.1 Landing page e páginas públicas

- reduzir excesso de altura e decoração no hero móvel;
- manter a demonstração do produto legível em vez de apenas miniaturizada;
- uniformizar títulos, breadcrumbs, filtros e cartões;
- rever densidade dos rodapés e chamadas finais;
- transformar filtros móveis em botão «Filtrar» com contagem activa;
- garantir que cartões expõem título, entidade, estado e acção sem informação duplicada.

### 9.2 Login e registo

- priorizar acesso rápido e formulário em smartphone;
- manter aviso de demonstração visível;
- usar cabeçalho compacto com retorno ao início;
- garantir que o teclado virtual não tapa a acção principal;
- melhorar hierarquia entre entrada rápida, separador e credenciais;
- preservar links de privacidade e limites da demonstração.

### 9.3 Dashboards

- transformar métricas em faixa horizontal ou grelha compacta quando apropriado;
- reduzir cabeçalhos repetidos e aproximar acções do respectivo conteúdo;
- usar cartões com densidade móvel própria;
- evitar várias secções longas antes da primeira acção útil;
- manter resumo prioritário acima de conteúdo secundário.

### 9.4 Feed

- compositor compacto, expandido apenas quando recebe foco;
- filtros roláveis horizontalmente ou apresentados em folha móvel;
- acções das publicações com alvos amplos e rótulos claros;
- sugestões laterais deslocadas para uma secção posterior, sem interromper o feed;
- toasts acima da barra inferior e sem cobrir controlos.

### 9.5 Formulários e detalhes

- uma coluna em smartphone;
- rótulos persistentes, não substituídos apenas por placeholders;
- erros junto ao campo e resumo quando existirem várias falhas;
- acção principal móvel acessível sem cobrir o último campo;
- detalhes secundários em secções recolhíveis apenas quando isso não esconder informação essencial.

### 9.6 Administração e dados densos

- substituir a simples transformação de tabela por cartões de registo com campos prioritários;
- manter acções administrativas separadas da leitura;
- apresentar filtros numa folha móvel com aplicar, limpar e contagem;
- preservar motivos obrigatórios e confirmações antes de acções sensíveis;
- manter auditoria somente de leitura e com hierarquia temporal clara.

---

## 10. Fases de implementação

### Fase 0 — Inventário e referência visual

1. Registar capturas de referência em smartphone, tablet e desktop.
2. Inventariar componentes, variantes, estados e duplicações.
3. Mapear os fluxos principais dos quatro perfis.
4. Identificar páginas com maior risco responsivo.
5. Aprovar wireframes de baixa fidelidade para app shell, barra inferior, folha «Mais», filtros e formulário.

**Saída:** inventário, matriz de ecrãs e wireframes aprovados. Nenhum redesign geral começa antes desta validação.

### Fase 1 — Fundações do design system

1. Completar tokens de espaçamento, tipografia, elevação, camadas e estruturas móveis.
2. Normalizar botões, campos, painéis, badges, ícones, foco e estados.
3. Remover conflitos e duplicações CSS comprovadas.
4. Documentar variantes permitidas.
5. Preservar o aspecto actual enquanto a base é estabilizada.

**Saída:** fundações reutilizáveis sem regressão visual relevante.

### Fase 2 — Componentes transversais

1. Separar a configuração única da navegação por perfil.
2. Criar cabeçalho autenticado reutilizável.
3. Criar barra inferior e folha «Mais».
4. Consolidar folha móvel, diálogo, toast, estado vazio e esqueleto.
5. Documentar eventos, atributos e comportamento de foco.
6. Acrescentar testes dos componentes e da matriz de permissões.

**Saída:** componentes montados numa página-piloto, ainda sem migração global.

### Fase 3 — Página-piloto e app shell móvel

Usar o dashboard de Estudante como piloto porque reúne navegação, métricas, cartões e chamadas para várias áreas.

1. Aplicar cabeçalho móvel e barra inferior.
2. Sincronizar estado activo com navegação interna.
3. Garantir áreas seguras e espaço inferior.
4. Ensaiar folha «Mais», pesquisa e término da sessão.
5. Validar desktop, tablet e smartphone antes de ampliar o âmbito.

**Saída:** piloto aprovado pelos utilizadores do projecto.

### Fase 4 — Migração por grupos

Cada grupo deverá ter Pull Request próprio:

1. **Autenticação e área do Estudante:** login, registo, dashboard, perfil, projectos, oportunidades e candidaturas.
2. **Páginas públicas:** landing page, directórios, detalhes e perfis públicos.
3. **Empresa e Mentor:** dashboards, perfis, candidatos e pedidos.
4. **Administração:** visão geral, moderação, contas sinalizadas e auditoria.
5. **Feed e estados transversais:** compositor, filtros, comentários, toasts, vazios e carregamento.

Não avançar para o grupo seguinte com regressões bloqueadoras no anterior.

### Fase 5 — Polimento, acessibilidade e desempenho

1. Rever hierarquia, alinhamento, densidade e consistência.
2. Testar teclado, foco, leitor de ecrã e redução de movimento.
3. Verificar teclado virtual, orientação, zoom e áreas seguras.
4. Medir recursos, mudanças de layout e tempo de interacção.
5. Remover CSS e JavaScript mortos comprovados.
6. Actualizar documentação e estado do projecto.

### Fase 6 — Instalação como PWA, opcional

Esta fase só deve avançar mediante aprovação separada. Poderá incluir:

- `manifest.webmanifest`;
- ícones próprios em vários tamanhos;
- `theme-color` e modo `standalone`;
- ecrã de instalação orientado ao utilizador;
- política de actualização e cache.

Um service worker e funcionamento offline não serão adicionados sem definir previamente cache, invalidação, comportamento com o futuro back-end e tratamento de versões antigas. Aparência de aplicação não implica, por si só, necessidade de PWA.

---

## 11. Estratégia de Pull Requests

- cada fase ou grupo funcional usa um ramo temporário próprio;
- nenhuma alteração é feita directamente em `main`;
- o PR inclui capturas antes/depois nas larguras afectadas;
- a descrição identifica componentes alterados e páginas consumidoras;
- mudanças de tokens indicam impacto transversal;
- verificações e limitações são registadas sem assinalar testes não executados;
- pelo menos um colaborador diferente do autor aprova o PR;
- conversas de revisão são resolvidas antes do merge;
- o ramo é eliminado depois da integração aprovada.

Ramos sugeridos:

```text
feature/design-system-foundations
feature/mobile-app-shell
feature/mobile-student-experience
feature/mobile-public-pages
feature/mobile-company-mentor
feature/mobile-admin
fix/mobile-accessibility
```

---

## 12. Verificações e matriz de QA

### Dimensões mínimas

| Dispositivo de referência | Dimensão |
|---|---:|
| Smartphone mínimo | `320 × 568` |
| Smartphone compacto | `360 × 800` |
| Smartphone comum | `390 × 844` |
| Smartphone largo | `430 × 932` |
| Tablet vertical | `768 × 1024` |
| Tablet horizontal | `1024 × 768` |
| Portátil | `1366 × 768` |
| Desktop largo | `1440 × 900` |

### Cenários obrigatórios

- navegação completa dos quatro perfis;
- item activo correcto na sidebar, barra inferior e folha «Mais»;
- acesso directo a área autorizada e não autorizada;
- abrir, fechar e navegar pela folha móvel com rato, toque e teclado;
- retorno de foco depois de folha ou diálogo;
- pesquisa, filtros, limpeza e estado sem resultados;
- formulários válidos e inválidos com teclado virtual;
- textos longos, nomes longos e listas vazias;
- toasts sem sobreposição da barra inferior;
- tabelas e listas administrativas sem perda de contexto;
- rotação vertical/horizontal;
- zoom a `200%`;
- `prefers-reduced-motion`;
- navegação com botão «Voltar» e histórico interno;
- logout seguido de retorno do navegador;
- ausência de rolagem horizontal inesperada.

### Testes técnicos

- manter `tests/verificar_html_css.js`;
- acrescentar verificação de fragmentos e ligações de componentes;
- testar a matriz de navegação por perfil;
- verificar IDs duplicados depois da montagem de fragmentos;
- testar abertura, fecho, foco e `Escape` das folhas móveis;
- executar `node --check` em todos os JavaScript;
- executar `git diff --check`;
- confirmar ausência de segredos e dados reais;
- validar Preview antes de qualquer integração.

---

## 13. Critérios de aceitação

### Design

- [x] A identidade visual respeita `docs/rules/DESIGN.md`.
- [x] Público escuro e área autenticada clara permanecem coesos.
- [x] Laranja continua limitado a cerca de 10% e a funções prioritárias.
- [x] Componentes partilhados possuem estados e variantes documentados.
- [x] Não existem cortes abruptos, excesso de efeitos ou aparência genérica.

### Mobile App Shell

- [x] A versão móvel usa cabeçalho contextual e barra inferior nas principais páginas públicas e autenticadas.
- [x] A barra pública apresenta Início, Projectos, Vagas, Mentoria e Entrar ou Minha área.
- [x] Cada perfil apresenta apenas destinos permitidos.
- [x] Sidebar e barra móvel partilham a mesma configuração.
- [x] A folha «Mais» cumpre foco, teclado, fundo e retorno de foco.
- [x] A barra inferior não cobre conteúdo, toast ou acção principal.
- [x] Áreas seguras são respeitadas.
- [x] Não existe rolagem horizontal nas larguras ensaiadas de `320px` e `390px`.

### Componentes

- [x] Não existe duplicação relevante de estrutura ou comportamento.
- [x] HTML, CSS e JavaScript possuem responsabilidades claras.
- [x] Conteúdo dinâmico usa `textContent` ou construção segura.
- [x] Estados normal, foco, activo, desactivado, carregamento, erro, sucesso e vazio foram considerados quando aplicáveis.

### Qualidade

- [ ] Quatro perfis demonstrativos aprovados em smartphone, tablet e desktop.
- [ ] Fluxos principais funcionam por toque e teclado.
- [ ] Contraste e foco visível aprovados.
- [x] Testes existentes e novos passam.
- [x] Preview local verificada sem regressões bloqueadoras.
- [x] Documentação e estado do projecto actualizados.
- [ ] PR aprovado por colaborador diferente do autor.

---

## 14. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Divergência entre sidebar e barra móvel | configuração única de navegação e teste por perfil |
| Grande regressão por alteração global de CSS | fundações primeiro, migração por grupos e capturas comparativas |
| Barra inferior cobrir conteúdo | token de altura, `safe-area` e testes em dispositivos de referência |
| Excesso de componentes | criar apenas padrões repetidos e com responsabilidade real |
| Folhas e diálogos inacessíveis | foco controlado, `Escape`, retorno de foco e testes por teclado |
| Mobile bonito mas desktop degradado | preservar regras desktop e validar cada PR em todas as faixas |
| Interface demasiado parecida com app nativa | usar padrões web previsíveis e não simular capacidades inexistentes |
| PWA servir versões antigas | deixar service worker fora do âmbito até existir política de cache |
| Futura integração do back-end quebrar componentes | separar apresentação, sessão demonstrativa e contratos de dados |

---

## 15. Fora do âmbito inicial

- aplicação nativa Android ou iOS;
- migração para framework JavaScript;
- funcionamento offline;
- notificações push;
- sincronização em segundo plano;
- mensagens privadas ou tempo real;
- redesign da lógica de permissões;
- back-end, API, autenticação real ou base de dados;
- novos fluxos de produto fora do MVP;
- animações complexas ou gestos indispensáveis à navegação;
- bibliotecas externas de componentes sem aprovação.

---

## 16. Decisões de produto

### Aprovadas

1. A primeira entrega será uma experiência web móvel com aparência de aplicação profissional, não uma aplicação nativa.
2. A navegação principal da versão móvel ficará no fundo.
3. A barra inferior terá no máximo cinco destinos, com uma matriz pública e matrizes próprias para os quatro perfis autenticados.
4. A identidade visual continuará própria do ITC Talent Hub e respeitará os dois contextos aprovados.

### Ainda por aprovar

1. Usar o dashboard de Estudante como página-piloto.
2. Escolher se a pesquisa móvel abre uma vista dedicada ou uma folha móvel.
3. Confirmar os primeiros componentes a extrair.
4. Decidir se a instalação como PWA fica para uma fase posterior.
5. Aprovar a divisão em vários Pull Requests, sem um redesign global num único ramo.

Depois das decisões ainda pendentes, a execução deve começar pela Fase 0 e pelos wireframes. Nenhuma página deverá ser migrada em massa antes da aprovação do piloto.
