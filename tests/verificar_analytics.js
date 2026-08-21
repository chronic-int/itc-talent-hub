"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.resolve(__dirname, "..");
const codigoAnalytics = fs.readFileSync(
  path.join(raiz, "frontend", "assets", "js", "analytics.js"),
  "utf8"
);

function criarContexto(hostname, protocol = "https:") {
  const scripts = [];
  const document = {
    head: {
      append(script) {
        scripts.push(script);
      }
    },
    createElement(tagName) {
      return {
        tagName,
        dataset: {},
        addEventListener() {}
      };
    },
    querySelector(selector) {
      if (selector !== "script[data-itc-analytics]") return null;
      return scripts.find((script) => script.dataset.itcAnalytics) || null;
    }
  };
  const window = { location: { hostname, protocol } };
  const contexto = vm.createContext({ URL, document, window });
  return { contexto, document, scripts, window };
}

function executar(contexto) {
  vm.runInContext(codigoAnalytics, contexto);
}

const local = criarContexto("127.0.0.1", "http:");
executar(local.contexto);
assert.strictEqual(local.scripts.length, 0, "Local não deve carregar o script da Vercel.");
assert.strictEqual(local.window.va, undefined, "Local não deve inicializar a fila de analytics.");

const preview = criarContexto("itc-talent-hub-git-feature.vercel.app");
executar(preview.contexto);
assert.strictEqual(preview.scripts.length, 0, "Preview não deve carregar o script da Vercel.");

const producao = criarContexto("itc-talent-hub.vercel.app");
executar(producao.contexto);
executar(producao.contexto);

assert.strictEqual(producao.scripts.length, 1, "Production deve carregar uma única instância do script.");
assert.strictEqual(
  producao.scripts[0].src,
  "/_vercel/insights/script.js",
  "Production deve usar a rota first-party do Web Analytics."
);
assert.strictEqual(producao.window.vaq.length, 1, "A configuração beforeSend deve ser registada uma vez.");

const normalizar = producao.window.vaq[0][1];
const eventoSeguro = normalizar({
  type: "pageview",
  url: "https://itc-talent-hub.vercel.app/pages/dashboard.html?area=perfil&id=7#detalhe"
});

assert.strictEqual(
  eventoSeguro.url,
  "https://itc-talent-hub.vercel.app/pages/dashboard.html",
  "Pesquisa e fragmento devem ser removidos da URL."
);
assert.strictEqual(
  normalizar({ type: "pageview", url: "https://exemplo.invalid/pages/index.html" }),
  null,
  "Eventos de outro domínio devem ser rejeitados."
);
assert.strictEqual(normalizar({ type: "pageview", url: "endereco-invalido" }), null);

console.log("✓ Analytics limitado a Production, carregado uma vez e com URLs normalizadas.");
