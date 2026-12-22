"use strict";

const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaFrontend = path.join(raiz, "frontend");
const pastaCss = path.join(pastaFrontend, "assets", "css");
const pastaJs = path.join(pastaFrontend, "assets", "js");

function obterFicheirosRecursivos(diretorio, extensao) {
  let ficheiros = [];
  const entradas = fs.readdirSync(diretorio, { withFileTypes: true });
  for (const entrada of entradas) {
    const caminhoCompleto = path.join(diretorio, entrada.name);
    if (entrada.isDirectory()) {
      ficheiros = ficheiros.concat(obterFicheirosRecursivos(caminhoCompleto, extensao));
    } else if (entrada.name.endsWith(extensao)) {
      ficheiros.push(caminhoCompleto);
    }
  }
  return ficheiros;
}

// 1. Carregar todo o CSS e extrair classes definidas
const ficheirosCss = fs.readdirSync(pastaCss).filter(f => f.endsWith(".css"));
let conteudoCssTotal = "";
for (const f of ficheirosCss) {
  conteudoCssTotal += "\n" + fs.readFileSync(path.join(pastaCss, f), "utf8");
}

const regexClassesCss = /\.([a-zA-Z0-9_-]+)/g;
const classesDefinidasNoCss = new Set();
let match;
while ((match = regexClassesCss.exec(conteudoCssTotal)) !== null) {
  classesDefinidasNoCss.add(match[1]);
}

// 2. Analisar todas as páginas e componentes HTML
const ficheirosHtml = obterFicheirosRecursivos(pastaFrontend, ".html");
let totalFalhas = 0;

console.log("==================================================================");
console.log("ITC TALENT HUB — VERIFICAÇÃO AUTOMATIZADA DE HTML E CSS");
console.log("==================================================================");
console.log(`Total de ficheiros HTML: ${ficheirosHtml.length}`);
console.log(`Total de ficheiros CSS: ${ficheirosCss.length}`);
console.log(`Classes CSS registadas no Design System: ${classesDefinidasNoCss.size}\n`);

const relatorio = [];

for (const caminhoHtml of ficheirosHtml) {
  const caminhoRelativo = path.relative(raiz, caminhoHtml).replace(/\\/g, "/");
  const ehComponente = caminhoRelativo.startsWith("frontend/components/");
  const conteudo = fs.readFileSync(caminhoHtml, "utf8");

  // Extrair classes usadas
  const regexClassesHtml = /class=["']([^"']+)["']/g;
  const classesUsadas = new Set();
  while ((match = regexClassesHtml.exec(conteudo)) !== null) {
    match[1].split(/\s+/).forEach(c => {
      if (c.trim()) classesUsadas.add(c.trim());
    });
  }

  const classesEmFalta = [];
  for (const classe of classesUsadas) {
    if (!classesDefinidasNoCss.has(classe)) {
      classesEmFalta.push(classe);
    }
  }

  // Verificar links de CSS
  const regexLinksCss = /<link[^>]+href=["']([^"']+\.css)(?:[?#][^"']*)?["'][^>]*>/gi;
  const linksCss = [];
  let linksQuebrados = 0;
  while ((match = regexLinksCss.exec(conteudo)) !== null) {
    const href = match[1];
    linksCss.push(href);
    const caminhoResolvido = path.resolve(path.dirname(caminhoHtml), href);
    if (!fs.existsSync(caminhoResolvido)) {
      linksQuebrados++;
    }
  }

  let status = "APROVADO";
  if (classesEmFalta.length > 0 || linksQuebrados > 0) {
    status = "FALHOU";
    totalFalhas++;
  }

  if (!ehComponente) {
    const temTodasCss = linksCss.some(h => h.endsWith("main.css")) &&
                        linksCss.some(h => h.endsWith("components.css")) &&
                        linksCss.some(h => h.endsWith("forms.css")) &&
                        linksCss.some(h => h.endsWith("responsive.css"));
    if (!temTodasCss) {
      status = "FALHOU";
      totalFalhas++;
    }
  }

  relatorio.push({
    Ficheiro: caminhoRelativo,
    ClassesUsadas: classesUsadas.size,
    ClassesEmFalta: classesEmFalta.length,
    LinksQuebrados: linksQuebrados,
    Estado: status
  });
}

console.table(relatorio);

const htmlCandidaturas = fs.readFileSync(
  path.join(pastaFrontend, "pages", "opportunities", "applications.html"),
  "utf8"
);
const matchPrincipalCandidaturas = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(htmlCandidaturas);
const principalCandidaturas = matchPrincipalCandidaturas ? matchPrincipalCandidaturas[1] : "";

// A lista é desenhada pela vista do painel e filtrada pela pesquisa do cabeçalho; o contentor tem de vir no fragmento.
if (principalCandidaturas.includes('data-vista="candidaturas"')) {
  console.log("✓ O contentor das candidaturas está dentro do fragmento carregado pelo router.");
} else {
  console.error("✖ O contentor das candidaturas tem de permanecer dentro do elemento main.");
  totalFalhas++;
}

// As páginas privadas partilham uma só fonte de dados demonstrativa, carregada antes da sessão.
const ordemDados = ["dados-demo.js", "repositorio-local.js", "servicos-hub.js", "session-demo.js"];
for (const caminhoHtml of ficheirosHtml) {
  const conteudo = fs.readFileSync(caminhoHtml, "utf8");
  if (!conteudo.includes('data-privada="true"')) continue;
  const posicoes = ordemDados.map((ficheiro) => conteudo.indexOf(`assets/js/${ficheiro}`));
  const emOrdem = posicoes.every((posicao, indice) => posicao >= 0 && (indice === 0 || posicao > posicoes[indice - 1]));
  if (!emOrdem) {
    console.error(`✖ ${path.relative(raiz, caminhoHtml).replace(/\\/g, "/")} tem de carregar ${ordemDados.join(", ")} por esta ordem.`);
    totalFalhas++;
  }
}

if (totalFalhas === 0) {
  console.log("\n✓ SUCESSO: 100% dos ficheiros HTML têm CSS implementado e sem classes em falta!");
  process.exit(0);
} else {
  console.error(`\n✖ ERRO: Foram encontradas ${totalFalhas} falhas na validação.`);
  process.exit(1);
}
