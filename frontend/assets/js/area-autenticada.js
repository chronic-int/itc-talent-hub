"use strict";

(function configurarAreaAutenticada() {
  const corpo = document.body;
  if (corpo.dataset.painel !== "true") return;

  let navegacaoEmCurso = false;

  function obterSessao() {
    return window.ITCSessaoDemo?.obterSessao();
  }

  function normalizarLigacoes(contentor, urlOrigem) {
    contentor.querySelectorAll("[href], [src]").forEach((elemento) => {
      ["href", "src"].forEach((atributo) => {
        const valor = elemento.getAttribute(atributo);
        if (!valor || valor.startsWith("#") || valor.startsWith("data:") || valor.startsWith("mailto:")) return;
        try {
          elemento.setAttribute(atributo, new URL(valor, urlOrigem).href);
        } catch {
          elemento.removeAttribute(atributo);
        }
      });
    });
  }

  function aplicarVisibilidadePorPerfil(contentor, tipo) {
    contentor.querySelectorAll("[data-perfis-visiveis]").forEach((elemento) => {
      const perfis = elemento.dataset.perfisVisiveis.split(",").map((perfil) => perfil.trim());
      elemento.hidden = !perfis.includes(tipo);
    });
  }

  function criarUrlOrigem(rota, parametros) {
    const url = new URL(`${window.ITCTalentHub.raiz}/${rota.caminho}`, window.location.href);
    Object.entries(parametros).forEach(([chave, valor]) => url.searchParams.set(chave, valor));
    return url;
  }

  function actualizarHistorico(sessao, area, parametros, substituir) {
    const url = window.ITCSessaoDemo.criarUrlArea(sessao, area, parametros);
    const metodo = substituir ? "replaceState" : "pushState";
    window.history[metodo]({ area, parametros }, "", url);
  }

  function anunciarVista(rota, area) {
    corpo.dataset.pagina = rota.pagina;
    corpo.dataset.areaActual = area;
    document.title = `${rota.titulo} — ITC Talent Hub`;
    document.dispatchEvent(new CustomEvent("vista:pronta", { detail: { area, rota } }));
    window.requestAnimationFrame(() => window.ITCTalentHub?.revelarElementos(document.querySelector("#conteudo")));
  }

  async function obterConteudo(rota, parametros) {
    const urlOrigem = criarUrlOrigem(rota, parametros);
    const resposta = await fetch(urlOrigem.href, { cache: "no-store" });
    if (!resposta.ok) throw new Error(`Não foi possível abrir ${rota.titulo}.`);
    const documento = new DOMParser().parseFromString(await resposta.text(), "text/html");
    const origem = documento.querySelector("main");
    if (!origem) throw new Error(`A vista ${rota.titulo} não possui conteúdo principal.`);
    normalizarLigacoes(origem, urlOrigem);
    return { html: origem.innerHTML, classes: origem.className };
  }

  // Cada separador da barra de baixo guarda a sua posição; um detalhe ou um perfil começa sempre no topo.
  const posicoesSeparadores = new Map();
  const AREA_PERFIL_OUTRO = "ver-perfil";

  function indiceSeparador(sessao, area) {
    return window.ITCNavegacao?.indiceSeparador(sessao.tipo, area) ?? -1;
  }

  // O conteúdo entra do lado do separador escolhido; um perfil entra pela direita e, ao voltar, pela esquerda.
  function ladoDeEntrada(sessao, anterior, area) {
    if (!anterior || anterior === area) return "";
    if (area === AREA_PERFIL_OUTRO) return "direita";
    if (anterior === AREA_PERFIL_OUTRO) return "esquerda";
    const de = indiceSeparador(sessao, anterior);
    const para = indiceSeparador(sessao, area);
    if (de < 0 || para < 0 || de === para) return "";
    return para > de ? "direita" : "esquerda";
  }

  async function mostrarArea(area, parametros = {}, opcoes = {}) {
    if (navegacaoEmCurso) return;
    const sessao = obterSessao();
    if (!sessao) {
      window.ITCSessaoDemo?.protegerPagina();
      return;
    }

    const rota = window.ITCRotasInternas?.obterRota(sessao.tipo, area);
    if (!rota) {
      window.ITCTalentHub?.mostrarToast("Esta área não está disponível para o teu perfil.", "erro");
      const inicial = window.ITCSessaoDemo.obterAreaInicial(sessao.tipo);
      if (area !== inicial) await mostrarArea(inicial, {}, { substituir: true });
      return;
    }

    const principal = document.querySelector("#conteudo");
    if (!principal) return;
    navegacaoEmCurso = true;
    const anterior = corpo.dataset.areaActual;
    if (anterior && indiceSeparador(sessao, anterior) >= 0) posicoesSeparadores.set(anterior, window.scrollY);
    principal.setAttribute("aria-busy", "true");
    principal.classList.add("app-conteudo--a-carregar");

    try {
      const vista = await obterConteudo(rota, parametros);
      // A marcação provém exclusivamente das páginas internas versionadas do projecto.
      principal.innerHTML = vista.html;
      const lado = ladoDeEntrada(sessao, anterior, area);
      principal.className = `app-conteudo app-conteudo--vista ${lado ? `app-conteudo--entra-${lado}` : ""} ${vista.classes}`.replace(/\s+/g, " ").trim();
      principal.id = "conteudo";
      aplicarVisibilidadePorPerfil(principal, sessao.tipo);
      principal.removeAttribute("aria-busy");
      if (!opcoes.historico) {
        await window.ITCPainel?.historicoPronto();
        actualizarHistorico(sessao, area, parametros, opcoes.substituir);
      }
      window.ITCSessaoDemo.definirUltimaArea(area);
      anunciarVista(rota, area);
      principal.querySelector("h1")?.setAttribute("tabindex", "-1");
      if (opcoes.focar !== false) principal.querySelector("h1")?.focus({ preventScroll: true });
      const separador = !Object.keys(parametros).length && indiceSeparador(sessao, area) >= 0;
      window.scrollTo({ top: separador ? posicoesSeparadores.get(area) || 0 : 0, behavior: "auto" });
    } catch (erro) {
      principal.classList.remove("app-conteudo--a-carregar");
      principal.removeAttribute("aria-busy");
      window.ITCTalentHub?.mostrarToast(erro.message, "erro");
    } finally {
      navegacaoEmCurso = false;
    }
  }

  function navegar(area, parametros = {}) {
    return mostrarArea(area, parametros);
  }

  function tratarLigacao(evento) {
    const ligacao = evento.target.closest("a[href]");
    if (!ligacao || evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || ligacao.target === "_blank") return;
    const sessao = obterSessao();
    if (!sessao) return;
    const destino = window.ITCRotasInternas?.resolverLigacao(ligacao.href, sessao);
    if (!destino) return;
    evento.preventDefault();
    mostrarArea(destino.area, destino.parametros);
  }

  function iniciar() {
    const sessao = obterSessao();
    if (!sessao) return;
    document.addEventListener("click", tratarLigacao);
    window.addEventListener("popstate", () => {
      // O «voltar» fecha primeiro um painel aberto no telemóvel.
      if (window.ITCPainel?.tratarVoltar()) return;
      if (!obterSessao()) {
        window.ITCSessaoDemo.protegerPagina();
        return;
      }
      const url = new URL(window.location.href);
      const area = url.searchParams.get("area") || window.ITCSessaoDemo.obterAreaInicial(sessao.tipo);
      const parametros = Object.fromEntries(url.searchParams.entries());
      delete parametros.area;
      mostrarArea(area, parametros, { historico: true, focar: false });
    });

    const url = new URL(window.location.href);
    const area = url.searchParams.get("area") || window.ITCSessaoDemo.obterAreaInicial(sessao.tipo);
    const parametros = Object.fromEntries(url.searchParams.entries());
    delete parametros.area;
    mostrarArea(area, parametros, { substituir: !url.searchParams.has("area"), focar: false });
  }

  window.ITCAreaAutenticada = { navegar, mostrarArea };
  document.addEventListener("componentes:prontos", iniciar, { once: true });
})();
