# Regras de Design e Experiência — ITC Talent Hub

## Direcção principal

O ITC Talent Hub deve ser moderno, profissional, tecnológico, intuitivo e visualmente próprio. A interface deve impressionar pela hierarquia, profundidade, interacção e acabamento de classe mundial, não pela quantidade de efeitos.

Regra principal:

> Design de Assinatura Única: Coeso, limpo, tecnológico, com Preto refinado, Azul-escuro estrutural, Laranja vibrante como acento de destaque e Branco anti-fadiga nos dashboards.

Quando houver dúvida entre acrescentar um efeito e simplificar, simplificar.

---

## Identidade Própria e Coesão por Contexto

A plataforma divide-se em **dois contextos intencionais e 100% coesos**:

1. **Contexto Público (Landing Page, Projectos, Oportunidades, Mentoria, Detalhes, Login e Registo):**
   * Tema escuro contínuo de prestígio (*Obsidian Tech Dark* — `#060913` a `#0C1222`).
   * A navbar, o cabeçalho, a barra de pesquisa/filtros, os cartões e o rodapé pertencem ao mesmo fluxo escuro, fluido e tecnológico.
   * **PROIBIDO o efeito "zebra" (faixas brancas intercaladas com blocos escuros na mesma página).**

2. **Contexto Autenticado (Dashboards de Estudante, Empresa, Mentor e Administrador):**
   * Espaço de trabalho ergonómico e anti-fadiga (*Clean Professional Workspace* — Fundo `#F8FAFC`).
   * Sidebar estrutural fixa em Azul-Noite (`#080E1A`) com indicador activo em Laranja (`#FF5E14`).
   * Cartões de métricas, tabelas e feed em branco puro (`#FFFFFF`) com elevação suave e bordas sutis (`#E2E8F0`).

Evitar totalmente o aspecto de template SaaS genérico, blocos desconectados, portal escolar antigo ou cópia do LinkedIn.

---

## Paleta de Cores e Proporção 60-30-10

| Família | Token / Cor | Proporção | Utilização Principal |
|---|---|---|---|
| **Pretos & Obsidian** | `#060913`, `#0C1222` | 60% (Público) | Fundo contínuo de páginas públicas, hero, cartões escuros e rodapé |
| **Branco & Off-White** | `#FFFFFF`, `#F8FAFC` | 60% (Dashboards) | Fundo de trabalho dos dashboards, cartões brancos e painéis de dados |
| **Azul-Escuro (Navy)** | `#080E1A`, `#0E1B2E` | 30% (Estrutura) | Sidebar lateral fixa, arcos de profundidade e contraste estrutural |
| **Laranja Vibrante** | `#FF5E14`, `#FF7533` | 10% (Acento) | **Exclusivo:** CTAs principais, item activo da sidebar, glow de foco e badges de alta prioridade |
| **Neutros de Suporte** | `#F1F5F9`, `#475569` | Neutros | Fundo e texto de tags de tecnologias e botões secundários |

```text
REGRA DOS 10% DE LARANJA:
O Laranja é a cor mais quente e potente do sistema.
DEVE ser reservado estritamente para acções de conversão (Criar conta, Publicar, Candidatar, Salvar)
e indicadores de foco/activo. NUNCA espalhar laranja por todas as tags e ícones secundários.
```

---

## Gradientes, Sombras e Brilho

- Utilizar gradientes apenas como apoio à hierarquia e profundidade.
- Reservar o arco luminoso e o glow principal para o hero e para o botão CTA primário.
- Manter sombras discretas e coerentes com a elevação:
  - Modo escuro: bordas sutis `rgba(255, 255, 255, 0.08)` e fundos translúcidos com `backdrop-filter`.
  - Modo claro: sombras suaves `0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(15,23,42,0.04)`.
- Não aplicar brilho nem neon excessivo a todos os componentes.

---

## Tipografia

- Família principal: Inter, com alternativas sans-serif do sistema.
- Títulos fortes, curtos e com entrelinha controlada.
- Corpo entre 14 e 16 px, conforme contexto e dispositivo.
- No modo público escuro: Títulos em branco puro (`#FFFFFF`), texto secundário em `#94A3B8`.
- No modo dashboard claro: Títulos em preto-ardósia (`#0F172A`), texto secundário em `#334155`, metadados em `#64748B`.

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

- **Navbar Pública:** Vidro escuro translúcido com blur. O item activo não é um botão tosco solto, mas sim um link refinado com texto branco e traço/fundo sutil.
- **Cabeçalhos Internos Públicos (`cabecalho-interno`):** Devem integrar-se suavemente no fundo escuro público, com subtítulo em traço laranja e tipografia clara.
- **Sidebar dos Dashboards:** Fundo Azul-Noite (`#080E1A`), item activo com indicador vertical em Laranja (`#FF5E14`).

---

## Elementos Proibidos (Directrizes Estritas)

- **Efeito "zebra" (alternância de faixas brancas e pretas numa mesma página);**
- **Cabeçalhos brancos em páginas públicas de tema escuro;**
- **Barras de pesquisa brancas soltas sobre fundos escuros;**
- **Excesso de Laranja:** tags, ícones decorativos ou fundos de tabelas a laranja;
- Roxo, verde ou gradientes arco-íris como estrutura visual;
- Neon excessivo ou sombras exageradas;
- Glassmorphism aplicado indiscriminadamente em toda a interface;
- Imagens stock genéricas de escritórios;
- Botões activos na navbar que pareçam caixas desconexas;
- Textos ou layouts que imitem directamente o LinkedIn ou templates genéricos de SaaS.

---

## Lista de Revisão Visual

1. O ecrã pertence a um contexto coeso (totalmente escuro na área pública ou perfeitamente limpo e ergonómico no dashboard)?
2. Foi evitado qualquer efeito "zebra" ou corte abrupto de contraste?
3. O Laranja está a agir como o ponto focal (10%), sem poluir a interface?
4. A tipografia possui contraste nítido e hierarquia clara?
5. Todos os estados interactivos (hover, foco, activo, disabled) estão calibrados?
