# ITC Talent Hub — Guia de Design UI/UX

> **Referência histórica — não usar como especificação actual.** Este guia antecede o alinhamento dos perfis e a identidade institucional aprovada. Exemplos de mentoria, feed/comunidade, tecnologias ou paletas antigas não pertencem ao âmbito actual. Os perfis, funcionalidades e estado vigentes estão em `ESTADO_DO_PROJECTO.md` e `docs/features.md`; a identidade visual vigente está em `docs/rules/DESIGN.md`. O conteúdo original é preservado apenas como registo histórico.

## 1. Objetivo Visual

O **ITC Talent Hub** deve ter uma identidade moderna, tecnológica e profissional, inspirada no estilo visual da referência fornecida.

A interface deve transmitir:

- Tecnologia.
- Talento.
- Oportunidade.
- Profissionalismo.
- Juventude.
- Confiança.
- Inovação.

A inspiração principal deve vir de:

- Fundo predominantemente azul-escuro.
- Áreas com brilho azul suave.
- Cards com profundidade.
- Bordas discretas.
- Interface limpa.
- Grande destaque para conteúdo.
- Navegação simples.
- Gradientes controlados.
- Elementos visuais futuristas sem exagero.

> O objetivo é seguir o **estilo e a linguagem visual**, e não copiar exatamente o website de referência.

---

# 2. Direção de Arte

## Conceito

**Professional Tech Network**

O ITC Talent Hub deve parecer uma plataforma criada para uma instituição tecnológica moderna.

Não deve parecer:

- Um template genérico.
- Um website escolar antigo.
- Uma landing page cheia de cores.
- Um dashboard administrativo pesado.
- Uma cópia direta do LinkedIn.

Deve parecer uma plataforma própria do ITC.

---

# 3. Paleta Principal

A plataforma utilizará somente variações de:

- Branco.
- Azul.
- Azul-escuro.

## Azul-Escuro Principal

```css
#061A2F
```

Uso:

- Background principal.
- Navbar.
- Sidebar.
- Footer.
- Áreas de grande profundidade.

## Azul-Escuro Secundário

```css
#0B2545
```

Uso:

- Cards.
- Containers.
- Painéis.
- Secções secundárias.

## Azul Principal

```css
#146CFF
```

Uso:

- Botões principais.
- Links.
- Elementos ativos.
- Indicadores.
- Destaques.

## Azul Claro

```css
#4DA3FF
```

Uso:

- Hover.
- Glow.
- Ícones.
- Elementos decorativos.

## Azul Muito Claro

```css
#DCEEFF
```

Uso:

- Backgrounds claros.
- Badges.
- Estados informativos.
- Áreas de contraste.

## Branco Principal

```css
#FFFFFF
```

Uso:

- Títulos.
- Texto de destaque.
- Backgrounds claros.

## Branco Suave

```css
#F5F9FF
```

Uso:

- Background de páginas claras.
- Cards em modo claro.
- Inputs.

---

# 4. Gradientes

Os gradientes devem ser utilizados apenas como apoio visual.

## Gradiente Principal

```css
linear-gradient(
  135deg,
  #146CFF 0%,
  #0B2545 100%
)
```

## Glow Azul

```css
radial-gradient(
  circle,
  rgba(20, 108, 255, 0.35) 0%,
  rgba(20, 108, 255, 0.08) 45%,
  transparent 70%
)
```

## Fundo Hero

```css
linear-gradient(
  180deg,
  #061A2F 0%,
  #081D36 50%,
  #061A2F 100%
)
```

---

# 5. Regra de Uso das Cores

## Background escuro

Usar:

```text
Azul-escuro
+
Branco para texto
+
Azul para destaque
```

## Background claro

Usar:

```text
Branco / Branco suave
+
Azul-escuro para texto
+
Azul para ações
```

## Regra

Nunca utilizar azul em todos os elementos.

O azul deve destacar:

- Ações.
- Links.
- Estados.
- Componentes importantes.

O azul-escuro e o branco devem dominar a interface.

---

# 6. Estrutura Visual da Landing Page

A landing page deve seguir uma composição semelhante à referência.

```text
NAVBAR
   ↓
HERO
   ↓
PREVIEW DA PLATAFORMA
   ↓
DESTAQUES
   ↓
PROJETOS
   ↓
OPORTUNIDADES
   ↓
MENTORIA
   ↓
CTA
   ↓
FOOTER
```

---

# 7. Navbar

A navbar deverá ser compacta e sofisticada.

## Estrutura

```text
LOGO

Início
Projetos
Oportunidades
Mentoria
Sobre

                        Entrar
                     Criar Conta
```

## Visual

- Fundo azul-escuro semi-transparente.
- Border fina azul/branca com baixa opacidade.
- Border-radius grande.
- Pode utilizar efeito glass.
- Espaçamento confortável.
- Altura reduzida.

Exemplo:

```css
background: rgba(6, 26, 47, 0.75);
backdrop-filter: blur(16px);
border: 1px solid rgba(255, 255, 255, 0.10);
border-radius: 18px;
```

---

# 8. Hero Section

A primeira área deve causar impacto.

## Estrutura sugerida

### Badge

```text
ITC • TALENT • INNOVATION
```

### Headline

Exemplo:

```text
Onde o Talento do ITC
Encontra Oportunidades.
```

Ou:

```text
Mostra o teu talento.
Constrói o teu futuro.
```

### Descrição

Texto curto explicando:

- Projetos.
- Oportunidades.
- Talentos.
- Mentoria.

### Ações

Botão principal:

```text
Explorar Talent Hub
```

Botão secundário:

```text
Ver Projetos
```

---

# 9. Elemento Visual do Hero

A referência utiliza uma grande iluminação circular no fundo.

No ITC Talent Hub, utilizar:

- Grande arco azul luminoso.
- Glow no centro.
- Grid muito discreto.
- Pontos ou linhas tecnológicas.
- Pequenos elementos flutuantes relacionados à plataforma.

Exemplos:

```text
</>
Python
UI/UX
Database
Engineering
Networking
```

Estes elementos devem ser discretos.

---

# 10. Preview da Plataforma

Abaixo do Hero deve existir uma grande pré-visualização do dashboard.

O componente deve parecer uma janela real do produto.

## Estrutura

```text
┌─────────────────────────────────────┐
│ ITC Talent Hub       Search    User │
├────────┬────────────────────────────┤
│        │                            │
│ Menu   │        Dashboard           │
│        │                            │
│        │ Projetos   Oportunidades   │
│        │                            │
│        │ Estatísticas / Conteúdo    │
│        │                            │
└────────┴────────────────────────────┘
```

## Visual

- Fundo azul-escuro.
- Border branca/azul com baixa opacidade.
- Border-radius: 18px a 24px.
- Shadow azul.
- Glow por trás.

---

# 11. Cards

Os cards são um dos elementos mais importantes.

## Card Escuro

```css
background: #0B2545;
border: 1px solid rgba(255,255,255,.08);
border-radius: 18px;
```

## Hover

```css
transform: translateY(-4px);
border-color: rgba(77,163,255,.40);
box-shadow: 0 12px 35px rgba(20,108,255,.16);
```

---

# 12. Cards de Projetos

Cada projeto deve mostrar:

```text
Imagem / Preview

Nome do projeto

Pequena descrição

Tecnologias:
HTML • Python • MySQL

Autor

[ Ver Projeto ]
```

## Visual

- Imagem grande no topo.
- Título forte.
- Tags pequenas.
- Avatar do estudante.
- Hover sutil.

---

# 13. Tags de Tecnologia

Exemplo:

```text
HTML
CSS
Python
MySQL
JavaScript
```

Visual:

```css
background: rgba(20, 108, 255, 0.12);
border: 1px solid rgba(77, 163, 255, 0.25);
color: #DCEEFF;
```

---

# 14. Oportunidades

As oportunidades devem parecer profissionais.

Card:

```text
LOGO EMPRESA

Estágio em Desenvolvimento Web

Empresa

Maputo • Estágio

HTML
CSS
JavaScript

Prazo

[ Ver Oportunidade ]
```

---

# 15. Mentores

Cards de mentores:

```text
Foto

Nome

Área profissional

Ex-estudante ITC

Competências

Experiência

[ Ver Perfil ]
```

O visual deve destacar a pessoa.

---

# 16. Dashboard do Estudante

O dashboard deve ser limpo e visualmente forte.

## Estrutura

```text
SIDEBAR

Dashboard
Perfil
Projetos
Oportunidades
Candidaturas
Mentoria
Logout
```

Área principal:

```text
Olá, [Nome]

[ Perfil ] [ Projetos ] [ Candidaturas ]

Projetos Recentes

Oportunidades para ti

Mentores em Destaque
```

---

# 17. Sidebar

Visual:

```css
background: #061A2F;
border-right: 1px solid rgba(255,255,255,.06);
```

Item ativo:

```css
background: rgba(20,108,255,.16);
color: #FFFFFF;
```

Pode conter uma pequena barra azul lateral para indicar estado ativo.

---

# 18. Perfil do Estudante

O perfil deverá lembrar uma mistura entre:

- Portfólio.
- Perfil profissional.
- Perfil académico.

## Cabeçalho

```text
[ FOTO ]

Nome do Estudante

Curso • Ano

Maputo, Moçambique

[ Editar Perfil ]
```

Depois:

```text
Sobre

Competências

Projetos

Experiência / Atividades

Links
```

---

# 19. Forms

Os formulários não devem parecer formulários HTML básicos.

## Inputs

```css
background: #F5F9FF;
border: 1px solid #DCEEFF;
border-radius: 12px;
padding: 14px 16px;
```

Focus:

```css
border-color: #146CFF;
box-shadow: 0 0 0 3px rgba(20,108,255,.10);
```

---

# 20. Botões

## Primary

```css
background: #146CFF;
color: #FFFFFF;
border-radius: 12px;
```

Hover:

```css
background: #4DA3FF;
```

## Secondary Dark

```css
background: transparent;
color: #FFFFFF;
border: 1px solid rgba(255,255,255,.25);
```

## Secondary Light

```css
background: #FFFFFF;
color: #0B2545;
border: 1px solid #DCEEFF;
```

---

# 21. Tipografia

A interface deve usar uma fonte moderna sans-serif.

Sugestões:

```text
Inter
Manrope
Plus Jakarta Sans
DM Sans
```

Prioridade:

```text
Inter
```

## Hierarquia

```text
Hero:              48px–64px / 600–700
Título de Página:  32px–40px
Título de Secção:  28px–36px
Card Title:        18px–20px
Body:              14px–16px
```

---

# 22. Espaçamento

Utilizar bastante espaço negativo.

Sistema recomendado:

```text
4px
8px
12px
16px
24px
32px
48px
64px
96px
```

Não colocar componentes apertados.

---

# 23. Border Radius

Padronização:

```text
Botões:       10–12px
Inputs:       10–12px
Cards:        16–20px
Painéis:      20–24px
Navbar:       16–20px
Avatares:     50%
```

---

# 24. Sombras e Glow

Sombras devem ser discretas.

```css
box-shadow:
0 16px 50px rgba(0, 0, 0, .22),
0 0 30px rgba(20, 108, 255, .08);
```

Glow pode aparecer em:

- Hero.
- Botão principal.
- Dashboard preview.
- Ícone principal.
- Card selecionado.

Nunca utilizar glow em todos os componentes.

---

# 25. Glass Effect

Pode ser usado em:

- Navbar.
- Modais.
- Pequenos cards flutuantes.
- Hero.

Não utilizar em todos os cards.

```css
background: rgba(11,37,69,.65);
backdrop-filter: blur(18px);
border: 1px solid rgba(255,255,255,.10);
```

---

# 26. Ícones

Estilo:

- Outline.
- Minimalista.
- Espessura uniforme.

Sugestões:

- Lucide Icons.
- Heroicons.

Evitar:

- Ícones 3D.
- Emojis como ícones principais.
- Misturar vários estilos.

---

# 27. Microinterações

Utilizar animações simples.

```css
transition: all .2s ease;
```

Pode existir:

- Card hover.
- Button hover.
- Nav hover.
- Input focus.
- Fade-in ao carregar secções.

Evitar animações longas.

---

# 28. Responsividade

## Desktop

Layout completo.

## Tablet

- Grid com 2 colunas.
- Sidebar pode ser recolhida.

## Mobile

- Cards em 1 coluna.
- Navbar compacta.
- Sidebar substituída por menu.
- Hero com títulos menores.
- Dashboard sem elementos comprimidos.

---

# 29. Grid

```text
Desktop → 3 colunas
Tablet  → 2 colunas
Mobile  → 1 coluna
```

Exemplo:

```css
display: grid;
grid-template-columns: repeat(3, 1fr);
gap: 24px;
```

---

# 30. Landing Page — Composição Visual

```text
┌───────────────────────────────────────────┐
│                  NAVBAR                   │
│                                           │
│            Badge ITC Talent Hub           │
│                                           │
│         HEADLINE DE GRANDE IMPACTO        │
│                                           │
│             Pequena descrição             │
│                                           │
│         [ CTA ]      [ Projetos ]         │
│                                           │
│             AZUL GLOW / ARC               │
│                                           │
│       ┌─────────────────────────┐         │
│       │   DASHBOARD PREVIEW     │         │
│       └─────────────────────────┘         │
│                                           │
├───────────────────────────────────────────┤
│              PROJETOS                     │
│   [ Card ]   [ Card ]   [ Card ]          │
├───────────────────────────────────────────┤
│             OPORTUNIDADES                 │
│   [ Card ]   [ Card ]   [ Card ]          │
├───────────────────────────────────────────┤
│               MENTORES                    │
│   [ Mentor ] [ Mentor ] [ Mentor ]        │
├───────────────────────────────────────────┤
│                   CTA                     │
│        Encontra o teu próximo passo       │
│             [ Criar Conta ]               │
└───────────────────────────────────────────┘
```

---

# 31. Componentes Reutilizáveis

Criar componentes consistentes para:

```text
Navbar
Sidebar
Footer
Button
Input
Select
Textarea
Modal
Badge
Project Card
Opportunity Card
Mentor Card
Profile Card
Empty State
Loading State
Alert
Search Bar
Filter
Avatar
Dropdown
Tabs
```

---

# 32. Estados dos Componentes

Todos os componentes interativos devem possuir:

```text
Default
Hover
Active
Focus
Disabled
Loading
Error
Success
```

---

# 33. Estados Vazios

Não apresentar páginas vazias.

Exemplo:

```text
Ainda não publicaste nenhum projeto.

Mostra o que sabes fazer e adiciona
o teu primeiro projeto ao Talent Hub.

[ Publicar Projeto ]
```

---

# 34. Mensagens

Tom:

- Direto.
- Simples.
- Jovem.
- Profissional.

Exemplo:

```text
Projeto publicado com sucesso.
```

Evitar textos burocráticos.

---

# 35. Design do Feed / Explorar

Se existir uma área de exploração, evitar copiar o feed do LinkedIn.

Utilizar:

```text
Search
Filtros

Projetos em Destaque
Projetos Recentes
Oportunidades
Talentos
```

Com estrutura de cards.

---

# 36. Regra de Densidade

Cada ecrã deve responder rapidamente:

```text
Onde estou?
O que posso fazer?
Qual é a informação principal?
Qual é a próxima ação?
```

O sistema não deve parecer vazio nem congestionado.

---

# 37. Prioridade Visual

Em cada página deve existir apenas um CTA principal.

Exemplo:

```text
Página Projetos

Principal:
[ Publicar Projeto ]

Secundários:
Ver
Editar
Filtrar
```

---

# 38. Elementos Proibidos

Evitar:

- Gradientes rainbow.
- Roxo.
- Verde como cor estrutural.
- Neon exagerado.
- Cards com muitas bordas.
- Glassmorphism em toda a interface.
- Grandes sombras em todos os componentes.
- Animações excessivas.
- Imagens stock genéricas de pessoas em escritórios.
- Layouts aleatórios.
- Ícones de estilos diferentes.
- Muitos tons de azul competindo no mesmo componente.

---

# 39. Diferenciação da Referência

A referência visual serve apenas de inspiração.

O ITC Talent Hub deve diferenciar-se através de:

- Identidade azul própria.
- Foco em estudantes.
- Projetos académicos.
- Oportunidades.
- Mentoria.
- Perfis profissionais.
- Conteúdo real da instituição.

---

# 40. Proporção Visual das Cores

Utilizar aproximadamente:

```text
60% Azul-Escuro
25% Branco
15% Azul
```

O azul deverá criar identidade.

O azul-escuro deverá criar profundidade.

O branco deverá garantir clareza e legibilidade.

---

# 41. Regra Master de Design

> **Dark, clean, professional, blue-driven and content-focused.**

Sempre que existir dúvida entre adicionar mais efeitos ou simplificar:

> **Simplificar.**

O design deve impressionar pela organização, profundidade e acabamento — não pela quantidade de efeitos.
