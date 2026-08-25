"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.resolve(__dirname, "..");
const caminho = (...partes) => path.join(raiz, ...partes);
const ler = (...partes) => fs.readFileSync(caminho(...partes), "utf8");
let falhas = 0;

function registar(condicao, mensagem) {
  if (condicao) {
    console.log(`✓ ${mensagem}`);
    return;
  }
  falhas += 1;
  console.error(`✖ ${mensagem}`);
}

const dashboards = [
  { perfil: "estudante", ficheiro: ["frontend", "pages", "dashboard.html"], metricas: ["perfil", "projectos", "candidaturas", "mentores"] },
  { perfil: "empresa", ficheiro: ["frontend", "pages", "company", "company-dashboard.html"], metricas: ["oportunidades", "candidaturas", "analise", "perfil"] },
  { perfil: "mentor", ficheiro: ["frontend", "pages", "mentorship", "mentor-dashboard.html"], metricas: ["pedidos", "sessoes", "projectos", "disponibilidade"] },
  { perfil: "administrador", ficheiro: ["frontend", "pages", "admin", "admin-dashboard.html"], metricas: ["perfis", "projectos", "oportunidades", "revisao"] }
];

const dashboardJs = ler("frontend", "assets", "js", "dashboard.js");
const dadosJs = ler("frontend", "assets", "js", "dados-demo.js");
const sessaoJs = ler("frontend", "assets", "js", "session-demo.js");
const empresaJs = ler("frontend", "assets", "js", "company.js");
const mentoriaJs = ler("frontend", "assets", "js", "mentorship.js");

console.log("==================================================================");
console.log("ITC TALENT HUB — CONTRATO FUNCIONAL DOS DASHBOARDS P0");
console.log("==================================================================");

dashboards.forEach(({ perfil, ficheiro, metricas }) => {
  const html = ler(...ficheiro);
  registar(html.includes(`data-dashboard-perfil="${perfil}"`), `${perfil}: identifica o contrato do dashboard`);
  registar(html.includes("assets/js/dashboard.js"), `${perfil}: carrega o serviço comum`);
  registar(html.includes("data-estado-dashboard") && html.includes("aria-live=\"assertive\""), `${perfil}: reserva feedback de erro recuperável`);
  registar(metricas.every((metrica) => html.includes(`data-metrica-dashboard="${metrica}"`)), `${perfil}: possui quatro métricas derivadas`);
  registar((html.match(/data-valor-metrica/g) || []).length === 4, `${perfil}: não fixa valores métricos no HTML`);
  registar(/<input[^>]+type="search"[^>]+disabled/.test(html), `${perfil}: não apresenta pesquisa global ficticiamente activa`);
});

registar(dashboardJs.includes("obterResumoDashboard") && dashboardJs.includes("construtoresResumo"), "O serviço expõe um contrato de resumo por perfil");
registar(["estudante", "empresa", "mentor", "administrador"].every((perfil) => dashboardJs.includes(`${perfil}: obterResumo`)), "Os quatro perfis possuem construtores próprios");
registar(dashboardJs.includes("aria-busy") && dashboardJs.includes("Não foi possível preparar o dashboard") && dashboardJs.includes("Tentar novamente"), "Carregamento e erro recuperável estão contemplados");
registar(dashboardJs.includes("estado-vazio") && dashboardJs.includes("Sem informação para mostrar"), "Listas sem dados apresentam orientação");
registar(!dashboardJs.includes("innerHTML"), "O dashboard constrói conteúdo variável sem innerHTML");

registar(["candidatosEmpresa", "pedidosMentoria", "sessoesMentoria", "actividadeSemanal"].every((chave) => dadosJs.includes(`${chave}:`)), "Os dados comuns deixaram de estar dispersos pelos dashboards");
registar(empresaJs.includes("dadosDemonstracao?.candidatosEmpresa"), "A Empresa usa a fonte demonstrativa comum");
registar(mentoriaJs.includes("dadosDemonstracao?.pedidosMentoria"), "A Mentoria usa a fonte demonstrativa comum");
registar(ler("frontend", "pages", "company", "candidates.html").match(/<main[\s\S]*data-pesquisa-candidatos/), "A pesquisa de candidatos pertence à vista carregada pelo painel");
registar(ler("frontend", "pages", "mentorship", "mentorship-requests.html").match(/<main[\s\S]*data-pesquisa-pedidos/), "A pesquisa de pedidos pertence à vista carregada pelo painel");

registar(sessaoJs.includes("DURACAO_SESSAO_DEMO_MS") && sessaoJs.includes("expiraEm") && sessaoJs.includes("Date.now() < expiraEm"), "A sessão demonstrativa possui expiração verificável");
registar(sessaoJs.includes("A sessão demonstrativa expirou"), "A expiração produz feedback seguro");

function criarArmazenamento() {
  const valores = new Map();
  return {
    getItem(chave) { return valores.has(chave) ? valores.get(chave) : null; },
    setItem(chave, valor) { valores.set(chave, String(valor)); },
    removeItem(chave) { valores.delete(chave); },
    key(indice) { return [...valores.keys()][indice] ?? null; },
    get length() { return valores.size; }
  };
}

const armazenamentoSessao = criarArmazenamento();
const corpoSessao = {
  dataset: { raiz: "..", privada: "false" },
  removeAttribute() {}
};
const contextoSessao = {
  console,
  Date,
  JSON,
  Object,
  URL,
  URLSearchParams,
  sessionStorage: armazenamentoSessao,
  document: { body: corpoSessao },
  window: {
    dadosDemonstracao: {},
    location: {
      href: "http://127.0.0.1:8766/pages/login.html",
      pathname: "/pages/login.html",
      search: "",
      replace() {}
    },
    addEventListener() {}
  }
};
vm.createContext(contextoSessao);
vm.runInContext(sessaoJs, contextoSessao);

const sessaoCriada = contextoSessao.window.ITCSessaoDemo.criarSessao({
  id: 1,
  tipo: "estudante",
  nome: "Amélia Mucavele",
  iniciais: "AM",
  funcao: "Estudante",
  rotaInicial: "pages/dashboard.html"
});
registar(sessaoCriada.expiraEm > sessaoCriada.criadaEm && contextoSessao.window.ITCSessaoDemo.obterSessao()?.tipo === "estudante", "Uma sessão válida é criada com expiração futura");

armazenamentoSessao.setItem("itcTalentHubSessaoDemo", JSON.stringify({ ...sessaoCriada, expiraEm: Date.now() - 1 }));
registar(contextoSessao.window.ITCSessaoDemo.obterSessao() === null, "Uma sessão expirada é rejeitada e removida");
registar(contextoSessao.window.ITCSessaoDemo.consumirFeedback()?.mensagem.includes("expirou"), "A expiração deixa feedback para o início de sessão");

const podeAceder = contextoSessao.window.ITCSessaoDemo.podeAcederCaminho;
registar(podeAceder("/pages/dashboard.html", "estudante") && !podeAceder("/pages/dashboard.html", "empresa"), "O dashboard do Estudante rejeita os restantes perfis");
registar(podeAceder("/pages/company/company-dashboard.html", "empresa") && !podeAceder("/pages/company/company-dashboard.html", "mentor"), "O dashboard da Empresa rejeita os restantes perfis");
registar(podeAceder("/pages/mentorship/mentor-dashboard.html", "mentor") && !podeAceder("/pages/mentorship/mentor-dashboard.html", "administrador"), "O dashboard do Mentor rejeita os restantes perfis");
registar(podeAceder("/pages/admin/admin-dashboard.html", "administrador") && !podeAceder("/pages/admin/admin-dashboard.html", "estudante"), "O dashboard da Administração rejeita os restantes perfis");

const contexto = {
  console,
  Date,
  Intl,
  URL,
  window: {},
  document: {
    addEventListener() {},
    querySelector() { return null; },
    createElement() { throw new Error("A apresentação não deve ser necessária para calcular o resumo."); }
  }
};
vm.createContext(contexto);
vm.runInContext(dadosJs, contexto);
vm.runInContext(dashboardJs, contexto);

const resumos = Object.fromEntries(["estudante", "empresa", "mentor", "administrador"].map((perfil) => [perfil, contexto.window.ITCDashboard.obterResumoDashboard(perfil)]));
registar(Object.values(resumos).every((resumo) => resumo.metricas.length === 4 && resumo.prioridades.length === 3), "Cada resumo possui quatro métricas e três prioridades no máximo");
registar(resumos.estudante.metricas.find((item) => item.chave === "projectos")?.valor === 2, "O total de projectos do Estudante é derivado dos dados");
registar(resumos.empresa.metricas.find((item) => item.chave === "candidaturas")?.valor === 2, "O total de novas candidaturas da Empresa é derivado dos dados");
registar(resumos.mentor.metricas.find((item) => item.chave === "pedidos")?.valor === 2, "O total de pedidos pendentes do Mentor é derivado dos dados");
registar(resumos.administrador.metricas.find((item) => item.chave === "revisao")?.valor === 4, "O total administrativo para revisão é derivado das filas");

if (falhas > 0) {
  console.error(`\n✖ Foram encontradas ${falhas} falhas no P0 dos dashboards.`);
  process.exit(1);
}

console.log("\n✓ SUCESSO: os quatro dashboards cumprem o contrato funcional P0.");
