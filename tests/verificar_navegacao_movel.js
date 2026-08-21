"use strict";

const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const caminhoComponente = path.join(raiz, "frontend", "components", "mobile-navigation.html");
const caminhoMain = path.join(raiz, "frontend", "assets", "js", "main.js");
const caminhoNavegacao = path.join(raiz, "frontend", "assets", "js", "navigation.js");
const componente = fs.readFileSync(caminhoComponente, "utf8");
const main = fs.readFileSync(caminhoMain, "utf8");
const navegacao = fs.readFileSync(caminhoNavegacao, "utf8");
let falhas = 0;

function registar(condicao, mensagem) {
  if (condicao) {
    console.log(`✓ ${mensagem}`);
    return;
  }
  falhas += 1;
  console.error(`✖ ${mensagem}`);
}

console.log("==================================================================");
console.log("ITC TALENT HUB — CONTRATO DA NAVEGAÇÃO MÓVEL");
console.log("==================================================================");

const blocoPublico = componente.match(/data-navegacao-movel-publica[\s\S]*?data-navegacao-movel-perfil/)?.[0] || "";
registar((blocoPublico.match(/data-nav=/g) || []).length === 4, "A navegação pública apresenta quatro destinos temáticos");
registar(blocoPublico.includes("data-apenas-sem-sessao") && blocoPublico.includes("data-apenas-com-sessao"), "O quinto destino público adapta-se ao estado da sessão");
registar(componente.includes('role="dialog"') && componente.includes('aria-modal="true"'), "A folha de opções está identificada como diálogo modal");

const contratosPerfil = {
  estudante: ["dashboard", "feed", "projectos", "oportunidades"],
  empresa: ["empresa-dashboard", "feed", "publicar-oportunidade", "candidatos"],
  mentor: ["mentor-dashboard", "feed", "projectos", "mentor-pedidos"],
  administrador: ["administracao", "moderacao", "contas-sinalizadas", "auditoria"]
};

Object.entries(contratosPerfil).forEach(([perfil, areas]) => {
  const todasPresentes = areas.every((area) => new RegExp(`area: "${area}"[^\n]+ordemMovel:`).test(navegacao));
  registar(todasPresentes, `${perfil}: quatro destinos primários configurados`);
});

registar(main.includes("carregarNavegacaoMovel") && main.includes("components/mobile-navigation.html"), "O componente é injectado pelo núcleo comum da interface");
registar(main.includes('evento.key === "Escape"') && main.includes("accionadorActual?.focus()"), "A folha suporta Escape e devolução do foco");
registar(main.includes("pagina-autenticacao"), "Login e registo ficam fora da navegação inferior");
registar(navegacao.includes("data-terminar-sessao-movel") && navegacao.includes("terminarSessao"), "A folha oferece terminação de sessão funcional");

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas no contrato móvel.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: a navegação móvel cumpre o contrato dos quatro perfis.");
