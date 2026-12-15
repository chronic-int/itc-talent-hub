# Plano de Melhoria do CSS e da Experiência do Dashboard Administrativo — ITC Talent Hub

> **Registo histórico de trabalho concluído.** O estado de implementação e as instruções operacionais abaixo descrevem a tarefa aprovada na altura; não são uma autorização para alterar a aplicação agora. O âmbito e os perfis administrativos actuais constam de [ESTADO_DO_PROJECTO.md](../../ESTADO_DO_PROJECTO.md) e [docs/features.md](../features.md).

## Estado

**Implementado em 17 de Agosto de 2026 após aprovação explícita do utilizador e verificação técnica completa.**

Todas as alterações estruturais, isolamento via `admin.css`, harmonização das 4 áreas administrativas e testes de integridade foram executados com sucesso.

---

## Instrução Principal para o Gemini

### Missão

Depois de o utilizador aprovar explicitamente este plano, implementar a melhoria visual e estrutural das quatro áreas administrativas do ITC Talent Hub:

1. visão geral da administração;
2. moderação de conteúdo;
3. contas sinalizadas;
4. logs e auditoria.

O resultado deverá corrigir os defeitos observados no CSS actual, sem alterar a matriz de permissões, a lógica de sessão, as regras de moderação ou os limites de acesso do administrador.

### Regra de autorização

Se o estado deste documento ainda indicar “aguarda aprovação”, o Gemini deverá limitar-se a analisar e explicar o plano. Não deverá editar HTML, CSS ou JavaScript até receber a aprovação explícita do utilizador.

### Documentos que o Gemini deve ler integralmente antes de editar

Seguir esta ordem:

1. `AGENTS.md`;
2. este plano;
3. `docs/rules/DESIGN.md`;
4. `docs/rules/CODE_STYLE.md`;
5. `docs/rules/SECURITY.md`;
6. `docs/rules/QUALITY.md`;
7. `ESTADO_DO_PROJECTO.md`;
8. `docs/planos/PLANO_IMPLEMENTACAO_COMPLETA_CSS_E_VERIFICACAO_HTML.md`, se continuar presente.

O Gemini não deverá inferir que um plano marcado como implementado prova que o resultado visual está correcto. Deverá confirmar o comportamento real no código e no navegador.

### Preservação obrigatória do trabalho existente

Na data desta proposta existem alterações locais ainda não registadas em ficheiros que também fazem parte deste plano, incluindo CSS partilhado e `frontend/pages/admin/admin-dashboard.html`. Essas alterações pertencem ao utilizador ou a trabalho anterior e devem ser preservadas.

Antes de editar, o Gemini deverá:

```powershell
git status --short
git diff -- frontend/assets/css frontend/pages/admin frontend/assets/js/admin.js
```

É proibido:

- executar `git reset --hard`;
- executar `git checkout --` para descartar alterações;
- substituir integralmente um ficheiro sem rever o respectivo conteúdo e diff;
- apagar o teste ou o plano CSS já existente;
- criar commit, ramo, etiqueta, remoto ou `push` sem autorização separada.

Se encontrar alterações incompatíveis com este plano, deverá parar e explicar o conflito ao utilizador, indicando os ficheiros e as decisões necessárias.

### Regras técnicas não negociáveis

- usar HTML semântico, CSS simples e JavaScript apenas quando indispensável;
- usar nomes de classes descritivos em português, sem acentos, seguindo o padrão existente;
- não usar estilos inline;
- não usar `!important` para resolver problemas de cascata;
- não copiar estilos de templates de administração genéricos;
- não usar laranja como cor dominante;
- não remover foco visível de botões, ligações, campos ou outros controlos interactivos;
- não alterar dados demonstrativos, credenciais ou permissões;
- não acrescentar pesquisa, paginação, exportação ou filtros com lógica fictícia não aprovada;
- não transformar logs de auditoria em conteúdo editável;
- não permitir eliminação definitiva de contas;
- preservar a navegação SPA e o dashboard-base persistente.

### Resultado mínimo esperado

O Gemini só deverá declarar a tarefa concluída quando:

- a grelha de métricas funcionar realmente como grelha;
- a visão geral tiver densidade e hierarquia adequadas;
- as quatro áreas administrativas partilharem a mesma linguagem visual;
- os estados de risco e as acções destrutivas forem claros;
- computador, tablet e telemóvel tiverem sido verificados;
- os dashboards dos restantes perfis não tiverem sofrido regressões;
- todos os testes indicados neste documento tiverem sido executados ou as limitações tiverem sido declaradas.

---

## 1. Objectivo

Transformar o dashboard do administrador num centro de controlo claro, compacto e confiável, preservando:

- a identidade visual premium do ITC Talent Hub;
- a sidebar em azul-noite e o espaço de trabalho claro;
- o laranja como acento limitado a foco, selecção e prioridade;
- os limites funcionais já definidos para o administrador;
- a navegação persistente dentro do mesmo dashboard.

O plano abrange a visão geral, a moderação, as contas sinalizadas e os logs de auditoria.

---

## 2. Diagnóstico Confirmado

### 2.1 Falha estrutural na grelha de métricas

O selector `.grelha-metricas` recebe alterações de `grid-template-columns` nos pontos de quebra de `responsive.css`, mas perdeu a declaração base `display: grid`. Como consequência:

- os quatro cartões aparecem empilhados mesmo num ecrã de `1440 × 900`;
- cada cartão ocupa toda a largura disponível;
- existe espaço vazio excessivo dentro dos cartões;
- a fila de moderação fica fora da primeira dobra do ecrã;
- as regras responsivas de colunas não produzem efeito.

### 2.2 CSS genérico e sem isolamento administrativo

Os componentes administrativos dependem de selectores globais como `.painel`, `.metrica`, `.filtros`, `.tabela` e `.item-actividade`. A ausência de um âmbito próprio torna a cascata frágil e permite que uma alteração destinada a outra página quebre o dashboard administrativo.

### 2.3 Hierarquia visual insuficiente

- as métricas não distinguem informação operacional de alertas prioritários;
- o cartão “Para rever” tem praticamente o mesmo peso dos indicadores informativos;
- o cabeçalho ocupa espaço sem oferecer atalhos operacionais suficientes;
- a pesquisa desactivada parece um controlo disponível;
- a fila de moderação, que deveria ser a prioridade do administrador, surge demasiado abaixo no ecrã.

### 2.4 Problemas nas áreas administrativas relacionadas

- em Moderação, os cartões são demasiado altos, o autor fica truncado e as acções não formam uma hierarquia clara;
- o filtro activo utiliza um cinzento genérico, sem ligação à identidade visual;
- o foco colocado no título durante a navegação SPA apresenta um contorno nativo preto e visualmente agressivo;
- em Contas sinalizadas, a nota sobre limites administrativos apresenta os itens concatenados e sem separação visual;
- as acções “Suspender”, “Banir” e “Reactivar” não comunicam com clareza o respectivo risco;
- em Auditoria, a acção e o alvo aparecem concatenados na mesma célula;
- a barra de filtros ocupa toda a largura com pouco conteúdo e baixa densidade informativa;
- no telemóvel, as métricas em coluna única atrasam demasiado o acesso à fila de moderação.

### 2.5 Lacuna nos testes actuais

A verificação existente consegue detectar classes ausentes, mas uma classe definida não garante que possua todas as propriedades necessárias. O caso de `.grelha-metricas` demonstra que a cobertura nominal de CSS não substitui testes de propriedades calculadas e validação visual.

---

## 3. Direcção Visual Proposta

### 3.1 Princípio do dashboard

O dashboard deverá comunicar três níveis de informação:

1. **Estado geral:** utilizadores, projectos e oportunidades;
2. **Prioridade operacional:** conteúdo e contas por rever;
3. **Rastreabilidade:** actividade recente e auditoria.

### 3.2 Composição para computador

```text
┌──────────────────────────────────────────────────────────────┐
│ Visão administrativa                     Consultar auditoria │
│ Estado da plataforma e prioridades                          │
├────────────┬────────────┬────────────┬────────────────────────┤
│Utilizadores│ Projectos  │Oportunidades│ Alertas para rever     │
├───────────────────────────────────────┬───────────────────────┤
│ Fila de moderação                     │ Saúde operacional     │
│ Conteúdo, motivo, tempo e acção       │ Aprovação e limites   │
├───────────────────────────────────────┴───────────────────────┤
│ Actividade semanal e últimos registos de auditoria           │
└──────────────────────────────────────────────────────────────┘
```

### 3.3 Linguagem visual

- fundo geral `#F8FAFC`, com cartões brancos e bordas `#E2E8F0`;
- títulos em `#0F172A` e texto de apoio com contraste mínimo verificável;
- azul-escuro para estrutura, ícones informativos e elementos neutros;
- laranja apenas no item activo, foco, CTA principal e alertas prioritários;
- vermelho reservado a acções destrutivas ou estados críticos;
- âmbar para atenção, verde para sucesso e azul para informação, sempre como cores semânticas e não decorativas;
- sombras discretas, evitando cartões excessivamente luminosos ou efeitos genéricos de template.

---

## 4. Arquitectura CSS Proposta

### 4.1 Isolamento dos estilos administrativos

Criar `frontend/assets/css/admin.css`, carregado apenas nas páginas administrativas e depois dos estilos partilhados. Todas as novas regras deverão ficar limitadas por uma classe de contexto, por exemplo:

```css
.dashboard-admin { /* contexto */ }
.dashboard-admin__metricas { /* grelha */ }
.dashboard-admin__fila { /* prioridade operacional */ }
.dashboard-admin__estado { /* painel lateral */ }
```

Este isolamento impedirá que correcções administrativas alterem os dashboards de estudante, empresa ou mentor.

### 4.2 Correcção do componente partilhado

Restabelecer a estrutura base de `.grelha-metricas` no ficheiro partilhado apropriado:

```css
.grelha-metricas {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
```

As variantes específicas de dimensão, prioridade e conteúdo ficarão em `admin.css`.

### 4.3 Cascata e responsabilidades

- `main.css`: tokens e estrutura global;
- `components.css`: componentes reutilizáveis completos;
- `forms.css`: formulários e controlos;
- `responsive.css`: comportamento transversal responsivo;
- `admin.css`: composição, variantes e excepções exclusivas da administração.

Não serão usados `!important`, selectores excessivamente específicos nem duplicação de tokens.

---

## 5. Melhorias por Área

### 5.1 Visão geral

- apresentar quatro métricas compactas na mesma linha em ecrãs largos;
- reduzir a altura mínima dos cartões e eliminar espaços vazios;
- acrescentar contexto curto às métricas, sem inventar dados críticos;
- destacar “Para rever” como prioridade, sem transformar todos os cartões em alertas laranja;
- manter a fila de moderação visível na primeira dobra a `1440 × 900`;
- tornar a fila mais densa, com motivo, antiguidade e acção alinhados;
- manter “Limites administrativos” como nota de governação, com menor peso do que a fila operacional;
- melhorar o gráfico semanal com eixos, rótulos legíveis e contraste acessível.

### 5.2 Moderação de conteúdo

- reduzir a altura dos cartões e organizar autor, estado, conteúdo e acções numa grelha consistente;
- impedir truncamento prematuro do nome e da função do autor;
- distinguir visualmente “Ocultar” de “Remover”;
- dar ao filtro activo um estado coerente com a sidebar e com `aria-pressed` ou equivalente;
- desenhar estados de foco próprios para botões e remover o contorno nativo do `h1` focado programaticamente, sem prejudicar a navegação por teclado;
- prever estado vazio e contagem de resultados.

### 5.3 Contas sinalizadas

- transformar a nota de limites numa lista legível com ícones discretos e espaçamento;
- separar risco, estado e acções através de badges semânticos;
- apresentar “Suspender” como acção de precaução, “Banir” como destrutiva e “Reactivar” como recuperação;
- manter confirmação e justificação obrigatórias;
- melhorar a tabela em computador e os cartões de linha em telemóvel.

### 5.4 Logs e auditoria

- separar visualmente a acção do respectivo alvo;
- formatar data e hora de modo legível em Português de Portugal;
- compactar a barra de filtros e preparar espaço para pesquisa e intervalo temporal futuros, sem implementar lógica não aprovada;
- preservar o carácter estritamente só de leitura;
- destacar resultados por semântica, mantendo os registos neutros e fáceis de comparar;
- melhorar a leitura da tabela empilhada em telemóvel.

### 5.5 Topbar e sidebar

- manter a sidebar actual, corrigindo apenas alinhamentos que afectem o contexto administrativo;
- apresentar visualmente a pesquisa desactivada como indisponível no modo demonstrativo, evitando sugerir funcionalidade activa;
- alinhar badges, avatar e estados de modo demonstrativo;
- manter o item activo e a navegação SPA sem recarregar o dashboard.

---

## 6. Responsividade Proposta

| Largura | Métricas | Conteúdo principal |
|---|---|---|
| `≥ 1200 px` | quatro colunas | fila e painel lateral em duas colunas |
| `768–1199 px` | duas colunas | painéis empilhados ou proporção ajustada |
| `390–767 px` | duas métricas compactas por linha quando houver espaço | conteúdo em coluna única |
| `< 390 px` | uma coluna compacta | acções a toda a largura e tabelas em cartões |

Em todos os tamanhos serão verificados scroll horizontal, corte de texto, sobreposição, foco visível e acesso à acção principal.

---

## 7. Fases de Execução

### Fase 1 — Correcção estrutural

- corrigir `.grelha-metricas` e rever as propriedades base dos componentes administrativos;
- introduzir o contexto `.dashboard-admin` e o ficheiro `admin.css`;
- eliminar conflitos e duplicações relevantes da cascata.

### Fase 2 — Redesign da visão geral

- reorganizar métricas, fila, estado operacional e gráfico;
- aplicar hierarquia, densidade e cores semânticas;
- preservar conteúdo e permissões já aprovados.

### Fase 3 — Harmonização das áreas administrativas

- corrigir Moderação, Contas sinalizadas e Auditoria;
- uniformizar filtros, tabelas, badges, acções e estados vazios;
- corrigir foco programático e estados interactivos.

### Fase 4 — Responsividade e acessibilidade

- validar `390 × 844`, `768 × 1024`, `1024 × 768` e `1440 × 900`;
- testar teclado, contraste, foco, redução de movimento e leitura de tabelas;
- confirmar ausência de regressões nos restantes perfis.

### Fase 5 — Verificação e documentação

- ampliar o teste de CSS para verificar propriedades calculadas críticas;
- testar a navegação SPA e as acções administrativas existentes;
- actualizar `ESTADO_DO_PROJECTO.md` e este plano apenas depois da conclusão verificada.

---

## 8. Ficheiros Previstos

- `frontend/assets/css/admin.css` — novo âmbito visual administrativo;
- `frontend/assets/css/components.css` — correcção dos componentes partilhados incompletos;
- `frontend/assets/css/responsive.css` — pontos de quebra transversais estritamente necessários;
- `frontend/pages/admin/admin-dashboard.html` — contexto e composição da visão geral;
- `frontend/pages/admin/moderation.html` — estrutura compacta e estados dos filtros;
- `frontend/pages/admin/suspicious-accounts.html` — limites, tabela e acções;
- `frontend/pages/admin/audit-logs.html` — filtros e separação semântica dos dados;
- `frontend/assets/js/admin.js` — apenas se forem necessários atributos de estado ou marcação acessível;
- `tests/verificar_html_css.js` — propriedades críticas e regressões estruturais;
- `ESTADO_DO_PROJECTO.md` — registo do resultado no ponto de controlo aprovado.

### 8.1 Alterações exactas esperadas por ficheiro

| Ficheiro | Alteração obrigatória | Limite |
|---|---|---|
| `frontend/assets/css/components.css` | Restabelecer a estrutura base de `.grelha-metricas` e completar apenas componentes verdadeiramente partilhados. | Não colocar aqui toda a composição do administrador. |
| `frontend/assets/css/admin.css` | Concentrar o layout, as variantes, as cores semânticas e os pontos de quebra exclusivos da administração. | Não afectar páginas públicas nem outros perfis. |
| `frontend/assets/css/responsive.css` | Manter apenas regras transversais que sejam utilizadas por mais de um perfil. | Evitar duplicar os pontos de quebra de `admin.css`. |
| `frontend/pages/admin/admin-dashboard.html` | Adicionar o contexto administrativo e reorganizar a visão geral conforme a composição aprovada. | Não alterar métricas ou permissões sem justificação funcional. |
| `frontend/pages/admin/moderation.html` | Carregar `admin.css`, aplicar o contexto e melhorar a estrutura de filtros e listagem. | Não remover o diálogo nem a justificação obrigatória. |
| `frontend/pages/admin/suspicious-accounts.html` | Carregar `admin.css`, estruturar a nota de limites e preparar a tabela responsiva. | Não expor dados privados nem adicionar eliminação de conta. |
| `frontend/pages/admin/audit-logs.html` | Carregar `admin.css`, compactar filtros e manter a tabela estritamente só de leitura. | Não adicionar edição ou remoção de logs. |
| `frontend/assets/js/admin.js` | Acrescentar classes, wrappers e atributos de acessibilidade necessários ao HTML criado dinamicamente. | Não reescrever a lógica de moderação e persistência sem necessidade. |
| `frontend/assets/js/area-autenticada.js` | Ajustar apenas o foco programático caso a solução exija alteração funcional. | Preferir primeiro uma solução CSS limitada a `h1[tabindex="-1"]`. |
| `tests/verificar_html_css.js` | Acrescentar verificações estruturais específicas do administrador. | Não considerar “classe existente” como prova suficiente de layout correcto. |

### 8.2 Classes de contexto recomendadas

O Gemini deverá usar uma convenção coerente e não misturar várias nomenclaturas para o mesmo objectivo. A proposta preferencial é:

```text
pagina-admin
app-conteudo--admin
admin-resumo
admin-resumo__metricas
admin-metrica
admin-metrica--prioridade
admin-operacao
admin-operacao__fila
admin-operacao__estado
admin-filtros
admin-tabela
admin-accao--precaucao
admin-accao--perigo
admin-accao--recuperacao
```

Não é obrigatório criar todas estas classes. Cada classe criada deverá possuir responsabilidade real e aparecer no HTML ou no JavaScript que gera a marcação.

### 8.3 Ordem de carregamento do CSS administrativo

Nas quatro páginas administrativas, `admin.css` deverá ser carregado depois dos estilos partilhados para permitir variantes limitadas ao contexto administrativo:

```html
<link rel="stylesheet" href="../../assets/css/main.css">
<link rel="stylesheet" href="../../assets/css/components.css">
<link rel="stylesheet" href="../../assets/css/forms.css">
<link rel="stylesheet" href="../../assets/css/responsive.css">
<link rel="stylesheet" href="../../assets/css/admin.css">
```

As media queries específicas do administrador deverão ficar no final de `admin.css`. Assim, não será necessário aumentar a especificidade artificialmente nem usar `!important`.

---

## 9. Critérios de Aceitação

1. A grelha de métricas apresenta quatro colunas a `1440 × 900`, duas em tablet e composição adequada em telemóvel.
2. A fila de moderação é visível na primeira dobra do dashboard em computador.
3. Nenhuma página administrativa depende de uma propriedade crítica definida apenas dentro de uma media query.
4. Moderação, contas e auditoria utilizam a mesma hierarquia de filtros, badges, tabelas e acções.
5. Acções destrutivas são claramente distinguíveis e continuam a exigir confirmação e justificação.
6. O administrador continua sem acesso a credenciais, dados privados, representação de utilizadores ou eliminação definitiva de contas.
7. O foco é visível nos controlos interactivos, sem contorno nativo indevido no título focado pela SPA.
8. Não existem texto concatenado, truncamento injustificado, sobreposição ou scroll horizontal inesperado.
9. A consola não apresenta erros nas quatro áreas administrativas.
10. Os testes confirmam propriedades calculadas críticas, e não apenas a existência nominal das classes.
11. Os dashboards dos restantes perfis não sofrem regressões visuais.
12. `git diff --check` e as verificações HTML, JavaScript e CSS ficam aprovadas antes de qualquer commit.

---

## 10. Fora do Âmbito

Este plano não autoriza:

- implementação de back-end, base de dados ou autenticação real;
- acesso administrativo a palavras-passe, emails ou contactos privados;
- entrada na conta de outro utilizador;
- eliminação definitiva de contas ou edição de logs;
- alteração da matriz de permissões;
- criação de commit, integração, etiqueta, remoto ou publicação.

---

## 11. Sequência Exacta de Execução para o Gemini

### Passo 1 — Estabelecer a linha de base

1. Ler os documentos obrigatórios.
2. Executar `git status --short`.
3. Inspeccionar os diffs dos ficheiros que serão alterados.
4. Iniciar o servidor local sem alterar dados do projecto.
5. Abrir a conta administrativa demonstrativa.
6. Registar o comportamento inicial em `1440 × 900` e `390 × 844`.
7. Confirmar que `.grelha-metricas` apresenta `display: block` ou equivalente incorrecto antes da correcção.

O registo inicial não deverá ser preparado para commit. Capturas temporárias devem ficar fora do repositório, salvo pedido contrário do utilizador.

### Passo 2 — Corrigir a fundação CSS

1. Localizar todas as declarações de `.grelha-metricas`.
2. Restaurar `display: grid`, quatro colunas e `gap` na regra base partilhada.
3. Confirmar que os pontos de quebra alteram efectivamente o número de colunas.
4. Criar `admin.css` com o contexto administrativo.
5. Carregar o novo ficheiro nas quatro páginas administrativas.
6. Reabrir a visão geral e confirmar as propriedades calculadas antes de avançar.

Não avançar para o redesign se a grelha continuar a ser apresentada como bloco.

### Passo 3 — Melhorar a visão geral

1. Adicionar uma classe de contexto ao `<body>` ou ao `<main>` sem remover as classes existentes.
2. Compactar o cabeçalho e manter “Consultar auditoria” como acção secundária.
3. Organizar as quatro métricas numa grelha clara.
4. Usar azul ou neutros nas três métricas informativas.
5. Reservar o tratamento de prioridade para “Para rever”.
6. Organizar “Fila de moderação” e “Limites administrativos” em duas colunas no computador.
7. Garantir que pelo menos o início da fila de moderação aparece na primeira dobra a `1440 × 900`.
8. Refinar o gráfico sem introduzir bibliotecas externas.

### Passo 4 — Corrigir a moderação

1. Rever `criarItemModeracao()` em `admin.js`.
2. Acrescentar classes semânticas aos blocos de autor, estado, corpo e acções.
3. Manter `textContent` e criação segura por DOM; não usar `innerHTML` com conteúdo de utilizador.
4. Tornar os cartões compactos e impedir truncamento injustificado do autor.
5. Actualizar `aria-pressed` nos filtros quando o estado `.activo` mudar.
6. Distinguir “Ocultar”, “Remover” e “Restaurar”.
7. Preservar o diálogo, os doze caracteres mínimos e o registo de auditoria.

### Passo 5 — Corrigir contas sinalizadas

1. Transformar `.nota-limites` numa estrutura flexível ou em grelha com separação legível.
2. Rever `criarLinhaConta()` e atribuir classes de risco e estado sem depender apenas do texto.
3. Manter os `data-rotulo` usados pela tabela responsiva.
4. Diferenciar precaução, perigo e recuperação sem alterar as acções disponíveis.
5. Confirmar que os diálogos e a auditoria continuam a funcionar.

### Passo 6 — Corrigir logs e auditoria

1. Rever `criarLinhaLog()`.
2. Criar wrappers com classes próprias para acção, alvo e alteração de estado.
3. Garantir `display: block`, `flex` ou `grid` nos wrappers para eliminar texto concatenado.
4. Formatar a data apenas para apresentação, preservando o valor original dos dados.
5. Manter pesquisa, filtro de resultado e carácter só de leitura.
6. Não adicionar botões de editar ou apagar.

### Passo 7 — Corrigir foco e estados interactivos

1. Preservar o foco programático colocado pelo fluxo SPA para leitores de ecrã.
2. Limitar a remoção do contorno ao título não interactivo focado por `tabindex="-1"`.
3. Manter `:focus-visible` perceptível em ligações, botões, campos, filtros e acções.
4. Verificar hover, active, disabled, sucesso, aviso, perigo e estado vazio.

### Passo 8 — Validar responsividade

Executar a revisão nas quatro dimensões mínimas:

- `390 × 844`;
- `768 × 1024`;
- `1024 × 768`;
- `1440 × 900`.

Em cada dimensão, confirmar:

- quantidade correcta de colunas das métricas;
- ausência de scroll horizontal inesperado;
- visibilidade das acções;
- ausência de texto cortado ou concatenado;
- abertura e fecho da sidebar;
- leitura das tabelas;
- foco e contraste.

### Passo 9 — Verificar regressões

Reabrir pelo menos:

- dashboard do estudante;
- dashboard da empresa;
- dashboard do mentor;
- feed;
- uma página pública escura.

Confirmar que as alterações partilhadas não modificaram indevidamente estes contextos.

### Passo 10 — Documentar sem efectuar Git não autorizado

1. Executar todas as verificações da secção seguinte.
2. Actualizar o estado deste plano para “Implementado” apenas se todos os critérios bloqueadores passarem.
3. Actualizar `ESTADO_DO_PROJECTO.md` com trabalho e verificações realmente executados.
4. Apresentar o resultado ao utilizador.
5. Não preparar nem criar commit sem nova autorização explícita.

---

## 12. Verificações Obrigatórias

### 12.1 Verificações estáticas

```powershell
node --check frontend/assets/js/admin.js
node --check frontend/assets/js/area-autenticada.js
node tests/verificar_html_css.js
git diff --check
```

O Gemini deverá também confirmar:

- inclusão de `admin.css` nas quatro páginas;
- inexistência de IDs HTML duplicados;
- inexistência de recursos locais em falta;
- inexistência de `style="..."` introduzido nas páginas administrativas;
- inexistência de novos `!important` em `admin.css`;
- inexistência de `innerHTML` aplicado a dados de utilizadores;
- manutenção de `data-rotulo` nas tabelas responsivas.

### 12.2 Propriedades calculadas no navegador

Na visão geral administrativa, verificar com `getComputedStyle()` ou ferramenta equivalente:

| Elemento | `1440 × 900` | `768 × 1024` | `390 × 844` |
|---|---|---|---|
| `.grelha-metricas` | `display: grid`; quatro colunas | `display: grid`; duas colunas | duas colunas compactas ou uma abaixo de `390 px`, conforme a regra aprovada |
| `.grelha-dashboard` | duas colunas | uma coluna | uma coluna |
| `.app-conteudo` | sem overflow horizontal | sem overflow horizontal | sem overflow horizontal |

Não basta confirmar que o selector existe no ficheiro CSS.

### 12.3 Fluxos funcionais mínimos

1. Navegar entre as quatro áreas sem sair do dashboard-base.
2. Filtrar conteúdo em Moderação.
3. Ocultar ou remover uma publicação de demonstração com justificação válida.
4. Confirmar o registo correspondente na Auditoria.
5. Suspender uma conta de demonstração com justificação.
6. Confirmar alteração de estado e novo log.
7. Reactivar a conta para deixar a demonstração num estado utilizável.
8. Terminar sessão e confirmar protecção do acesso administrativo.

As alterações funcionais destes ensaios são demonstrativas e ficam em `sessionStorage`; não devem originar ficheiros de dados no repositório.

### 12.4 Condições que impedem declarar conclusão

O Gemini não deverá marcar o plano como implementado se ocorrer qualquer uma destas situações:

- grelha de métricas ainda empilhada em computador;
- acções destrutivas indistinguíveis;
- texto concatenado nas tabelas;
- perda de foco visível em controlos interactivos;
- regressão noutro dashboard;
- erro ou aviso relevante na consola;
- falha de sintaxe JavaScript;
- scroll horizontal inesperado;
- alteração das permissões administrativas;
- ficheiros do utilizador descartados;
- teste não executado sem limitação claramente declarada.

---

## 13. Formato da Entrega do Gemini

Ao terminar, o Gemini deverá apresentar ao utilizador um relatório curto, mas verificável, com esta estrutura:

```text
Resultado
- O que foi corrigido.

Ficheiros alterados
- Lista dos ficheiros e responsabilidade de cada um.

Verificações
- Comando ou ensaio executado: resultado real.
- Dimensões de ecrã verificadas.
- Estado da consola.

Limitações
- Tudo o que não foi possível verificar ou ficou fora do âmbito.

Git
- Estado da árvore de trabalho.
- Confirmação de que não houve commit ou publicação sem autorização.
```

O Gemini não deverá afirmar “100% concluído”, “sem erros” ou equivalente sem apresentar as verificações que sustentam essa afirmação.

---

## 14. Condição de Execução

> [!IMPORTANT]
> **Instrução para o Gemini: este plano aguarda aprovação explícita. Até essa aprovação, não efectue alterações ao HTML, CSS ou JavaScript do dashboard administrativo.**
