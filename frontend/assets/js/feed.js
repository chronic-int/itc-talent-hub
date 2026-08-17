"use strict";

(function configurarFeed() {
  const chaveEstado = "itcTalentHubFeedEstado";
  const estado = {
    filtro: "todos",
    pesquisa: "",
    apreciadas: new Set(),
    guardadas: new Set(),
    publicacoesLocais: []
  };

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function carregarEstado() {
    try {
      const guardado = JSON.parse(sessionStorage.getItem(chaveEstado));
      estado.apreciadas = new Set(guardado?.apreciadas || []);
      estado.guardadas = new Set(guardado?.guardadas || []);
      estado.publicacoesLocais = Array.isArray(guardado?.publicacoesLocais) ? guardado.publicacoesLocais : [];
    } catch {
      sessionStorage.removeItem(chaveEstado);
    }
  }

  function guardarEstado() {
    sessionStorage.setItem(chaveEstado, JSON.stringify({
      apreciadas: [...estado.apreciadas],
      guardadas: [...estado.guardadas],
      publicacoesLocais: estado.publicacoesLocais
    }));
  }

  function obterSessao() {
    return window.ITCSessaoDemo?.obterSessao();
  }

  function criarUrlPerfil(tipo, id) {
    const sessao = obterSessao();
    const parametros = { tipo, id };
    if (sessao) return window.ITCSessaoDemo.criarUrlArea(sessao, "perfil-publico", parametros);
    const url = new URL(`${window.ITCTalentHub.raiz}/pages/community/public-profile.html`, window.location.href);
    Object.entries(parametros).forEach(([chave, valor]) => url.searchParams.set(chave, valor));
    return url.href;
  }

  function obterPublicacoesVisiveis() {
    const sessao = obterSessao();
    const moderacao = window.ITCSessaoDemo?.obterEstadoModeracao();
    const origem = [...estado.publicacoesLocais, ...(window.dadosDemonstracao?.publicacoes || [])];

    return origem.filter((publicacao) => {
      const estadoEfectivo = moderacao?.conteudos?.[publicacao.id]?.estado || publicacao.estado;
      const indisponivel = ["Ocultado", "Removido"].includes(estadoEfectivo);
      const emRevisao = estadoEfectivo === "Em revisão";
      const termo = estado.pesquisa;
      const correspondePesquisa = !termo || [publicacao.autor, publicacao.texto, publicacao.titulo, ...(publicacao.etiquetas || [])]
        .join(" ").toLocaleLowerCase("pt-PT").includes(termo);
      const correspondeFiltro = estado.filtro === "todos" || publicacao.tipo === estado.filtro;
      return correspondePesquisa && correspondeFiltro && ((!indisponivel && !emRevisao) || sessao?.tipo === "administrador");
    });
  }

  function criarIdentidadePerfil({ nome, iniciais, funcao, tipo, id }, classe = "") {
    const ligacao = criarElemento("a", `identidade-publica ${classe}`.trim());
    ligacao.href = criarUrlPerfil(tipo, id);
    ligacao.setAttribute("aria-label", `Ver perfil público de ${nome}`);
    const avatar = criarElemento("span", "avatar avatar--pequeno", iniciais);
    avatar.setAttribute("aria-hidden", "true");
    const texto = criarElemento("span", "identidade-publica__texto");
    texto.append(criarElemento("strong", "", nome), criarElemento("small", "", funcao));
    ligacao.append(avatar, texto);
    return ligacao;
  }

  function criarCabecalho(publicacao) {
    const cabecalho = criarElemento("header", "publicacao__cabecalho");
    const identidade = criarIdentidadePerfil({
      nome: publicacao.autor,
      iniciais: publicacao.iniciais,
      funcao: publicacao.perfil,
      tipo: publicacao.autorTipo,
      id: publicacao.autorId
    }, "publicacao__identidade");
    identidade.querySelector(".identidade-publica__texto")?.append(criarElemento("small", "", publicacao.data));
    cabecalho.append(identidade, criarElemento("span", "badge badge--suave", publicacao.tipo));
    return cabecalho;
  }

  function criarDestaque(publicacao) {
    if (!publicacao.titulo || !publicacao.ligacao) return null;
    const destaque = criarElemento("a", "publicacao__destaque");
    destaque.href = `${window.ITCTalentHub.raiz}/${publicacao.ligacao}`;
    destaque.append(criarElemento("span", "publicacao__sinal", publicacao.tipo === "oportunidade" ? "OP" : "ITC"), criarElemento("span", "publicacao__destaque-texto"));
    destaque.lastElementChild.append(criarElemento("strong", "", publicacao.titulo), criarElemento("small", "", publicacao.resumo));
    return destaque;
  }

  function criarEtiquetas(publicacao) {
    const lista = criarElemento("div", "lista-tags");
    (publicacao.etiquetas || []).forEach((etiqueta) => lista.append(criarElemento("span", "tag", etiqueta)));
    return lista;
  }

  function criarBotaoAccao(rotulo, accao, publicacao, activo = false) {
    const botao = criarElemento("button", `publicacao__accao${activo ? " activo" : ""}`, rotulo);
    botao.type = "button";
    botao.dataset.accaoFeed = accao;
    botao.dataset.publicacaoId = publicacao.id;
    botao.setAttribute("aria-pressed", String(activo));
    return botao;
  }

  function normalizarComentario(comentario, indice) {
    if (typeof comentario === "object" && comentario) return comentario;
    return { id: `legado-${indice}`, autorId: 1, autorTipo: "instituicao", autorNome: "ITC Talent Hub", autorIniciais: "ITC", autorFuncao: "Comunicação institucional", data: "", texto: String(comentario) };
  }

  function criarComentarios(publicacao) {
    const zona = criarElemento("div", "publicacao__comentarios");
    (publicacao.comentarios || []).slice(-3).map(normalizarComentario).forEach((comentario) => {
      const item = criarElemento("article", "comentario-feed");
      item.append(criarIdentidadePerfil({ nome: comentario.autorNome, iniciais: comentario.autorIniciais, funcao: comentario.autorFuncao, tipo: comentario.autorTipo, id: comentario.autorId }, "comentario-feed__autor"));
      const corpo = criarElemento("div", "comentario-feed__corpo");
      if (comentario.data) corpo.append(criarElemento("small", "", comentario.data));
      corpo.append(criarElemento("p", "", comentario.texto));
      item.append(corpo);
      zona.append(item);
    });

    const formulario = criarElemento("form", "publicacao__comentar");
    formulario.dataset.comentarPublicacao = publicacao.id;
    const campo = criarElemento("input");
    campo.name = "comentario";
    campo.maxLength = 180;
    campo.placeholder = "Escreve um comentário…";
    campo.setAttribute("aria-label", "Novo comentário");
    const botao = criarElemento("button", "botao botao--texto botao--pequeno", "Comentar");
    botao.type = "submit";
    formulario.append(campo, botao);
    zona.append(formulario);
    return zona;
  }

  function criarPublicacao(publicacao) {
    const artigo = criarElemento("article", "painel publicacao");
    artigo.dataset.tipo = publicacao.tipo;
    artigo.append(criarCabecalho(publicacao));
    if (publicacao.sinalizada || publicacao.estado === "Em revisão") artigo.append(criarElemento("p", "aviso-moderacao", `Visível apenas à administração · ${publicacao.motivoSinalizacao || "Conteúdo em revisão"}`));
    artigo.append(criarElemento("p", "publicacao__texto", publicacao.texto));
    const destaque = criarDestaque(publicacao);
    if (destaque) artigo.append(destaque);
    artigo.append(criarEtiquetas(publicacao));

    const id = String(publicacao.id);
    const apreciada = estado.apreciadas.has(id);
    const guardada = estado.guardadas.has(id);
    const rodape = criarElemento("footer", "publicacao__rodape");
    rodape.append(
      criarBotaoAccao(`${apreciada ? "Apreciado" : "Apreciar"} · ${publicacao.apreciacoes + (apreciada ? 1 : 0)}`, "apreciar", publicacao, apreciada),
      criarBotaoAccao(`Comentar · ${(publicacao.comentarios || []).length}`, "focar-comentario", publicacao),
      criarBotaoAccao(guardada ? "Guardado" : "Guardar", "guardar", publicacao, guardada),
      criarBotaoAccao("Partilhar", "partilhar", publicacao)
    );
    artigo.append(rodape, criarComentarios(publicacao));
    return artigo;
  }

  function renderizar() {
    const lista = document.querySelector("[data-lista-feed]");
    if (!lista) return;
    const publicacoes = obterPublicacoesVisiveis();
    lista.replaceChildren(...(publicacoes.length ? publicacoes.map(criarPublicacao) : [criarElemento("div", "estado-vazio", "Não foram encontradas publicações para este filtro.")]));
  }

  function localizarPublicacao(id) {
    return [...estado.publicacoesLocais, ...(window.dadosDemonstracao?.publicacoes || [])].find((item) => String(item.id) === String(id));
  }

  async function copiarLigacao(publicacao) {
    const caminho = publicacao.ligacao || "pages/feed.html";
    const ligacao = new URL(`${window.ITCTalentHub.raiz}/${caminho}`, window.location.href).href;
    try {
      await navigator.clipboard.writeText(ligacao);
      window.ITCTalentHub?.mostrarToast("Ligação copiada.");
    } catch {
      window.ITCTalentHub?.mostrarToast("Não foi possível copiar a ligação.", "erro");
    }
  }

  function tratarAccao(evento) {
    const botao = evento.target.closest("[data-accao-feed]");
    if (!botao) return;
    const id = String(botao.dataset.publicacaoId);
    const publicacao = localizarPublicacao(id);
    if (!publicacao) return;

    if (botao.dataset.accaoFeed === "apreciar") estado.apreciadas.has(id) ? estado.apreciadas.delete(id) : estado.apreciadas.add(id);
    else if (botao.dataset.accaoFeed === "guardar") estado.guardadas.has(id) ? estado.guardadas.delete(id) : estado.guardadas.add(id);
    else if (botao.dataset.accaoFeed === "focar-comentario") return botao.closest(".publicacao")?.querySelector("[name='comentario']")?.focus();
    else if (botao.dataset.accaoFeed === "partilhar") return copiarLigacao(publicacao);
    guardarEstado();
    renderizar();
  }

  function tratarComentario(evento) {
    const formulario = evento.target.closest("[data-comentar-publicacao]");
    if (!formulario) return;
    evento.preventDefault();
    const texto = formulario.elements.comentario.value.trim();
    const sessao = obterSessao();
    if (!texto || !sessao) return;
    const publicacao = localizarPublicacao(formulario.dataset.comentarPublicacao);
    if (!publicacao) return;
    publicacao.comentarios.push({
      id: `comentario-${Date.now()}`,
      autorId: sessao.perfilPublicoId,
      autorTipo: sessao.tipo === "administrador" ? "instituicao" : sessao.tipo,
      autorNome: sessao.nome,
      autorIniciais: sessao.iniciais,
      autorFuncao: sessao.funcao,
      data: "Agora",
      texto
    });
    guardarEstado();
    renderizar();
    window.ITCTalentHub?.mostrarToast("Comentário adicionado nesta demonstração.");
  }

  function configurarCompositor() {
    const formulario = document.querySelector("[data-formulario-publicacao]");
    const campo = formulario?.elements.texto;
    const contador = document.querySelector("[data-contador-publicacao]");
    if (!formulario || !campo || !contador || formulario.dataset.configurado === "true") return;
    formulario.dataset.configurado = "true";
    campo.addEventListener("input", () => { contador.value = campo.value.length; contador.textContent = campo.value.length; });
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const texto = campo.value.trim();
      const sessao = obterSessao();
      if (!texto || !sessao) return;
      estado.publicacoesLocais.unshift({
        id: `local-${Date.now()}`,
        tipo: formulario.elements.tipo.value,
        autor: sessao.nome,
        autorId: sessao.perfilPublicoId,
        autorTipo: sessao.tipo === "administrador" ? "instituicao" : sessao.tipo,
        perfil: sessao.funcao,
        iniciais: sessao.iniciais,
        data: "Agora",
        texto,
        etiquetas: ["Nova publicação"],
        apreciacoes: 0,
        comentarios: [],
        estado: "Publicado"
      });
      formulario.reset();
      contador.value = 0;
      contador.textContent = "0";
      estado.filtro = "todos";
      document.querySelectorAll("[data-filtro]").forEach((item) => item.classList.toggle("activo", item.dataset.filtro === "todos"));
      guardarEstado();
      renderizar();
      window.ITCTalentHub?.mostrarToast("Publicação adicionada ao feed demonstrativo.");
    });
  }

  function iniciarVista() {
    const lista = document.querySelector("[data-lista-feed]");
    if (!lista || lista.dataset.configurado === "true") return;
    lista.dataset.configurado = "true";
    configurarCompositor();
    lista.addEventListener("click", tratarAccao);
    lista.addEventListener("submit", tratarComentario);

    const filtros = document.querySelector("[data-filtros-feed]");
    filtros?.addEventListener("click", (evento) => {
      const botao = evento.target.closest("[data-filtro]");
      if (!botao) return;
      estado.filtro = botao.dataset.filtro;
      document.querySelectorAll("[data-filtro]").forEach((item) => item.classList.toggle("activo", item === botao));
      renderizar();
    });
    document.querySelector("[data-pesquisa-feed]")?.addEventListener("input", (evento) => {
      estado.pesquisa = evento.target.value.trim().toLocaleLowerCase("pt-PT");
      renderizar();
    });
    renderizar();
  }

  carregarEstado();
  document.addEventListener("componentes:prontos", iniciarVista);
  document.addEventListener("vista:pronta", iniciarVista);
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector("[data-componente]")) iniciarVista();
  });
})();
