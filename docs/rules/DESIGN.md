# Regras de Design e Experiência — ITC Talent Hub

## Direcção principal

O ITC Talent Hub deve ser moderno, profissional, tecnológico, intuitivo e visualmente próprio. A interface deve impressionar pela hierarquia, profundidade, interacção e acabamento de classe mundial, não pela quantidade de efeitos.

Regra principal:

> Identidade institucional: usar o azul e o preto amostrados do logótipo oficial, com superfícies claras, texto legível e estados interactivos consistentes. As variantes de hover, foco e superfície são tons derivados para a interface, não cores oficiais.

Quando houver dúvida entre acrescentar um efeito e simplificar, simplificar.

---

## Identidade Própria e Coesão por Contexto

A plataforma divide-se em **dois contextos intencionais e coesos**, ambos de base clara:

1. **Contexto Público (Landing Page, Projectos, Oportunidades, Detalhes, Login e Registo):**
   * Excepção: a página inicial, o login e o registo usam o tema azul-escuro descrito abaixo.
   * Fundo branco ou neutro claro, com cartões e formulários de superfície branca.
   * Azul institucional nos CTAs, destaques, links activos e indicadores de foco.
   * Preto institucional nos títulos e texto principal; texto secundário em cinza acessível.

2. **Contexto Autenticado (Dashboards de TALENTO, EMPRESA e ADMINISTRADOR):**
   * Espaço de trabalho ergonómico (*Clean Professional Workspace* — fundo `#F7F8FC`).
   * Barra lateral azul-escura (`--dashboard-sidebar-bg`, `#0B1B2E`), com texto claro, item activo em azul institucional `#364C93` e contadores discretos; encolhe para só ícones e, no telemóvel (até 760 px), passa para uma barra no fundo com cinco separadores (ver «Telemóvel nas áreas autenticadas»). Fundo das áreas autenticadas `#F4F5F8`, conteúdo em caixas brancas com borda fina, números numa só faixa e listas compactas. Decisão do plano dos dashboards (Fase 1).
   * Capas de projectos, banners e ilustrações do feed são desenhos SVG gerados (traços sobre azul-escuro), com cores das variáveis `--painel-arte-*`; não se usam fotografias genéricas. Janelas de diálogo têm véu `--painel-veu`, foco preso e fecham com `Escape`; as animações de entrada desligam-se com movimento reduzido.
   * Cartões de métricas e tabelas em branco (`#FFFFFF`) com elevação suave e bordas subtis.

O logótipo oficial deve ser apresentado sem alterações, mantendo a proporção original. Em superfícies azuis, usar uma base branca atrás do ficheiro para preservar a leitura do símbolo e da identificação preta.

**Excepção provisória para superfícies escuras:** a página inicial usa `assets/images/logo-itc-sobre-azul.png`, versão com letras brancas e arco mais claro, no cabeçalho, na demonstração e no rodapé. O ficheiro oficial `logo-itc-oficial.png` não é alterado. Esta versão aguarda confirmação da equipa e só é usada na página inicial, na metade esquerda do login e do registo e na barra lateral azul-escura das áreas autenticadas. A página inicial tem também um tema azul-escuro próprio, com variáveis `--inicio-*` e `--demo-*` isoladas em `.pagina-inicio`. O login e o registo seguem o mesmo tema na metade esquerda, com o formulário numa metade clara; as variáveis `--auth-*` estão isoladas em `.pagina-autenticacao`, no `auth.css`.

Evitar totalmente o aspecto de template SaaS genérico, blocos desconectados, portal escolar antigo ou cópia do LinkedIn.

---

## Paleta de Cores

| Família | Cor | Origem / utilização |
|---|---|---|
| Azul institucional | `#364C93` | Amostrado do logótipo; CTAs, links activos, indicadores e item activo da barra lateral |
| Preto institucional | `#221E1E` | Amostrado do logótipo; títulos e texto principal |
| Superfícies | `#FFFFFF`, `#F7F8FC` | Base clara das páginas, cartões e áreas de trabalho |
| Neutros | `#475569`, `#64748B`, `#E2E6F0` | Texto secundário, metadados e limites |
| Estados | tokens semânticos de sucesso, aviso e erro | Reservados para comunicar estados, sem competir com a marca |

---

## Gradientes, Sombras e Brilho

- Utilizar gradientes apenas como apoio à hierarquia e profundidade.
- Manter gradientes e sombras discretos; reservar o azul para hierarquia e estados interactivos.
- Manter sombras discretas e coerentes com a elevação:
  - Usar sombras suaves e limites neutros sobre superfícies claras.
- Não aplicar brilho nem neon excessivo a todos os componentes.

---

## Tipografia

- Família principal: Inter, com alternativas sans-serif do sistema.
- Página inicial, login e registo: títulos em Archivo (largura 112%, peso 800) e restante texto em Inter. Os ficheiros `.woff2` (subconjunto latino, variáveis) ficam em `frontend/assets/fonts/` com as licenças OFL e são declarados com `@font-face` em `landing.css`, `auth.css` e `main.css`, sem pedidos a terceiros. Nas áreas autenticadas, o título de cada página (`.cabeca-pagina h1`) usa Archivo através de `--fonte-titulos`, como no protótipo dos dashboards; o restante texto usa `--fonte-principal`.
- Títulos fortes, curtos e com entrelinha controlada.
- Corpo entre 14 e 16 px, conforme contexto e dispositivo.
- Em todas as áreas: títulos em preto institucional, texto secundário em `#475569` e metadados em `#64748B`.

Escala orientadora:

```text
Hero: 48-64 px
Título de página: 32-40 px
Título de secção: 28-36 px
Título de cartão: 18-20 px
Corpo: 14-16 px
```

---

## Espaçamento e Formas

Raios orientadores:

```text
Botões e inputs: 10-12 px
Cartões: 16-20 px
Painéis: 20-24 px
Navbar: 16-20 px
Avatares: circulares
```

---

## Navegação e Cabeçalhos

- **Navbar Pública:** Superfície clara, com links activos destacados em azul institucional.
- **Cabeçalhos Internos Públicos (`cabecalho-interno`):** Fundo claro, título preto e subtítulo em azul.
- **Barra lateral dos dashboards:** azul-escura (`#0B1B2E`), texto claro, item activo em azul institucional (`#364C93`) e foco visível em branco.

### Telemóvel nas áreas autenticadas (até 760 px)

As páginas públicas continuam a mudar aos 720 px. Acima de 760 px a área autenticada não muda.

- **Barra de topo:** azul-escura (`--dashboard-sidebar-bg`), 56 px mais a margem segura do ecrã. Mostra o logótipo no Feed, o título da página nas outras áreas e uma seta de voltar no perfil de outra pessoa. À direita: pesquisa, notificações e conta. A pesquisa abre no lugar do título e fecha com ✕ ou `Escape`. A conta abre um painel com o nome, o papel e «Sair». O `h1` da página fica só para leitores de ecrã.
- **Barra de baixo:** branca, com cinco separadores fixos de ícone e nome (60 px). Talento: Feed, Vagas, Projectos, Candidaturas, Perfil. Empresa: Feed, Candidatos, Vagas, Talentos, Perfil. Administrador: Geral, Contas, Conteúdo, Denúncias e «Mais» (Empresas, Auditoria, Acessos, Feed). Uma linha no topo tem uma paragem que desliza até ao separador activo. Tocar no separador activo volta ao cimo. Cada separador guarda a sua posição de scroll; um detalhe ou um perfil começa no topo.
- **Painéis:** os diálogos e as notificações sobem de baixo, com cantos de 22 px, pega no topo e botões fixos em baixo, com a mensagem de erro ao lado. Fecham ao puxar mais de 90 px, ao tocar fora, com `Escape` ou com o botão «voltar» do telemóvel. Com texto escrito, ficheiros anexados ou escolhas alteradas, tocar fora ou puxar não fecha: aparece o aviso «Tens alterações por guardar».
- **Movimento:** ao mudar de separador, o conteúdo entra do lado do separador escolhido; um perfil entra pela direita e, ao voltar, pela esquerda. Os botões encolhem um pouco ao toque e o «gostar» pulsa uma vez. Com `prefers-reduced-motion`, nada se mexe e os painéis fecham logo.
- **Medidas:** alvos de 44 px nas barras e nos painéis (40 px no mínimo no resto), campos com letra de 16 px, `100dvh` e `env(safe-area-inset-*)` no topo e no fundo.

### Ecrãs no telemóvel (até 760 px)

- **Feed:** números numa só linha; «Partilha algo com a comunidade» abre «Nova publicação» em ecrã inteiro, com o mesmo rascunho do computador; um botão flutuante «+» aparece quando essa linha sai do ecrã. Gostar, comentar e guardar são ícones com o número; «⋯» abre um painel com «Ver perfil» e «Apagar» ou «Denunciar». Os comentários abrem num painel.
- **Apagar com «Anular»** (também no computador): a publicação some logo, a mensagem «Publicação apagada.» tem o botão «Anular» com o foco, e só é apagada ao fim de 5 segundos.
- **Filtros:** numa só linha que desliza, em pílulas.
- **Listas** (vagas, vagas da empresa, contas): os botões de cada linha ocupam a largura toda, em partes iguais.
- **Perfil:** banner de margem a margem, «Alterar banner» e «Alterar foto» sobre o banner, foto sobreposta, números em três colunas e separadores a toda a largura.
- **Candidatos:** quatro etapas no topo e uma coluna de cada vez; muda-se tocando na etapa ou deslizando para o lado. «‹ Etapa anterior» e «Passar a …» substituem as setas; não há arrastar.
- **Talentos:** cartões compactos, sem banner, com a foto ao lado do nome.
- A explicação por baixo do título das páginas não aparece no telemóvel.

---

## Elementos Proibidos (Directrizes Estritas)

- **Códigos de cores apresentados como oficiais sem terem sido amostrados do logótipo;**
- **Uso de azul institucional como texto pequeno sobre fundo azul;**
- **Excesso de azul:** tags, ícones decorativos ou fundos de tabelas sem função hierárquica;
- Roxo, verde ou gradientes arco-íris como estrutura visual;
- Neon excessivo ou sombras exageradas;
- Glassmorphism aplicado indiscriminadamente em toda a interface;
- Imagens stock genéricas de escritórios;
- Botões activos na navbar que pareçam caixas desconexas;
- Textos ou layouts que imitem directamente o LinkedIn ou templates genéricos de SaaS.

---

## Lista de Revisão Visual

1. O ecrã mantém a base clara e a mesma hierarquia institucional nas áreas pública e autenticada?
2. O azul e o preto da marca são usados com contraste adequado?
3. As variantes derivadas e as cores semânticas mantêm-se discretas e consistentes?
4. A tipografia possui contraste nítido e hierarquia clara?
5. Todos os estados interactivos (hover, foco, activo, disabled) estão calibrados?
