"use strict";

(function configurarSessaoDemonstrativa() {
  const chaveSessao = "itcTalentHubSessaoDemo";
  const chaveRotaPretendida = "itcTalentHubRotaPretendida";
  const chaveFeedback = "itcTalentHubFeedbackSessao";
  const chaveModeracao = "itcTalentHubModeracaoDemo";
  const chaveUltimaArea = "itcTalentHubUltimaArea";
  const prefixosAplicacao = ["itcTalentHubSessao", "itcTalentHubRota", "itcTalentHubFeedback", "itcTalentHubModeracao", "itcTalentHubUltima", "itcTalentHubRecuperacao", "itc-"];
  const areasIniciais = {
    talento: "dashboard",
    empresa: "empresa-dashboard",
    administrador: "administracao"
  };

  function obterRaiz() {
    return document.body?.dataset.raiz || "..";
  }

  function lerJson(chave, alternativa) {
    try {
      return JSON.parse(sessionStorage.getItem(chave)) ?? alternativa;
    } catch {
      return alternativa;
    }
  }

  function sessaoValida(sessao) {
    return Boolean(sessao && sessao.id && sessao.tipo && sessao.nome && sessao.rotaInicial && Object.hasOwn(areasIniciais, sessao.tipo));
  }

  function obterSessao() {
    const sessao = lerJson(chaveSessao, null);
    if (!sessaoValida(sessao)) {
      try {
        sessionStorage.removeItem(chaveSessao);
      } catch {
        // ignora erro de armazenamento
      }
      return null;
    }
    return sessao;
  }

  function obterAreaInicial(tipo) {
    return areasIniciais[tipo] || "dashboard";
  }

  function criarSessao(conta) {
    const sessao = {
      id: conta.id,
      perfilId: conta.perfilId || conta.perfilPublicoId || conta.id,
      perfilPublicoId: conta.perfilPublicoId || conta.perfilId || conta.id,
      tipo: conta.tipo,
      nome: conta.nome,
      iniciais: conta.iniciais,
      funcao: conta.funcao,
      rotaInicial: conta.rotaInicial,
      demonstrativa: true
    };

    try {
      sessionStorage.setItem(chaveSessao, JSON.stringify(sessao));
      sessionStorage.setItem(chaveUltimaArea, obterAreaInicial(sessao.tipo));
    } catch (erro) {
      console.warn("Falha ao guardar sessão em sessionStorage.", erro);
    }
    return sessao;
  }

  function actualizarSessao(contaAtualizada) {
    const actual = obterSessao();
    if (!actual || !contaAtualizada) return actual;
    const novaSessao = {
      ...actual,
      nome: contaAtualizada.nome || actual.nome,
      iniciais: contaAtualizada.iniciais || actual.iniciais,
      funcao: contaAtualizada.funcao || actual.funcao
    };
    try {
      sessionStorage.setItem(chaveSessao, JSON.stringify(novaSessao));
    } catch {
      // ignora erro de armazenamento
    }
    return novaSessao;
  }

  function autenticar(email, palavraPasse) {
    const servicos = window.ITCHubServicos;
    if (servicos) {
      const resultado = servicos.autenticarCredenciais(email, palavraPasse);
      if (!resultado.sucesso) return resultado;
      return { sucesso: true, conta: resultado.conta, sessao: criarSessao(resultado.conta) };
    }
    return { sucesso: false, motivo: "credenciais" };
  }

  function autenticarDemo(tipo) {
    const servicos = window.ITCHubServicos;
    if (!servicos) return { sucesso: false, motivo: "indisponivel" };
    const resultado = servicos.autenticarContaDemo(tipo);
    if (!resultado.sucesso) return resultado;
    return { sucesso: true, conta: resultado.conta, sessao: criarSessao(resultado.conta) };
  }

  function definirFeedback(mensagem, tipo = "erro") {
    try {
      sessionStorage.setItem(chaveFeedback, JSON.stringify({ mensagem, tipo }));
    } catch {
      // ignora erro de armazenamento
    }
  }

  function consumirFeedback() {
    const feedback = lerJson(chaveFeedback, null);
    try {
      sessionStorage.removeItem(chaveFeedback);
    } catch {
      // ignora erro de armazenamento
    }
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

  // Estado das decisões administrativas demonstrativas (contas, conteúdos e logs) usado pelo admin.js.
  function obterEstadoModeracao() {
    return lerJson(chaveModeracao, {});
  }

  function definirUltimaArea(area) {
    if (!area) return;
    try {
      sessionStorage.setItem(chaveUltimaArea, area);
    } catch {
      // ignora erro
    }
  }

  function obterUltimaArea(sessao) {
    try {
      return sessionStorage.getItem(chaveUltimaArea) || obterAreaInicial(sessao.tipo);
    } catch {
      return obterAreaInicial(sessao.tipo);
    }
  }

  function obterPerfisPermitidos(caminho) {
    const regras = [
      { teste: /\/pages\/dashboard\.html$/, perfis: ["talento"] },
      { teste: /\/pages\/profile\//, perfis: ["talento"] },
      { teste: /\/pages\/company\//, perfis: ["empresa"] },
      { teste: /\/pages\/admin\//, perfis: ["administrador"] },
      { teste: /\/pages\/opportunities\/applications\.html$/, perfis: ["talento"] },
      { teste: /\/pages\/opportunities\/create-opportunity\.html$/, perfis: ["empresa"] },
      { teste: /\/pages\/projects\/create-project\.html$/, perfis: ["talento"] },
      { teste: /\/pages\/community\/feed\.html$/, perfis: ["talento", "empresa", "administrador"] },
      { teste: /\/pages\/community\/public-profile\.html$/, perfis: ["talento", "empresa", "administrador"] }
    ];
    return regras.find((regra) => regra.teste.test(caminho))?.perfis || null;
  }

  function podeAcederCaminho(caminho, perfil) {
    const perfis = obterPerfisPermitidos(caminho);
    return !perfis || perfis.includes(perfil);
  }

  function obterDestinoDepoisLogin(sessao) {
    let pretendida = null;
    try {
      pretendida = sessionStorage.getItem(chaveRotaPretendida);
      sessionStorage.removeItem(chaveRotaPretendida);
    } catch {
      pretendida = null;
    }

    if (pretendida && podeAcederCaminho(pretendida, sessao.tipo)) {
      return pretendida;
    }

    return criarUrlArea(sessao, obterAreaInicial(sessao.tipo));
  }

  function limparDadosSessao() {
    try {
      Object.keys(sessionStorage).forEach((chave) => {
        if (prefixosAplicacao.some((prefixo) => chave.startsWith(prefixo))) {
          sessionStorage.removeItem(chave);
        }
      });
    } catch {
      // ignora erro
    }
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
      try {
        sessionStorage.setItem(chaveRotaPretendida, `${window.location.pathname}${window.location.search}`);
      } catch {
        // ignora erro
      }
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
    autenticarDemo,
    actualizarSessao,
    consumirFeedback,
    criarSessao,
    criarUrlArea,
    definirFeedback,
    definirUltimaArea,
    limparDadosSessao,
    obterAreaInicial,
    obterDestinoDepoisLogin,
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
