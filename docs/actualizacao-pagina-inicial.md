# Actualização da página inicial

Data: 22 de Dezembro de 2026
Ramo: `feature/landing-demo-interactiva`

## Resumo

A página inicial (`frontend/pages/index.html`) foi redesenhada em duas fases, a partir dos protótipos aprovados. As outras páginas não foram alteradas.

## Fase 1: topo e demonstração interactiva

- Cabeçalho escuro com logótipo para superfícies escuras, navegação por secções e menu de telemóvel acessível (`aria-expanded`, fecha com `Escape` ou ao escolher uma ligação).
- Topo com rede animada em `canvas`. A animação pára quando não está visível, quando o separador está escondido e com movimento reduzido.
- Demonstração interactiva de TALENTO e EMPRESA: dashboard, perfil, projectos com filtros, oportunidades com candidatura, candidaturas, publicação de oportunidades, candidatos com estado, pesquisa e notificações.
- A demonstração vive só em memória: não usa `localStorage` nem altera os dados demonstrativos das outras páginas. O texto escrito pelo visitante é sempre tratado como texto (`textContent`).
- Sem JavaScript, mostra ligações para projectos e oportunidades.

## Fase 2: a página como um percurso

Tudo o que vem depois da demonstração foi substituído por um percurso com quatro paragens:

1. **O encontro:** três projectos ligados a três empresas. Escolher um projecto acende a ligação e muda a frase. No telemóvel, as linhas dão lugar aos rótulos «Projectos» e «Empresas».
2. **Partidas:** quadro de vagas com filtros por tipo e linhas que abrem. «Ver na demonstração» abre a vaga na demonstração. O quadro partilha as oportunidades da demonstração, por isso uma vaga publicada lá aparece também aqui.
3. **O que já se fez:** um projecto grande e dois pequenos, com ilustrações em SVG e CSS.
4. **Embarque:** três passos, com alternador entre estudante e empresa.

Seguem-se a última paragem («Mostra o que sabes fazer.») e um rodapé novo com quatro colunas.

- O trilho preenche-se com o scroll e acende cada paragem. Sem JavaScript ou com movimento reduzido, aparece completo.
- Na última paragem, a bolinha fica por cima das linhas que convergem para ela.

## Ligações

| Elemento | Destino |
|---|---|
| Entrar | `login.html` |
| Criar conta | `register.html` |
| Criar perfil | `register.html?perfil=talento` |
| Sou uma empresa | `register.html?perfil=empresa` |

Com sessão demonstrativa iniciada, as ligações de conta dão lugar a «Minha área», como antes.

## Letra

- Títulos em Archivo (largura 112%, peso 800) e restante texto em Inter.
- Ficheiros `.woff2` variáveis, só com o subconjunto latino, em `frontend/assets/fonts/`, com as licenças OFL (`OFL-archivo.txt`, `OFL-inter.txt`).
- Declarados com `@font-face` apenas em `landing.css`. Não há pedidos a terceiros.

## Ficheiros alterados

- `frontend/pages/index.html`
- `frontend/assets/css/landing.css` e `frontend/assets/js/landing.js` (revisão `?v=5` em ambos)
- `frontend/assets/images/logo-itc-sobre-azul.png` (novo; o logótipo oficial não foi alterado)
- `frontend/assets/fonts/` (novo)
- `tests/verificar_css_componentes.js`: a verificação da landing passa a exigir as classes novas e as fontes
- `docs/rules/DESIGN.md`, `docs/frontend-page-map.md`, `ESTADO_DO_PROJECTO.md`

## Verificação

- Os três testes em `tests/`, `node --check` e `git diff --check` passam.
- A 1440, 768 e 390 px: sem scroll horizontal nem erros na consola.
- Experimentados: troca de perfil, candidatura, publicação, estado dos candidatos, pesquisa, filtros, notificações, menu, encontro, quadro de partidas, «Ver na demonstração», alternador do embarque e navegação por teclado nos botões do encontro.

**Não testado:** movimento reduzido activado no sistema, página com JavaScript desligado e cabeçalho/rodapé com sessão demonstrativa iniciada.

## A confirmar pela equipa

- Versão do logótipo para superfícies escuras (registada como excepção provisória em `DESIGN.md`).
- Textos de «O talento existe» e da chamada final.
- Frases das ligações entre projectos e empresas e as compatibilidades: são exemplos inventados e estão identificados como tal na página.
