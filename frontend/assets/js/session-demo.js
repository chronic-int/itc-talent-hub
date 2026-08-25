"use strict";

(function configurarSessaoDemonstrativa() {
  const chaveSessao = "itcTalentHubSessaoDemo";
  const chaveRotaPretendida = "itcTalentHubRotaPretendida";
  const chaveFeedback = "itcTalentHubFeedbackSessao";
  const chaveModeracao = "itcTalentHubModeracaoDemo";
  const chaveUltimaArea = "itcTalentHubUltimaArea";
  const prefixosAplicacao = ["itcTalentHub", "itc-"];
  const DURACAO_SESSAO_DEMO_MS = 2 * 60 * 60 * 1000;
  const areasIniciais = {
    estudante: "dashboard",
    empresa: "empresa-dashboard",
    mentor: "mentor-dashboard",
    administrador: "administracao"
  };

  function obterRaiz() {
    return document.body?.dataset.raiz || "..";
  }

  function normalizarEmail(email) {
    return String(email || "").trim().toLocaleLowerCase("pt-PT");
  }

  function lerJson(chave, alternativa) {
    try {
      return JSON.parse(sessionStorage.getItem(chave)) ?? alternativa;
    } catch {
      return alternativa;
    }
  }

  function sessaoValida(sessao) {
    const expiraEm = Number(sessao?.expiraEm);
    return Boolean(
      sessao
      && sessao.id
      && sessao.tipo
      && sessao.nome
      && sessao.rotaInicial
      && Object.hasOwn(areasIniciais, sessao.tipo)
      && Number.isFinite(expiraEm)
      && Date.now() < expiraEm
    );
  }

  function obterSessao() {
    const sessao = lerJson(chaveSessao, null);
    if (!sessaoValida(sessao)) {
      const expirou = Number.isFinite(Number(sessao?.expiraEm)) && Date.now() >= Number(sessao.expiraEm);
      sessionStorage.removeItem(chaveSessao);
      if (expirou) definirFeedback("A sessão demonstrativa expirou. Entra novamente para continuar.");
      return null;
    }
    return sessao;
  }

  function obterEstadoModeracao() {
    return lerJson(chaveModeracao, { contas: {}, conteudos: {}, logs: [] });
  }

  function obterEstadoConta(conta) {
    return obterEstadoModeracao().contas?.[conta.id]?.estado || conta.estado;
  }

  function obterAreaInicial(tipo) {
    return areasIniciais[tipo] || "dashboard";
  }

  function criarSessao(conta) {
    const criadaEm = Date.now();
    const sessao = {
      id: conta.id,
      tipo: conta.tipo,
      nome: conta.nome,
      iniciais: conta.iniciais,
      funcao: conta.funcao,
      rotaInicial: conta.rotaInicial,
      perfilPublicoId: conta.perfilPublicoId || conta.id,
      demonstrativa: true,
      criadaEm,
      expiraEm: criadaEm + DURACAO_SESSAO_DEMO_MS
    };

    sessionStorage.setItem(chaveSessao, JSON.stringify(sessao));
    sessionStorage.setItem(chaveUltimaArea, obterAreaInicial(sessao.tipo));
    return sessao;
  }

  function criarSessaoTemporaria(nome, tipo = "estudante") {
    const rotas = {
      estudante: "pages/dashboard.html",
      empresa: "pages/company/company-dashboard.html",
      mentor: "pages/mentorship/mentor-dashboard.html"
    };
    const funcoes = {
      estudante: "Estudante · Conta demonstrativa",
      empresa: "Empresa · Conta demonstrativa",
      mentor: "Mentor · Conta demonstrativa"
    };
    const perfil = Object.hasOwn(rotas, tipo) ? tipo : "estudante";

    return criarSessao({
      id: "registo-temporario",
      perfilPublicoId: "registo-temporario",
      tipo: perfil,
      nome,
      iniciais: nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase(),
      funcao: funcoes[perfil],
      rotaInicial: rotas[perfil]
    });
  }

  function autenticar(email, palavraPasse) {
    const contas = window.dadosDemonstracao?.contasDemo || [];
    const conta = contas.find((item) => normalizarEmail(item.email) === normalizarEmail(email) && item.palavraPasseDemo === palavraPasse);

    if (!conta) {
      return { sucesso: false, motivo: "credenciais" };
    }

    const estado = obterEstadoConta(conta);

    if (["Suspensa temporariamente", "Banida"].includes(estado)) {
      return { sucesso: false, motivo: "acesso", estado };
    }

    return { sucesso: true, conta, sessao: criarSessao(conta) };
  }

  function definirFeedback(mensagem, tipo = "erro") {
    sessionStorage.setItem(chaveFeedback, JSON.stringify({ mensagem, tipo }));
  }

  function consumirFeedback() {
    const feedback = lerJson(chaveFeedback, null);
    sessionStorage.removeItem(chaveFeedback);
    return feedback;
  }

  function criarUrl(caminho) {
    return `${obterRaiz()}/${caminho}`;
  }

  function criarUrlArea(sessao, area, parametros = {}) {
    const url = new URL(criarUrl(sessao.rotaInicial), window.location.href);
    url.searchParams.set("area", area || obterAreaInicial(sessao.tipo));
    Object.entries(parametros).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null && String(valor) !== "") {
        url.searchParams.set(chave, String(valor));
      }
    });
    return url.href;
  }

  function definirUltimaArea(area) {
    if (area) sessionStorage.setItem(chaveUltimaArea, area);
  }

  function obterUltimaArea(sessao) {
    return sessionStorage.getItem(chaveUltimaArea) || obterAreaInicial(sessao.tipo);
  }

  function obterPerfisPermitidos(caminho) {
    const regras = [
      { teste: /\/pages\/feed\.html$/, perfis: ["estudante", "empresa", "mentor", "administrador"] },
      { teste: /\/pages\/dashboard\.html$/, perfis: ["estudante"] },
      { teste: /\/pages\/profile\//, perfis: ["estudante"] },
      { teste: /\/pages\/company\//, perfis: ["empresa"] },
      { teste: /\/pages\/admin\//, perfis: ["administrador"] },
      { teste: /\/pages\/mentorship\/(mentor-dashboard|mentorship-requests)\.html$/, perfis: ["mentor"] },
      { teste: /\/pages\/opportunities\/applications\.html$/, perfis: ["estudante"] },
      { teste: /\/pages\/opportunities\/create-opportunity\.html$/, perfis: ["empresa"] },
      { teste: /\/pages\/projects\/create-project\.html$/, perfis: ["estudante"] },
      { teste: /\/pages\/community\/public-profile\.html$/, perfis: ["estudante", "empresa", "mentor", "administrador"] }
    ];
    return regras.find((regra) => regra.teste.test(caminho))?.perfis || null;
  }

  function podeAcederCaminho(caminho, perfil) {
    const perfis = obterPerfisPermitidos(caminho);
    return !perfis || perfis.includes(perfil);
  }

  function obterDestinoDepoisLogin(sessao) {
    const pretendida = sessionStorage.getItem(chaveRotaPretendida);
    sessionStorage.removeItem(chaveRotaPretendida);

    if (pretendida && podeAcederCaminho(pretendida, sessao.tipo)) {
      return pretendida;
    }

    return criarUrlArea(sessao, obterAreaInicial(sessao.tipo));
  }

  function limparDadosSessao() {
    Object.keys(sessionStorage).forEach((chave) => {
      if (prefixosAplicacao.some((prefixo) => chave.startsWith(prefixo))) {
        sessionStorage.removeItem(chave);
      }
    });
  }

  function terminarSessao() {
    limparDadosSessao();
    document.body?.removeAttribute("data-sessao-validada");
    const login = new URL(criarUrl("pages/login.html"), window.location.href);
    login.searchParams.set("estado", "sessao-terminada");
    window.location.replace(login.href);
  }

  function encaminharParaPainel(sessao, area) {
    const parametros = Object.fromEntries(new URLSearchParams(window.location.search));
    delete parametros.area;
    window.location.replace(criarUrlArea(sessao, area, parametros));
  }

  function protegerPagina() {
    const corpo = document.body;
    if (!corpo) return false;

    const sessao = obterSessao();
    const privada = corpo.dataset.privada === "true";

    if (privada && !sessao) {
      sessionStorage.setItem(chaveRotaPretendida, `${window.location.pathname}${window.location.search}`);
      definirFeedback("Inicia sessão para continuar.");
      window.location.replace(criarUrl("pages/login.html"));
      return false;
    }

    if (!sessao) {
      corpo.dataset.sessaoValidada = "true";
      return true;
    }

    const perfis = String(corpo.dataset.perfis || "").split(",").map((perfil) => perfil.trim()).filter(Boolean);

    if (perfis.length && !perfis.includes(sessao.tipo)) {
      definirFeedback("Esta área não está disponível para o teu perfil. A sessão foi mantida.");
      window.location.replace(criarUrlArea(sessao, obterAreaInicial(sessao.tipo)));
      return false;
    }

    const areaAutenticada = corpo.dataset.areaAutenticada;
    if (areaAutenticada && corpo.dataset.painel !== "true") {
      encaminharParaPainel(sessao, areaAutenticada);
      return false;
    }

    corpo.dataset.sessaoValidada = "true";
    return true;
  }

  window.ITCSessaoDemo = {
    chaveModeracao,
    autenticar,
    consumirFeedback,
    criarSessao,
    criarSessaoTemporaria,
    criarUrlArea,
    definirFeedback,
    definirUltimaArea,
    limparDadosSessao,
    obterAreaInicial,
    obterDestinoDepoisLogin,
    obterEstadoConta,
    obterEstadoModeracao,
    obterSessao,
    obterUltimaArea,
    podeAcederCaminho,
    protegerPagina,
    terminarSessao
  };

  protegerPagina();
  window.addEventListener("pageshow", protegerPagina);
  window.addEventListener("pagehide", () => {
    if (!obterSessao()) document.body?.removeAttribute("data-sessao-validada");
  });
})();
