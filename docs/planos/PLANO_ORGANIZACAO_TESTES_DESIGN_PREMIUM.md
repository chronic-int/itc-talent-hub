# Plano de Organização, Verificação e Modernização de Design Premium

> **Registo histórico — não é especificação vigente.** Os casos de uso, perfis e critérios visuais abaixo registam a proposta da altura; os que divergirem do estado actual estão suplantados. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [as regras de design actuais](../rules/DESIGN.md). Não reactivar este plano sem aprovação específica.

## Estado

**Implementado em 16 de Agosto de 2026, após aprovação do utilizador.**

Foram centralizados os planos em `docs/planos/`, executadas as verificações previstas e aplicada a modernização visual premium nos contextos público e autenticado.

Este plano estabelece:
1. A centralização de todos os planos de desenvolvimento na pasta dedicada `docs/planos/`;
2. O protocolo de testes, verificação de bugs e validação da matriz de casos de uso da versão actual;
3. A renovação visual do produto para um padrão **Premium**, adoptando a paleta de cores: **Pretos, Azul-Escuro, Laranja e Branco** (para fundos de dashboards).

---

## 1. Centralização e Gestão de Planos (`docs/planos/`)

### 1.1 Objectivo
Criar uma directoria dedicada onde todos os planos existentes e futuros serão centralizados, garantindo histórico estruturado e links consistentes.

### 1.2 Estrutura da Pasta `docs/planos/`
```text
docs/planos/
  ├── PLANO_DE_EXECUCAO_INICIAL.md
  ├── PLANO_REGRAS_DESIGN_CODIGO_AGENTES.md
  ├── PLANO_DESENVOLVIMENTO_FRONTEND.md
  ├── PLANO_MELHORIA_FRONTEND_FASE_2.md
  ├── PLANO_CORRECCOES_FRONTEND_FASE_3.md
  ├── PLANO_ORGANIZACAO_TESTES_DESIGN_PREMIUM.md
  ├── PLANO_BALANCEAMENTO_CORES_DESIGN_PREMIUM.md
  └── PLANO_REDESIGN_PREMIUM_DASHBOARDS_E_SIDEBAR.md
```

### 1.3 Regra Transversal
* A partir deste momento, qualquer novo plano do projecto será colocado obrigatoriamente nesta pasta.
* Os ficheiros de documentação geral (`README.md`, `ESTADO_DO_PROJECTO.md`) terão os seus apontadores actualizados.

---

## 2. Verificação de Bugs, Testes e Matriz de Casos de Uso

### 2.1 Matriz de Casos de Uso (Versão Actual)

| ID | Caso de Uso | Perfil / Contexto | Comportamento Esperado | Critério de Aceitação |
|---|---|---|---|---|
| **UC-01** | Autenticação por Perfil | Visitante | Login com credenciais de estudante, empresa, mentor ou administrador | Redirecciona para a rota inicial do perfil com sessão em `sessionStorage`. |
| **UC-02** | Protecção de Acesso | Qualquer perfil | Tentativa de acesso a rota privada não autorizada | Acesso bloqueado, feedback informativo e sessão preservada sem deslogar. |
| **UC-03** | Painel Persistente (SPA) | Autenticado | Navegação pelos módulos autorizados via sidebar | Conteúdo do `<main>` actualiza dinamicamente sem desmontar sidebar ou cabeçalho. |
| **UC-04** | Histórico e Recarregamento | Autenticado | Uso de botões "Voltar" / "Avançar" e refresh de URL com `?area=` | Restaura a área exacta, actualiza título e repõe foco no `<h1>`. |
| **UC-05** | Feed da Comunidade | 4 Perfis | Filtrar por tipo, publicar post local, gostar, guardar e partilhar link | Publicação imediata, contadores reactivos e link copiado para o clipboard. |
| **UC-06** | Comentários com Identidade | Autenticado | Comentar numa publicação | Apresenta nome, cargo e avatar do autor autenticado com link para perfil público. |
| **UC-07** | Perfil Público (Read-Only) | Comunidade | Aceder a perfil de estudante, empresa, mentor ou instituição | Lista restrita de campos públicos; botão de apreciação funcional (`aria-pressed`). |
| **UC-08** | Candidaturas | Estudante & Empresa | Estudante candidata-se; Empresa consulta candidatos | Estado demonstrativo registado e tabelas responsivas com labels em mobile. |
| **UC-09** | Pedidos de Mentoria | Mentor & Estudante | Estudante pede mentoria; Mentor aceita ou recusa | Mudança imediata de estado no painel do mentor com feedback visual. |
| **UC-10** | Moderação & Auditoria | Administrador | Ocultar/restaurar post ou suspender conta com justificativa | Diálogo modal com validação e inserção de registo no histórico de auditoria. |
| **UC-11** | Logout Seguro | Autenticado | Terminar sessão e pressionar botão "Voltar" do navegador | Limpeza das chaves da app e bloqueio absoluto de exibição de conteúdo privado. |
| **UC-12** | Responsividade | Todos os dispositivos | Teste em `390×844`, `768×1024`, `1024×768`, `1440×900` | Layout fluido, sem scroll horizontal indesejado e foco visível por teclado. |

### 2.2 Verificação Automatizada e Qualidade
* Execução de validação estática de sintaxe JavaScript em todos os ficheiros (`node -c`).
* Validação de tags semânticas, atributos `aria-*` e ausência de IDs HTML duplicados.
* Validação de ausência de erros na consola ou recursos com falha de carregamento (404).

---

## 3. Plano de Modernização para Design Premium

### 3.1 Objectivo Visual
Elevar a qualidade estética e a percepção de valor da plataforma, unindo um visual tecnológico e moderno a um espaço de trabalho limpo, focado e ergonómico.

### 3.2 Nova Paleta de Cores e Tokens

```css
:root {
  /* --- PRETO E SUPERFÍCIES ESCURAS (Navbar, Hero e Rodapé) --- */
  --cor-preto-fundo: #07090E;          /* Fundo de alta profundidade */
  --cor-preto-painel: #0F131D;         /* Cartões escuros, superfícies de destaque */
  --cor-preto-borda: #1E2433;          /* Linhas divisórias sutis em fundos escuros */

  /* --- AZUL-ESCURO & NAVY (Estrutura, Sidebar e Sofisticação) --- */
  --cor-azul-noite: #0A1424;           /* Sidebar escura e barras estruturais */
  --cor-azul-escuro: #0F1E36;          /* Painéis navy e cabeçalhos */
  --cor-azul-borda: #1E3A5F;           /* Contornos estruturais */
  --cor-azul-destaque: #1D4ED8;        /* Acento secundário de apoio */

  /* --- LARANJA VIBRANTE & PREMIUM (Acentos e Acções Principais) --- */
  --cor-laranja-primario: #FF5E14;      /* Botões de acção principal (CTA), links activos */
  --cor-laranja-hover: #FF7533;         /* Hover interactivo */
  --cor-laranja-glow: rgba(255, 94, 20, 0.22); /* Glow subtil para elementos em foco */
  --cor-laranja-suave: #FFF2EB;        /* Badges de destaque e fundos suaves */
  --cor-laranja-texto: #C2410C;        /* Texto de destaque sobre superfícies claras */

  /* --- BRANCO & OFF-WHITE (Fundo e Painéis dos Dashboards) --- */
  --cor-dashboard-fundo: #F8FAFC;      /* Fundo claro, limpo e confortável para dashboards */
  --cor-painel-branco: #FFFFFF;        /* Superfícies brancas de cartões e tabelas */
  --cor-borda-clara: #E2E8F0;          /* Linhas divisórias em superfícies claras */
  --cor-texto-escuro: #0F172A;         /* Títulos e texto principal de alta legibilidade */
  --cor-texto-mutado: #64748B;         /* Metadados, legendas e rótulos secundários */

  /* --- TIPOGRAFIA & ELEVAÇÃO --- */
  --sombra-card-claro: 0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04);
  --sombra-card-hover: 0 12px 28px -4px rgba(15, 23, 42, 0.10), 0 4px 10px -2px rgba(15, 23, 42, 0.05);
  --sombra-laranja-cta: 0 4px 14px 0 rgba(255, 94, 20, 0.39);
  --raio-card: 16px;
  --raio-botao: 10px;
}
```

### 3.3 Aplicação da Paleta por Ecrã e Contexto

1. **Página Inicial (Landing Page):**
   * **Hero & Navbar:** Fundo preto refinado (`#07090E`) com arco azul-escuro (`#0F1E36`) e glow laranja vibrante (`#FF5E14`).
   * **Botões CTA:** Laranja com sombra luminosa e transição suave.

2. **Dashboards Internos (Estudante, Empresa, Mentor, Administrador):**
   * **Fundo Central (`<main>`):** Branco suave / Off-White (`#F8FAFC`) para máxima clareza e produtividade.
   * **Cartões e Painéis:** Branco puro (`#FFFFFF`) com bordas suaves (`#E2E8F0`) e sombras elegantes.
   * **Sidebar:** Azul-noite escuro (`#0A1424`) com item ativo realçado a Laranja.

3. **Feed & Perfis Públicos:**
   * Cartões brancos, tipografia moderna e botões de interação ("Apreciar", "Comentar") com feedback em laranja.

---

## 4. Fases de Execução

* **Fase 1:** Criar `docs/planos/` e organizar todos os ficheiros de planeamento, actualizando referências.
* **Fase 2:** Executar bateria completa de testes da versão actual e validar os 12 Casos de Uso.
* **Fase 3:** Actualizar o design system CSS (`main.css`, `components.css`, `responsive.css`).
* **Fase 4:** Aplicar nova identidade na Landing Page, Navbar e Rodapé.
* **Fase 5:** Aplicar a nova identidade nos Dashboards, Feed, Tabelas e Perfis Públicos.
* **Fase 6:** QA final em 4 resoluções de ecrã, testes de acessibilidade e actualização de `ESTADO_DO_PROJECTO.md`.

---

## 5. Resultado da Execução

**Plano aprovado e implementado.** A organização documental, a matriz de verificações e os dois contextos visuais foram incorporados no projecto.
