"use strict";

(function configurarAdministracao() {
  let accaoPendente = null;
  let delegacaoConfigurada = false;

  function obterEstado() {
    const estado = window.ITCSessaoDemo?.obterEstadoModeracao() || {};
    return {
      contas: estado.contas || {},
      conteudos: estado.conteudos || {},
      logs: estado.logs || []
    };
  }

  function guardarEstado(estado) {
    sessionStorage.setItem(window.ITCSessaoDemo.chaveModeracao, JSON.stringify(estado));
  }

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function dataActual() {
    const agora = new Date();
    const partes = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", hour12: false }).format(agora);
    return partes.replace(",", "");
  }

  function registarLog(estado, accao, alvo, motivo, anterior, novo, resultado = "Sucesso") {
    estado.logs.unshift({
      id: `local-${Date.now()}`,
      data: dataActual(),
      administrador: window.ITCSessaoDemo.obterSessao()?.nome || "Administração ITC",
      accao,
      alvo,
      resultado,
      motivo,
      estadoAnterior: anterior,
      estadoNovo: novo
    });
  }

  function obterConteudos() {
    const dados = window.dadosDemonstracao || {};
    return [
      ...(dados.projectos || []).map((projecto) => ({
        id: projecto.id,
        tipo: "projecto",
        rotuloTipo: "Projecto",
        autor: projecto.autor,
        titulo: projecto.titulo,
        texto: projecto.resumo,
        estado: "Publicado"
      })),
      ...(dados.oportunidades || []).map((oportunidade) => ({
        id: oportunidade.id,
        tipo: "oportunidade",
        rotuloTipo: "Oportunidade",
        autor: oportunidade.empresa,
        titulo: oportunidade.titulo,
        texto: oportunidade.resumo,
        estado: "Publicado"
      }))
    ];
  }

  function chaveConteudo(conteudo) {
    return `${conteudo.tipo}:${conteudo.id}`;
  }

  function obterEstadoConteudo(conteudo, estado) {
    return estado.conteudos[chaveConteudo(conteudo)]?.estado || conteudo.estado;
  }

  function criarBotaoAdministrativo(rotulo, accao, tipo, id, classe = "botao--secundario") {
    const botao = criarElemento("button", `botao ${classe} botao--pequeno`, rotulo);
    botao.type = "button";
    botao.dataset.accaoAdministrativa = accao;
    botao.dataset.tipoAlvo = tipo;
    botao.dataset.alvoId = id;
    return botao;
  }

  function criarItemModeracao(conteudo, estado) {
    const artigo = criarElemento("article", "painel item-moderacao");
    const cabecalho = criarElemento("header", "item-moderacao__cabecalho");
    const autor = criarElemento("div", "autor-miniatura");
    autor.append(criarElemento("span", "avatar avatar--pequeno", conteudo.autor.slice(0, 2).toUpperCase()));
    const identidade = criarElemento("span");
    identidade.append(criarElemento("strong", "", conteudo.autor), criarElemento("small", "", `${conteudo.rotuloTipo} #${conteudo.id}`));
    autor.append(identidade);
    const estadoActual = obterEstadoConteudo(conteudo, estado);
    cabecalho.append(autor, criarElemento("span", "badge badge--suave", estadoActual));
    const corpo = criarElemento("div", "item-moderacao__corpo");
    corpo.append(criarElemento("h2", "", conteudo.titulo), criarElemento("p", "", conteudo.texto));
    const accoes = criarElemento("footer", "item-moderacao__accoes");
    if (!["Ocultado", "Removido"].includes(estadoActual)) {
      accoes.append(criarBotaoAdministrativo("Ocultar", "ocultar", conteudo.tipo, conteudo.id), criarBotaoAdministrativo("Remover", "remover", conteudo.tipo, conteudo.id, "botao--perigo"));
    } else {
      accoes.append(criarBotaoAdministrativo("Restaurar", "restaurar", conteudo.tipo, conteudo.id, "botao--primario"));
    }
    artigo.append(cabecalho, corpo, accoes);
    return artigo;
  }

  function renderizarModeracao() {
    const lista = document.querySelector("[data-lista-moderacao]");
    if (!lista) return;
    const estado = obterEstado();
    const termo = document.querySelector("[data-pesquisa-moderacao]")?.value.trim().toLocaleLowerCase("pt-PT") || "";
    const filtro = document.querySelector("[data-filtro-moderacao].activo")?.dataset.filtroModeracao || "todos";
    const conteudos = obterConteudos().filter((conteudo) => {
      const estadoActual = obterEstadoConteudo(conteudo, estado);
      const correspondeTermo = !termo || `${conteudo.autor} ${conteudo.titulo} ${conteudo.texto}`.toLocaleLowerCase("pt-PT").includes(termo);
      const correspondeFiltro = filtro === "todos" || (filtro === "ocultos" && ["Ocultado", "Removido"].includes(estadoActual));
      return correspondeTermo && correspondeFiltro;
    });
    lista.replaceChildren(...conteudos.map((conteudo) => criarItemModeracao(conteudo, estado)));
    if (!conteudos.length) lista.append(criarElemento("p", "estado-vazio", "Não existem conteúdos neste filtro."));
  }

  function criarCelulaCom(elemento) {
    const celula = document.createElement("td");
    celula.append(elemento);
    return celula;
  }

  function criarLinhaConta(conta, estado) {
    const linha = document.createElement("tr");
    const identidade = criarElemento("span", "autor-miniatura");
    identidade.append(criarElemento("span", "avatar avatar--pequeno", conta.iniciais));
    const dados = criarElemento("span");
    dados.append(criarElemento("strong", "", conta.nome), criarElemento("small", "", `${conta.tipo} · sinalizada em ${conta.sinalizadaEm}`));
    identidade.append(dados);
    const estadoActual = estado.contas[conta.id]?.estado || conta.estado;
    const risco = criarElemento("span", conta.risco === "Elevado" ? "badge badge--aviso" : "badge badge--suave", conta.risco);
    const estadoVisual = criarElemento("span", "estado-candidatura", estadoActual);
    const accoes = criarElemento("div", "accoes-tabela");

    if (["Suspensa temporariamente", "Banida"].includes(estadoActual)) {
      accoes.append(criarBotaoAdministrativo("Reactivar", "reactivar", "conta", conta.id, "admin-accao--recuperacao botao--primario"));
    } else {
      accoes.append(
        criarBotaoAdministrativo("Suspender", "suspender", "conta", conta.id, "admin-accao--precaucao botao--secundario"),
        criarBotaoAdministrativo("Banir", "banir", "conta", conta.id, "admin-accao--perigo botao--perigo")
      );
    }

    const celulas = [criarCelulaCom(identidade), criarCelulaCom(risco), criarElemento("td", "", conta.motivo), criarCelulaCom(estadoVisual), criarCelulaCom(accoes)];
    ["Conta", "Risco", "Motivo", "Estado", "Acções"].forEach((rotulo, indice) => { celulas[indice].dataset.rotulo = rotulo; });
    linha.append(...celulas);
    return linha;
  }

  function renderizarContas() {
    const lista = document.querySelector("[data-lista-contas]");
    if (!lista) return;
    const estado = obterEstado();
    const termo = document.querySelector("[data-pesquisa-contas]")?.value.trim().toLocaleLowerCase("pt-PT") || "";
    const contas = (window.dadosDemonstracao?.contasSinalizadas || []).filter((conta) => !termo || `${conta.nome} ${conta.tipo} ${conta.motivo}`.toLocaleLowerCase("pt-PT").includes(termo));
    lista.replaceChildren(...contas.map((conta) => criarLinhaConta(conta, estado)));
    const total = document.querySelector("[data-total-contas]");
    if (total) total.textContent = `${contas.length} conta${contas.length === 1 ? "" : "s"}`;
  }

  function obterLogs() {
    return [...obterEstado().logs, ...(window.dadosDemonstracao?.logsAuditoria || [])];
  }

  function formatarDataApresentacao(dataTexto) {
    if (!dataTexto) return "";
    return dataTexto.replace(" ", " às ");
  }

  function criarLinhaLog(log) {
    const linha = document.createElement("tr");
    const accao = criarElemento("span", "admin-log__accao-alvo");
    accao.append(criarElemento("strong", "", log.accao), criarElemento("small", "", log.alvo));
    const alteracao = criarElemento("span", "admin-log__alteracao");
    alteracao.append(criarElemento("small", "", log.estadoAnterior), document.createTextNode(" → "), criarElemento("strong", "", log.estadoNovo));
    const resultado = criarElemento("span", log.resultado === "Sucesso" ? "badge badge--estado" : "badge badge--aviso", log.resultado);
    const dataFormatada = formatarDataApresentacao(log.data);
    const celulas = [criarElemento("td", "", dataFormatada), criarElemento("td", "", log.administrador), criarCelulaCom(accao), criarCelulaCom(alteracao), criarElemento("td", "", log.motivo), criarCelulaCom(resultado)];
    ["Data", "Administrador", "Acção e alvo", "Alteração", "Motivo", "Resultado"].forEach((rotulo, indice) => { celulas[indice].dataset.rotulo = rotulo; });
    linha.append(...celulas);
    return linha;
  }

  function renderizarLogs() {
    const lista = document.querySelector("[data-lista-logs]");
    if (!lista) return;
    const termo = document.querySelector("[data-pesquisa-logs]")?.value.trim().toLocaleLowerCase("pt-PT") || "";
    const filtro = document.querySelector("[data-filtro-logs]")?.value || "todos";
    const logs = obterLogs().filter((log) => {
      const correspondeTermo = !termo || `${log.accao} ${log.alvo} ${log.motivo} ${log.administrador}`.toLocaleLowerCase("pt-PT").includes(termo);
      return correspondeTermo && (filtro === "todos" || log.resultado === filtro);
    });
    lista.replaceChildren(...logs.map(criarLinhaLog));
    const total = document.querySelector("[data-total-logs]");
    if (total) total.textContent = `${logs.length} registo${logs.length === 1 ? "" : "s"}`;
  }

  function abrirDialogo(botao) {
    const dialogo = document.querySelector("[data-dialogo-moderacao]");
    if (!dialogo) return;
    accaoPendente = {
      accao: botao.dataset.accaoAdministrativa,
      tipo: botao.dataset.tipoAlvo,
      id: botao.dataset.alvoId
    };
    const rotulos = { ocultar: "Ocultar conteúdo", remover: "Remover conteúdo", restaurar: "Restaurar conteúdo", suspender: "Suspender conta", banir: "Banir conta", reactivar: "Reactivar conta" };
    dialogo.querySelector("[data-dialogo-titulo]").textContent = rotulos[accaoPendente.accao];
    dialogo.querySelector("[data-dialogo-descricao]").textContent = "A decisão ficará registada no histórico de auditoria. Não altera dados privados.";
    dialogo.querySelector("[name='motivo']").value = "";
    dialogo.querySelector("[data-erro-dialogo]").textContent = "";
    dialogo.showModal();
  }

  function aplicarAccao(motivo) {
    const estado = obterEstado();
    const { accao, tipo, id } = accaoPendente;

    if (["projecto", "oportunidade"].includes(tipo)) {
      const conteudo = obterConteudos().find((item) => item.tipo === tipo && String(item.id) === String(id));
      if (!conteudo) throw new Error("O conteúdo seleccionado já não está disponível.");
      const anterior = obterEstadoConteudo(conteudo, estado);
      const novosEstados = { ocultar: "Ocultado", remover: "Removido", restaurar: "Publicado" };
      const novo = novosEstados[accao];
      estado.conteudos[chaveConteudo(conteudo)] = { estado: novo, motivo };
      registarLog(estado, `${accao[0].toUpperCase()}${accao.slice(1)} ${tipo}`, `${conteudo.rotuloTipo} #${id}`, motivo, anterior, novo);
    } else {
      const conta = (window.dadosDemonstracao?.contasSinalizadas || []).find((item) => String(item.id) === String(id));
      const anterior = estado.contas[id]?.estado || conta.estado;
      const novosEstados = { suspender: "Suspensa temporariamente", banir: "Banida", reactivar: "Activa" };
      const novo = novosEstados[accao];
      estado.contas[id] = { estado: novo, motivo };
      registarLog(estado, `${accao[0].toUpperCase()}${accao.slice(1)} conta`, conta.nome, motivo, anterior, novo);
    }

    guardarEstado(estado);
    document.querySelector("[data-dialogo-moderacao]")?.close();
    accaoPendente = null;
    renderizarModeracao();
    renderizarContas();
    renderizarLogs();
    window.ITCTalentHub?.mostrarToast("Acção administrativa registada na auditoria.");
  }

  function configurarDialogo() {
    const dialogo = document.querySelector("[data-dialogo-moderacao]");
    const formulario = document.querySelector("[data-formulario-moderacao]");
    if (!delegacaoConfigurada) {
      document.addEventListener("click", (evento) => {
        const botao = evento.target.closest("[data-accao-administrativa]");
        if (botao) abrirDialogo(botao);
      });
      delegacaoConfigurada = true;
    }
    dialogo?.querySelectorAll("[data-fechar-dialogo]").forEach((botao) => botao.addEventListener("click", () => dialogo.close()));
    formulario?.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const motivo = formulario.elements.motivo.value.trim();
      if (motivo.length < 12) {
        formulario.querySelector("[data-erro-dialogo]").textContent = "Escreve uma justificação com pelo menos 12 caracteres.";
        formulario.elements.motivo.focus();
        return;
      }
      aplicarAccao(motivo);
    });
  }

  function iniciar() {
    renderizarModeracao();
    renderizarContas();
    renderizarLogs();
    configurarDialogo();
    document.querySelector("[data-pesquisa-moderacao]")?.addEventListener("input", renderizarModeracao);
    document.querySelector("[data-pesquisa-contas]")?.addEventListener("input", renderizarContas);
    document.querySelector("[data-pesquisa-logs]")?.addEventListener("input", renderizarLogs);
    document.querySelector("[data-filtro-logs]")?.addEventListener("change", renderizarLogs);
    document.querySelectorAll("[data-filtro-moderacao]").forEach((botao) => botao.addEventListener("click", () => {
      document.querySelectorAll("[data-filtro-moderacao]").forEach((item) => {
        const activo = item === botao;
        item.classList.toggle("activo", activo);
        item.setAttribute("aria-pressed", String(activo));
      });
      renderizarModeracao();
    }));
  }

  document.addEventListener("DOMContentLoaded", iniciar);
  document.addEventListener("vista:pronta", iniciar);
})();
