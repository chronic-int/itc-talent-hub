"use strict";

// Vistas do talento: vagas com compatibilidade, candidatura com documentos e percurso das candidaturas.
(function configurarVistasTalento() {
  const ui = () => window.ITCPainel;
  const comunidade = () => window.ITCComunidade;
  const hub = () => window.ITCHubServicos;

  const ACEITAR_DOCUMENTOS = ".pdf,.doc,.docx,image/png,image/jpeg,image/webp";
  const TAMANHO_MAXIMO_DOCUMENTO = 5 * 1024 * 1024;
  const PASSOS = ["Enviada", "Análise", "Entrevista", "Resposta"];

  const sessaoActual = () => window.ITCSessaoDemo?.obterSessao();
  const dataCurta = (valor) => window.ITCTalentHub.formatarData(valor);

  // ---------- Candidatura ----------

  // Só o nome e o tipo do ficheiro seguem para a base local; o conteúdo nunca é lido nem guardado.
  function abrirCandidatura(oportunidadeId) {
    const sessao = sessaoActual();
    if (sessao?.tipo !== "talento") return;
    const vaga = comunidade().listarVagasParaTalento(sessao).find((item) => item.id === Number(oportunidadeId));
    if (!vaga) {
      window.ITCTalentHub.mostrarToast("Esta vaga já não aceita candidaturas.", "erro");
      return;
    }
    if (vaga.candidatada) {
      window.ITCTalentHub.mostrarToast("Já te candidataste a esta vaga.");
      return;
    }

    const { el, botao, campoFicheiro, mensagemErro, mostrarErro } = ui();
    const anexos = {};
    const projectos = hub().listarProjectosDoTalento(sessao.perfilId);
    let projectoId = projectos[0]?.id || null;
    const erro = mensagemErro();

    const cabeca = el("div", "");
    cabeca.append(el("h2", "dialogo-painel__titulo", `Candidatar a ${vaga.titulo}`),
      el("p", "texto-suave", `${vaga.empresa} · até ${dataCurta(vaga.prazo)} · ${vaga.competencias.join(", ")}`));

    const documentos = el("div", "lista-documentos");
    function desenharDocumentos(chaveFoco) {
      documentos.replaceChildren(...(vaga.documentos || ["CV"]).map((nome) => {
        const anexo = anexos[nome];
        const linha = el("div", "documento");
        const texto = el("span", "documento__texto");
        const estado = el("small", anexo ? "documento__estado documento__estado--ok" : "documento__estado", anexo ? `✓ ${anexo.ficheiro}` : "Obrigatório · PDF, Word ou imagem");
        texto.append(el("strong", "", nome), estado);
        linha.append(texto, campoFicheiro("Anexar", {
          aceitar: ACEITAR_DOCUMENTOS,
          aoEscolher: ([ficheiro]) => {
            if (!comunidade().TIPOS_DOCUMENTO.includes(ficheiro.type)) {
              mostrarErro(erro, `${nome}: usa um PDF, um Word ou uma imagem.`);
              return;
            }
            if (ficheiro.size > TAMANHO_MAXIMO_DOCUMENTO) {
              mostrarErro(erro, `${nome}: o ficheiro tem de ter no máximo 5 MB.`);
              return;
            }
            anexos[nome] = { ficheiro: ficheiro.name.slice(0, 120), tipo: ficheiro.type };
            mostrarErro(erro, "");
            desenharDocumentos(`exemplo-${nome}`);
          }
        }), botao("Usar exemplo", () => {
          anexos[nome] = { ficheiro: `exemplo-${nome.toLocaleLowerCase("pt-PT").replace(/\s+/g, "-")}.pdf`, tipo: "application/pdf" };
          mostrarErro(erro, "");
          desenharDocumentos(`exemplo-${nome}`);
        }, { variante: "fantasma", chave: `exemplo-${nome}` }));
        return linha;
      }));
      if (chaveFoco) documentos.querySelector(`[data-chave-foco="${CSS.escape(chaveFoco)}"]`)?.focus();
    }
    desenharDocumentos();

    const mensagem = el("textarea", "campo-painel");
    mensagem.rows = 3;
    mensagem.maxLength = 1500;
    mensagem.placeholder = "Porque és a pessoa certa para esta vaga?";
    mensagem.setAttribute("aria-label", "Mensagem de motivação");

    const escolhaProjecto = el("div", "grupo-botoes");
    escolhaProjecto.setAttribute("role", "group");
    escolhaProjecto.setAttribute("aria-label", "Projecto a destacar");
    function desenharProjectos() {
      const opcoes = [...projectos.map((projecto) => [projecto.id, projecto.titulo]), [null, "Nenhum"]];
      escolhaProjecto.replaceChildren(el("span", "texto-suave", "Projecto a destacar:"), ...opcoes.map(([id, titulo]) => botao(titulo, () => {
        projectoId = id;
        desenharProjectos();
        escolhaProjecto.querySelector("[aria-pressed='true']")?.focus();
      }, { pressionado: projectoId === id })));
    }
    desenharProjectos();

    const accoes = el("div", "dialogo-painel__accoes");
    const dialogo = ui().abrirDialogo({
      titulo: "Candidatura",
      conteudo: [cabeca, el("strong", "", "Documentos pedidos"), documentos, mensagem, escolhaProjecto,
        el("small", "texto-suave", "Ao enviar, a empresa vê o teu perfil e estes documentos."), erro, accoes],
      temAlteracoes: () => Object.keys(anexos).length > 0
    });
    accoes.append(botao("Cancelar", () => dialogo.fechar()), botao("Enviar candidatura", () => {
      const resultado = comunidade().submeterCandidatura(sessao, vaga.id, { mensagem: mensagem.value, documentos: anexos, projectoId });
      if (ui().executar(resultado, { erroEm: erro, sucesso: `Candidatura a «${vaga.titulo}» enviada.` })) dialogo.fechar();
    }, { variante: "primario" }));
  }

  // ---------- Vagas ----------

  function vistaVagas(sessao) {
    const { el, botao, botaoTexto, linha, lista, caixa } = ui();
    const vagas = comunidade().listarVagasParaTalento(sessao);
    const linhas = vagas.map((vaga) => {
      const apoio = `${vaga.empresa} · até ${dataCurta(vaga.prazo)} · ${vaga.falta.length ? `falta-te ${vaga.falta.join(", ")}` : "tens tudo"}`;
      return linha({
        titulo: vaga.titulo,
        apoio,
        etiqueta: `${vaga.percentagem}% compatível`,
        tom: vaga.percentagem >= 80 ? "sucesso" : vaga.percentagem < 50 ? "aviso" : "",
        aoAbrir: () => ui().irPara("oportunidade", { id: vaga.id }),
        accoes: [
          botao(vaga.guardada ? "★ Guardada" : "☆ Guardar", () => ui().executar(hub().alternarFavorito(sessao, vaga.id)), { pressionado: vaga.guardada, chave: `guardar-vaga-${vaga.id}` }),
          vaga.candidatada
            ? botao("Candidatura enviada", () => ui().irPara("candidaturas"), { chave: `candidatar-vaga-${vaga.id}` })
            : botao("Candidatar", () => abrirCandidatura(vaga.id), { variante: "primario", chave: `candidatar-vaga-${vaga.id}` })
        ]
      });
    });
    const nota = el("p", "texto-suave nota-vista");
    nota.append(document.createTextNode("A compatibilidade compara as competências do teu perfil com as pedidas pela vaga. "),
      botaoTexto("Actualizar competências", () => ui().irPara("perfil")));
    return [caixa("", [lista(linhas, "Não há vagas abertas neste momento.")], { classe: "caixa--lista" }), nota];
  }

  // ---------- Candidaturas ----------

  function passos(etapa, estado) {
    const { el } = ui();
    const contentor = el("span", "passos");
    contentor.setAttribute("aria-label", `Etapa ${etapa + 1} de ${PASSOS.length}: ${estado}`);
    contentor.setAttribute("role", "img");
    PASSOS.forEach((nome, indice) => contentor.append(el("span", `passos__item${indice <= etapa ? " passos__item--feito" : ""}`, nome)));
    return contentor;
  }

  function tomDoEstado(estado) {
    if (estado === "Seleccionada") return "sucesso";
    if (estado === "Não seleccionada") return "erro";
    if (estado === "Entrevista") return "aviso";
    return "";
  }

  function vistaCandidaturas(sessao) {
    const { linha, lista, caixa, botao } = ui();
    const candidaturas = comunidade().listarCandidaturasDoTalento(sessao);
    const linhas = candidaturas.map((item) => linha({
      titulo: item.titulo,
      apoio: item.empresa,
      extra: passos(item.etapa, item.estado),
      etiqueta: item.estado === "Seleccionada" ? "Aceite" : item.estado,
      tom: tomDoEstado(item.estado),
      aoAbrir: () => ui().irPara("oportunidade", { id: item.oportunidadeId }),
      accoes: item.podeRetirar ? [botao("Retirar", () => ui().confirmar({
        titulo: "Retirar a candidatura?",
        texto: `${item.empresa} deixa de ver os teus documentos para «${item.titulo}». Podes voltar a candidatar-te enquanto a vaga estiver aberta.`,
        rotulo: "Retirar",
        sucesso: "Candidatura retirada.",
        aoConfirmar: () => comunidade().retirarCandidatura(sessao, item.id)
      }), { chave: `retirar-candidatura-${item.id}`, rotuloAcessivel: `Retirar a candidatura a ${item.titulo}` })] : []
    }));
    return caixa("", [lista(linhas, "Ainda não tens candidaturas. Começa pelas vagas.")], { classe: "caixa--lista" });
  }

  ui().registarVista("vagas", vistaVagas);
  ui().registarVista("candidaturas", vistaCandidaturas);

  window.ITCCandidatura = { abrir: abrirCandidatura };
})();
