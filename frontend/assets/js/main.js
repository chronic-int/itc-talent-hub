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

  // Uma acção opcional (por exemplo «Anular») aparece como botão dentro da mensagem e fecha-a.
  function mostrarToast(mensagem, tipo = "sucesso", { accao } = {}) {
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

    toast.append(indicador, texto);
    if (accao) {
      const botaoAccao = document.createElement("button");
      botaoAccao.type = "button";
      botaoAccao.className = "toast__accao";
      botaoAccao.textContent = accao.rotulo;
      botaoAccao.addEventListener("click", () => {
        toast.remove();
        accao.aoClicar();
      });
      toast.append(botaoAccao);
    }
    toast.append(fechar);
    regiao.append(toast);
    window.setTimeout(() => toast.remove(), accao?.duracao || 5200);
    return toast;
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

  // --- CABEÇALHO AUTENTICADO: NOTIFICAÇÕES, PESQUISA NA PÁGINA E SAIR ---

  function construirPainelNotificacoes(cabecalho) {
    let painel = seleccionar("[data-painel-notificacoes]");
    if (painel) return painel;

    painel = document.createElement("section");
    painel.className = "painel-notificacoes";
    painel.id = "painel-notificacoes";
    painel.dataset.painelNotificacoes = "true";
    painel.setAttribute("aria-labelledby", "titulo-painel-notificacoes");
    painel.hidden = true;

    const topo = document.createElement("header");
    topo.className = "painel-notificacoes__topo";
    const titulo = document.createElement("h2");
    titulo.id = "titulo-painel-notificacoes";
    titulo.textContent = "Notificações";

    const marcarTodas = document.createElement("button");
    marcarTodas.type = "button";
    marcarTodas.className = "botao botao--texto botao--pequeno";
    marcarTodas.textContent = "Marcar todas como lidas";
    marcarTodas.dataset.marcarTodasNotificacoes = "true";
    marcarTodas.addEventListener("click", () => {
      const sessao = window.ITCSessaoDemo?.obterSessao();
      if (!sessao || !servicos()) return;
      servicos().marcarTodasNotificacoesLidas(sessao);
      renderizarNotificacoes();
      actualizarBadgeNotificacoes();
      mostrarToast("Todas as notificações foram marcadas como lidas.");
    });
    topo.append(titulo, marcarTodas);

    const lista = document.createElement("div");
    lista.className = "notificacoes-lista";
    lista.dataset.listaNotificacoes = "true";

    painel.append(topo, lista);
    cabecalho.append(painel);
    return painel;
  }

  function fecharNotificacoes({ devolverFoco = false } = {}) {
    const painel = seleccionar("[data-painel-notificacoes]");
    const botao = seleccionar("[data-abrir-notificacoes]");
    if (!painel || painel.hidden) return;
    painel.hidden = true;
    botao?.setAttribute("aria-expanded", "false");
    if (devolverFoco) botao?.focus();
  }

  function abrirNotificacoes() {
    const cabecalho = seleccionar(".app-cabecalho");
    const botao = seleccionar("[data-abrir-notificacoes]");
    if (!cabecalho || !botao) return;
    const painel = construirPainelNotificacoes(cabecalho);
    renderizarNotificacoes();
    painel.hidden = false;
    botao.setAttribute("aria-expanded", "true");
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

  function renderizarNotificacoes() {
    const lista = seleccionar("[data-lista-notificacoes]");
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!lista || !sessao || !servicos()) return;

    const notificacoes = servicos().listarNotificacoes(sessao);
    const marcarTodas = seleccionar("[data-marcar-todas-notificacoes]");
    if (marcarTodas) marcarTodas.hidden = !notificacoes.some((notif) => !notif.lida);

    if (!notificacoes.length) {
      const vazio = document.createElement("p");
      vazio.className = "painel-notificacoes__vazio";
      vazio.textContent = "Sem notificações. Quando algo mudar, aparece aqui.";
      lista.replaceChildren(vazio);
      return;
    }

    const itens = notificacoes.map((notif) => {
      const item = document.createElement("article");
      item.className = `notificacao-item ${notif.lida ? "" : "notificacao-item--nao-lida"}`.trim();

      const topo = document.createElement("div");
      topo.className = "notificacao-item__topo";
      const titulo = document.createElement("strong");
      titulo.textContent = notif.titulo;
      const data = document.createElement("small");
      data.textContent = notif.criadaEm;
      topo.append(titulo, data);

      const mensagem = document.createElement("p");
      mensagem.textContent = notif.mensagem;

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
          fecharNotificacoes();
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
          renderizarNotificacoes();
          actualizarBadgeNotificacoes();
        });
        accoes.append(marcar);
      } else {
        const lida = document.createElement("span");
        lida.className = "texto-pequeno";
        lida.textContent = "Lida";
        accoes.append(lida);
      }

      item.append(topo, mensagem, accoes);
      return item;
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
    const botao = seleccionar("[data-abrir-notificacoes]");
    botao?.setAttribute("aria-label", naoLidas ? `Notificações, ${naoLidas} por ler` : "Notificações");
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
      botao.setAttribute("aria-label", "Notificações");
      botao.setAttribute("aria-expanded", "false");
      botao.setAttribute("aria-controls", "painel-notificacoes");
      // Ícone fixo da interface, sem conteúdo introduzido pelo utilizador.
      botao.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
      const contador = document.createElement("span");
      contador.className = "notificacoes-contador";
      contador.dataset.notificacoesContador = "true";
      contador.setAttribute("aria-hidden", "true");
      contador.hidden = true;
      botao.append(contador);
      accoesCabecalho.prepend(botao);

      botao.addEventListener("click", () => {
        const painel = seleccionar("[data-painel-notificacoes]");
        if (painel && !painel.hidden) fecharNotificacoes();
        else abrirNotificacoes();
      });

      // O painel abre por cima do conteúdo; fecha com Escape ou com um clique fora dele.
      document.addEventListener("click", (evento) => {
        const painel = seleccionar("[data-painel-notificacoes]");
        if (!painel || painel.hidden) return;
        if (painel.contains(evento.target) || botao.contains(evento.target)) return;
        fecharNotificacoes();
      });
      document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") fecharNotificacoes({ devolverFoco: true });
      });
    }

    actualizarBadgeNotificacoes();
  }

  function configurarBotaoSair() {
    const accoesCabecalho = seleccionar(".app-cabecalho__accoes");
    if (!accoesCabecalho || accoesCabecalho.querySelector("[data-terminar-sessao]")) return;
    const sair = document.createElement("button");
    sair.type = "button";
    sair.className = "botao botao--secundario botao--pequeno botao-sair";
    sair.dataset.terminarSessao = "true";
    sair.textContent = "Sair";
    accoesCabecalho.append(sair);
  }

  // Selectores dos itens que a pesquisa do cabeçalho filtra dentro da página aberta.
  const itensPesquisaveis = "[data-pesquisavel], .item-actividade, .cartao, .cartao-atalho, .faixa-numeros__item, tbody tr";

  function normalizarPesquisa(texto) {
    return String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function filtrarPagina(termo) {
    const conteudo = seleccionar("#conteudo");
    if (!conteudo) return;
    const procurado = normalizarPesquisa(termo);
    const itens = seleccionarTodos(itensPesquisaveis, conteudo);
    let visiveis = 0;

    itens.forEach((item) => {
      const corresponde = !procurado || normalizarPesquisa(item.textContent).includes(procurado);
      item.classList.toggle("oculto-pela-pesquisa", !corresponde);
      if (corresponde) visiveis += 1;
    });

    let aviso = conteudo.querySelector("[data-aviso-pesquisa]");
    if (!aviso) {
      aviso = document.createElement("p");
      aviso.className = "aviso-pesquisa";
      aviso.dataset.avisoPesquisa = "true";
      aviso.setAttribute("role", "status");
      conteudo.prepend(aviso);
    }

    if (!procurado) {
      aviso.hidden = true;
      aviso.textContent = "";
    } else if (!itens.length) {
      aviso.hidden = false;
      aviso.textContent = "Esta página não tem listas para pesquisar.";
    } else if (!visiveis) {
      aviso.hidden = false;
      aviso.textContent = `Nada encontrado para «${termo.trim()}» nesta página. Limpa a pesquisa para ver tudo.`;
    } else {
      aviso.hidden = false;
      aviso.textContent = `${visiveis} ${visiveis === 1 ? "resultado" : "resultados"} para «${termo.trim()}» nesta página.`;
    }
  }

  // Depois de uma vista se redesenhar, o termo que está no campo volta a filtrar os novos elementos.
  function reaplicarPesquisa() {
    const campo = seleccionar(".app-cabecalho .app-pesquisa input[type='search']");
    if (campo?.value) filtrarPagina(campo.value);
  }

  function configurarPesquisaNaPagina() {
    const campo = seleccionar(".app-cabecalho .app-pesquisa input[type='search']");
    if (!campo || campo.dataset.pesquisaConfigurada === "true") return;
    campo.dataset.pesquisaConfigurada = "true";

    campo.addEventListener("input", () => filtrarPagina(campo.value));
    campo.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") evento.preventDefault();
      if (evento.key === "Escape" && campo.value) {
        evento.stopPropagation();
        campo.value = "";
        filtrarPagina("");
      }
    });
    document.addEventListener("vista:pronta", () => {
      campo.value = "";
      fecharPesquisaMovel();
      fecharNotificacoes();
    });
  }

  // --- CABEÇALHO NO TELEMÓVEL (até 760 px): título, pesquisa e conta ---

  const AREAS_FEED = ["dashboard", "empresa-dashboard", "feed"];
  const ICONE_PESQUISA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const ICONE_FECHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const ICONE_VOLTAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';

  function botaoIcone(classe, rotulo, icone) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = `botao-cabecalho ${classe}`;
    botao.setAttribute("aria-label", rotulo);
    // Ícones fixos da interface, sem conteúdo introduzido pelo utilizador.
    botao.innerHTML = icone;
    return botao;
  }

  function fecharPesquisaMovel() {
    const campo = seleccionar(".app-cabecalho .app-pesquisa input[type='search']");
    if (!corpo.classList.contains("pesquisa-movel-aberta")) return;
    corpo.classList.remove("pesquisa-movel-aberta");
    seleccionar("[data-abrir-pesquisa]")?.setAttribute("aria-expanded", "false");
    if (campo?.value) {
      campo.value = "";
      filtrarPagina("");
    }
  }

  function abrirConta(sessao) {
    const ui = window.ITCPainel;
    if (!ui) return;
    const cabeca = ui.el("div", "conta-movel");
    const avatar = ui.el("span", "avatar-painel", sessao.iniciais);
    avatar.setAttribute("aria-hidden", "true");
    const texto = ui.el("span", "conta-movel__texto");
    texto.append(ui.el("strong", "dialogo-painel__titulo", sessao.nome), ui.el("span", "texto-suave", sessao.funcao));
    cabeca.append(avatar, texto);
    const sair = ui.botao("Sair", () => window.ITCSessaoDemo?.terminarSessao(), { variante: "perigo-contorno" });
    ui.abrirDialogo({ titulo: "Conta", largura: "estreito", conteudo: [cabeca, sair] });
  }

  function configurarCabecalhoMovel(sessao) {
    const cabecalho = seleccionar(".app-cabecalho");
    const inicio = seleccionar(".app-cabecalho__inicio");
    const accoes = seleccionar(".app-cabecalho__accoes");
    if (!cabecalho || !inicio || !accoes || cabecalho.dataset.cabecalhoMovel === "true") return;
    cabecalho.dataset.cabecalhoMovel = "true";

    const voltar = botaoIcone("botao-cabecalho--voltar", "Voltar", ICONE_VOLTAR);
    voltar.addEventListener("click", () => window.history.back());

    const marca = document.createElement("a");
    marca.className = "app-cabecalho__marca";
    marca.href = window.ITCSessaoDemo.criarUrlArea(sessao, window.ITCSessaoDemo.obterAreaInicial(sessao.tipo));
    marca.setAttribute("aria-label", "ITC Talent Hub, Feed");
    const logotipo = document.createElement("img");
    logotipo.src = `${raiz}/assets/images/logo-itc-sobre-azul.png`;
    logotipo.alt = "";
    logotipo.width = 149;
    logotipo.height = 72;
    const nome = document.createElement("span");
    nome.textContent = "Talent Hub";
    marca.append(logotipo, nome);

    // O título repete o h1 da página, que fica só para leitores de ecrã: por isso não é anunciado.
    const titulo = document.createElement("span");
    titulo.className = "app-cabecalho__titulo";
    titulo.dataset.cabecalhoTitulo = "true";
    titulo.setAttribute("aria-hidden", "true");

    const fecharPesquisa = botaoIcone("botao-cabecalho--fechar-pesquisa", "Fechar a pesquisa", ICONE_FECHAR);
    fecharPesquisa.addEventListener("click", () => {
      fecharPesquisaMovel();
      seleccionar("[data-abrir-pesquisa]")?.focus();
    });
    inicio.prepend(voltar, marca, titulo);
    inicio.append(fecharPesquisa);

    const pesquisar = botaoIcone("botao-cabecalho--pesquisa", "Pesquisar nesta página", ICONE_PESQUISA);
    pesquisar.dataset.abrirPesquisa = "true";
    pesquisar.setAttribute("aria-expanded", "false");
    pesquisar.addEventListener("click", () => {
      corpo.classList.add("pesquisa-movel-aberta");
      pesquisar.setAttribute("aria-expanded", "true");
      seleccionar(".app-cabecalho .app-pesquisa input[type='search']")?.focus();
    });

    const conta = document.createElement("button");
    conta.type = "button";
    conta.className = "botao-conta";
    conta.setAttribute("aria-label", `Conta de ${sessao.nome}`);
    conta.textContent = sessao.iniciais;
    conta.addEventListener("click", () => abrirConta(sessao));
    accoes.prepend(pesquisar);
    accoes.append(conta);

    seleccionar(".app-cabecalho .app-pesquisa input[type='search']")?.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && corpo.classList.contains("pesquisa-movel-aberta")) {
        evento.stopPropagation();
        fecharPesquisaMovel();
        pesquisar.focus();
      }
    });
  }

  function actualizarCabecalhoMovel() {
    const titulo = seleccionar("[data-cabecalho-titulo]");
    if (!titulo) return;
    const area = corpo.dataset.areaActual || "";
    titulo.textContent = seleccionar("#conteudo h1")?.textContent.trim() || "";
    corpo.classList.toggle("cabecalho-com-marca", AREAS_FEED.includes(area));
    corpo.classList.toggle("cabecalho-com-voltar", area === "ver-perfil");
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
      const areasPublicas = { projectos: "projectos", oportunidades: "oportunidades" };
      Object.entries(areasPublicas).forEach(([pagina, area]) => {
        const ligacao = seleccionar(`[data-nav='${pagina}']`);
        if (ligacao) ligacao.href = moduloSessao.criarUrlArea(sessao, area);
      });
      configurarSinoNotificacoes();
      configurarBotaoSair();
      configurarPesquisaNaPagina();
      configurarCabecalhoMovel(sessao);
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

  // Números do topo de cada dashboard, calculados a partir dos dados partilhados e identificados por id.
  function obterNumerosResumo(sessao) {
    const hub = servicos();
    if (!hub) return [];

    if (sessao.tipo === "talento") {
      const talento = hub.obterTalentoDaSessao(sessao);
      if (!talento) return [];
      const candidaturas = hub.listarCandidaturasDoTalento(talento.id);
      const projectos = hub.listarProjectosDoTalento(talento.id);
      return [
        { valor: candidaturas.length, rotulo: candidaturas.length === 1 ? "candidatura" : "candidaturas", area: "candidaturas" },
        { valor: candidaturas.filter((item) => item.estado === "Entrevista").length, rotulo: "em entrevista", area: "candidaturas" },
        { valor: `${hub.calcularPercentagemPerfil(talento, projectos.length)}%`, rotulo: "do perfil completo", area: "perfil" },
        { valor: hub.listarFavoritosDoTalento(talento.id).length, rotulo: "vagas guardadas", area: "oportunidades" }
      ];
    }

    if (sessao.tipo === "empresa") {
      const empresa = hub.obterEmpresaDaSessao(sessao);
      if (!empresa) return [];
      const candidaturas = hub.listarCandidaturasDaEmpresa(empresa.id);
      const porVer = candidaturas.filter((item) => item.estado === "Enviada").length;
      return [
        { valor: hub.listarOportunidadesDaEmpresa(empresa.id).filter((item) => (item.estado || "Aberta") === "Aberta").length, rotulo: "vagas abertas", area: "publicar-oportunidade" },
        { valor: porVer, rotulo: "candidaturas por ver", area: "candidatos", tom: porVer ? "aviso" : "" },
        { valor: candidaturas.filter((item) => item.estado === "Entrevista").length, rotulo: "em entrevista", area: "candidatos" },
        { valor: window.ITCComunidade?.contarTalentosGuardados(sessao) || 0, rotulo: "talentos guardados", area: "talentos" }
      ];
    }

    if (sessao.tipo === "administrador") {
      const resumo = window.ITCComunidade?.obterResumoAdmin(sessao);
      if (!resumo) return [];
      return [
        { valor: resumo.contas, rotulo: "contas", area: "contas-sinalizadas" },
        { valor: resumo.empresasPorAprovar, rotulo: "empresas por aprovar", area: "empresas", tom: resumo.empresasPorAprovar ? "aviso" : "" },
        { valor: resumo.denunciasAbertas, rotulo: "denúncias abertas", area: "denuncias", tom: resumo.denunciasAbertas ? "erro" : "" },
        { valor: resumo.sessoes, rotulo: "sessões activas", area: "acessos" },
        { valor: resumo.conteudos, rotulo: "conteúdos", area: "moderacao" }
      ];
    }

    return [];
  }

  function preencherFaixaNumeros() {
    const faixa = seleccionar("[data-faixa-numeros]");
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (!faixa || !sessao) return;

    const numeros = obterNumerosResumo(sessao);
    faixa.hidden = !numeros.length;
    faixa.replaceChildren(...numeros.map(({ valor, rotulo, area, tom }) => {
      const item = document.createElement(area ? "a" : "div");
      item.className = `faixa-numeros__item ${tom ? `faixa-numeros__item--${tom}` : ""}`.trim();
      if (area) item.href = window.ITCSessaoDemo.criarUrlArea(sessao, area);
      const numero = document.createElement("strong");
      numero.textContent = String(valor);
      const texto = document.createElement("span");
      texto.textContent = rotulo;
      item.append(numero, texto);
      return item;
    }));
  }

  async function iniciar() {
    corpo.classList.add("interface-carregando");

    try {
      await Promise.all([carregarComponentes(), carregarModelosCartoes(), carregarNavegacaoMovel()]);
      activarNavegacao();
      configurarMenuPublico();
      configurarSidebar();
      preencherAno();
      configurarSessaoInterface();
      preencherDestaquesLanding();
      preencherFaixaNumeros();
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
    actualizarBadgeNotificacoes,
    revelarElementos,
    mostrarToast,
    reaplicarPesquisa
  };

  document.addEventListener("DOMContentLoaded", iniciar);
  document.addEventListener("vista:pronta", () => {
    configurarSessaoInterface();
    preencherFaixaNumeros();
    revelarElementos(document.querySelector("#conteudo") || document);
    // O perfil de outra pessoa troca o h1 ao desenhar-se, depois deste aviso.
    window.requestAnimationFrame(actualizarCabecalhoMovel);
  });
  document.addEventListener("dados:alterados", () => window.requestAnimationFrame(actualizarCabecalhoMovel));
  // As vistas dos dashboards mudam dados sem recarregar: a faixa e os contadores acompanham.
  document.addEventListener("dados:alterados", () => {
    preencherFaixaNumeros();
    actualizarBadgeNotificacoes();
  });
})();
