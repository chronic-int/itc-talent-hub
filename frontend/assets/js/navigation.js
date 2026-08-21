"use strict";

(function configurarNavegacaoPorPerfil() {
  const iconesSvg = {
    feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    projectos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    oportunidades: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    candidaturas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    mentoria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    administracao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    moderacao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    "contas-sinalizadas": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    auditoria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
  };

  const menus = {
    estudante: [
      { grupo: "Comunidade", itens: [{ area: "feed", chaveIcone: "feed", rotulo: "Feed", ordemMovel: 2 }] },
      { grupo: "Meu espaço", itens: [
        { area: "dashboard", chaveIcone: "dashboard", rotulo: "Dashboard", rotuloMovel: "Início", ordemMovel: 1 },
        { area: "perfil", chaveIcone: "perfil", rotulo: "Perfil" },
        { area: "projectos", chaveIcone: "projectos", rotulo: "Meus projectos", rotuloMovel: "Projectos", ordemMovel: 3 }
      ] },
      { grupo: "Carreira", itens: [
        { area: "oportunidades", chaveIcone: "oportunidades", rotulo: "Oportunidades", rotuloMovel: "Vagas", ordemMovel: 4 },
        { area: "candidaturas", chaveIcone: "candidaturas", rotulo: "Candidaturas" },
        { area: "mentoria", chaveIcone: "mentoria", rotulo: "Mentoria" }
      ] }
    ],
    empresa: [
      { grupo: "Comunidade", itens: [
        { area: "feed", chaveIcone: "feed", rotulo: "Feed", ordemMovel: 2 },
        { area: "projectos", chaveIcone: "projectos", rotulo: "Descobrir talento" }
      ] },
      { grupo: "Empresa", itens: [
        { area: "empresa-dashboard", chaveIcone: "dashboard", rotulo: "Dashboard", rotuloMovel: "Início", ordemMovel: 1 },
        { area: "empresa-perfil", chaveIcone: "perfil", rotulo: "Perfil da empresa" }
      ] },
      { grupo: "Recrutamento", itens: [
        { area: "publicar-oportunidade", chaveIcone: "oportunidades", rotulo: "Publicar oportunidade", rotuloMovel: "Vagas", ordemMovel: 3 },
        { area: "candidatos", chaveIcone: "candidaturas", rotulo: "Candidatos", ordemMovel: 4 }
      ] }
    ],
    mentor: [
      { grupo: "Comunidade", itens: [
        { area: "feed", chaveIcone: "feed", rotulo: "Feed", ordemMovel: 2 },
        { area: "projectos", chaveIcone: "projectos", rotulo: "Projectos", ordemMovel: 3 }
      ] },
      { grupo: "Mentoria", itens: [
        { area: "mentor-dashboard", chaveIcone: "dashboard", rotulo: "Dashboard", rotuloMovel: "Início", ordemMovel: 1 },
        { area: "mentor-profile", parametros: { id: 1 }, chaveIcone: "perfil", rotulo: "Perfil profissional" },
        { area: "mentor-pedidos", chaveIcone: "mentoria", rotulo: "Pedidos recebidos", rotuloMovel: "Pedidos", ordemMovel: 4 }
      ] }
    ],
    administrador: [
      { grupo: "Administração", itens: [
        { area: "administracao", chaveIcone: "administracao", rotulo: "Visão geral", rotuloMovel: "Início", ordemMovel: 1 },
        { area: "moderacao", chaveIcone: "moderacao", rotulo: "Moderação", ordemMovel: 2 },
        { area: "contas-sinalizadas", chaveIcone: "contas-sinalizadas", rotulo: "Contas sinalizadas", rotuloMovel: "Contas", ordemMovel: 3 },
        { area: "auditoria", chaveIcone: "auditoria", rotulo: "Logs e auditoria", rotuloMovel: "Auditoria", ordemMovel: 4 }
      ] },
      { grupo: "Conteúdo", itens: [
        { area: "projectos", chaveIcone: "projectos", rotulo: "Projectos" },
        { area: "oportunidades", chaveIcone: "oportunidades", rotulo: "Oportunidades" },
        { area: "feed", chaveIcone: "feed", rotulo: "Publicações do feed" }
      ] }
    ]
  };

  const rotulosContextuais = {
    projecto: "Detalhe do projecto",
    oportunidade: "Detalhe da oportunidade",
    "perfil-publico": "Perfil público",
    "mentor-profile": "Perfil de mentor",
    "editar-perfil": "Editar perfil",
    "criar-projecto": "Publicar projecto"
  };

  function criarLigacao(item, sessao, areaActual) {
    const ligacao = document.createElement("a");
    ligacao.className = "sidebar__item";
    ligacao.href = window.ITCSessaoDemo.criarUrlArea(sessao, item.area, item.parametros);
    ligacao.dataset.area = item.area;

    const iconeContentor = document.createElement("span");
    iconeContentor.className = "icone-linha";
    iconeContentor.setAttribute("aria-hidden", "true");
    iconeContentor.innerHTML = iconesSvg[item.chaveIcone] || iconesSvg.feed;

    const textoRotulo = document.createElement("span");
    textoRotulo.className = "sidebar__item-texto";
    textoRotulo.textContent = item.rotulo;

    ligacao.append(iconeContentor, textoRotulo);

    if (item.area === areaActual) {
      ligacao.classList.add("activo");
      ligacao.setAttribute("aria-current", "page");
    }

    return ligacao;
  }

  function obterItens(perfil) {
    return (menus[perfil] || []).flatMap((seccao) => seccao.itens);
  }

  function obterItem(perfil, area) {
    const equivalencias = {
      "criar-projecto": "projectos",
      "editar-perfil": "perfil",
      "empresa-candidatos": "candidatos",
      "empresa-oportunidades": "publicar-oportunidade"
    };
    const areaNormalizada = equivalencias[area] || area;
    return obterItens(perfil).find((item) => item.area === areaNormalizada);
  }

  function criarIcone(chaveIcone, classe = "navegacao-movel__icone") {
    const contentor = document.createElement("span");
    contentor.className = classe;
    contentor.setAttribute("aria-hidden", "true");
    // Os SVG pertencem à configuração interna e não incluem conteúdo introduzido pelo utilizador.
    contentor.innerHTML = iconesSvg[chaveIcone] || iconesSvg.feed;
    return contentor;
  }

  function criarLigacaoMovel(item, sessao, areaActual) {
    const ligacao = document.createElement("a");
    ligacao.className = "navegacao-movel__item";
    ligacao.href = window.ITCSessaoDemo.criarUrlArea(sessao, item.area, item.parametros);
    ligacao.dataset.area = item.area;

    const rotulo = document.createElement("span");
    rotulo.textContent = item.rotuloMovel || item.rotulo;
    ligacao.append(criarIcone(item.chaveIcone), rotulo);

    if (item.area === areaActual) {
      ligacao.classList.add("activo");
      ligacao.setAttribute("aria-current", "page");
    }
    return ligacao;
  }

  function criarLigacaoFolha(item, sessao, areaActual) {
    const ligacao = document.createElement("a");
    ligacao.className = "folha-movel__item";
    ligacao.href = window.ITCSessaoDemo.criarUrlArea(sessao, item.area, item.parametros);
    ligacao.dataset.area = item.area;

    const texto = document.createElement("span");
    texto.className = "folha-movel__item-texto";
    const rotulo = document.createElement("strong");
    rotulo.textContent = item.rotulo;
    const apoio = document.createElement("small");
    apoio.textContent = "Abrir esta área";
    texto.append(rotulo, apoio);

    const seta = document.createElement("span");
    seta.className = "folha-movel__seta";
    seta.setAttribute("aria-hidden", "true");
    seta.textContent = "→";
    ligacao.append(criarIcone(item.chaveIcone, "folha-movel__icone"), texto, seta);

    if (item.area === areaActual) {
      ligacao.classList.add("activo");
      ligacao.setAttribute("aria-current", "page");
    }
    return ligacao;
  }

  function preencherTituloCabecalho(sessao, areaActual) {
    const inicio = document.querySelector(".app-cabecalho__inicio");
    if (!inicio) return;
    let titulo = inicio.querySelector("[data-app-titulo]");
    if (!titulo) {
      titulo = document.createElement("strong");
      titulo.className = "app-cabecalho__titulo";
      titulo.dataset.appTitulo = "true";
      inicio.append(titulo);
    }
    const item = obterItem(sessao.tipo, areaActual);
    titulo.textContent = rotulosContextuais[areaActual] || item?.rotuloMovel || item?.rotulo || "Minha área";
  }

  function preencherNavegacaoMovel(sessao, areaActual) {
    const publica = document.querySelector("[data-navegacao-movel-publica]");
    const perfil = document.querySelector("[data-navegacao-movel-perfil]");
    const mais = document.querySelector("[data-navegacao-movel-mais]");
    if (!perfil || !mais) return;

    const itens = obterItens(sessao.tipo);
    const primarios = itens.filter((item) => item.ordemMovel).sort((a, b) => a.ordemMovel - b.ordemMovel);
    const secundarios = itens.filter((item) => !item.ordemMovel);
    const botaoMais = document.createElement("button");
    botaoMais.className = "navegacao-movel__item";
    botaoMais.type = "button";
    botaoMais.dataset.abrirFolha = "mais";
    botaoMais.dataset.areaMais = "true";
    botaoMais.setAttribute("aria-expanded", "false");
    botaoMais.setAttribute("aria-controls", "folha-menu-movel");
    botaoMais.append(criarIcone("mais"), Object.assign(document.createElement("span"), { textContent: "Mais" }));

    const itemActual = obterItem(sessao.tipo, areaActual);
    if (!itemActual?.ordemMovel) {
      botaoMais.classList.add("activo");
      botaoMais.setAttribute("aria-current", "page");
    }

    perfil.replaceChildren(...primarios.map((item) => criarLigacaoMovel(item, sessao, areaActual)), botaoMais);
    mais.replaceChildren(...secundarios.map((item) => criarLigacaoFolha(item, sessao, areaActual)));
    perfil.hidden = false;
    if (publica) publica.hidden = true;
    document.querySelector("[data-navegacao-movel]")?.classList.add("navegacao-movel--autenticada");
    preencherTituloCabecalho(sessao, areaActual);
  }

  function actualizarItemActivo(area) {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!sessao) return;
    const itemActual = obterItem(sessao.tipo, area);
    const areaNormalizada = itemActual?.area || area;

    document.querySelectorAll("[data-navegacao-perfil] [data-area], [data-navegacao-movel-perfil] [data-area], [data-navegacao-movel-mais] [data-area]").forEach((ligacao) => {
      const activa = ligacao.dataset.area === areaNormalizada;
      ligacao.classList.toggle("activo", activa);
      if (activa) ligacao.setAttribute("aria-current", "page");
      else ligacao.removeAttribute("aria-current");
    });

    const botaoMais = document.querySelector("[data-area-mais]");
    if (botaoMais) {
      const activa = !itemActual?.ordemMovel;
      botaoMais.classList.toggle("activo", activa);
      if (activa) botaoMais.setAttribute("aria-current", "page");
      else botaoMais.removeAttribute("aria-current");
    }
    preencherTituloCabecalho(sessao, areaNormalizada);
  }

  function preencherSidebar() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    const navegacao = document.querySelector("[data-navegacao-perfil]");
    if (!sessao || !navegacao) return;

    const areaActual = new URL(window.location.href).searchParams.get("area") || window.ITCSessaoDemo.obterAreaInicial(sessao.tipo);
    const fragmento = document.createDocumentFragment();

    (menus[sessao.tipo] || []).forEach((seccao) => {
      const rotulo = document.createElement("p");
      rotulo.className = "sidebar__rotulo";
      rotulo.textContent = seccao.grupo;
      fragmento.append(rotulo, ...seccao.itens.map((item) => criarLigacao(item, sessao, areaActual)));
    });

    navegacao.replaceChildren(fragmento);
    navegacao.setAttribute("aria-label", `Área de ${sessao.tipo}`);
    const iniciaisEl = document.querySelector("[data-sidebar-iniciais]");
    if (iniciaisEl) iniciaisEl.textContent = sessao.iniciais;
    const nomeEl = document.querySelector("[data-sidebar-nome]");
    if (nomeEl) nomeEl.textContent = sessao.nome;
    const funcaoEl = document.querySelector("[data-sidebar-funcao]");
    if (funcaoEl) funcaoEl.textContent = sessao.funcao;

    preencherNavegacaoMovel(sessao, areaActual);

    const marca = document.querySelector("[data-sidebar-marca]");
    if (marca) marca.href = window.ITCSessaoDemo.criarUrlArea(sessao, window.ITCSessaoDemo.obterAreaInicial(sessao.tipo));
    const terminar = document.querySelector("[data-terminar-sessao]");
    if (terminar && terminar.dataset.configurado !== "true") {
      terminar.dataset.configurado = "true";
      terminar.addEventListener("click", () => window.ITCSessaoDemo?.terminarSessao());
    }
    const terminarMovel = document.querySelector("[data-terminar-sessao-movel]");
    if (terminarMovel && terminarMovel.dataset.configurado !== "true") {
      terminarMovel.dataset.configurado = "true";
      terminarMovel.addEventListener("click", () => window.ITCSessaoDemo?.terminarSessao());
    }
  }

  document.addEventListener("componentes:prontos", preencherSidebar);
  document.addEventListener("vista:pronta", (evento) => actualizarItemActivo(evento.detail?.area));
})();
