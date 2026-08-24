"use strict";

const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaPaginas = path.join(raiz, "frontend", "pages");
const mainJs = fs.readFileSync(path.join(raiz, "frontend", "assets", "js", "main.js"), "utf8");
const mainCss = fs.readFileSync(path.join(raiz, "frontend", "assets", "css", "main.css"), "utf8");
const componentesCss = fs.readFileSync(path.join(raiz, "frontend", "assets", "css", "components.css"), "utf8");
const responsivoCss = fs.readFileSync(path.join(raiz, "frontend", "assets", "css", "responsive.css"), "utf8");
let falhas = 0;

function registar(condicao, mensagem) {
  if (condicao) {
    console.log(`✓ ${mensagem}`);
    return;
  }
  falhas += 1;
  console.error(`✖ ${mensagem}`);
}

function listarHtml(pasta) {
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(pasta, entrada.name);
    return entrada.isDirectory() ? listarHtml(caminho) : (entrada.name.endsWith(".html") ? [caminho] : []);
  });
}

function obterAtributo(html, nome) {
  return html.match(new RegExp(`${nome}="([^"]+)"`))?.[1] || "";
}

const paginas = listarHtml(pastaPaginas).sort();
const chavesSemContrato = [];
const paginasSemNucleo = [];

paginas.forEach((ficheiro) => {
  const html = fs.readFileSync(ficheiro, "utf8");
  const corpo = html.match(/<body\b[^>]*>/i)?.[0] || "";
  const pagina = obterAtributo(corpo, "data-pagina");
  const area = obterAtributo(corpo, "data-area-autenticada");
  const chave = area || pagina;
  if (chave && !new RegExp(`["']?${chave.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']?\\s*:`).test(mainJs)) {
    chavesSemContrato.push(`${path.relative(raiz, ficheiro)} → ${chave}`);
  }
  if (!["main.css", "components.css", "responsive.css", "main.js"].every((recurso) => html.includes(recurso))) {
    paginasSemNucleo.push(path.relative(raiz, ficheiro));
  }
});

console.log("==================================================================");
console.log("ITC TALENT HUB — IDENTIDADE GLOBAL «MAPA DE TRAJECTOS»");
console.log("==================================================================");

registar(paginas.length === 26, `As 26 páginas previstas foram encontradas (${paginas.length})`);
registar(chavesSemContrato.length === 0, chavesSemContrato.length
  ? `Vistas sem contexto de trajecto: ${chavesSemContrato.join(", ")}`
  : "Todas as vistas possuem contexto de trajecto configurado");
registar(paginasSemNucleo.length === 0, paginasSemNucleo.length
  ? `Páginas sem o núcleo visual completo: ${paginasSemNucleo.join(", ")}`
  : "Todas as páginas carregam o núcleo visual e responsivo");

registar(mainCss.includes("--trajecto-linha-publica") && mainCss.includes("--trajecto-linha-dashboard"), "Os tokens de trajecto existem nos dois contextos");
registar(mainJs.includes("aplicarIdentidadeTrajectos") && mainJs.includes("criarContextoTrajecto"), "O contexto visual é montado pelo núcleo comum");
registar(componentesCss.includes(".contexto-trajecto") && componentesCss.includes(".grelha-metricas--trajecto"), "Contexto e métricas partilham contratos de componente");
registar(componentesCss.includes(".filtros-moveis__cabecalho") && responsivoCss.includes(".filtros[data-filtros-moveis]"), "Os filtros móveis possuem folha responsiva própria");
registar(mainJs.includes('setAttribute("role", "dialog")') && mainJs.includes('evento.key === "Escape"'), "A folha de filtros declara diálogo e fecha com Escape");
registar(mainJs.includes("accionadorFiltrosActual") && mainJs.includes(".focus({ preventScroll: true })"), "A folha controla e devolve o foco");
registar(responsivoCss.includes("safe-area-inset-bottom") && responsivoCss.includes("@media (max-width: 480px)"), "A experiência móvel considera áreas seguras e o smartphone pequeno");
registar(responsivoCss.includes("prefers-reduced-motion: reduce"), "O sistema respeita movimento reduzido");

const perfis = ["estudante", "empresa", "mentor", "administrador"];
registar(perfis.every((perfil) => mainJs.includes(perfil === "estudante" ? "Espaço do estudante" : perfil === "empresa" ? "Percurso de recrutamento" : perfil === "mentor" ? "Agenda de impacto" : "Visão institucional")), "Os quatro perfis têm uma linguagem contextual própria");

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas na identidade global.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: a identidade global cobre páginas, componentes e breakpoints previstos.");
