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

const contratosPerfil = {
  talento: ["dashboard", "projectos", "perfil", "oportunidades", "candidaturas"],
  empresa: ["empresa-dashboard", "empresa-perfil", "candidatos", "publicar-oportunidade", "talentos"],
  administrador: ["administracao", "contas-sinalizadas", "empresas", "moderacao", "denuncias", "auditoria", "acessos", "feed"]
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
// A barra de baixo autenticada tem cinco separadores fixos e todas as áreas do menu ficam acessíveis,
// na barra ou em «Mais». Só o administrador precisa de «Mais».
const contextoNavegacao = { window: {}, document: { addEventListener() {} } };
vm.runInNewContext(navegacao, contextoNavegacao);
const modNavegacao = contextoNavegacao.window.ITCNavegacao;
registar(Boolean(modNavegacao?.obterSeparadoresMoveis), "A navegação expõe os separadores móveis de cada perfil");
Object.entries(contratosPerfil).forEach(([perfil, areas]) => {
  const separadores = modNavegacao ? modNavegacao.obterSeparadoresMoveis(perfil) : [];
  const alcancaveis = separadores.flatMap((separador) => (separador.mais ? separador.itens.map((item) => item.area) : [separador.area]));
  const comMais = separadores.some((separador) => separador.mais);
  registar(separadores.length === 5 && separadores.every((separador) => separador.rotulo && separador.chaveIcone),
    `${perfil}: a barra de baixo tem cinco separadores com ícone e nome`);
  registar(areas.every((area) => alcancaveis.includes(area)) && alcancaveis.length === areas.length,
    `${perfil}: todas as áreas do menu ficam acessíveis na barra de baixo, sem repetições`);
  registar(comMais === (perfil === "administrador"), `${perfil}: ${perfil === "administrador" ? "as áreas restantes ficam em «Mais»" : "não precisa de «Mais»"}`);
  registar(areas.every((area) => modNavegacao.indiceSeparador(perfil, area) >= 0), `${perfil}: cada área acende um separador da barra`);
});
registar(main.includes("pagina-autenticacao"), "Login e registo ficam fora da navegação inferior");
registar(main.includes("configurarBotaoSair") && navegacao.includes("terminarSessao"), "O botão Sair do cabeçalho termina a sessão também no telemóvel");

function obterFicheirosRecursivos(diretorio) {
  return fs.readdirSync(diretorio, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(diretorio, entrada.name);
    return entrada.isDirectory() ? obterFicheirosRecursivos(caminho) : [caminho];
  });
}

const ficheirosInterface = obterFicheirosRecursivos(pastaFrontend).filter((ficheiro) => /\.(html|js)$/i.test(ficheiro));
// O feed voltou ao âmbito com o protótipo dos dashboards (pages/community/feed.html); a mentoria continua fora.
const referenciasRemovidas = /pages\/feed\.html|assets\/js\/feed\.js|pages\/mentorship\/|assets\/js\/mentorship\.js|\bmentor(?:ia|es)?\b|\bSUPER_ADMIN\b|\bADMIN_OPERACIONAL\b|\bAUDITOR\b/i;
const ficheirosComReferenciasRemovidas = ficheirosInterface.filter((ficheiro) => referenciasRemovidas.test(fs.readFileSync(ficheiro, "utf8")));
registar(ficheirosComReferenciasRemovidas.length === 0, ficheirosComReferenciasRemovidas.length
  ? `A interface ainda contém referências removidas: ${ficheirosComReferenciasRemovidas.map((ficheiro) => path.relative(raiz, ficheiro)).join(", ")}`
  : "Páginas e perfis removidos não são referenciados na interface");

registar(
  !fs.existsSync(path.join(pastaFrontend, "pages", "feed.html"))
    && !fs.existsSync(path.join(pastaFrontend, "assets", "js", "feed.js"))
    && !fs.existsSync(path.join(pastaFrontend, "assets", "js", "mentorship.js"))
    && !fs.existsSync(path.join(pastaFrontend, "pages", "mentorship")),
  "Os módulos antigos de feed e de mentoria não regressam"
);

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas no contrato móvel.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: a navegação móvel cumpre o contrato dos três perfis oficiais.");
