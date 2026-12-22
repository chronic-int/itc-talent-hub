"use strict";

// Vistas do administrador. Cada decisão pede justificação e fica no registo de auditoria.
// O administrador nunca vê palavras-passe, documentos de candidaturas nem notas privadas das empresas.
(function configurarVistasAdmin() {
  const ui = () => window.ITCPainel;
  const comunidade = () => window.ITCComunidade;

  const TOM_CONTA = { Activa: "sucesso", Aprovada: "sucesso", Suspensa: "erro", Rejeitada: "erro", Banida: "erro", Pendente: "aviso", Sinalizada: "aviso" };

  function emCaixa(linhas, textoVazio, topo) {
    const conteudo = [ui().lista(linhas, textoVazio)];
    if (topo) conteudo.unshift(topo);
    return ui().caixa("", conteudo, { classe: "caixa--lista" });
  }

  function linhaRegisto(registo) {
    return ui().linha({
      pessoa: { iniciais: window.ITCHubServicos.gerarIniciais(registo.actor) },
      titulo: registo.descricao,
      apoio: `${registo.data} · ${registo.actor}${registo.motivo ? ` · «${registo.motivo}»` : ""}`,
      etiqueta: registo.categoria,
      tom: registo.categoria === "Segurança" ? "erro" : ""
    });
  }

  function vistaGeral(sessao) {
    const registos = comunidade().listarRegistos(sessao).slice(0, 7);
    return emCaixa(registos.map(linhaRegisto), "Sem registos.");
  }

  // ---------- Contas ----------

  function botoesConta(sessao, conta) {
    const { botao } = ui();
    // Todos os botões da linha partilham a chave: depois da decisão o foco volta à mesma conta.
    const pedir = (rotulo, accao, variante) => botao(rotulo, () => ui().pedirJustificacao(`${rotulo} · ${conta.nome}`, (motivo) => comunidade().accaoConta(sessao, conta.id, accao, motivo)), { variante, chave: `conta-${conta.id}` });
    if (conta.estado === "Pendente") return [pedir("Aprovar", "aprovar", "primario"), pedir("Rejeitar", "rejeitar")];
    if (conta.estado === "Activa" || conta.estado === "Aprovada") return [pedir("Suspender", "suspender")];
    if (conta.estado === "Sinalizada") return [pedir("Suspender", "suspender", "primario"), pedir("Libertar", "libertar")];
    if (conta.estado === "Rejeitada") return [pedir("Aprovar", "aprovar")];
    return [pedir("Reactivar", "reactivar")];
  }

  function linhaConta(sessao, conta) {
    return ui().linha({
      pessoa: conta,
      titulo: conta.nome,
      apoio: `${conta.tipo} · ${conta.email}`,
      etiqueta: conta.estado,
      tom: TOM_CONTA[conta.estado] || "",
      aoAbrir: conta.perfilId ? () => ui().verPerfil(conta.tipo === "Empresa" ? "empresa" : "talento", conta.perfilId) : undefined,
      accoes: botoesConta(sessao, conta)
    });
  }

  function vistaUtilizadores(sessao) {
    const estado = ui().estado("utilizadores", { filtro: "Todos" });
    const contas = comunidade().listarContas(sessao).filter((conta) => estado.filtro === "Todos" || conta.tipo === estado.filtro);
    const filtros = ui().filtros(["Todos", "Talento", "Empresa"], estado.filtro, (nome) => { estado.filtro = nome; ui().redesenhar(); }, "Filtrar contas");
    return emCaixa(contas.map((conta) => linhaConta(sessao, conta)), "Sem contas deste tipo.", filtros);
  }

  function vistaEmpresas(sessao) {
    const contas = comunidade().listarContas(sessao).filter((conta) => conta.tipo === "Empresa")
      .sort((a, b) => Number(b.estado === "Pendente") - Number(a.estado === "Pendente"));
    return emCaixa(contas.map((conta) => linhaConta(sessao, conta)), "Sem empresas registadas.");
  }

  // ---------- Conteúdo e denúncias ----------

  function vistaConteudo(sessao) {
    const { botao, linha } = ui();
    const estado = ui().estado("conteudo", { filtro: "Todos" });
    const itens = comunidade().listarConteudos(sessao).filter((item) => estado.filtro === "Todos"
      || (estado.filtro === "Publicações" && item.tipo === "publicacao")
      || (estado.filtro === "Vagas" && item.tipo === "oportunidade"));
    const linhas = itens.map((item) => {
      const rotulo = item.oculto ? "Restaurar" : "Ocultar";
      return linha({
        titulo: item.titulo,
        apoio: item.texto,
        etiqueta: item.oculto ? "Oculto" : "Visível",
        tom: item.oculto ? "erro" : "sucesso",
        accoes: [botao(rotulo, () => ui().pedirJustificacao(`${rotulo} · ${item.titulo}`, (motivo) => comunidade().moderar(sessao, item.tipo, item.id, item.oculto ? "restaurar" : "ocultar", motivo)))]
      });
    });
    const filtros = ui().filtros(["Todos", "Publicações", "Vagas"], estado.filtro, (nome) => { estado.filtro = nome; ui().redesenhar(); }, "Filtrar conteúdo");
    return emCaixa(linhas, "Sem conteúdos deste tipo.", filtros);
  }

  function vistaDenuncias(sessao) {
    const { botao, linha } = ui();
    const denuncias = comunidade().listarDenuncias(sessao).sort((a, b) => Number(b.aberta) - Number(a.aberta));
    const linhas = denuncias.map((denuncia) => linha({
      titulo: denuncia.alvo,
      apoio: `Denunciado por ${denuncia.por}${denuncia.categoria ? ` · ${denuncia.categoria}` : ""}`,
      etiqueta: denuncia.estado,
      tom: denuncia.aberta ? "aviso" : "sucesso",
      accoes: denuncia.aberta ? [botao("Resolver", () => ui().pedirJustificacao("Resolver denúncia", (motivo) => comunidade().resolverDenuncia(sessao, denuncia.id, motivo)), { variante: "primario" })] : []
    }));
    return emCaixa(linhas, "Sem denúncias.");
  }

  // ---------- Auditoria e acessos ----------

  function vistaAuditoria(sessao) {
    const estado = ui().estado("auditoria", { filtro: "Todos" });
    const registos = comunidade().listarRegistos(sessao, estado.filtro);
    const filtros = ui().filtros(["Todos", ...comunidade().CATEGORIAS_REGISTO], estado.filtro, (nome) => { estado.filtro = nome; ui().redesenhar(); }, "Filtrar registos");
    return emCaixa(registos.map(linhaRegisto), "Sem registos deste tipo.", filtros);
  }

  function vistaAcessos(sessao) {
    const { botao, linha } = ui();
    const sessoes = comunidade().listarSessoes(sessao).map((item) => linha({
      pessoa: { iniciais: window.ITCHubServicos.gerarIniciais(item.nome) },
      titulo: item.nome,
      apoio: `${item.dispositivo} · ${item.inicio}`,
      etiqueta: item.suspeita ? "Suspeita" : "Sessão activa",
      tom: item.suspeita ? "erro" : "sucesso",
      accoes: item.utilizadorId === sessao.id ? [] : [botao("Terminar sessão", () => ui().pedirJustificacao(`Terminar sessão · ${item.nome}`, (motivo) => comunidade().terminarSessaoActiva(sessao, item.id, motivo)))]
    }));
    const fixas = [
      ["Palavras-passe", "Guardadas cifradas no servidor. Ninguém as pode ver, nem o administrador."],
      ["Registo de auditoria", "Só de leitura: não se edita nem se apaga."]
    ].map(([titulo, apoio]) => linha({ titulo, apoio, etiqueta: "Protegido", tom: "sucesso" }));
    return emCaixa([...sessoes, ...fixas], "Sem sessões activas.");
  }

  ui().registarVista("geral", vistaGeral);
  ui().registarVista("utilizadores", vistaUtilizadores);
  ui().registarVista("empresas", vistaEmpresas);
  ui().registarVista("conteudo", vistaConteudo);
  ui().registarVista("denuncias", vistaDenuncias);
  ui().registarVista("auditoria", vistaAuditoria);
  ui().registarVista("acessos", vistaAcessos);
})();
