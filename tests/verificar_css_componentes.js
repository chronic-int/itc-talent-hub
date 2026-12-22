"use strict";

const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const pastaCss = path.join(raiz, "frontend", "assets", "css");
const ficheirosCss = fs.readdirSync(pastaCss).filter((nome) => nome.endsWith(".css")).sort();
let falhas = 0;

function registar(condicao, mensagem) {
  if (condicao) {
    console.log(`✓ ${mensagem}`);
    return;
  }

  falhas += 1;
  console.error(`✖ ${mensagem}`);
}

function removerComentarios(conteudo) {
  return conteudo.replace(/\/\*[\s\S]*?\*\//g, "");
}

function temBlocosEquilibrados(conteudo) {
  let nivel = 0;
  let aspas = null;
  let escapado = false;

  for (const caracter of conteudo) {
    if (escapado) {
      escapado = false;
      continue;
    }
    if (caracter === "\\") {
      escapado = true;
      continue;
    }
    if (aspas) {
      if (caracter === aspas) aspas = null;
      continue;
    }
    if (caracter === '"' || caracter === "'") {
      aspas = caracter;
      continue;
    }
    if (caracter === "{") nivel += 1;
    if (caracter === "}") nivel -= 1;
    if (nivel < 0) return false;
  }

  return nivel === 0 && !aspas;
}

const conteudos = new Map(ficheirosCss.map((nome) => {
  const conteudo = fs.readFileSync(path.join(pastaCss, nome), "utf8");
  return [nome, removerComentarios(conteudo)];
}));
const cssTotal = Array.from(conteudos.values()).join("\n");

console.log("==================================================================");
console.log("ITC TALENT HUB — INTEGRIDADE DOS COMPONENTES CSS");
console.log("==================================================================");

conteudos.forEach((conteudo, nome) => {
  registar(temBlocosEquilibrados(conteudo), `${nome}: blocos, aspas e chavetas equilibrados`);
});

const definicoes = new Set(Array.from(cssTotal.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g), (resultado) => resultado[1]));
const utilizacoes = Array.from(cssTotal.matchAll(/var\((--[a-zA-Z0-9_-]+)/g), (resultado) => resultado[1]);
const variaveisEmFalta = Array.from(new Set(utilizacoes.filter((nome) => !definicoes.has(nome))));
registar(variaveisEmFalta.length === 0, variaveisEmFalta.length
  ? `Variáveis CSS sem definição: ${variaveisEmFalta.join(", ")}`
  : "Todas as variáveis CSS utilizadas têm definição");

const variaveisObsoletas = ["--azul-noite", "--linha", "--texto-suave"];
const usosObsoletos = variaveisObsoletas.filter((nome) => new RegExp(`var\\(${nome.replace("--", "\\-\\-")}(?:\\)|,)`).test(cssTotal));
registar(usosObsoletos.length === 0, usosObsoletos.length
  ? `Variáveis obsoletas ainda utilizadas: ${usosObsoletos.join(", ")}`
  : "Não existem referências às variáveis obsoletas conhecidas");

const mainCss = conteudos.get("main.css") || "";
const componentsCss = conteudos.get("components.css") || "";
const responsiveCss = conteudos.get("responsive.css") || "";
const landingCss = conteudos.get("landing.css") || "";
const landingHtml = fs.readFileSync(path.join(raiz, "frontend", "pages", "index.html"), "utf8");
const revisaoCssLanding = landingHtml.match(/landing\.css\?v=([\w.-]+)"/)?.[1];
const revisaoJsLanding = landingHtml.match(/landing\.js\?v=([\w.-]+)"/)?.[1];

registar(mainCss.includes("--altura-navegacao-movel"), "O token de altura da navegação móvel existe");
registar(componentsCss.includes(".navegacao-movel__item") && /\.navegacao-movel--autenticada \.navegacao-movel__lista \{[^}]*overflow-x: auto/.test(componentsCss), "A navegação móvel tem estilos próprios e a barra autenticada desliza na horizontal");
registar(responsiveCss.includes("@media (max-width: 720px)") && responsiveCss.includes("safe-area-inset-bottom"), "A navegação móvel respeita o ponto de quebra e a zona segura do dispositivo");
registar(responsiveCss.includes("grid-template-columns: minmax(0, 1fr)"), "As grelhas móveis impedem excesso horizontal por tamanho intrínseco");
registar(landingCss.includes("@media (prefers-reduced-motion: reduce)"), "A landing respeita a preferência de movimento reduzido");
registar(landingCss.includes(".pagina-inicio") && landingCss.includes(".inicio-rede") &&
  landingCss.includes(".inicio-janela") && landingCss.includes(".inicio-alternador") &&
  landingCss.includes(".inicio-rota") && landingCss.includes(".inicio-partida") && landingCss.includes("@font-face"), "A identidade visual da landing está isolada em componentes próprios");
registar(Boolean(revisaoCssLanding) && revisaoCssLanding === revisaoJsLanding,
  "O CSS e o JavaScript da landing partilham uma revisão de cache");

console.log(`\nFicheiros CSS analisados: ${ficheirosCss.length}`);
console.log(`Variáveis definidas: ${definicoes.size}`);

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas de integridade CSS.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: os componentes CSS passaram as verificações de integridade.");
