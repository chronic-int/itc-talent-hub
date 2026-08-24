# Plano de Expansão da Identidade «Mapa de Trajectos» para Todo o Site

## Estado

**Plano aprovado e executado no ramo `codex/plano-identidade-premium-global` em 22 de Agosto de 2026. Aguarda revisão e integração por Pull Request; `main` e a publicação da Vercel não foram alterados nesta execução.**

Este documento define como expandir a linguagem artística actualmente presente na landing page para todas as páginas do ITC Talent Hub, em computador, tablet e smartphone. A expansão deverá transformar o estilo «Mapa de Trajectos do Talento» num sistema visual coerente, reutilizável e profissional, sem copiar literalmente a composição da landing em todos os ecrãs.

A execução deverá preservar o front-end demonstrativo, os quatro perfis, as permissões actuais, a navegação móvel inferior e a separação entre contexto público escuro e espaço autenticado claro.

---

## 1. Resultado pretendido

No final da implementação:

- todas as páginas deverão ser reconhecidas como parte do mesmo produto;
- a landing continuará a ser a expressão mais artística da marca, mas deixará de ser uma excepção isolada;
- páginas públicas, autenticação e áreas internas partilharão tipografia, ritmo, geometria, iconografia, estados e sinais de trajecto;
- os dashboards manterão um fundo claro e ergonómico, sem serem transformados numa cópia escura da landing;
- a versão móvel terá acabamento de aplicação profissional, com navegação inferior, cabeçalho contextual, folhas móveis e acções próximas do polegar;
- os componentes deverão substituir soluções repetidas por página;
- nenhum fluxo, perfil ou permissão deverá ser alterado apenas por causa do redesign;
- o site continuará rápido, acessível e apropriado a uma demonstração sem back-end activo.

---

## 2. Conceito visual unificador

### 2.1 Ideia central

O ITC Talent Hub representa um percurso entre **talento, prova, ligação e oportunidade**. A linguagem visual deverá traduzir esse percurso através de elementos funcionais:

- pontos para representar pessoas, projectos, decisões ou marcos;
- linhas para indicar relação, continuidade e progresso;
- numeração editorial para ordenar secções e etapas;
- coordenadas e metadados técnicos para dar contexto;
- movimento discreto para comunicar actividade;
- contraste entre superfícies para distinguir descoberta, trabalho e decisão;
- laranja apenas para o próximo passo, foco ou estado realmente prioritário.

Estes elementos não serão decoração automática. Cada linha, marcador, índice ou animação deverá ajudar a compreender hierarquia, estado, sequência ou relação.

### 2.2 Adaptação por contexto

| Contexto | Expressão da identidade | Superfície dominante | Função principal |
|---|---|---|---|
| Landing | editorial, assimétrica e expressiva | Obsidian escuro | apresentar a visão do produto |
| Listagens públicas | editorial, ordenada e exploratória | Obsidian escuro | descobrir projectos, oportunidades e mentores |
| Detalhes públicos | narrativa e orientada a evidências | Obsidian escuro | compreender e decidir |
| Login e registo | focada, segura e acolhedora | divisão escura/clara controlada | entrar ou criar presença |
| Dashboards | operacional, clara e precisa | branco anti-fadiga | acompanhar actividade e agir |
| Administração | densa, sóbria e auditável | branco anti-fadiga | analisar risco e moderar |
| Mobile | compacta, táctil e contextual | superfície do contexto actual | concluir tarefas com uma mão |

### 2.3 O que não fazer

- não colocar mapas, órbitas ou linhas curvas em todos os cartões;
- não transformar todas as secções em heróis de marketing;
- não escurecer os dashboards, que devem continuar claros e ergonómicos;
- não usar o laranja como cor geral de ícones, tags e fundos;
- não introduzir imagens de banco, avatares artificiais ou ilustrações genéricas;
- não criar animações sem função nem dependências visuais pesadas;
- não duplicar componentes apenas para obter pequenas diferenças entre páginas;
- não esconder informação importante para obter uma composição mais minimalista.

---

## 3. Princípios de execução

1. **Sistema antes da página:** estabilizar tokens e componentes antes de migrar ecrãs.
2. **Coerência sem uniformidade:** a mesma identidade deverá adaptar-se à tarefa de cada área.
3. **Mobile como experiência própria:** não limitar a implementação a reduzir o desktop.
4. **Conteúdo primeiro:** o ornamento nunca poderá competir com o objectivo do ecrã.
5. **Uma fonte de verdade:** variantes públicas, autenticadas e móveis deverão partir do mesmo contrato de componente.
6. **Acessibilidade incorporada:** foco, contraste, semântica e redução de movimento deverão fazer parte do componente, não de uma correcção final.
7. **Evolução incremental:** migrar por famílias de páginas, com testes e Pull Request em cada fase.
8. **MVP preservado:** não introduzir framework, back-end, base de dados ou funcionalidades fora do âmbito.

---

## 4. Base actual a preservar

### 4.1 Estruturas partilhadas existentes

- `frontend/components/navbar.html`: navegação pública;
- `frontend/components/sidebar.html`: navegação autenticada em computador e tablet;
- `frontend/components/mobile-navigation.html`: navegação inferior e folha «Mais»;
- `frontend/components/footer.html`: rodapé público;
- `frontend/components/cards.html`: modelos reutilizados por conteúdo dinâmico;
- `frontend/assets/js/navigation.js`: destinos e contexto por perfil;
- `frontend/assets/js/main.js`: carregamento de componentes e comportamentos transversais;
- `frontend/assets/js/area-autenticada.js`: apresentação persistente das áreas internas.

### 4.2 Fundações visuais existentes

- `main.css`: tokens, superfícies públicas e autenticadas, estrutura global e navegação;
- `components.css`: botões, badges, cartões, painéis, tabelas, navegação móvel e restantes componentes;
- `forms.css`: formulários e autenticação;
- `responsive.css`: adaptação entre computador, tablet e smartphone;
- `admin.css`: componentes de moderação e auditoria;
- `landing.css`: referência artística «Mapa de Trajectos do Talento».

### 4.3 Decisão de arquitectura

Não se propõe migrar para React, Vue ou outra framework. A componentização continuará a usar:

- fragmentos HTML para estruturas globais estáveis;
- funções JavaScript para conteúdo repetido ou dependente de dados;
- classes CSS com variantes semânticas para apresentação;
- atributos `data-*` para contratos de comportamento;
- construção segura do DOM e `textContent` quando existir conteúdo variável.

Um novo fragmento ou módulo só deverá ser criado quando existir responsabilidade clara e repetição real em, pelo menos, três contextos. Variações apenas visuais deverão ser resolvidas por modificadores do componente, não por cópias do HTML.

---

## 5. Evolução do sistema de design

### 5.1 Tokens semânticos

Os tokens actuais deverão ser reorganizados sem alterar a identidade aprovada:

| Grupo | Exemplos de responsabilidade |
|---|---|
| Superfícies | fundo público, cartão público, espaço de trabalho, painel e sobreposição |
| Texto | título, corpo, metadado, texto inverso e texto desactivado |
| Bordas | estrutural, interactiva, seleccionada e de estado |
| Acção | primária, secundária, destrutiva e textual |
| Estado | sucesso, aviso, erro, informação e pendente |
| Geometria | raios, espessura de linha, largura do contentor e densidade |
| Espaçamento | escala comum para interior, intervalo e secção |
| Elevação | cartão, aderente, folha, diálogo e navegação |
| Movimento | duração curta, normal, entrada, saída e curva |
| Camadas | cabeçalho, menu, navegação móvel, folha, diálogo e toast |

Os nomes deverão representar intenção e contexto. Valores repetidos ou tokens sem utilização deverão ser removidos apenas depois de confirmação automática de que não existem consumidores.

### 5.2 Tipografia editorial e operacional

- manter `Inter` e alternativas do sistema, sem dependência externa obrigatória;
- reservar títulos de grande impacto para a landing e cabeçalhos públicos;
- usar títulos operacionais mais compactos nos dashboards;
- adoptar uma escala fluida com `clamp()` nos títulos principais;
- normalizar corpo, rótulos, metadados, números de métricas e texto auxiliar;
- limitar a largura de leitura de descrições longas;
- evitar maiúsculas integrais em texto extenso;
- usar numeração editorial como orientação, nunca como substituição do título.

### 5.3 Grelha e ritmo

- contentor público máximo alinhado com a navbar e o rodapé;
- grelha autenticada alinhada com a sidebar e a topbar;
- espaçamento vertical previsível entre cabeçalho, filtros, conteúdo e acções;
- painéis densos com espaçamento menor do que cartões editoriais;
- alinhamento consistente de títulos, números, badges e acções;
- largura de coluna controlada para texto, formulários e tabelas;
- ausência de margens específicas por página quando um componente comum resolver o problema.

### 5.4 Iconografia

- adoptar um único conjunto de ícones vectoriais com a mesma espessura e caixa visual;
- não misturar caracteres Unicode, emojis e SVG para a mesma função;
- manter rótulo textual nas acções essenciais;
- marcar ícones decorativos com `aria-hidden="true"`;
- fornecer nome acessível a botões que tenham apenas ícone;
- usar os sinais cartográficos apenas onde comunicarem destino, ligação ou progresso.

### 5.5 Movimento

- transições entre `160ms` e `240ms` para foco, selecção, folhas e alterações de contexto;
- entrada progressiva apenas em conteúdo editorial, sem atrasar a leitura;
- nenhuma animação contínua em dashboards densos;
- evitar deslocações que provoquem instabilidade de layout;
- respeitar `prefers-reduced-motion: reduce` em todo o sistema;
- não bloquear navegação ou acção enquanto uma transição decorre.

---

## 6. Arquitectura de componentes

### 6.1 Camadas

```text
Tokens
  -> Primitivos
      -> Componentes transversais
          -> Composições de domínio
              -> Páginas
```

- **Tokens:** decisões visuais indivisíveis.
- **Primitivos:** botão, ligação, ícone, avatar, badge, tag, divisor e campo.
- **Componentes transversais:** cabeçalho, filtros, tabs, painel, cartão, diálogo e estado vazio.
- **Composições de domínio:** oportunidade, projecto, perfil, candidatura, publicação e item de auditoria.
- **Páginas:** organização final, sem recriar internamente os componentes.

### 6.2 Componentes prioritários

| Componente | Responsabilidade | Desktop | Mobile | Estados mínimos |
|---|---|---|---|---|
| `cabecalho-pagina` | título, contexto, índice e acção principal | composição horizontal | composição vertical compacta | normal, com retorno, com acção |
| `cabecalho-seccao` | separar e explicar blocos | título e ligação lateral | título e ligação abaixo | normal, editorial, denso |
| `marcador-trajecto` | indicar etapa, estado ou relação | integrado na grelha | reduzido e linear | concluído, actual, futuro |
| `barra-filtros` | pesquisa, filtros e limpeza | controlos alinhados | resumo + folha móvel | normal, filtrado, vazio, aberto |
| `tabs` | alternar vistas relacionadas | linha ou segmento | deslocamento horizontal | activo, foco, desactivado |
| `cartao-entidade` | apresentar projecto, oportunidade, mentor ou candidato | grelha de duas/três colunas | lista vertical | normal, hover, foco, seleccionado |
| `painel` | agrupar informação operacional | superfície elevada | superfície compacta | normal, carregamento, erro |
| `metrica` | comunicar valor e tendência | grelha de duas/quatro colunas | grelha de duas colunas | normal, positivo, alerta |
| `lista-actividade` | mostrar sequência temporal | lista com meta lateral | linha temporal vertical | normal, vazio, pendente |
| `tabela-responsiva` | dados densos e acções | tabela semântica | cartões rotulados | normal, seleccionada, vazia |
| `campo-formulario` | rótulo, controlo, ajuda e validação | largura contextual | largura total | normal, foco, válido, inválido |
| `estado-vazio` | explicar ausência e próxima acção | painel centrado | bloco compacto | inicial, filtrado, erro recuperável |
| `esqueleto` | reservar estrutura durante carregamento | forma do componente | forma simplificada | activo, removido |
| `toast` | feedback não bloqueador | canto inferior | acima da barra inferior | sucesso, erro, aviso |
| `dialogo` | confirmação ou decisão crítica | janela centrada | janela ou ecrã completo | aberto, a processar, erro |
| `folha-movel` | filtros e opções secundárias | não aplicável | painel inferior acessível | fechada, aberta, a fechar |
| `barra-accao-movel` | manter a acção principal disponível | não aplicável | aderente acima da navegação | normal, desactivada, ocupada |

### 6.3 Contrato obrigatório de componente

Cada componente reutilizável deverá documentar:

- responsabilidade e contexto de utilização;
- estrutura HTML semântica;
- variantes e modificadores permitidos;
- estados normal, hover, foco, activo e desactivado, quando aplicáveis;
- comportamento em computador, tablet e smartphone;
- requisitos de teclado, foco e leitor de ecrã;
- tratamento de texto longo, ausência de dados e erro;
- origem dos dados e método seguro de apresentação;
- teste que protege o respectivo contrato.

### 6.4 Regras para evitar duplicação

- a sidebar e a navegação móvel continuarão a usar a mesma matriz de destinos em `navigation.js`;
- cartões gerados por dados deverão usar uma única função por entidade, com variantes de contexto;
- estados vazios, badges e acções não deverão ser escritos novamente em cada módulo;
- estilos reutilizáveis da landing deverão sair de `landing.css` para `components.css` apenas quando forem usados fora da landing;
- `landing.css` deverá conservar somente composições exclusivas da página inicial;
- `admin.css` deverá conter apenas padrões realmente específicos de moderação e auditoria;
- selecção de elementos e eventos deverão depender de contratos `data-*`, não de detalhes visuais.

---

## 7. Estruturas responsivas

| Largura | Estrutura | Navegação | Conteúdo e acções |
|---|---|---|---|
| `320px–479px` | aplicação móvel compacta | barra inferior + folha «Mais» | uma coluna, alvos de `44px`, acções próximas do polegar |
| `480px–720px` | aplicação móvel larga | barra inferior + cabeçalho contextual | uma coluna com maior respiração |
| `721px–899px` | tablet compacto | sidebar em painel | uma ou duas colunas, filtros recolhíveis |
| `900px–1199px` | computador compacto | sidebar persistente | duas colunas e painéis moderados |
| `1200px–1599px` | computador completo | sidebar persistente | grelha completa e maior contexto lateral |
| `1600px+` | ecrã largo controlado | sidebar persistente | contentor máximo; sem esticar linhas de leitura |

### 7.1 Desktop

- usar assimetria apenas quando reforçar hierarquia;
- manter acção principal visível no primeiro bloco;
- usar colunas laterais para contexto, progresso ou decisão;
- tornar cabeçalhos aderentes apenas quando reduzirem repetição de navegação;
- evitar grandes áreas vazias nos dashboards;
- limitar comprimento de texto e largura de tabelas;
- não aumentar a densidade apenas porque existe espaço disponível.

### 7.2 Tablet

- manter a leitura e a acção principal antes de conteúdo secundário;
- transformar grelhas de três colunas em duas;
- usar sidebar em painel entre `721px` e `899px`;
- recolher filtros complexos quando ocuparem mais de uma linha;
- verificar orientação vertical e horizontal;
- preservar alvos tácteis e foco visível.

### 7.3 Mobile

- manter a barra inferior como navegação principal até `720px`;
- mostrar título contextual e avatar no cabeçalho autenticado;
- apresentar filtros complexos numa folha móvel;
- converter tabelas em cartões rotulados sem perder a semântica dos dados;
- colocar acções de criação, candidatura e publicação acima da barra inferior;
- reservar espaço para `safe-area`, teclado virtual, toasts e diálogos;
- evitar dependência de hover, gestos ocultos ou arrastamento obrigatório;
- garantir funcionamento a `320px` sem rolagem horizontal;
- reduzir ornamento antes de reduzir conteúdo essencial.

---

## 8. Migração por famílias de páginas

### 8.1 Landing page

**Papel:** referência visual e expressão máxima da marca.

- preservar a composição «Mapa de Trajectos do Talento»;
- extrair apenas padrões que adquiram reutilização real;
- calibrar a landing depois da migração para confirmar que continua especial;
- impedir que alterações globais degradem a composição editorial existente.

### 8.2 Descoberta pública

**Páginas:** projectos, oportunidades e mentores.

**Desktop:**

- cabeçalho editorial compacto com número, título, explicação e resultado total;
- barra de pesquisa integrada na superfície, sem bloco branco isolado;
- filtros tratados como instrumentos de exploração;
- grelhas com hierarquia específica por tipo de entidade;
- rodapé da listagem com continuidade visual e próximo passo.

**Mobile:**

- cabeçalho reduzido a contexto, título e total;
- pesquisa visível e filtros numa folha móvel;
- chips de filtros activos com remoção directa;
- cartões em lista vertical, com conteúdo prioritário antes dos metadados;
- navegação inferior pública sem cobrir o último resultado.

### 8.3 Páginas de detalhe e perfil público

**Páginas:** detalhe de projecto, detalhe de oportunidade, perfil de mentor e perfil público.

**Desktop:**

- trajecto de leitura entre identidade, evidência, requisitos e acção;
- coluna principal para conteúdo e coluna lateral aderente para decisão;
- metadados técnicos apresentados como coordenadas do conteúdo;
- marcadores de progresso apenas quando existir uma sequência real;
- acção principal distinta das ligações secundárias.

**Mobile:**

- resumo principal antes de informação complementar;
- secções recolhíveis apenas para conteúdo realmente extenso;
- acção principal aderente acima da navegação inferior quando necessária;
- coluna lateral convertida em blocos na sequência de leitura;
- ligações, tags e metadados com quebra segura.

### 8.4 Login e registo

**Desktop:**

- composição dividida entre narrativa curta da marca e tarefa;
- quatro acessos demonstrativos apresentados como selector de perfil claro;
- formulário com hierarquia, ajuda e feedback consistentes;
- ausência de decoração atrás de campos ou mensagens de erro.

**Mobile:**

- formulário como conteúdo principal do ecrã;
- marca compacta e narrativa reduzida;
- acessos demonstrativos fáceis de alcançar, sem parecerem atalhos inseguros;
- navegação inferior oculta enquanto o teclado ou o formulário exigirem foco;
- mensagens de validação junto ao campo e resumo quando existirem várias falhas.

### 8.5 Feed

**Desktop:**

- compositor, fluxo e contexto lateral alinhados por uma grelha comum;
- publicações tratadas como uma linha de actividade da comunidade;
- relações entre autor, projecto e oportunidade visualmente claras;
- filtros e criação sem competir pela mesma prioridade.

**Mobile:**

- compositor compacto, expansível quando recebe foco;
- feed em coluna única;
- acções com rótulos e alvos tácteis estáveis;
- filtros deslocáveis ou apresentados em folha;
- contexto lateral movido para depois do fluxo principal.

### 8.6 Área do estudante

**Páginas:** dashboard, perfil, edição de perfil, criação de projecto e candidaturas.

- transformar métricas em marcos de progresso, sem gamificação excessiva;
- ligar perfil, projectos e candidaturas através de próximos passos reais;
- adoptar cabeçalho comum para vista, edição e criação;
- normalizar cartões de projecto entre área pública e área autenticada;
- mostrar candidaturas como trajecto temporal em mobile e tabela em desktop;
- manter formulários divididos por intenção, com acções previsíveis.

### 8.7 Área da empresa

**Páginas:** dashboard, perfil, candidatos e criação de oportunidade.

- estruturar o dashboard como percurso de recrutamento;
- distinguir oportunidades activas, candidaturas e decisões pendentes;
- reutilizar o cartão de candidato e o estado de candidatura;
- manter filtros visíveis em desktop e numa folha em mobile;
- apresentar acções sensíveis com confirmação e contexto;
- evitar gráficos decorativos sem dados significativos.

### 8.8 Área do mentor

**Páginas:** dashboard e pedidos de mentoria.

- organizar sessões, pedidos e projectos acompanhados como agenda de trajecto;
- destacar a próxima decisão, não todos os estados;
- reutilizar perfil, actividade, estado vazio e cartões de projecto;
- apresentar pedidos em lista densa no desktop e cartões accionáveis no mobile;
- tornar aceitar e recusar inequívocos, acessíveis e reversíveis quando aplicável.

### 8.9 Administração

**Páginas:** visão geral, moderação, contas sinalizadas e auditoria.

- adoptar densidade operacional superior às restantes áreas;
- usar o conceito de trajecto como histórico e cadeia de decisão;
- não decorar tabelas de risco com linhas cartográficas;
- distinguir estado, gravidade, origem e acção sem depender apenas da cor;
- manter filtros e cabeçalhos de coluna acessíveis;
- converter linhas em cartões rotulados no mobile;
- exigir confirmação, motivo e feedback em acções de moderação;
- preservar legibilidade e rastreabilidade antes do impacto visual.

---

## 9. Conteúdo e microcopy

- usar títulos curtos, específicos e orientados à tarefa;
- substituir frases genéricas por explicações ligadas ao contexto do ITC;
- indicar sempre a próxima acção em estados vazios;
- diferenciar claramente demonstração, dado fictício e futura funcionalidade;
- não prometer chat, notificações reais, base de dados ou processamento activo;
- usar os mesmos termos para perfis, projectos, oportunidades, mentoria e candidaturas;
- escrever mensagens de erro accionáveis, sem detalhes internos;
- preservar Português de Portugal na documentação e na interface.

---

## 10. Acessibilidade obrigatória

- hierarquia correcta de títulos em todas as páginas;
- regiões de navegação e conteúdo identificáveis;
- foco visível com contraste suficiente em ambos os contextos;
- ordem de tabulação correspondente à ordem visual e de leitura;
- componentes acessíveis por teclado sem depender do rato;
- `aria-current` na navegação activa;
- `aria-expanded` e associação ao painel em controlos recolhíveis;
- foco contido em diálogos e folhas modais, com devolução ao accionador;
- rótulos persistentes em formulários;
- mensagens de erro associadas ao respectivo campo;
- estados que não dependam exclusivamente de cor;
- texto redimensionável a `200%` sem perda de função;
- conteúdo utilizável com movimento reduzido;
- contraste conforme WCAG AA para texto e controlos essenciais;
- alvos tácteis com, pelo menos, `44 × 44px`.

---

## 11. Fases de implementação

### Fase 0 — Auditoria e referência

**Objectivo:** criar a linha de base antes de alterar o sistema.

- inventariar componentes, variantes e repetições;
- registar capturas das 26 páginas e dos cinco fragmentos partilhados nas larguras de teste;
- mapear classes específicas que deveriam ser componentes;
- identificar conteúdo longo, estados vazios e dados densos;
- confirmar fluxos dos quatro perfis;
- registar problemas actuais sem os misturar com novas funcionalidades.

**Saída:** inventário, matriz página/componente e conjunto de referências visuais.

### Fase 1 — Tokens e fundações

**Objectivo:** estabilizar a linguagem visual comum.

- normalizar tokens semânticos, tipografia, espaçamento, elevação e camadas;
- definir grelha, contentores e ritmos por contexto;
- consolidar foco, selecção e estados;
- definir iconografia e movimento;
- acrescentar teste de tokens e variáveis sem utilização ou definição.

**Saída:** fundações aprovadas sem migração completa das páginas.

### Fase 2 — Núcleo de componentes e estruturas

**Objectivo:** preparar componentes antes da migração.

- implementar cabeçalhos, filtros, tabs, cartões, painéis, métricas e estados;
- harmonizar navbar, sidebar, topbar e navegação móvel;
- consolidar diálogos, folhas, toasts e barras de acção;
- documentar contratos e variantes;
- substituir duplicação apenas depois de cada componente estar testado.

**Saída:** catálogo interno de componentes pronto para consumo.

### Fase 3 — Páginas públicas e autenticação

**Objectivo:** levar a identidade à experiência de descoberta e entrada.

- migrar listagens públicas;
- migrar detalhes e perfis públicos;
- harmonizar login e registo;
- validar estados sem sessão e com sessão;
- confirmar que a landing continua distinta e estável.

**Saída:** percurso público completo e coerente.

### Fase 4 — Estudante, empresa e mentor

**Objectivo:** aplicar a linguagem operacional às áreas principais.

- migrar dashboards e perfis;
- migrar feed, formulários e candidaturas;
- migrar candidatos e pedidos de mentoria;
- confirmar navegação e conteúdo dos três perfis;
- validar computador, tablet e smartphone em cada fluxo.

**Saída:** áreas de utilização quotidiana com o novo sistema.

### Fase 5 — Administração e dados densos

**Objectivo:** aplicar a identidade sem prejudicar análise e segurança.

- migrar visão geral, moderação, contas e auditoria;
- uniformizar tabelas, filtros, estados e confirmações;
- validar acções sensíveis e feedback;
- testar conteúdo extenso e grande número de linhas.

**Saída:** administração coerente, legível e auditável.

### Fase 6 — Consolidação e polimento

**Objectivo:** remover inconsistências e preparar integração final.

- eliminar estilos obsoletos e duplicados;
- confirmar que `landing.css` contém apenas padrões exclusivos;
- verificar acessibilidade, desempenho e movimento reduzido;
- executar regressão integral dos quatro perfis;
- actualizar mapa de páginas, regras e estado do projecto;
- obter aprovação visual final antes da integração em `main`.

**Saída:** sistema completo, documentado e verificável.

---

## 12. Estratégia de ramos e Pull Requests

`main` permanece o único ramo estável. Toda a implementação deverá ocorrer em ramos temporários criados a partir do `main` actualizado e integrados por Pull Request.

Exemplo de divisão:

| Entrega | Ramo temporário sugerido | Pull Request |
|---|---|---|
| Auditoria e tokens | `feature/design-system-foundations` | fundações e testes de tokens |
| Componentes | `feature/design-system-components` | componentes e estruturas partilhadas |
| Área pública | `feature/design-public-pages` | descoberta, detalhes e autenticação |
| Áreas principais | `feature/design-role-workspaces` | estudante, empresa e mentor |
| Administração | `feature/design-admin-workspace` | moderação, contas e auditoria |
| Consolidação | `fix/design-system-regressions` | correcções e remoção de obsoletos |

Regras:

- nenhum agente ou colaborador deverá alterar directamente `main`;
- cada ramo deverá tratar uma entrega coerente e verificável;
- cada Pull Request deverá indicar páginas, componentes, estados e larguras alterados;
- a pré-visualização da Vercel deverá ser usada para revisão visual;
- a integração dependerá de testes aprovados e revisão de outro colaborador;
- alterações solicitadas na revisão deverão ser resolvidas no mesmo ramo;
- o ramo temporário deverá ser removido depois da integração;
- falhas encontradas fora do âmbito deverão ser registadas e tratadas noutro ramo.

Enquanto a política de `main` como único ramo permanente estiver activa, não será necessário manter um ramo `develop` permanente.

---

## 13. Estratégia de testes

### 13.1 Verificações automáticas existentes

Executar em todas as entregas:

```powershell
node tests/verificar_html_css.js
node tests/verificar_css_componentes.js
node tests/verificar_navegacao_movel.js
Get-ChildItem frontend/assets/js -Filter *.js | ForEach-Object { node --check $_.FullName }
git diff --check
```

### 13.2 Testes a acrescentar durante a implementação

- contrato dos tokens semânticos;
- classes e variantes obrigatórias de cada componente;
- ausência de IDs HTML duplicados;
- referências locais e ligações internas;
- paridade entre sidebar e navegação móvel por perfil;
- existência de estados vazios e mensagens de feedback;
- proibição de variáveis CSS indefinidas;
- ausência de padrões obsoletos depois da migração;
- redução de movimento nos componentes animados;
- integridade da ordem de títulos e nomes acessíveis essenciais.

### 13.3 Matriz visual mínima

| Dimensão | Contexto |
|---|---|
| `320 × 568` | smartphone pequeno |
| `390 × 844` | smartphone comum |
| `430 × 932` | smartphone largo |
| `768 × 1024` | tablet vertical |
| `1024 × 768` | tablet horizontal/computador compacto |
| `1366 × 768` | portátil comum |
| `1440 × 900` | computador de referência |
| `1920 × 1080` | ecrã largo com contentor controlado |

### 13.4 Cenários obrigatórios

- visitante sem sessão;
- estudante com perfil incompleto e completo;
- empresa com e sem candidatos;
- mentor com e sem pedidos;
- administrador com filas vazias e preenchidas;
- lista sem resultados depois de filtrar;
- conteúdo com títulos, nomes e descrições longos;
- navegação apenas por teclado;
- zoom a `200%`;
- preferência de movimento reduzido;
- abertura e fecho de folha móvel, diálogo e menu;
- teclado virtual aberto em formulário móvel;
- ligação lenta simulada para estados de carregamento;
- erro recuperável e acção repetida.

### 13.5 Orçamento de desempenho

- não adicionar bibliotecas visuais sem justificação aprovada;
- preferir CSS, SVG local e recursos já existentes;
- impedir animações que provoquem alterações repetidas de layout;
- medir tamanho total de CSS e JavaScript em cada fase;
- justificar qualquer crescimento superior a 15% no recurso alterado;
- manter a primeira apresentação independente do futuro back-end;
- verificar ausência de pedidos externos desnecessários.

---

## 14. Critérios de aceitação

### 14.1 Identidade

- todas as páginas pertencem visualmente ao ITC Talent Hub;
- a landing continua a ser a expressão mais artística, sem ficar isolada;
- público escuro e dashboard claro permanecem intencionalmente distintos;
- o laranja mantém-se próximo da proporção de 10%;
- não existem faixas claras e escuras alternadas nas páginas públicas;
- os sinais de trajecto têm função compreensível.

### 14.2 Componentes

- padrões repetidos usam um contrato comum;
- variantes de contexto não duplicam a estrutura sem necessidade;
- todos os estados aplicáveis estão representados;
- conteúdo dinâmico é inserido de forma segura;
- componentes não dependem de uma única página para funcionar;
- documentação e testes acompanham cada componente transversal.

### 14.3 Desktop e tablet

- não existe conteúdo excessivamente esticado em ecrãs largos;
- sidebar, topbar, cabeçalhos e grelhas permanecem alinhados;
- filtros, tabelas e acções mantêm legibilidade;
- não existem áreas vazias sem intenção;
- orientação de tablet não quebra a hierarquia.

### 14.4 Mobile

- todas as páginas funcionam a partir de `320px`;
- não existe rolagem horizontal inesperada;
- a barra inferior não cobre conteúdo nem acções;
- folhas e diálogos controlam e devolvem o foco;
- todos os alvos principais têm, pelo menos, `44 × 44px`;
- a tarefa principal pode ser concluída sem depender de hover;
- tabelas e grelhas mantêm toda a informação essencial;
- teclado virtual e áreas seguras não bloqueiam formulários.

### 14.5 Qualidade

- os testes existentes e novos passam;
- não existem classes ou variáveis CSS em falta;
- referências locais e ligações internas permanecem válidas;
- não existem erros de sintaxe JavaScript;
- os quatro perfis conservam os destinos e permissões demonstrativos;
- o HTML mantém semântica e hierarquia de títulos;
- a pré-visualização da Vercel é revista antes de cada integração;
- documentação e estado do projecto são actualizados no marco final.

---

## 15. Ficheiros previstos

### Alteração provável

- `frontend/assets/css/main.css`;
- `frontend/assets/css/components.css`;
- `frontend/assets/css/forms.css`;
- `frontend/assets/css/responsive.css`;
- `frontend/assets/css/admin.css`;
- `frontend/assets/css/landing.css`;
- `frontend/assets/js/main.js`;
- `frontend/assets/js/navigation.js`;
- módulos de domínio que geram cartões, listas e estados;
- componentes HTML existentes;
- páginas HTML migradas por família;
- testes estáticos e de contrato;
- `docs/frontend-page-map.md`;
- `ESTADO_DO_PROJECTO.md` no ponto de controlo final.

### Criação condicionada a repetição comprovada

- módulo JavaScript de componentes transversais;
- fragmentos para cabeçalhos ou diálogos realmente globais;
- documentação curta de contratos de componentes;
- teste específico do sistema visual.

Não deverão ser criados ficheiros vazios, bibliotecas paralelas de estilos ou componentes com uma única utilização.

---

## 16. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| copiar a landing literalmente | adaptar a identidade à tarefa e ao contexto |
| excesso de ornamento | exigir função para cada sinal visual |
| CSS crescer sem controlo | migrar por componentes e remover obsoletos por fase |
| divergência entre desktop e mobile | partilhar contratos e testar a matriz completa |
| divergência entre perfis | manter navegação e permissões numa fonte única |
| regressão em páginas já funcionais | capturas de referência e testes antes de cada migração |
| perda de densidade na administração | dar prioridade à leitura, estado e auditoria |
| conteúdo dinâmico quebrar layouts | testar textos longos, listas vazias e grandes volumes |
| animação afectar acessibilidade | limitar movimento e respeitar preferência reduzida |
| alteração visual misturar nova funcionalidade | separar explicitamente redesign e comportamento |

---

## 17. Fora do âmbito

- back-end, base de dados e autenticação real;
- alteração das permissões dos quatro perfis;
- chat, notificações reais ou sincronização em tempo real;
- migração para framework JavaScript;
- aplicação móvel nativa;
- PWA e funcionamento offline;
- novo logótipo ou mudança da paleta estrutural;
- compra de imagens, tipos de letra ou bibliotecas;
- analytics, personalização algorítmica ou recomendações reais;
- alteração de conteúdos fictícios para dados de produção.

---

## 18. Sequência recomendada para aprovação

1. aprovar este plano e a adaptação da identidade por contexto;
2. aprovar a matriz de componentes e os limites de componentização;
3. executar a auditoria visual da Fase 0;
4. apresentar uma página-piloto pública e um dashboard-piloto em computador e mobile;
5. validar a direcção antes da migração em massa;
6. migrar por famílias de páginas através de Pull Requests separados;
7. executar regressão integral e revisão visual na Vercel;
8. integrar o marco aprovado em `main` e remover os ramos temporários.

### Páginas-piloto recomendadas

- **Pública:** `frontend/pages/projects/projects.html`, por reunir cabeçalho, pesquisa, filtros, cartões e estado vazio;
- **Autenticada:** `frontend/pages/dashboard.html`, por reunir navegação, topbar, métricas, painéis e próximos passos;
- **Mobile:** as duas páginas anteriores a `390px`, validando barra inferior, cabeçalho contextual, folha de filtros e conteúdo vertical.

A execução em massa só deverá começar depois de estas duas páginas provarem que a identidade funciona tanto no contexto escuro como no espaço de trabalho claro.

---

## 19. Registo da execução aprovada

### 19.1 Sistema implementado

- tokens semânticos para trajectos, grelha, espaçamento e camadas;
- componente contextual numerado para as 26 páginas;
- cabeçalhos editoriais nas áreas públicas e cabeçalhos operacionais nas áreas autenticadas;
- numeração e continuidade visual em secções, métricas, painéis, formulários e actividade;
- composição comum para detalhes de projecto e oportunidade;
- formulário e acessos demonstrativos harmonizados com a identidade;
- tabelas móveis convertidas em cartões rotulados;
- folha móvel de filtros com fundo modal, fecho por `Escape`, contenção e retorno de foco;
- adaptação própria para administração, moderação e auditoria;
- suporte para `safe-area` e `prefers-reduced-motion`.

### 19.2 Cobertura validada

- 10 rotas públicas, incluindo autenticação, verificadas a `320 × 568` e `390 × 844`;
- 16 rotas autenticadas dos perfis Estudante, Empresa, Mentor e Administrador verificadas a `320 × 568` e `390 × 844`;
- as 26 páginas verificadas também a `1440 × 900`;
- nenhuma das rotas ensaiadas apresentou rolagem horizontal inesperada;
- páginas de detalhe, login, formulário de projecto e áreas administrativas revistas visualmente;
- correcção do filtro de candidaturas quando a vista é aberta dentro do painel persistente sem o campo de pesquisa específico.

### 19.3 Protecção automática

O teste `tests/verificar_identidade_global.js` protege o mapeamento das 26 páginas, os recursos comuns, os componentes de contexto, a folha móvel de filtros, as áreas seguras, a redução de movimento e as quatro entradas demonstrativas. O teste foi acrescentado ao comando de construção da Vercel, mas só produzirá efeitos na publicação depois da integração em `main`.

### 19.4 Próximo ponto de controlo

Rever as alterações no ramo, abrir o Pull Request, confirmar a pré-visualização da Vercel e só depois integrar em `main`. A remoção do ramo temporário deverá ocorrer depois da validação da versão publicada.
