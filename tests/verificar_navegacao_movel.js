"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.resolve(__dirname, "..");
const pastaFrontend = path.join(raiz, "frontend");
const caminhoComponente = path.join(raiz, "frontend", "components", "mobile-navigation.html");
const caminhoMain = path.join(raiz, "frontend", "assets", "js", "main.js");
const caminhoNavegacao = path.join(raiz, "frontend", "assets", "js", "navigation.js");
const caminhoRotas = path.join(raiz, "frontend", "assets", "js", "rotas-internas.js");
const caminhoDados = path.join(raiz, "frontend", "assets", "js", "dados-demo.js");
const componente = fs.readFileSync(caminhoComponente, "utf8");
const main = fs.readFileSync(caminhoMain, "utf8");
const navegacao = fs.readFileSync(caminhoNavegacao, "utf8");
const rotas = fs.readFileSync(caminhoRotas, "utf8");
const dadosDemo = { window: {} };
vm.runInNewContext(fs.readFileSync(caminhoDados, "utf8"), dadosDemo);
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
registar((blocoPublico.match(/data-nav=/g) || []).length === 3, "A navegação pública liga Início, Projectos e Oportunidades");
registar(blocoPublico.includes("data-apenas-sem-sessao") && blocoPublico.includes("data-apenas-com-sessao"), "O destino de sessão adapta-se ao estado da sessão");
registar(componente.includes('role="dialog"') && componente.includes('aria-modal="true"'), "A folha de opções está identificada como diálogo modal");

const contratosPerfil = {
  talento: ["dashboard", "perfil", "projectos", "oportunidades", "candidaturas"],
  empresa: ["empresa-dashboard", "empresa-perfil", "publicar-oportunidade", "candidatos", "projectos"],
  administrador: ["administracao", "moderacao", "contas-sinalizadas", "auditoria", "projectos", "oportunidades"]
};

Object.entries(contratosPerfil).forEach(([perfil, areas]) => {
  const menuPresente = new RegExp(`${perfil}: \\[`).test(navegacao);
  const rotasPresentes = areas.every((area) => new RegExp(`area: "${area}"`).test(navegacao) && new RegExp(`\\n\\s*"?${area}"?: \\{`).test(rotas));
  registar(menuPresente && rotasPresentes, `${perfil}: menu e rotas das áreas configurados`);
});

const tiposDemo = [...new Set((dadosDemo.window.dadosDemonstracao.contasDemo || []).map((conta) => conta.tipo))].sort();
registar(JSON.stringify(tiposDemo) === JSON.stringify(["administrador", "empresa", "talento"]), "As contas demonstrativas usam apenas os três perfis oficiais");

const tiposPerfilPublico = [...new Set((dadosDemo.window.dadosDemonstracao.perfisPublicos || []).map((perfil) => perfil.tipo))].sort();
registar(JSON.stringify(tiposPerfilPublico) === JSON.stringify(["empresa", "talento"]), "Os perfis públicos demonstrativos são apenas TALENTO e EMPRESA");

const contextoRotas = { window: { location: { href: "https://itc.example/pages/dashboard.html" } } };
vm.runInNewContext(rotas, contextoRotas);
const rotasNavegacao = contextoRotas.window.ITCRotasInternas;
Object.keys(contratosPerfil).forEach((perfil) => {
  const paginas = contratosPerfil[perfil];
  const todasAbertas = paginas.every((area) => {
    const rota = rotasNavegacao.obterRota(perfil, area);
    return Boolean(rota && fs.existsSync(path.join(pastaFrontend, rota.caminho)));
  });
  registar(todasAbertas, `${perfil}: cada área configurada resolve para uma página existente`);
});

const paginasPublicas = [
  "pages/index.html",
  "pages/projects/projects.html",
  "pages/projects/project-details.html",
  "pages/opportunities/opportunities.html",
  "pages/opportunities/opportunity-details.html",
  "pages/community/public-profile.html"
];
const publicasSemAutenticacao = paginasPublicas.every((pagina) => {
  const html = fs.readFileSync(path.join(pastaFrontend, pagina), "utf8");
  return !/<body[^>]*data-privada="true"/i.test(html);
});
registar(publicasSemAutenticacao, "Visitantes podem consultar as páginas públicas sem autenticação");

registar(main.includes("carregarNavegacaoMovel") && main.includes("components/mobile-navigation.html"), "O componente é injectado pelo núcleo comum da interface");
registar(main.includes('evento.key === "Escape"') && main.includes("accionadorActual?.focus()"), "A folha suporta Escape e devolução do foco");
registar(main.includes("pagina-autenticacao"), "Login e registo ficam fora da navegação inferior");
registar(navegacao.includes("data-terminar-sessao-movel") && navegacao.includes("terminarSessao"), "A folha oferece terminação de sessão funcional");

function obterFicheirosRecursivos(diretorio) {
  return fs.readdirSync(diretorio, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(diretorio, entrada.name);
    return entrada.isDirectory() ? obterFicheirosRecursivos(caminho) : [caminho];
  });
}

const ficheirosInterface = obterFicheirosRecursivos(pastaFrontend).filter((ficheiro) => /\.(html|js)$/i.test(ficheiro));
const referenciasRemovidas = /pages\/feed\.html|assets\/js\/feed\.js|pages\/mentorship\/|assets\/js\/mentorship\.js|\bfeed\b|\bmentor(?:ia|es)?\b|\bSUPER_ADMIN\b|\bADMIN_OPERACIONAL\b|\bAUDITOR\b/i;
const ficheirosComReferenciasRemovidas = ficheirosInterface.filter((ficheiro) => referenciasRemovidas.test(fs.readFileSync(ficheiro, "utf8")));
registar(ficheirosComReferenciasRemovidas.length === 0, ficheirosComReferenciasRemovidas.length
  ? `A interface ainda contém referências removidas: ${ficheirosComReferenciasRemovidas.map((ficheiro) => path.relative(raiz, ficheiro)).join(", ")}`
  : "Páginas e perfis removidos não são referenciados na interface");

registar(
  !fs.existsSync(path.join(pastaFrontend, "pages", "feed.html"))
    && !fs.existsSync(path.join(pastaFrontend, "assets", "js", "feed.js"))
    && !fs.existsSync(path.join(pastaFrontend, "assets", "js", "mentorship.js"))
    && !fs.existsSync(path.join(pastaFrontend, "pages", "mentorship")),
  "Os módulos e páginas de feed e mentoria foram removidos"
);

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas no contrato móvel.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: a navegação móvel cumpre o contrato dos três perfis oficiais.");
