"use strict";

(function configurarNavegacaoPorPerfil() {
  // Ícones fixos da interface: não incluem conteúdo introduzido pelo utilizador.
  const iconesSvg = {
    feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    projectos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    vagas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    candidaturas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    candidatos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/></svg>',
    talentos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    geral: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    empresas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1"/></svg>',
    conteudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    denuncias: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    auditoria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    acessos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    publicar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'
  };

  // Menus do protótipo aprovado. As áreas ainda sem conteúdo abrem uma página que indica a fase em que chegam.
  const menus = {
    talento: [
      { grupo: "Meu espaço", itens: [
        { area: "dashboard", chaveIcone: "feed", rotulo: "Feed" },
        { area: "projectos", chaveIcone: "projectos", rotulo: "Projectos" },
        { area: "perfil", chaveIcone: "perfil", rotulo: "Perfil" }
      ] },
      { grupo: "Carreira", itens: [
        { area: "oportunidades", chaveIcone: "vagas", rotulo: "Vagas" },
        { area: "candidaturas", chaveIcone: "candidaturas", rotulo: "Candidaturas", contador: "candidaturasDoTalento" }
      ] }
    ],
    empresa: [
      { grupo: "Empresa", itens: [
        { area: "empresa-dashboard", chaveIcone: "feed", rotulo: "Feed" },
        { area: "empresa-perfil", chaveIcone: "perfil", rotulo: "Perfil" }
      ] },
      { grupo: "Recrutamento", itens: [
        { area: "candidatos", chaveIcone: "candidatos", rotulo: "Candidatos", contador: "candidaturasPorVer" },
        { area: "publicar-oportunidade", chaveIcone: "vagas", rotulo: "Vagas" },
        { area: "talentos", chaveIcone: "talentos", rotulo: "Talentos" }
      ] }
    ],
    administrador: [
      { grupo: "Sistema", itens: [
        { area: "administracao", chaveIcone: "geral", rotulo: "Visão geral" },
        { area: "contas-sinalizadas", chaveIcone: "perfil", rotulo: "Utilizadores" },
        { area: "empresas", chaveIcone: "empresas", rotulo: "Empresas", contador: "empresasPorAprovar" },
        { area: "moderacao", chaveIcone: "conteudo", rotulo: "Conteúdo" },
        { area: "denuncias", chaveIcone: "denuncias", rotulo: "Denúncias", contador: "denunciasAbertas" }
      ] },
      { grupo: "Segurança", itens: [
        { area: "auditoria", chaveIcone: "auditoria", rotulo: "Auditoria" },
        { area: "acessos", chaveIcone: "acessos", rotulo: "Acessos" }
      ] },
      { grupo: "Comunidade", itens: [
        { area: "feed", chaveIcone: "publicar", rotulo: "Feed" }
      ] }
    ]
  };

  // Telemóvel (até 760 px): cinco separadores fixos. O administrador tem mais áreas do que cabem e junta as
  // restantes em «Mais»; todas as áreas do menu continuam acessíveis.
  const barraMovel = {
    talento: { separadores: [{ area: "dashboard" }, { area: "oportunidades" }, { area: "projectos" }, { area: "candidaturas" }, { area: "perfil" }] },
    empresa: { separadores: [{ area: "empresa-dashboard" }, { area: "candidatos" }, { area: "publicar-oportunidade" }, { area: "talentos" }, { area: "empresa-perfil" }] },
    administrador: {
      separadores: [{ area: "administracao", rotulo: "Geral" }, { area: "contas-sinalizadas", rotulo: "Contas", chaveIcone: "talentos" }, { area: "moderacao" }, { area: "denuncias" }],
      mais: ["empresas", "auditoria", "acessos", "feed"]
    }
  };
  const SEPARADORES_MOVEIS = 5;

  function obterSeparadoresMoveis(perfil) {
    const configuracao = barraMovel[perfil];
    if (!configuracao) return [];
    const itens = obterItens(perfil);
    const separadores = configuracao.separadores.map((separador) => ({ ...itens.find((item) => item.area === separador.area), ...separador }));
    if (configuracao.mais) {
      separadores.push({ mais: true, rotulo: "Mais", chaveIcone: "mais", itens: configuracao.mais.map((area) => itens.find((item) => item.area === area)) });
    }
    return separadores;
  }

  function criarIcone(chaveIcone) {
    const contentor = document.createElement("span");
    contentor.className = "icone-linha";
    contentor.setAttribute("aria-hidden", "true");
    contentor.innerHTML = iconesSvg[chaveIcone] || iconesSvg.feed;
    return contentor;
  }

  function marcarActivo(ligacao, activa) {
    ligacao.classList.toggle("activo", activa);
    if (activa) ligacao.setAttribute("aria-current", "page");
    else ligacao.removeAttribute("aria-current");
  }

  function criarLigacao(item, sessao, areaActual) {
    const ligacao = document.createElement("a");
    ligacao.className = "sidebar__item";
    ligacao.href = window.ITCSessaoDemo.criarUrlArea(sessao, item.area);
    ligacao.dataset.area = item.area;
    ligacao.title = item.rotulo;

    const texto = document.createElement("span");
    texto.className = "sidebar__item-texto";
    texto.textContent = item.rotulo;
    ligacao.append(criarIcone(item.chaveIcone), texto);

    if (item.contador) {
      const contador = document.createElement("span");
      contador.className = "sidebar__contador";
      contador.dataset.contador = item.contador;
      contador.hidden = true;
      ligacao.append(contador);
    }

    marcarActivo(ligacao, item.area === areaActual);
    return ligacao;
  }

  function criarSeparadorMovel(separador, sessao) {
    const elemento = document.createElement(separador.mais ? "button" : "a");
    elemento.className = "navegacao-movel__item";
    const icone = document.createElement("span");
    icone.className = "navegacao-movel__icone";
    icone.setAttribute("aria-hidden", "true");
    icone.innerHTML = iconesSvg[separador.chaveIcone] || iconesSvg.feed;
    const rotulo = document.createElement("span");
    rotulo.textContent = separador.rotulo;
    elemento.append(icone, rotulo);

    const contadores = separador.mais ? separador.itens.map((item) => item.contador).filter(Boolean) : [separador.contador].filter(Boolean);
    if (contadores.length) {
      const bolha = document.createElement("span");
      bolha.className = "navegacao-movel__bolha";
      bolha.dataset.contadorSoma = contadores.join(" ");
      bolha.hidden = true;
      elemento.append(bolha);
    }

    if (separador.mais) {
      elemento.type = "button";
      elemento.dataset.separadorMais = "true";
      elemento.addEventListener("click", () => abrirMais(separador, sessao));
    } else {
      elemento.href = window.ITCSessaoDemo.criarUrlArea(sessao, separador.area);
      elemento.dataset.area = separador.area;
    }
    return elemento;
  }

  // «Mais» abre as áreas restantes num painel; as ligações seguem o encaminhamento normal da área autenticada.
  function abrirMais(separador, sessao) {
    const ui = window.ITCPainel;
    if (!ui) return;
    const areaActual = document.body.dataset.areaActual;
    const lista = ui.el("ul", "lista-mais");
    separador.itens.forEach((item) => {
      const linha = ui.el("li", "");
      const ligacao = ui.el("a", "lista-mais__item", item.rotulo);
      ligacao.href = window.ITCSessaoDemo.criarUrlArea(sessao, item.area);
      marcarActivo(ligacao, item.area === areaActual);
      if (item.contador) {
        const bolha = ui.el("span", "lista-mais__contador");
        bolha.dataset.contador = item.contador;
        bolha.hidden = true;
        ligacao.append(bolha);
      }
      linha.append(ligacao);
      lista.append(linha);
    });
    const dialogo = ui.abrirDialogo({ titulo: "Mais", largura: "estreito", conteudo: [ui.el("h2", "dialogo-painel__titulo", "Mais"), lista] });
    lista.addEventListener("click", (evento) => {
      if (evento.target.closest("a")) dialogo.fechar();
    });
    actualizarContadores();
  }

  function obterItens(perfil) {
    return (menus[perfil] || []).flatMap((seccao) => seccao.itens);
  }

  function obterItem(perfil, area) {
    const equivalencias = {
      "editar-perfil": "perfil",
      oportunidade: "oportunidades"
    };
    const areaNormalizada = equivalencias[area] || area;
    return obterItens(perfil).find((item) => item.area === areaNormalizada);
  }

  // Os contadores vêm da mesma fonte de dados demonstrativa usada pelas páginas (ITCHubServicos).
  function calcularContadores(sessao) {
    const servicos = window.ITCHubServicos;
    if (!servicos) return {};
    if (sessao.tipo === "talento") {
      return { candidaturasDoTalento: servicos.listarCandidaturasDoTalento(sessao.perfilId).length };
    }
    if (sessao.tipo === "empresa") {
      const empresa = servicos.obterEmpresaDaSessao(sessao);
      return {
        candidaturasPorVer: empresa
          ? servicos.listarCandidaturasDaEmpresa(empresa.id).filter((candidatura) => candidatura.estado === "Enviada").length
          : 0
      };
    }
    if (sessao.tipo === "administrador") {
      const indicadores = servicos.obterIndicadoresPlataforma();
      return { empresasPorAprovar: indicadores.empresasPendentes, denunciasAbertas: indicadores.denunciasPendentes };
    }
    return {};
  }

  function actualizarContadores() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!sessao) return;
    const valores = calcularContadores(sessao);
    document.querySelectorAll("[data-contador]").forEach((elemento) => {
      const valor = Number(valores[elemento.dataset.contador]) || 0;
      elemento.textContent = String(valor);
      elemento.hidden = valor === 0;
    });
    document.querySelectorAll("[data-contador-soma]").forEach((elemento) => {
      const valor = elemento.dataset.contadorSoma.split(" ").reduce((soma, chave) => soma + (Number(valores[chave]) || 0), 0);
      elemento.textContent = String(valor);
      elemento.hidden = valor === 0;
    });
  }

  function configurarEncolherMenu() {
    const botao = document.querySelector("[data-encolher-menu]");
    const estrutura = document.querySelector(".app-shell");
    if (!botao || !estrutura || botao.dataset.configurado === "true") return;
    botao.dataset.configurado = "true";
    const chave = "itcTalentHubMenuEncolhido";

    function aplicar(encolhido) {
      estrutura.classList.toggle("app-shell--menu-encolhido", encolhido);
      botao.setAttribute("aria-pressed", String(encolhido));
      botao.title = encolhido ? "Abrir menu" : "Encolher menu";
    }

    let guardado = false;
    try {
      guardado = localStorage.getItem(chave) === "true";
    } catch {
      guardado = false;
    }
    aplicar(guardado);

    botao.addEventListener("click", () => {
      const encolhido = !estrutura.classList.contains("app-shell--menu-encolhido");
      aplicar(encolhido);
      try {
        localStorage.setItem(chave, String(encolhido));
      } catch {
        // a preferência fica só nesta página
      }
    });
  }

  // Índice do separador de uma área: uma área de «Mais» acende «Mais»; outras (perfil de outra pessoa) não mudam a barra.
  function indiceSeparador(perfil, area) {
    const areaNormalizada = obterItem(perfil, area)?.area || area;
    return obterSeparadoresMoveis(perfil).findIndex((separador) => (separador.mais ? separador.itens.some((item) => item.area === areaNormalizada) : separador.area === areaNormalizada));
  }

  function preencherNavegacaoMovel(sessao, areaActual) {
    const publica = document.querySelector("[data-navegacao-movel-publica]");
    const perfil = document.querySelector("[data-navegacao-movel-perfil]");
    if (!perfil) return;

    const paragem = document.createElement("span");
    paragem.className = "navegacao-movel__paragem";
    paragem.setAttribute("aria-hidden", "true");
    perfil.replaceChildren(paragem, ...obterSeparadoresMoveis(sessao.tipo).map((separador) => criarSeparadorMovel(separador, sessao)));
    perfil.hidden = false;
    if (publica) publica.hidden = true;
    document.querySelector("[data-navegacao-movel]")?.classList.add("navegacao-movel--autenticada");

    // Tocar no separador já activo volta ao cimo, em vez de recarregar a área.
    perfil.addEventListener("click", (evento) => {
      const ligacao = evento.target.closest("a[data-area]");
      if (!ligacao || ligacao.getAttribute("aria-current") !== "page" || evento.button !== 0) return;
      evento.preventDefault();
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" });
    });
    actualizarItemActivo(areaActual);
  }

  function actualizarItemActivo(area) {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!sessao) return;
    const areaNormalizada = obterItem(sessao.tipo, area)?.area || area;

    document.querySelectorAll("[data-navegacao-perfil] [data-area]").forEach((ligacao) => {
      marcarActivo(ligacao, ligacao.dataset.area === areaNormalizada);
    });

    const barra = document.querySelector("[data-navegacao-movel-perfil]");
    const indice = indiceSeparador(sessao.tipo, area);
    if (!barra || indice < 0) return;
    [...barra.querySelectorAll(".navegacao-movel__item")].forEach((separador, posicao) => {
      marcarActivo(separador, posicao === indice);
    });
    barra.style.setProperty("--separador-activo", String(indice));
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
    configurarEncolherMenu();
    actualizarContadores();

    const marca = document.querySelector("[data-sidebar-marca]");
    if (marca) marca.href = window.ITCSessaoDemo.criarUrlArea(sessao, window.ITCSessaoDemo.obterAreaInicial(sessao.tipo));
    const terminar = document.querySelector("[data-terminar-sessao]");
    if (terminar && terminar.dataset.configurado !== "true") {
      terminar.dataset.configurado = "true";
      terminar.addEventListener("click", () => window.ITCSessaoDemo?.terminarSessao());
    }
  }

  window.ITCNavegacao = { obterItens, obterSeparadoresMoveis, indiceSeparador, SEPARADORES_MOVEIS };

  document.addEventListener("componentes:prontos", preencherSidebar);
  document.addEventListener("vista:pronta", (evento) => {
    actualizarItemActivo(evento.detail?.area);
    actualizarContadores();
  });
  document.addEventListener("dados:alterados", actualizarContadores);
})();
