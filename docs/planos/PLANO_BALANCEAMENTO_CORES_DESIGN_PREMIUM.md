# Plano de Design Premium, Identidade Única e Harmonização Cromática — ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Este plano preserva o âmbito e as decisões da altura; as referências à paleta, aos perfis e às funcionalidades que divirjam do estado actual estão suplantadas. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [as regras de design actuais](../rules/DESIGN.md). A nota não apaga o histórico nem autoriza a reactivação do plano.

## Estado

**Implementado em 16 de Agosto de 2026, após aprovação do utilizador.**

O contexto público passou a utilizar uma identidade escura contínua e o contexto autenticado um espaço de trabalho claro, com o laranja reservado às acções e aos estados de destaque.

---

## 1. Diagnóstico do Feedback Visual: O que Deve Ser Eliminado Imediatamente

Com base na captura de ecrã analisada, identificámos os seguintes defeitos visuais que tornam a interface genérica e desarticulada:

1. **Efeito "Zebra" / Faixas Contrastantes Desconexas:**
   * Uma barra de navegação escura que paira sobre um bloco de cabeçalho branco (`cabecalho-interno`), que por sua vez corta bruscamente para uma secção de listagem preta/azul-escura.
   * **Decisão de Design:** Eliminar totalmente a alternância aleatória de faixas claras e escuras na mesma página.

2. **Falta de Identidade Única e Coesão Contextual:**
   * A plataforma parecia dividida sem regra clara.
   * **Decisão de Design:** Criar **2 contextos 100% coesos e intencionais**:
     * **Contexto Público (Landing Page, Projectos, Oportunidades, Mentoria, Login, Registo):** Tema escuro integral de prestígio (*Obsidian Tech Dark* — `#070A14` / `#0C1222`), onde a navbar, os cabeçalhos, os filtros e os cartões pertencem ao mesmo universo contínuo com acentos laranja e navy.
     * **Contexto Autenticado (Dashboards de Estudante, Empresa, Mentor e Admin):** Espaço de trabalho claro ergonómico (*Clean Professional Workspace* — Fundo `#F8FAFC`, Sidebar em Azul-Noite `#080E1A`, Cartões brancos `#FFFFFF`, Tipografia Ardósia `#0F172A` e acentos de acção Laranja `#FF5E14`).

3. **Elementos Genéricos a Substituir por Design de Assinatura:**
   * Botões e badges genéricos substituídos por botões de alta fidelidade com micro-interacções, tipografia refinada e sombras de profundidade.
   * Filtros de pesquisa com ícones e campos integrados com elegância no fundo do contexto.
   * Navegação activa sofisticada (indicador subtil e luz suave, sem parecer um botão solto no menu).

---

## 2. Nova Arquitetura de Design do ITC Talent Hub

```text
┌───────────────────────────────────────────────────────────────────────────────────┐
│                        ARQUITETURA DE DESIGN POR CONTEXTO                         │
├─────────────────────────────────────────┬─────────────────────────────────────────┤
│ 1. UNIVERSO PÚBLICO (Dark Tech Premium) │ 2. DASHBOARD PRIVADO (Clean Workspace)  │
│                                         │                                         │
│ • Fundo contínuo: Obsidian #070A14      │ • Fundo contínuo: Off-White #F8FAFC     │
│ • Cabeçalhos & Navbar integrados        │ • Sidebar estrutural: Navy #080E1A      │
│ • Cartões: Deep Navy Glass #0E1628      │ • Cartões: Pure White #FFFFFF           │
│ • Tipografia: Branco / Prata #E2E8F0    │ • Tipografia: Dark Slate #0F172A        │
│ • Acentos: Laranja Vibrante #FF5E14     │ • Acentos: Laranja Vibrante #FF5E14     │
└─────────────────────────────────────────┴─────────────────────────────────────────┘
```

---

## 3. Sistema de Tokens CSS Harmonizados

```css
:root {
  /* =========================================================================
     UNIVERSO PÚBLICO (DARK TECH PREMIUM)
     ========================================================================= */
  --publico-bg: #060913;                 /* Fundo contínuo ultra-escuro */
  --publico-card-bg: #0C1222;            /* Superfície de cartões escuros com profundidade */
  --publico-card-borda: rgba(255, 255, 255, 0.08); /* Borda subtil */
  --publico-cabecalho-bg: linear-gradient(180deg, rgba(12, 18, 34, 0.95), rgba(6, 9, 19, 0.98));
  --publico-texto-titulo: #FFFFFF;
  --publico-texto-corpo: #94A3B8;
  --publico-texto-suave: #64748B;

  /* =========================================================================
     UNIVERSO AUTENTICADO (DASHBOARDS & ESPAÇO DE TRABALHO)
     ========================================================================= */
  --dashboard-bg: #F8FAFC;               /* Fundo contínuo anti-fadiga */
  --dashboard-card: #FFFFFF;             /* Cartões brancos de alta legibilidade */
  --dashboard-borda: #E2E8F0;            /* Contornos nítidos */
  --dashboard-borda-hover: #CBD5E1;
  --dashboard-texto-titulo: #0F172A;     /* Tipografia escura de grande nitidez */
  --dashboard-texto-corpo: #334155;
  --dashboard-texto-suave: #64748B;
  --dashboard-sidebar-bg: #080E1A;       /* Sidebar estrutural em Azul-Noite */

  /* =========================================================================
     ACENTO DE ASSINATURA (LARANJA ENERGÉTICO — EXCLUSIVO 10%)
     ========================================================================= */
  --laranja-cta: #FF5E14;                /* Botões de acção principal e CTAs */
  --laranja-cta-hover: #FF7533;          /* Hover luminoso */
  --laranja-cta-active: #E04E00;         /* Clique */
  --laranja-glow: 0 4px 20px rgba(255, 94, 20, 0.32);
  --laranja-suave: #FFF2EB;              /* Badges suaves no modo claro */
  --laranja-suave-texto: #C2410C;

  /* =========================================================================
     ELEMENTOS NEUTROS & TAGS DE SUPORTE
     ========================================================================= */
  --tag-bg-dark: rgba(255, 255, 255, 0.05);
  --tag-texto-dark: #CBD5E1;
  --tag-bg-light: #F1F5F9;
  --tag-texto-light: #475569;
}
```

---

## 4. Soluções Específicas para Eliminar o Visual Genérico

### 4.1 Cabeçalhos de Páginas Públicas (`cabecalho-interno`)
* **Antes:** Bloco branco com texto preto colado a um fundo escuro inferior.
* **Agora:** Cabeçalho totalmente integrado no tema escuro público:
  * Fundo em gradiente suave obsidian/navy (`linear-gradient(180deg, #0C1222, #060913)`).
  * Títulos em branco puro com espaçamento de entrelinha refinado.
  * Subtítulo `EXPERIÊNCIA QUE APROXIMA` em Laranja com traço fino e elegante.
  * Botão de ação perfeitamente integrado.

### 4.2 Barra de Filtros e Pesquisa
* **Nas páginas públicas:** Barra de pesquisa em cartão escuro translúcido com contorno subtil, ícone de lupa estilizado e select personalizado com seta moderna em cinza-claro.
* **Nos dashboards:** Barra de pesquisa em cartão branco limpo com borda `#E2E8F0` e foco laranja suave.

### 4.3 Navegação e Itens Ativos
* Na navbar pública, o item activo (ex.: `Mentoria`) deixa de ser um botão tosco com borda; passa a ter uma indicação refinada: texto branco, pequeno traço inferior luminoso laranja e fundo translúcido discreto.
* Na sidebar dos dashboards, o item activo tem uma barra lateral esquerda em Laranja (`#FF5E14`) e fundo em gradiente navy suave.

### 4.4 Cartões de Listagem (Projectos, Oportunidades, Mentores)
* **Nas páginas públicas:** Cartões em `#0C1222` com bordas sutis `rgba(255,255,255,0.08)`, elevação moderna ao hover e tags neutras para não poluir a leitura.
* **Nos dashboards:** Cartões brancos `#FFFFFF` com sombras suaves, respeitando a ergonomia do espaço de trabalho.

---

## 5. Fases de Execução Propostas

1. **Separação de Contextos no CSS Base (`main.css`):**
   * Configurar regras para que `.pagina-publica` mantenha o tema escuro contínuo de ponta a ponta (navbar, cabeçalhos internos, filtros, cartões e rodapé).
   * Configurar regras para que `.pagina-aplicacao` mantenha o espaço de trabalho limpo com sidebar navy e fundo claro no `<main>`.
2. **Refinamento dos Componentes (`components.css`):**
   * Corrigir botões secundários, badges, tags e barras de pesquisa para que se adaptem dinamicamente ao contexto público (dark) e ao dashboard (light).
3. **Formulários e Autenticação (`forms.css`):**
   * Garantir que as telas de Login e Registo apresentem a estética escura imersiva sem caixas brancas desajustadas.
4. **Verificação Visual nos 26 Ecrãs e Responsividade:**
   * Confirmar a eliminação do efeito "zebra" em todas as resoluções (`390px`, `768px`, `1024px`, `1440px`).
5. **Atualização do `ESTADO_DO_PROJECTO.md`:**
   * Registar o marco de design de assinatura aprovado.

---

## 6. Resultado da Execução

> [!IMPORTANT]
> **Plano aprovado e implementado.** A harmonização cromática e a separação visual dos contextos foram aplicadas aos ecrãs previstos.
