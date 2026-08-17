"use strict";

(function configurarPerfilPublico() {
  const chaveApreciacoes = "itcTalentHubApreciacoesPerfis";
  const tiposPermitidos = new Set(["estudante", "empresa", "mentor", "instituicao"]);

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function lerApreciacoes() {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(chaveApreciacoes)) || []);
    } catch {
      return new Set();
    }
  }

  function guardarApreciacoes(apreciacoes) {
    sessionStorage.setItem(chaveApreciacoes, JSON.stringify([...apreciacoes]));
  }

  function obterParametros() {
    const parametros = new URL(window.location.href).searchParams;
    return { tipo: parametros.get("tipo"), id: parametros.get("id") };
  }

  function obterPerfil(tipo, id) {
    if (!tiposPermitidos.has(tipo) || !id) return null;
    return (window.dadosDemonstracao?.perfisPublicos || []).find((perfil) => perfil.tipo === tipo && String(perfil.id) === String(id)) || null;
  }

  function preencherTexto(campo, valor) {
    document.querySelectorAll(`[data-perfil-publico='${campo}']`).forEach((elemento) => {
      elemento.textContent = valor ?? "";
    });
  }

  function criarLigacao(caminho, texto) {
    const ligacao = criarElemento("a", "ligacao-seta ligacao-seta--texto", texto);
    ligacao.href = `${window.ITCTalentHub.raiz}/${caminho}`;
    return ligacao;
  }

  function criarCartaoActividade(tipo, titulo, resumo, caminho, meta) {
    const artigo = criarElemento("article", "cartao perfil-publico__contribuicao");
    artigo.setAttribute("data-revelar", "");
    artigo.append(criarElemento("span", "badge badge--suave", tipo));
    const corpo = criarElemento("div", "cartao__corpo cartao__corpo--sem-padding");
    corpo.append(criarElemento("h3", "", titulo), criarElemento("p", "", resumo), criarElemento("small", "", meta));
    const rodape = criarElemento("footer", "cartao__rodape cartao__rodape--interno");
    rodape.append(criarLigacao(caminho, "Ver contribuição →"));
    artigo.append(corpo, rodape);
    return artigo;
  }

  function obterActividade(perfil) {
    const dados = window.dadosDemonstracao || {};

    if (perfil.tipo === "estudante") {
      return (dados.projectos || []).filter((projecto) => String(projecto.autorId) === String(perfil.id)).map((projecto) =>
        criarCartaoActividade("Projecto", projecto.titulo, projecto.resumo, `pages/projects/project-details.html?id=${projecto.id}`, projecto.area)
      );
    }

    if (perfil.tipo === "empresa") {
      return (dados.oportunidades || []).filter((oportunidade) => oportunidade.empresa === perfil.nome).map((oportunidade) =>
        criarCartaoActividade("Oportunidade", oportunidade.titulo, oportunidade.resumo, `pages/opportunities/opportunity-details.html?id=${oportunidade.id}`, `${oportunidade.localizacao} · ${oportunidade.modalidade}`)
      );
    }

    const tipoPublicacao = perfil.tipo === "instituicao" ? "instituicao" : perfil.tipo;
    return (dados.publicacoes || []).filter((publicacao) => publicacao.autorTipo === tipoPublicacao && String(publicacao.autorId) === String(perfil.id)).slice(0, 3).map((publicacao) =>
      criarCartaoActividade("Publicação", publicacao.titulo || "Actualização", publicacao.texto, "pages/feed.html", publicacao.data)
    );
  }

  function configurarApreciacao(perfil) {
    const botao = document.querySelector("[data-apreciar-perfil]");
    const ajuda = document.querySelector("[data-ajuda-apreciacao]");
    if (!botao) return;

    const sessao = window.ITCSessaoDemo?.obterSessao();
    const identidade = `${perfil.tipo}:${perfil.id}`;
    const apreciacoes = lerApreciacoes();
    const perfilProprio = sessao && sessao.tipo === perfil.tipo && String(sessao.perfilPublicoId) === String(perfil.id);

    function actualizar() {
      const apreciado = apreciacoes.has(identidade);
      preencherTexto("apreciacoes", perfil.apreciacoes + (apreciado ? 1 : 0));
      botao.textContent = apreciado ? "Perfil apreciado" : "Apreciar perfil";
      botao.setAttribute("aria-pressed", String(apreciado));
    }

    if (!sessao) {
      botao.disabled = true;
      ajuda.textContent = "Inicia sessão para apreciar este perfil.";
    } else if (perfilProprio) {
      botao.disabled = true;
      ajuda.textContent = "Este é o teu perfil público.";
    } else {
      botao.addEventListener("click", () => {
        apreciacoes.has(identidade) ? apreciacoes.delete(identidade) : apreciacoes.add(identidade);
        guardarApreciacoes(apreciacoes);
        actualizar();
      });
    }
    actualizar();
  }

  function renderizarPerfil() {
    const contentor = document.querySelector("[data-estado-perfil]");
    const indisponivel = document.querySelector("[data-perfil-indisponivel]");
    if (!contentor || !indisponivel) return;

    const { tipo, id } = obterParametros();
    const perfil = obterPerfil(tipo, id);
    contentor.hidden = !perfil;
    indisponivel.hidden = Boolean(perfil);
    if (!perfil) return;

    preencherTexto("iniciais", perfil.iniciais);
    preencherTexto("tipo", perfil.tipo === "instituicao" ? "Instituição" : perfil.tipo);
    preencherTexto("nome", perfil.nome);
    preencherTexto("titulo", perfil.titulo);
    preencherTexto("localizacao", perfil.localizacao);
    preencherTexto("bio", perfil.bio);

    const competencias = document.querySelector("[data-perfil-publico='competencias']");
    competencias?.replaceChildren(...perfil.competencias.map((competencia) => criarElemento("span", "tag", competencia)));

    const actividade = document.querySelector("[data-actividade-publica]");
    const cartoes = obterActividade(perfil);
    actividade?.replaceChildren(...(cartoes.length ? cartoes : [criarElemento("div", "estado-vazio", "Ainda não existem contribuições públicas neste perfil.")]));
    configurarApreciacao(perfil);
    window.ITCTalentHub?.revelarElementos(document.querySelector("#conteudo"));
  }

  document.addEventListener("componentes:prontos", renderizarPerfil);
  document.addEventListener("vista:pronta", renderizarPerfil);
  document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector("[data-componente]")) renderizarPerfil();
  });
})();
