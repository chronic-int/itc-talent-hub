"use strict";

(function iniciarNucleoInterface() {
  const corpo = document.body;
  const raiz = corpo.dataset.raiz || "..";
  const dados = window.dadosDemonstracao || {};
  let observadorRevelacao;
  let observadorElementosDinamicos;

  function seleccionar(selector, contexto = document) {
    return contexto.querySelector(selector);
  }

  function seleccionarTodos(selector, contexto = document) {
    return Array.from(contexto.querySelectorAll(selector));
  }

  async function obterFragmento(caminho) {
    const resposta = await fetch(`${raiz}/${caminho}`);

    if (!resposta.ok) {
      throw new Error(`Não foi possível carregar ${caminho}.`);
    }

    return (await resposta.text()).replaceAll("{{ROOT}}", raiz);
  }

  function carregarAnalytics() {
    if (seleccionar("script[data-itc-analytics-modulo]")) {
      return;
    }

    const script = document.createElement("script");
    script.src = `${raiz}/assets/js/analytics.js`;
    script.defer = true;
    script.dataset.itcAnalyticsModulo = "true";
    document.head.append(script);
  }

  async function carregarComponentes() {
    const destinos = seleccionarTodos("[data-componente]");

    await Promise.all(destinos.map(async (destino) => {
      const nome = destino.dataset.componente;
      const html = await obterFragmento(`components/${nome}.html`);

      // Os fragmentos são ficheiros internos versionados, nunca conteúdo do utilizador.
      destino.innerHTML = html;
    }));
  }

  async function carregarModelosCartoes() {
    if (seleccionar("#modelos-cartoes")) {
      return;
    }

    const contentor = document.createElement("div");
    contentor.id = "modelos-cartoes";
    contentor.hidden = true;
    contentor.innerHTML = await obterFragmento("components/cards.html");
    document.body.append(contentor);
  }

  function clonarModelo(id) {
    const modelo = seleccionar(`#${id}`);

    if (!(modelo instanceof HTMLTemplateElement)) {
      throw new Error(`Modelo ${id} não encontrado.`);
    }

    return modelo.content.firstElementChild.cloneNode(true);
  }

  function preencherTexto(elemento, selector, valor) {
    const destino = seleccionar(selector, elemento);

    if (destino) {
      destino.textContent = valor ?? "";
    }
  }

  function definirLigacao(elemento, selector, caminho) {
    const ligacao = seleccionar(selector, elemento);

    if (ligacao) {
      ligacao.href = caminho;
    }
  }

  function criarTag(texto) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = texto;
    return tag;
  }

  function preencherTags(elemento, selector, valores) {
    const contentor = seleccionar(selector, elemento);

    if (!contentor) {
      return;
    }

    contentor.replaceChildren(...valores.map(criarTag));
  }

  function formatarData(valor, opcoes = {}) {
    const data = new Date(`${valor}T12:00:00`);
    return new Intl.DateTimeFormat("pt-PT", {
      day: "2-digit",
      month: "short",
      ...opcoes
    }).format(data);
  }

  function criarUrlPerfilPublico(tipo, id) {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (sessao) return window.ITCSessaoDemo.criarUrlArea(sessao, "perfil-publico", { tipo, id });
    const url = new URL(`${raiz}/pages/community/public-profile.html`, window.location.href);
    url.searchParams.set("tipo", tipo);
    url.searchParams.set("id", String(id));
    return url.href;
  }

  function obterPerfilEmpresa(nome) {
    return (dados.perfisPublicos || []).find((perfil) => perfil.tipo === "empresa" && perfil.nome === nome);
  }

  function criarCartaoProjecto(projecto) {
    const cartao = clonarModelo("modelo-projecto");
    const caminho = `${raiz}/pages/projects/project-details.html?id=${projecto.id}`;
    const visual = seleccionar(".cartao-projecto__visual", cartao);

    visual?.classList.add(`cartao-projecto__visual--${projecto.visual}`);
    preencherTexto(cartao, "[data-campo='sigla']", projecto.sigla);
    preencherTexto(cartao, "[data-campo='area']", projecto.area);
    preencherTexto(cartao, "[data-campo='data']", formatarData(projecto.data));
    preencherTexto(cartao, "[data-campo='titulo']", projecto.titulo);
    preencherTexto(cartao, "[data-campo='resumo']", projecto.resumo);
    preencherTexto(cartao, "[data-campo='iniciais']", projecto.iniciais);
    preencherTexto(cartao, "[data-campo='autor']", projecto.autor);
    preencherTexto(cartao, "[data-campo='curso']", projecto.curso);
    preencherTags(cartao, "[data-campo='tecnologias']", projecto.tecnologias);
    definirLigacao(cartao, "[data-campo='link']", caminho);
    definirLigacao(cartao, "[data-campo='titulo-link']", caminho);
    definirLigacao(cartao, "[data-campo='ver-link']", caminho);
    definirLigacao(cartao, "[data-campo='autor-link']", criarUrlPerfilPublico(projecto.autorTipo || "estudante", projecto.autorId));
    return cartao;
  }

  function criarCartaoOportunidade(oportunidade) {
    const cartao = clonarModelo("modelo-oportunidade");
    const caminho = `${raiz}/pages/opportunities/opportunity-details.html?id=${oportunidade.id}`;

    preencherTexto(cartao, "[data-campo='sigla']", oportunidade.sigla);
    preencherTexto(cartao, "[data-campo='tipo']", oportunidade.tipo);
    preencherTexto(cartao, "[data-campo='empresa']", oportunidade.empresa);
    preencherTexto(cartao, "[data-campo='titulo']", oportunidade.titulo);
    preencherTexto(cartao, "[data-campo='localizacao']", oportunidade.localizacao);
    preencherTexto(cartao, "[data-campo='modalidade']", oportunidade.modalidade);
    preencherTexto(cartao, "[data-campo='prazo']", formatarData(oportunidade.prazo, { year: "numeric" }));
    preencherTags(cartao, "[data-campo='competencias']", oportunidade.competencias);
    definirLigacao(cartao, "[data-campo='titulo-link']", caminho);
    definirLigacao(cartao, "[data-campo='ver-link']", caminho);
    const empresa = obterPerfilEmpresa(oportunidade.empresa);
    if (empresa) definirLigacao(cartao, "[data-campo='empresa-link']", criarUrlPerfilPublico("empresa", empresa.id));
    return cartao;
  }

  function criarCartaoMentor(mentor) {
    const cartao = clonarModelo("modelo-mentor");
    const caminho = `${raiz}/pages/mentorship/mentor-profile.html?id=${mentor.id}`;

    preencherTexto(cartao, "[data-campo='iniciais']", mentor.iniciais);
    preencherTexto(cartao, "[data-campo='disponibilidade']", mentor.disponibilidade);
    preencherTexto(cartao, "[data-campo='nome']", mentor.nome);
    preencherTexto(cartao, "[data-campo='area']", mentor.area);
    preencherTexto(cartao, "[data-campo='resumo']", mentor.resumo);
    preencherTexto(cartao, "[data-campo='experiencia']", mentor.experiencia);
    preencherTags(cartao, "[data-campo='competencias']", mentor.competencias);
    const perfil = criarUrlPerfilPublico("mentor", mentor.id);
    definirLigacao(cartao, "[data-campo='nome-link']", perfil);
    definirLigacao(cartao, "[data-campo='ver-link']", perfil || caminho);
    return cartao;
  }

  function mostrarToast(mensagem, tipo = "sucesso") {
    let regiao = seleccionar(".regiao-toast");

    if (!regiao) {
      regiao = document.createElement("div");
      regiao.className = "regiao-toast";
      regiao.setAttribute("aria-live", "polite");
      document.body.append(regiao);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast--${tipo}`;

    const indicador = document.createElement("span");
    indicador.className = "toast__indicador";
    indicador.setAttribute("aria-hidden", "true");

    const texto = document.createElement("span");
    texto.textContent = mensagem;

    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "toast__fechar";
    fechar.setAttribute("aria-label", "Fechar mensagem");
    fechar.textContent = "×";
    fechar.addEventListener("click", () => toast.remove());

    toast.append(indicador, texto, fechar);
    regiao.append(toast);
    window.setTimeout(() => toast.remove(), 5200);
  }

  function activarNavegacao() {
    const pagina = corpo.dataset.pagina;

    seleccionarTodos(`[data-nav='${pagina}']`).forEach((ligacao) => {
      ligacao.classList.add("activo");
      ligacao.setAttribute("aria-current", "page");
    });
  }

  function configurarMenuPublico() {
    const alternador = seleccionar(".navbar__alternador");
    const conteudo = seleccionar(".navbar__conteudo");

    alternador?.addEventListener("click", () => {
      const aberto = alternador.getAttribute("aria-expanded") === "true";
      alternador.setAttribute("aria-expanded", String(!aberto));
      conteudo?.classList.toggle("navbar__conteudo--aberto", !aberto);
    });
  }

  function configurarSidebar() {
    const sidebar = seleccionar("#sidebar-aplicacao");
    const abrir = seleccionar("[data-abrir-sidebar]");
    const fechar = seleccionar("[data-fechar-sidebar]");
    const fundo = seleccionar("[data-fundo-sidebar]");

    function alternar(aberta) {
      sidebar?.classList.toggle("sidebar--aberta", aberta);
      fundo?.classList.toggle("fundo-sidebar--visivel", aberta);
      abrir?.setAttribute("aria-expanded", String(aberta));
    }

    abrir?.addEventListener("click", () => alternar(true));
    fechar?.addEventListener("click", () => alternar(false));
    fundo?.addEventListener("click", () => alternar(false));
  }

  function revelarElementos(contexto = document) {
    const elementos = [];
    if (contexto instanceof Element && contexto.matches("[data-revelar]")) elementos.push(contexto);
    elementos.push(...seleccionarTodos("[data-revelar]:not(.revelado)", contexto));
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduzirMovimento || !("IntersectionObserver" in window)) {
      elementos.forEach((elemento) => elemento.classList.add("revelado"));
      return;
    }

    if (!observadorRevelacao) {
      observadorRevelacao = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("revelado");
            observadorRevelacao.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.12 });
    }

    elementos.forEach((elemento) => observadorRevelacao.observe(elemento));
  }

  function configurarRevelacaoDinamica() {
    revelarElementos(document);
    if (!("MutationObserver" in window) || observadorElementosDinamicos) return;
    observadorElementosDinamicos = new MutationObserver((alteracoes) => {
      alteracoes.forEach((alteracao) => {
        alteracao.addedNodes.forEach((no) => {
          if (no instanceof Element) revelarElementos(no);
        });
      });
    });
    observadorElementosDinamicos.observe(document.body, { childList: true, subtree: true });
  }

  function preencherAno() {
    seleccionarTodos("[data-ano]").forEach((elemento) => {
      elemento.textContent = String(new Date().getFullYear());
    });
  }

  function configurarSessaoInterface() {
    const moduloSessao = window.ITCSessaoDemo;

    if (!moduloSessao) {
      return;
    }

    const sessao = moduloSessao.obterSessao();
    const accoesPublicas = seleccionar("[data-accoes-publicas]");
    const accaoSessao = seleccionar("[data-accao-sessao]");

    if (accoesPublicas) {
      accoesPublicas.hidden = Boolean(sessao);
    }

    if (accaoSessao) {
      accaoSessao.hidden = !sessao;
    }

    if (sessao) {
      preencherTexto(document, "[data-navbar-iniciais]", sessao.iniciais);
      definirLigacao(document, "[data-navbar-area]", moduloSessao.criarUrlArea(sessao, moduloSessao.obterUltimaArea(sessao)));
      seleccionarTodos("[data-utilizador-iniciais]").forEach((elemento) => { elemento.textContent = sessao.iniciais; });
      seleccionarTodos("[data-utilizador-nome]").forEach((elemento) => { elemento.textContent = sessao.nome; });
      seleccionarTodos("[data-utilizador-funcao]").forEach((elemento) => { elemento.textContent = sessao.funcao; });
      const areasPublicas = { projectos: "projectos", oportunidades: "oportunidades", mentoria: "mentoria" };
      Object.entries(areasPublicas).forEach(([pagina, area]) => {
        const ligacao = seleccionar(`[data-nav='${pagina}']`);
        if (ligacao) ligacao.href = moduloSessao.criarUrlArea(sessao, area);
      });
    }

    seleccionarTodos("[data-apenas-sem-sessao]").forEach((elemento) => { elemento.hidden = Boolean(sessao); });
    seleccionarTodos("[data-apenas-com-sessao]").forEach((elemento) => {
      elemento.hidden = !sessao;
      if (sessao && elemento instanceof HTMLAnchorElement) elemento.href = moduloSessao.criarUrlArea(sessao, moduloSessao.obterUltimaArea(sessao));
    });
    if (sessao) {
      seleccionarTodos("[data-destino-sessao]").forEach((ligacao) => {
        ligacao.href = moduloSessao.criarUrlArea(sessao, moduloSessao.obterUltimaArea(sessao));
        ligacao.textContent = `${ligacao.dataset.rotuloSessao || "Abrir a minha área"} →`;
      });
    }

    seleccionar(".navbar")?.setAttribute("data-sessao-resolvida", "true");

    const feedback = moduloSessao.consumirFeedback();

    if (feedback) {
      mostrarToast(feedback.mensagem, feedback.tipo);
    }

    const urlActual = new URL(window.location.href);
    if (urlActual.searchParams.get("estado") === "sessao-terminada") {
      mostrarToast("Sessão demonstrativa terminada.");
      urlActual.searchParams.delete("estado");
      window.history.replaceState(null, "", urlActual.href);
    }
  }

  function preencherDestaquesLanding() {
    const projectos = seleccionar("[data-lista='projectos-destaque']");
    const oportunidades = seleccionar("[data-lista='oportunidades-destaque']");
    const mentores = seleccionar("[data-lista='mentores-destaque']");

    if (projectos) {
      projectos.replaceChildren(...dados.projectos.filter((item) => item.destaque).slice(0, 3).map(criarCartaoProjecto));
    }

    if (oportunidades) {
      oportunidades.replaceChildren(...dados.oportunidades.slice(0, 3).map(criarCartaoOportunidade));
    }

    if (mentores) {
      mentores.replaceChildren(...dados.mentores.slice(0, 3).map(criarCartaoMentor));
    }
  }

  function preencherDashboard() {
    const nome = seleccionar("[data-estudante='nome']");
    const listaProjectos = seleccionar("[data-lista='dashboard-projectos']");
    const listaOportunidades = seleccionar("[data-lista='dashboard-oportunidades']");
    const listaMentores = seleccionar("[data-lista='dashboard-mentores']");

    if (nome) {
      nome.textContent = dados.estudanteActual.nome.split(" ")[0];
    }

    if (listaProjectos) {
      listaProjectos.replaceChildren(...dados.projectos.filter((item) => item.autor === dados.estudanteActual.nome).slice(0, 2).map(criarCartaoProjecto));
    }

    if (listaOportunidades) {
      listaOportunidades.replaceChildren(...dados.oportunidades.slice(0, 2).map(criarCartaoOportunidade));
    }

    if (listaMentores) {
      listaMentores.replaceChildren(...dados.mentores.slice(0, 2).map(criarCartaoMentor));
    }
  }

  async function iniciar() {
    corpo.classList.add("interface-carregando");
    carregarAnalytics();

    try {
      await Promise.all([carregarComponentes(), carregarModelosCartoes()]);
      activarNavegacao();
      configurarMenuPublico();
      configurarSidebar();
      preencherAno();
      configurarSessaoInterface();
      preencherDestaquesLanding();
      preencherDashboard();
      configurarRevelacaoDinamica();
      corpo.classList.remove("interface-carregando");
      document.dispatchEvent(new CustomEvent("componentes:prontos"));
    } catch (erro) {
      console.error(erro);
      corpo.classList.remove("interface-carregando");
      corpo.classList.add("erro-componentes");
    }
  }

  window.ITCTalentHub = {
    raiz,
    dados,
    seleccionar,
    seleccionarTodos,
    formatarData,
    criarTag,
    criarCartaoProjecto,
    criarCartaoOportunidade,
    criarCartaoMentor,
    preencherDashboard,
    revelarElementos,
    mostrarToast
  };

  document.addEventListener("DOMContentLoaded", iniciar);
  document.addEventListener("vista:pronta", () => {
    configurarSessaoInterface();
    preencherDashboard();
    revelarElementos(document.querySelector("#conteudo") || document);
  });
})();
