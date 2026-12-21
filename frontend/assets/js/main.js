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

  function servicos() {
    return window.ITCHubServicos || null;
  }

  async function obterFragmento(caminho) {
    const resposta = await fetch(`${raiz}/${caminho}`);

    if (!resposta.ok) {
      throw new Error(`Não foi possível carregar ${caminho}.`);
    }

    return (await resposta.text()).replaceAll("{{ROOT}}", raiz);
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

  async function carregarNavegacaoMovel() {
    if (corpo.classList.contains("pagina-inicio") || corpo.classList.contains("pagina-autenticacao") || seleccionar("[data-navegacao-movel]")) {
      return;
    }

    const contentor = document.createElement("div");
    contentor.dataset.componenteMovel = "true";
    contentor.innerHTML = await obterFragmento("components/mobile-navigation.html");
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

    contentor.replaceChildren(...(valores || []).map(criarTag));
  }

  function formatarData(valor, opcoes = {}) {
    if (!valor) return "—";
    const data = new Date(`${valor}T12:00:00`);
    if (Number.isNaN(data.getTime())) return String(valor);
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

  function criarCartaoProjecto(projecto) {
    const cartao = clonarModelo("modelo-projecto");
    const caminho = `${raiz}/pages/projects/project-details.html?id=${projecto.id}`;
    const visual = seleccionar(".cartao-projecto__visual", cartao);

    visual?.classList.add(`cartao-projecto__visual--${projecto.visual || "movimento"}`);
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
    definirLigacao(cartao, "[data-campo='autor-link']", criarUrlPerfilPublico(projecto.autorTipo || "talento", projecto.autorId || projecto.talentoId));
    return cartao;
  }

  function criarCartaoOportunidade(oportunidade) {
    const cartao = clonarModelo("modelo-oportunidade");
    const caminho = `${raiz}/pages/opportunities/opportunity-details.html?id=${oportunidade.id}`;
    const encerrada = oportunidade.estado === "Encerrada";

    if (encerrada) {
      cartao.classList.add("cartao-oportunidade--encerrada");
    }

    preencherTexto(cartao, "[data-campo='sigla']", oportunidade.sigla);
    preencherTexto(cartao, "[data-campo='tipo']", encerrada ? `${oportunidade.tipo} · Encerrada` : oportunidade.tipo);
    const badgeTipo = seleccionar("[data-campo='tipo']", cartao);
    if (badgeTipo && encerrada) {
      badgeTipo.className = "badge badge--neutra";
    }
    preencherTexto(cartao, "[data-campo='empresa']", oportunidade.empresa);
    preencherTexto(cartao, "[data-campo='titulo']", oportunidade.titulo);
    preencherTexto(cartao, "[data-campo='localizacao']", oportunidade.localizacao);
    preencherTexto(cartao, "[data-campo='modalidade']", oportunidade.modalidade);
    preencherTexto(cartao, "[data-campo='prazo']", formatarData(oportunidade.prazo, { year: "numeric" }));
    preencherTags(cartao, "[data-campo='competencias']", oportunidade.competencias);
    definirLigacao(cartao, "[data-campo='titulo-link']", caminho);
    definirLigacao(cartao, "[data-campo='ver-link']", caminho);

    const empresaId = oportunidade.empresaId
      || (dados.perfisPublicos || []).find((perfil) => perfil.tipo === "empresa" && perfil.nome === oportunidade.empresa)?.id;
    if (empresaId) {
      definirLigacao(cartao, "[data-campo='empresa-link']", criarUrlPerfilPublico("empresa", empresaId));
    }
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
    if (corpo.classList.contains("pagina-inicio")) return;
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

  function configurarFolhasMoveis() {
    if (corpo.dataset.folhasMoveisConfiguradas === "true") {
      return;
    }

    corpo.dataset.folhasMoveisConfiguradas = "true";
    let accionadorActual = null;

    function obterFolha(nome) {
      return seleccionar(`[data-folha-movel='${nome}']`);
    }

    function fecharFolha(folha) {
      if (!folha || folha.hidden) return;
      folha.classList.remove("folha-movel--aberta");
      corpo.classList.remove("folha-movel-aberta");
      seleccionarTodos("[data-abrir-folha]").forEach((botao) => botao.setAttribute("aria-expanded", "false"));
      window.setTimeout(() => {
        folha.hidden = true;
        accionadorActual?.focus();
        accionadorActual = null;
      }, 210);
    }

    function abrirFolha(nome, accionador) {
      const folha = obterFolha(nome);
      if (!folha) return;
      accionadorActual = accionador;
      folha.hidden = false;
      corpo.classList.add("folha-movel-aberta");
      accionador?.setAttribute("aria-expanded", "true");
      window.requestAnimationFrame(() => {
        folha.classList.add("folha-movel--aberta");
        seleccionar(".folha-movel__fechar", folha)?.focus();
      });
    }

    document.addEventListener("click", (evento) => {
      const abrir = evento.target.closest("[data-abrir-folha]");
      if (abrir) {
        evento.preventDefault();
        abrirFolha(abrir.dataset.abrirFolha, abrir);
        return;
      }

      const fechar = evento.target.closest("[data-fechar-folha]");
      if (fechar) {
        fecharFolha(fechar.closest("[data-folha-movel]"));
        return;
      }

      const ligacao = evento.target.closest("[data-folha-movel] a");
      if (ligacao) fecharFolha(ligacao.closest("[data-folha-movel]"));
    });

    document.addEventListener("keydown", (evento) => {
      const folha = seleccionar(".folha-movel--aberta");
      if (!folha) return;

      if (evento.key === "Escape") {
        evento.preventDefault();
        fecharFolha(folha);
        return;
      }

      if (evento.key !== "Tab") return;
      const focaveis = seleccionarTodos("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])", folha)
        .filter((elemento) => elemento.tabIndex >= 0 && !elemento.hidden && elemento.getClientRects().length > 0);
      if (!focaveis.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    });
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

  // --- NOTIFICAÇÕES PERSISTENTES NO CABEÇALHO AUTENTICADO ---

  function construirDialogoNotificacoes() {
    let dialogo = seleccionar("[data-dialogo-notificacoes]");
    if (dialogo) return dialogo;

    dialogo = document.createElement("dialog");
    dialogo.className = "dialogo";
    dialogo.dataset.dialogoNotificacoes = "true";
    dialogo.setAttribute("aria-labelledby", "titulo-dialogo-notificacoes");

    const caixa = document.createElement("div");
    caixa.className = "dialogo__corpo";

    const header = document.createElement("header");
    const titDiv = document.createElement("div");
    const sobre = document.createElement("span");
    sobre.className = "sobretitulo";
    sobre.textContent = "Centro de alertas";
    const h2 = document.createElement("h2");
    h2.id = "titulo-dialogo-notificacoes";
    h2.textContent = "Notificações";
    titDiv.append(sobre, h2);

    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "dialogo__fechar";
    fechar.setAttribute("aria-label", "Fechar notificações");
    fechar.textContent = "×";
    fechar.addEventListener("click", () => dialogo.close());
    header.append(titDiv, fechar);

    const lista = document.createElement("div");
    lista.className = "notificacoes-lista";
    lista.dataset.listaNotificacoes = "true";

    const rodape = document.createElement("div");
    rodape.className = "formulario__accoes";
    const marcarTodas = document.createElement("button");
    marcarTodas.type = "button";
    marcarTodas.className = "botao botao--secundario botao--pequeno";
    marcarTodas.textContent = "Marcar todas como lidas";
    marcarTodas.dataset.marcarTodasNotificacoes = "true";
    marcarTodas.addEventListener("click", () => {
      const sessao = window.ITCSessaoDemo?.obterSessao();
      if (!sessao || !servicos()) return;
      servicos().marcarTodasNotificacoesLidas(sessao);
      renderizarNotificacoesDialogo();
      actualizarBadgeNotificacoes();
      mostrarToast("Todas as notificações foram marcadas como lidas.");
    });

    const fecharBtn = document.createElement("button");
    fecharBtn.type = "button";
    fecharBtn.className = "botao botao--primario botao--pequeno";
    fecharBtn.textContent = "Fechar";
    fecharBtn.addEventListener("click", () => dialogo.close());

    rodape.append(marcarTodas, fecharBtn);
    caixa.append(header, lista, rodape);
    dialogo.append(caixa);
    document.body.append(dialogo);
    return dialogo;
  }

  function resolverLigacaoNotificacao(sessao, ligacao) {
    if (!ligacao) return "";
    if (ligacao.startsWith("http://") || ligacao.startsWith("https://")) return ligacao;
    const partes = ligacao.split("?");
    const ficheiro = partes[0];
    const params = Object.fromEntries(new URLSearchParams(partes[1] || ""));
    const mapa = {
      "applications.html": "candidaturas",
      "edit-profile.html": "editar-perfil",
      "profile.html": "perfil",
      "projects.html": "projectos",
      "opportunity-details.html": "oportunidade",
      "candidates.html": "candidatos",
      "company-profile.html": "empresa-perfil",
      "company-dashboard.html": "empresa-dashboard",
      "entities.html": "entidades",
      "reports.html": "denuncias"
    };
    const area = mapa[ficheiro];
    if (area && window.ITCSessaoDemo) {
      return window.ITCSessaoDemo.criarUrlArea(sessao, area, params);
    }
    return "";
  }

  function renderizarNotificacoesDialogo() {
    const lista = seleccionar("[data-lista-notificacoes]");
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!lista || !sessao || !servicos()) return;

    const notificacoes = servicos().listarNotificacoes(sessao);
    if (!notificacoes.length) {
      const vazio = document.createElement("div");
      vazio.className = "estado-vazio estado-vazio--compacto";
      const p = document.createElement("p");
      p.textContent = "Sem notificações de momento.";
      vazio.append(p);
      lista.replaceChildren(vazio);
      return;
    }

    const itens = notificacoes.map((notif) => {
      const card = document.createElement("article");
      card.className = `notificacao-item ${notif.lida ? "" : "notificacao-item--nao-lida"}`.trim();

      const topo = document.createElement("div");
      topo.className = "notificacao-item__topo";
      const titulo = document.createElement("strong");
      titulo.textContent = notif.titulo;
      const data = document.createElement("small");
      data.textContent = notif.criadaEm;
      topo.append(titulo, data);

      const msg = document.createElement("p");
      msg.textContent = notif.mensagem;

      const accoes = document.createElement("div");
      accoes.className = "notificacao-item__accoes";

      const urlDestino = resolverLigacaoNotificacao(sessao, notif.ligacao);
      if (urlDestino) {
        const abrir = document.createElement("a");
        abrir.className = "ligacao-seta ligacao-seta--texto";
        abrir.href = urlDestino;
        abrir.textContent = "Abrir →";
        abrir.addEventListener("click", () => {
          servicos().marcarNotificacaoLida(sessao, notif.id);
          actualizarBadgeNotificacoes();
          seleccionar("[data-dialogo-notificacoes]")?.close();
        });
        accoes.append(abrir);
      } else {
        accoes.append(document.createElement("span"));
      }

      if (!notif.lida) {
        const marcar = document.createElement("button");
        marcar.type = "button";
        marcar.className = "botao botao--texto botao--pequeno";
        marcar.textContent = "Marcar lida";
        marcar.addEventListener("click", () => {
          servicos().marcarNotificacaoLida(sessao, notif.id);
          renderizarNotificacoesDialogo();
          actualizarBadgeNotificacoes();
        });
        accoes.append(marcar);
      } else {
        const lidaBadge = document.createElement("span");
        lidaBadge.className = "texto-pequeno";
        lidaBadge.textContent = "Lida";
        accoes.append(lidaBadge);
      }

      card.append(topo, msg, accoes);
      return card;
    });

    lista.replaceChildren(...itens);
  }

  function actualizarBadgeNotificacoes() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!sessao || !servicos()) return;
    const naoLidas = servicos().contarNotificacoesNaoLidas(sessao);
    seleccionarTodos("[data-notificacoes-contador]").forEach((el) => {
      el.textContent = String(naoLidas);
      el.hidden = naoLidas === 0;
    });
  }

  function configurarSinoNotificacoes() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    const accoesCabecalho = seleccionar(".app-cabecalho__accoes");
    if (!sessao || !accoesCabecalho) return;

    let botao = accoesCabecalho.querySelector("[data-abrir-notificacoes]");
    if (!botao) {
      botao = document.createElement("button");
      botao.type = "button";
      botao.className = "botao-notificacoes";
      botao.dataset.abrirNotificacoes = "true";
      botao.setAttribute("aria-label", "Abrir notificações");
      botao.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
      const contador = document.createElement("span");
      contador.className = "notificacoes-contador";
      contador.dataset.notificacoesContador = "true";
      contador.hidden = true;
      botao.append(contador);
      const avatar = accoesCabecalho.querySelector(".avatar");
      if (avatar) accoesCabecalho.insertBefore(botao, avatar);
      else accoesCabecalho.append(botao);

      botao.addEventListener("click", () => {
        const dialogo = construirDialogoNotificacoes();
        renderizarNotificacoesDialogo();
        dialogo.showModal();
      });
    }

    actualizarBadgeNotificacoes();
  }

  function configurarPesquisaGlobalCabecalho() {
    const campo = seleccionar(".app-cabecalho .app-pesquisa input[type='search']");
    if (!campo || campo.disabled || campo.dataset.pesquisaGlobalConfigurada === "true") return;
    const temFiltroLocal = Object.keys(campo.dataset).some((k) => k.startsWith("pesquisa") || k.startsWith("filtro"));
    if (temFiltroLocal) return;

    campo.dataset.pesquisaGlobalConfigurada = "true";
    campo.addEventListener("keydown", (evento) => {
      if (evento.key !== "Enter") return;
      const termo = campo.value.trim();
      if (!termo) return;
      evento.preventDefault();
      const sessao = window.ITCSessaoDemo?.obterSessao();
      if (!sessao) return;
      const areaDestino = sessao.tipo === "empresa" ? "projectos" : "oportunidades";
      if (window.ITCAreaAutenticada) {
        window.ITCAreaAutenticada.navegar(areaDestino, { q: termo });
      } else {
        window.location.href = window.ITCSessaoDemo.criarUrlArea(sessao, areaDestino, { q: termo });
      }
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
    const utilizadorFolha = seleccionar("[data-utilizador-folha]");

    if (accoesPublicas) {
      accoesPublicas.hidden = Boolean(sessao);
    }

    if (accaoSessao) {
      accaoSessao.hidden = !sessao;
    }

    if (utilizadorFolha) {
      utilizadorFolha.hidden = !sessao;
    }

    if (sessao) {
      preencherTexto(document, "[data-navbar-iniciais]", sessao.iniciais);
      definirLigacao(document, "[data-navbar-area]", moduloSessao.criarUrlArea(sessao, moduloSessao.obterUltimaArea(sessao)));
      seleccionarTodos("[data-utilizador-iniciais]").forEach((elemento) => { elemento.textContent = sessao.iniciais; });
      seleccionarTodos("[data-utilizador-nome]").forEach((elemento) => { elemento.textContent = sessao.nome; });
      seleccionarTodos("[data-utilizador-funcao]").forEach((elemento) => { elemento.textContent = sessao.funcao; });
      const avatarCabecalho = seleccionar(".app-cabecalho__accoes .avatar");
      if (avatarCabecalho) {
        avatarCabecalho.textContent = sessao.iniciais;
        avatarCabecalho.setAttribute("aria-label", sessao.nome);
      }
      const areasPublicas = { projectos: "projectos", oportunidades: "oportunidades" };
      Object.entries(areasPublicas).forEach(([pagina, area]) => {
        const ligacao = seleccionar(`[data-nav='${pagina}']`);
        if (ligacao) ligacao.href = moduloSessao.criarUrlArea(sessao, area);
      });
      configurarSinoNotificacoes();
      configurarPesquisaGlobalCabecalho();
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
    const projectosEl = seleccionar("[data-lista='projectos-destaque']");
    const oportunidadesEl = seleccionar("[data-lista='oportunidades-destaque']");
    const cursosEl = seleccionar("[data-lista='cursos-itc']");

    if (!projectosEl && !oportunidadesEl && !cursosEl) return;

    const resumo = servicos()?.obterDadosPublicosLanding() || {
      indicadores: {
        talentos: (dados.talentos || []).length,
        empresasAprovadas: (dados.empresas || []).length,
        oportunidadesAbertas: (dados.oportunidades || []).length,
        projectos: (dados.projectos || []).length
      },
      projectosDestaque: (dados.projectos || []).filter((item) => item.destaque).slice(0, 3),
      oportunidadesDestaque: (dados.oportunidades || []).slice(0, 3),
      cursos: dados.cursosITC || []
    };

    const mapaIndicadores = {
      talentos: resumo.indicadores.talentos,
      empresas: resumo.indicadores.empresasAprovadas,
      oportunidades: resumo.indicadores.oportunidadesAbertas,
      projectos: resumo.indicadores.projectos
    };
    Object.entries(mapaIndicadores).forEach(([chave, valor]) => {
      seleccionarTodos(`[data-indicador-landing='${chave}']`).forEach((el) => {
        el.textContent = String(valor).padStart(2, "0");
      });
    });

    if (projectosEl) {
      projectosEl.replaceChildren(...resumo.projectosDestaque.map(criarCartaoProjecto));
    }

    if (oportunidadesEl) {
      oportunidadesEl.replaceChildren(...resumo.oportunidadesDestaque.map(criarCartaoOportunidade));
    }

    if (cursosEl && resumo.cursos.length) {
      cursosEl.replaceChildren(...resumo.cursos.map((curso) => {
        const card = document.createElement("article");
        card.className = "cartao-curso";
        card.setAttribute("data-revelar", "");

        const topo = document.createElement("div");
        topo.className = "cartao-curso__topo";
        const sigla = document.createElement("span");
        sigla.className = "cartao-curso__sigla";
        sigla.textContent = curso.sigla;
        const duracao = document.createElement("span");
        duracao.className = "badge badge--suave";
        duracao.textContent = curso.duracao;
        topo.append(sigla, duracao);

        const titulo = document.createElement("h3");
        titulo.textContent = curso.nome;
        const desc = document.createElement("p");
        desc.textContent = curso.descricao;

        const meta = document.createElement("div");
        meta.className = "cartao-curso__meta";
        const talentsSpan = document.createElement("span");
        talentsSpan.textContent = `${curso.totalTalentos ?? 0} talento(s)`;
        const projSpan = document.createElement("span");
        projSpan.textContent = `${curso.totalProjectos ?? 0} projecto(s)`;
        meta.append(talentsSpan, projSpan);

        card.append(topo, titulo, desc, meta);
        return card;
      }));
    }
  }

  function preencherDashboard() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    const nome = seleccionar("[data-talento='nome']");
    const listaProjectos = seleccionar("[data-lista='dashboard-projectos']");
    const listaOportunidades = seleccionar("[data-lista='dashboard-oportunidades']");

    if (!nome && !listaProjectos && !listaOportunidades) return;
    if (sessao && sessao.tipo !== "talento") return;

    const talento = (sessao && servicos()?.obterTalentoDaSessao(sessao)) || dados.talentoActual;
    const projectosTalento = servicos()
      ? servicos().listarProjectosDoTalento(talento.id)
      : (dados.projectos || []).filter((item) => item.autor === talento.nome);
    const candidaturasTalento = servicos()
      ? servicos().listarCandidaturasDoTalento(talento.id)
      : (dados.candidaturas || []);
    const favoritosTalento = servicos()
      ? servicos().listarFavoritosDoTalento(talento.id)
      : [];
    const oportunidadesAbertas = servicos()
      ? servicos().listarOportunidadesPublicas().filter((o) => (o.estado || "Aberta") === "Aberta")
      : (dados.oportunidades || []);

    if (nome) {
      nome.textContent = (talento.nome || sessao?.nome || "Talento").split(" ")[0];
    }

    const percentagem = servicos()
      ? servicos().calcularPercentagemPerfil(talento, projectosTalento.length)
      : 84;
    const metricas = {
      "perfil-percentagem": `${percentagem}%`,
      "total-projectos": String(projectosTalento.length).padStart(2, "0"),
      "total-candidaturas": String(candidaturasTalento.length).padStart(2, "0"),
      "total-guardadas": String(favoritosTalento.length).padStart(2, "0")
    };
    Object.entries(metricas).forEach(([chave, valor]) => {
      seleccionarAllUpdate(`[data-talento-metrica='${chave}']`, valor);
    });

    const actividadeEl = seleccionar("[data-talento-actividade]");
    if (actividadeEl && sessao && servicos()) {
      const notifs = servicos().listarNotificacoes(sessao).slice(0, 4);
      if (notifs.length) {
        actividadeEl.replaceChildren(...notifs.map((n) => {
          const item = document.createElement("div");
          item.className = "item-actividade";
          const icone = document.createElement("span");
          icone.className = "item-actividade__icone";
          icone.setAttribute("aria-hidden", "true");
          icone.textContent = n.lida ? "✓" : "•";
          const texto = document.createElement("span");
          const strong = document.createElement("strong");
          strong.textContent = n.titulo;
          const small = document.createElement("small");
          small.textContent = `${n.mensagem} · ${n.criadaEm}`;
          texto.append(strong, small);
          const estado = document.createElement("span");
          estado.className = `estado-candidatura ${n.lida ? "estado-candidatura--inactivo" : ""}`.trim();
          estado.textContent = n.lida ? "Lida" : "Nova";
          item.append(icone, texto, estado);
          return item;
        }));
      }
    }

    if (listaProjectos) {
      if (projectosTalento.length) {
        listaProjectos.replaceChildren(...projectosTalento.slice(0, 2).map(criarCartaoProjecto));
      } else {
        const vazio = document.createElement("div");
        vazio.className = "estado-vazio estado-vazio--compacto";
        vazio.textContent = "Ainda não publicaste projectos. Publica o teu primeiro projecto para enriquecer o portfólio.";
        listaProjectos.replaceChildren(vazio);
      }
    }

    if (listaOportunidades) {
      listaOportunidades.replaceChildren(...oportunidadesAbertas.slice(0, 2).map(criarCartaoOportunidade));
    }

    actualizarBadgeNotificacoes();
  }

  function seleccionarAllUpdate(selector, texto) {
    seleccionarTodos(selector).forEach((el) => {
      el.textContent = texto;
    });
  }

  async function iniciar() {
    corpo.classList.add("interface-carregando");

    try {
      await Promise.all([carregarComponentes(), carregarModelosCartoes(), carregarNavegacaoMovel()]);
      activarNavegacao();
      configurarMenuPublico();
      configurarSidebar();
      configurarFolhasMoveis();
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
    preencherDashboard,
    actualizarBadgeNotificacoes,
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
