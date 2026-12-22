"use strict";

// Página de início de cada perfil: listas compactas lidas da fonte de dados partilhada (ITCHubServicos),
// com pessoas, empresas, vagas e projectos identificados pelo id.
(function configurarInicio() {
  const servicos = () => window.ITCHubServicos;
  const sessaoActual = () => window.ITCSessaoDemo?.obterSessao();

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function criarUrl(area, parametros) {
    return window.ITCSessaoDemo.criarUrlArea(sessaoActual(), area, parametros);
  }

  function criarEtiqueta(texto, tom) {
    return criarElemento("span", `etiqueta${tom ? ` etiqueta--${tom}` : ""}`, texto);
  }

  // Uma linha de lista: avatar opcional, título (ligação quando há destino), linha de apoio e etiqueta.
  function criarLinha({ iniciais, titulo, area, parametros, apoio, etiqueta, tom }) {
    const linha = criarElemento("li", "linha-lista");
    if (iniciais) linha.append(criarElemento("span", "avatar avatar--pequeno", iniciais));
    const texto = criarElemento("span", "linha-lista__texto");
    const nome = area ? criarElemento("a", "linha-lista__titulo", titulo) : criarElemento("strong", "linha-lista__titulo", titulo);
    if (area) nome.href = criarUrl(area, parametros);
    texto.append(nome);
    if (apoio) texto.append(criarElemento("small", "", apoio));
    linha.append(texto);
    if (etiqueta) linha.append(criarEtiqueta(etiqueta, tom));
    return linha;
  }

  function criarCaixa(titulo, linhas, vazio, ligacao) {
    const caixa = criarElemento("section", "caixa");
    const cabeca = criarElemento("header", "caixa__cabeca");
    cabeca.append(criarElemento("h2", "", titulo));
    if (ligacao) {
      const verTodas = criarElemento("a", "caixa__ligacao", ligacao.texto);
      verTodas.href = criarUrl(ligacao.area);
      cabeca.append(verTodas);
    }
    caixa.append(cabeca);
    if (linhas.length) {
      const lista = criarElemento("ul", "lista-linhas");
      lista.append(...linhas);
      caixa.append(lista);
    } else {
      caixa.append(criarElemento("p", "caixa__vazio", vazio));
    }
    return caixa;
  }

  function formatarData(valor) {
    const data = new Date(String(valor || "").replace(" ", "T"));
    if (Number.isNaN(data.getTime())) return "";
    return data.toLocaleDateString("pt-PT", { day: "numeric", month: "short" });
  }

  function tomEstado(estado) {
    if (["Não seleccionada", "Rejeitada", "Suspensa temporariamente", "Bloqueada", "Removido"].includes(estado)) return "erro";
    if (["Entrevista", "Seleccionada", "Aprovada", "Publicado"].includes(estado)) return "sucesso";
    return "";
  }

  // Projectos e vagas publicados, do mais recente para o mais antigo. As publicações do feed chegam na Fase 2.
  function criarNovidades(limite) {
    const hub = servicos();
    const projectos = hub.listarProjectosPublicos().map((projecto) => ({
      data: projecto.data,
      linha: { iniciais: projecto.iniciais, titulo: projecto.titulo, area: "projecto", parametros: { id: projecto.id },
        apoio: [projecto.autor, projecto.area, formatarData(projecto.data)].filter(Boolean).join(" · "), etiqueta: "Projecto" }
    }));
    const vagas = hub.listarOportunidadesPublicas().filter((vaga) => (vaga.estado || "Aberta") === "Aberta").map((vaga) => ({
      data: vaga.publicadaEm,
      linha: { iniciais: vaga.sigla, titulo: vaga.titulo, area: "oportunidade", parametros: { id: vaga.id },
        apoio: [vaga.empresa, vaga.localizacao, formatarData(vaga.publicadaEm)].filter(Boolean).join(" · "), etiqueta: "Vaga" }
    }));
    const linhas = [...projectos, ...vagas]
      .sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")))
      .slice(0, limite)
      .map((item) => criarLinha(item.linha));
    return criarCaixa("Novidades da comunidade", linhas, "Ainda não há projectos nem vagas publicados.");
  }

  function renderizarTalento(sessao) {
    const hub = servicos();
    const talento = hub.obterTalentoDaSessao(sessao);
    if (!talento) return [];
    const candidaturas = hub.listarCandidaturasDoTalento(talento.id);
    const candidatadas = new Set(candidaturas.map((candidatura) => String(candidatura.oportunidadeId)));
    const vagasParaTi = hub.listarOportunidadesPublicas()
      .filter((vaga) => (vaga.estado || "Aberta") === "Aberta" && !candidatadas.has(String(vaga.id)))
      .map((vaga) => ({ vaga, compatibilidade: hub.calcularCompatibilidade(talento, vaga) }))
      .sort((a, b) => b.compatibilidade - a.compatibilidade)
      .slice(0, 3);

    return [
      criarNovidades(8),
      [
        criarCaixa("As tuas candidaturas", candidaturas.slice(0, 4).map((candidatura) => criarLinha({
          titulo: candidatura.titulo, area: "oportunidade", parametros: { id: candidatura.oportunidadeId },
          apoio: candidatura.empresa, etiqueta: candidatura.estado, tom: tomEstado(candidatura.estado)
        })), "Ainda não te candidataste a nenhuma vaga.", { texto: "Ver todas", area: "candidaturas" }),
        criarCaixa("Vagas para ti", vagasParaTi.map(({ vaga, compatibilidade }) => criarLinha({
          titulo: vaga.titulo, area: "oportunidade", parametros: { id: vaga.id },
          apoio: vaga.empresa, etiqueta: `${compatibilidade}%`
        })), "Não há vagas abertas a que ainda não te tenhas candidatado.")
      ]
    ];
  }

  function renderizarEmpresa(sessao) {
    const hub = servicos();
    const empresa = hub.obterEmpresaDaSessao(sessao);
    if (!empresa) return [];
    const candidaturas = hub.listarCandidaturasDaEmpresa(empresa.id).slice().reverse();
    const vagas = hub.listarOportunidadesDaEmpresa(empresa.id);

    return [
      criarNovidades(8),
      [
        criarCaixa("Candidaturas recentes", candidaturas.slice(0, 4).map((candidatura) => criarLinha({
          iniciais: candidatura.iniciais, titulo: candidatura.nomeTalento, area: "perfil-publico",
          parametros: { tipo: "talento", id: candidatura.talentoId },
          apoio: candidatura.tituloOportunidade, etiqueta: candidatura.estado, tom: tomEstado(candidatura.estado)
        })), "Ainda não há candidaturas às tuas vagas.", { texto: "Ver todas", area: "candidatos" }),
        criarCaixa("As tuas vagas", vagas.slice(0, 4).map((vaga) => criarLinha({
          titulo: vaga.titulo, area: "oportunidade", parametros: { id: vaga.id },
          apoio: [vaga.tipo, vaga.localizacao].filter(Boolean).join(" · "), etiqueta: vaga.estado || "Aberta"
        })), "Ainda não publicaste vagas.", { texto: "Gerir", area: "publicar-oportunidade" })
      ]
    ];
  }

  function renderizarAdministrador(sessao) {
    const registos = servicos().listarLogsAuditoria(sessao)
      .slice()
      .sort((a, b) => String(b.data).localeCompare(String(a.data)))
      .slice(0, 10);
    return [criarCaixa("Actividade recente", registos.map((registo) => criarLinha({
      iniciais: servicos().gerarIniciais(registo.administrador),
      titulo: `${registo.accao}: ${registo.alvo}`,
      apoio: `${registo.data} · ${registo.administrador}`,
      etiqueta: registo.estadoNovo || registo.resultado,
      tom: tomEstado(registo.estadoNovo)
    })), "Ainda não há actividade registada.", { texto: "Ver auditoria", area: "auditoria" })];
  }

  const renderizadores = { talento: renderizarTalento, empresa: renderizarEmpresa, administrador: renderizarAdministrador };

  function renderizarInicio() {
    const contentor = document.querySelector("[data-inicio]");
    const sessao = sessaoActual();
    if (!contentor || !sessao || !servicos() || contentor.dataset.inicio !== sessao.tipo) return;

    const [principal, lateral] = renderizadores[sessao.tipo](sessao);
    if (!principal) return;
    const colunaPrincipal = criarElemento("div", "inicio__principal");
    colunaPrincipal.append(principal);
    contentor.replaceChildren(colunaPrincipal);
    if (lateral) {
      const colunaLateral = criarElemento("aside", "inicio__lateral");
      colunaLateral.append(...lateral);
      contentor.append(colunaLateral);
    } else {
      contentor.classList.add("inicio--uma-coluna");
    }
  }

  document.addEventListener("componentes:prontos", renderizarInicio);
  document.addEventListener("vista:pronta", renderizarInicio);
})();
