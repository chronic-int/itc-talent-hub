"use strict";

// Vistas da empresa: vagas próprias, quadro de candidatos, análise da candidatura e pesquisa de talentos.
(function configurarVistasEmpresa() {
  const ui = () => window.ITCPainel;
  const comunidade = () => window.ITCComunidade;

  const NOMES_COLUNAS = ["Enviada", "Análise", "Entrevista", "Resposta"];
  const dataCurta = (valor) => window.ITCTalentHub.formatarData(valor);

  // ---------- Vagas da empresa ----------

  function formularioVaga(sessao) {
    const { el, botao, mensagemErro } = ui();
    const rascunho = ui().estado("nova-vaga", { titulo: "", competencias: "", documentos: [], prazo: "" });
    const formulario = el("form", "caixa formulario-vaga");
    formulario.setAttribute("aria-label", "Publicar nova vaga");
    const campo = (chave, rotulo, tipo = "text") => {
      const entrada = el("input", "campo-painel");
      entrada.type = tipo;
      entrada.value = rascunho[chave];
      entrada.placeholder = rotulo;
      entrada.setAttribute("aria-label", rotulo);
      entrada.addEventListener("input", () => { rascunho[chave] = entrada.value; });
      return entrada;
    };
    const prazo = campo("prazo", "Prazo de candidatura", "date");
    prazo.min = window.ITCHubServicos.dataHojeIso();
    const campos = el("div", "formulario-vaga__campos");
    campos.append(campo("titulo", "Título da nova vaga"), campo("competencias", "Competências, separadas por vírgulas"), prazo);

    const documentos = el("div", "grupo-botoes");
    documentos.setAttribute("role", "group");
    documentos.setAttribute("aria-label", "Documentos pedidos");
    documentos.append(el("span", "texto-suave", "Documentos pedidos:"));
    comunidade().DOCUMENTOS_VAGA.forEach((nome) => {
      if (nome === "CV") {
        documentos.append(botao("CV · sempre", () => {}, { pressionado: true }));
        documentos.lastChild.disabled = true;
        return;
      }
      const escolhido = rascunho.documentos.includes(nome);
      documentos.append(botao(nome, () => {
        rascunho.documentos = escolhido ? rascunho.documentos.filter((item) => item !== nome) : [...rascunho.documentos, nome];
        ui().redesenhar();
      }, { pressionado: escolhido, chave: `doc-vaga-${nome}` }));
    });

    const erro = mensagemErro();
    const publicar = el("button", "botao-painel botao-painel--primario", "Publicar vaga");
    publicar.type = "submit";
    formulario.append(campos, documentos, publicar, erro);
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const resultado = comunidade().publicarVaga(sessao, rascunho);
      if (resultado.sucesso) Object.assign(rascunho, { titulo: "", competencias: "", documentos: [], prazo: "" });
      ui().executar(resultado, { erroEm: erro, sucesso: "Vaga publicada e partilhada no feed." });
    });
    return formulario;
  }

  function vistaVagasEmpresa(sessao) {
    const { botao, linha, lista, caixa } = ui();
    const vagas = comunidade().listarVagasDaEmpresa(sessao);
    const linhas = vagas.map((vaga) => {
      const aberta = (vaga.estado || "Aberta") === "Aberta";
      return linha({
        titulo: vaga.titulo,
        apoio: `${vaga.candidatos} ${vaga.candidatos === 1 ? "candidato" : "candidatos"} · até ${dataCurta(vaga.prazo)} · pede ${(vaga.documentos || ["CV"]).join(", ")}`,
        etiqueta: vaga.oculta ? "Oculta pela administração" : aberta ? "Aberta" : "Fechada",
        tom: vaga.oculta ? "erro" : aberta ? "sucesso" : "",
        aoAbrir: () => ui().irPara("oportunidade", { id: vaga.id }),
        accoes: vaga.oculta ? [] : [botao(aberta ? "Fechar" : "Reabrir", () => ui().executar(comunidade().alternarVagaAberta(sessao, vaga.id), { sucesso: aberta ? "Vaga fechada." : "Vaga reaberta." }), { chave: `abrir-vaga-${vaga.id}` })]
      });
    });
    return [formularioVaga(sessao), caixa("", [lista(linhas, "Ainda não publicaste vagas.")], { classe: "caixa--lista" })];
  }

  // ---------- Análise ----------

  function abrirAnalise(sessao, candidaturaId) {
    const dados = comunidade().abrirAnalise(sessao, candidaturaId);
    if (!dados) {
      window.ITCTalentHub.mostrarToast("Esta candidatura já não está disponível.", "erro");
      return;
    }
    const { el, botao, avatar, etiqueta } = ui();
    const cabeca = el("div", "analise__cabeca");
    const quem = el("span", "analise__quem");
    quem.append(el("h2", "dialogo-painel__titulo", dados.nome), el("span", "texto-suave", dados.vaga));
    const estado = dados.estado === "Seleccionada" ? "Aceite" : dados.estado;
    cabeca.append(avatar(dados, "avatar-painel--grande"), quem, etiqueta(estado));

    const requisitos = el("div", "");
    const tags = el("div", "grupo-etiquetas");
    [...dados.compatibilidade.tem.map((nome) => [nome, true]), ...dados.compatibilidade.falta.map((nome) => [nome, false])]
      .forEach(([nome, tem]) => tags.append(etiqueta(`${tem ? "✓" : "✕"} ${nome}`, tem ? "sucesso" : "erro")));
    requisitos.append(el("strong", "", `Requisitos · ${dados.compatibilidade.percentagem}% compatível`), tags);

    const documentos = el("div", "lista-documentos");
    let aberto = null;
    function desenharDocumentos() {
      documentos.replaceChildren(...dados.documentos.flatMap((documento) => {
        const linha = el("div", "documento");
        const texto = el("span", "documento__texto");
        texto.append(el("strong", "", documento.nome), el("small", "texto-suave", documento.ficheiro));
        const ver = botao(aberto === documento.nome ? "Esconder" : "Ver", () => {
          aberto = aberto === documento.nome ? null : documento.nome;
          desenharDocumentos();
          documentos.querySelector(`[data-chave-foco="ver-${CSS.escape(documento.nome)}"]`)?.focus();
        }, { pressionado: aberto === documento.nome, chave: `ver-${documento.nome}` });
        linha.append(texto, ver);
        if (aberto !== documento.nome) return [linha];
        // Na demonstração o ficheiro não existe: mostra-se só uma folha de exemplo com o nome e o tipo.
        const folha = el("div", "pre-visualizacao");
        const pagina = el("div", "pre-visualizacao__folha");
        pagina.append(el("small", "texto-suave", "Pré-visualização simulada"), el("strong", "pre-visualizacao__titulo", documento.nome), el("strong", "", dados.nome),
          el("span", "texto-suave", `${documento.ficheiro} · anexado a ${dataCurta(documento.anexadoEm)}`));
        folha.append(pagina);
        return [linha, folha];
      }));
      if (!dados.documentos.length) documentos.append(el("p", "texto-suave", "Esta candidatura não tem documentos."));
    }
    desenharDocumentos();

    const bloco = (titulo, texto) => {
      const elemento = el("div", "analise__bloco");
      elemento.append(el("strong", "", titulo), el("p", "", texto));
      return elemento;
    };
    const nota = el("textarea", "campo-painel");
    nota.rows = 2;
    nota.maxLength = 1000;
    nota.value = dados.notaPrivada;
    nota.placeholder = "Nota privada da empresa (o candidato não vê)";
    nota.setAttribute("aria-label", "Nota privada");
    nota.addEventListener("change", () => comunidade().guardarNotaPrivada(sessao, dados.id, nota.value));

    const decidir = (decisao, mensagem) => () => {
      comunidade().guardarNotaPrivada(sessao, dados.id, nota.value);
      if (ui().executar(comunidade().decidirCandidatura(sessao, dados.id, decisao), { sucesso: mensagem })) dialogo.fechar();
    };
    const accoes = el("div", "dialogo-painel__accoes");
    accoes.append(
      botao("Ver perfil completo", () => {
        comunidade().guardarNotaPrivada(sessao, dados.id, nota.value);
        ui().fecharDialogo();
        ui().verPerfil("talento", dados.talentoId);
      }),
      el("span", "espacador"),
      botao("Não seleccionar", decidir("recusar", `${dados.nome}: candidatura não seleccionada.`)),
      botao("Chamar para entrevista", decidir("entrevista", `${dados.nome} chamado para entrevista.`)),
      botao("Aceitar", decidir("aceitar", `Candidatura de ${dados.nome} aceite.`), { variante: "primario" })
    );

    const dialogo = ui().abrirDialogo({
      titulo: "Análise da candidatura",
      largura: "largo",
      aoFechar: () => comunidade().guardarNotaPrivada(sessao, dados.id, nota.value),
      conteudo: [cabeca, requisitos, el("strong", "", "Documentos"), documentos, bloco("Mensagem", dados.mensagem), bloco("Projecto destacado", dados.projecto), nota, accoes]
    });
  }

  // ---------- Quadro ----------

  function vistaQuadro(sessao) {
    const { el, botao, avatar, etiqueta } = ui();
    const cartoes = comunidade().listarQuadro(sessao);
    // No telemóvel vê-se uma etapa de cada vez: muda-se com as etapas do topo ou deslizando para o lado.
    const movel = ui().ecraMovel();
    const estadoQuadro = ui().estado("quadro", { etapa: 0 });
    const quadro = el("div", movel ? "quadro quadro--movel" : "quadro");
    quadro.setAttribute("aria-label", "Candidaturas por etapa");
    const mover = (id, coluna, nome) => {
      if (coluna < 0 || coluna >= NOMES_COLUNAS.length) return;
      ui().executar(comunidade().moverCandidatura(sessao, id, coluna), { sucesso: `${nome} passou para ${NOMES_COLUNAS[coluna]}.` });
    };

    NOMES_COLUNAS.forEach((nomeColuna, indice) => {
      const itens = cartoes.filter((cartao) => cartao.coluna === indice);
      const coluna = el("section", "quadro__coluna");
      coluna.setAttribute("aria-label", `${nomeColuna}: ${itens.length}`);
      const cabeca = el("header", "quadro__cabeca");
      cabeca.append(el("h2", "", nomeColuna), el("span", "", itens.length));
      coluna.append(cabeca);
      coluna.addEventListener("dragover", (evento) => {
        evento.preventDefault();
        coluna.classList.add("quadro__coluna--alvo");
      });
      coluna.addEventListener("dragleave", () => coluna.classList.remove("quadro__coluna--alvo"));
      coluna.addEventListener("drop", (evento) => {
        evento.preventDefault();
        coluna.classList.remove("quadro__coluna--alvo");
        const id = Number(evento.dataTransfer.getData("text/plain"));
        const cartao = cartoes.find((item) => item.id === id);
        if (cartao && cartao.coluna !== indice) mover(id, indice, cartao.nome);
      });

      itens.forEach((cartao) => {
        const artigo = el("article", "caixa cartao-candidato");
        artigo.draggable = !movel;
        artigo.dataset.pesquisavel = "true";
        artigo.addEventListener("dragstart", (evento) => {
          evento.dataTransfer.setData("text/plain", String(cartao.id));
          evento.dataTransfer.effectAllowed = "move";
          artigo.classList.add("cartao-candidato--a-mover");
        });
        artigo.addEventListener("dragend", () => artigo.classList.remove("cartao-candidato--a-mover"));
        const topo = el("div", "cartao-candidato__topo");
        const texto = el("span", "linha-lista__texto");
        texto.append(el("strong", "", cartao.nome), el("small", "", cartao.vaga));
        topo.append(avatar(cartao), texto);
        const decisao = cartao.estado === "Seleccionada" ? ["Aceite", "sucesso"] : cartao.estado === "Não seleccionada" ? ["Não seleccionada", "erro"] : null;
        const accoes = el("div", "grupo-botoes");
        accoes.append(botao("Analisar", () => abrirAnalise(sessao, cartao.id), { variante: "primario", chave: `analisar-${cartao.id}` }), botao("Perfil", () => ui().verPerfil("talento", cartao.talentoId)));
        const rodape = el("div", "cartao-candidato__rodape");
        const recuar = botao("‹", () => mover(cartao.id, indice - 1, cartao.nome), { rotuloAcessivel: `Recuar ${cartao.nome} para ${NOMES_COLUNAS[indice - 1] || ""}`, chave: `recuar-${cartao.id}` });
        const avancar = botao("›", () => mover(cartao.id, indice + 1, cartao.nome), { rotuloAcessivel: `Avançar ${cartao.nome} para ${NOMES_COLUNAS[indice + 1] || ""}`, chave: `avancar-${cartao.id}` });
        recuar.disabled = indice === 0;
        avancar.disabled = indice === NOMES_COLUNAS.length - 1;
        if (movel) {
          recuar.textContent = `‹ ${NOMES_COLUNAS[indice - 1] || ""}`;
          avancar.textContent = `Passar a ${NOMES_COLUNAS[indice + 1] || ""} ›`;
          avancar.removeAttribute("aria-label");
          recuar.hidden = indice === 0;
          avancar.hidden = indice === NOMES_COLUNAS.length - 1;
          const etiquetas = el("div", "grupo-etiquetas");
          etiquetas.append(etiqueta(`${cartao.compatibilidade}% compatível`), ...(decisao ? [etiqueta(decisao[0], decisao[1])] : []));
          const mudar = el("div", "cartao-candidato__mudar");
          mudar.append(recuar, avancar);
          artigo.append(topo, accoes, etiquetas, mudar);
        } else {
          rodape.append(etiqueta(`${cartao.compatibilidade}%`), ...(decisao ? [etiqueta(decisao[0], decisao[1])] : []), el("span", "espacador"), recuar, avancar);
          artigo.append(topo, accoes, rodape);
        }
        coluna.append(artigo);
      });
      if (!itens.length) coluna.append(el("p", "quadro__vazio", "Sem candidaturas."));
      quadro.append(coluna);
    });
    return movel ? quadroMovel(quadro, cartoes, estadoQuadro) : quadro;
  }

  function quadroMovel(quadro, cartoes, estadoQuadro) {
    const { el } = ui();
    const etapas = el("div", "etapas-quadro");
    etapas.setAttribute("role", "group");
    etapas.setAttribute("aria-label", "Etapas das candidaturas");
    const botoes = NOMES_COLUNAS.map((nome, indice) => {
      const botao = el("button", "etapas-quadro__etapa");
      botao.type = "button";
      botao.dataset.chaveFoco = `etapa-${indice}`;
      const total = cartoes.filter((cartao) => cartao.coluna === indice).length;
      botao.append(el("span", "etapas-quadro__numero", total), el("span", "", nome));
      botao.setAttribute("aria-label", `${nome}: ${total}`);
      botao.addEventListener("click", () => irParaEtapa(indice, true));
      etapas.append(botao);
      return botao;
    });
    const colunas = [...quadro.children];

    function marcar(indice) {
      estadoQuadro.etapa = indice;
      botoes.forEach((botao, posicao) => botao.setAttribute("aria-pressed", String(posicao === indice)));
      colunas.forEach((coluna, posicao) => { coluna.inert = posicao !== indice; });
    }

    // Enquanto o quadro desliza até à etapa escolhida, as posições intermédias não mudam a etapa activa.
    let destino = null;
    let fimDestino = null;
    function irParaEtapa(indice, animar) {
      marcar(indice);
      destino = indice;
      window.clearTimeout(fimDestino);
      fimDestino = window.setTimeout(() => { destino = null; }, 1000);
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      quadro.scrollTo({ left: indice * quadro.clientWidth, behavior: animar && !reduzido ? "smooth" : "auto" });
    }

    // Ao deslizar com o dedo, a etapa activa acompanha a coluna que ficou no ecrã.
    let espera = null;
    quadro.addEventListener("scroll", () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => {
        const indice = Math.round(quadro.scrollLeft / Math.max(1, quadro.clientWidth));
        if (destino !== null) {
          if (indice === destino) destino = null;
          return;
        }
        if (indice !== estadoQuadro.etapa) marcar(indice);
      }, 80);
    });
    marcar(estadoQuadro.etapa);
    window.requestAnimationFrame(() => irParaEtapa(estadoQuadro.etapa, false));
    return [etapas, quadro];
  }

  // ---------- Talentos ----------

  function vistaTalentos(sessao) {
    const { el, botao, botaoTexto, avatar, etiqueta } = ui();
    const estadoTalentos = ui().estado("talentos", { filtro: "Todos" });
    const todos = comunidade().listarTalentosParaEmpresa(sessao);
    const visiveis = todos.filter((talento) => {
      if (estadoTalentos.filtro === "Todos") return true;
      if (estadoTalentos.filtro === "Guardados") return talento.guardado;
      return talento.competencias.some((nome) => nome.toLocaleLowerCase("pt-PT").startsWith(estadoTalentos.filtro.toLocaleLowerCase("pt-PT")));
    });
    const filtros = ui().filtros(["Todos", "Guardados", "Python", "JavaScript", "HTML", "Linux"], estadoTalentos.filtro, (nome) => { estadoTalentos.filtro = nome; ui().redesenhar(); }, "Filtrar talentos");
    if (!visiveis.length) return [filtros, el("p", "caixa caixa__vazio", "Nenhum talento com este filtro.")];

    const grelha = el("div", "grelha-cartoes");
    visiveis.forEach((talento) => {
      const ver = () => ui().verPerfil("talento", talento.id);
      const artigo = el("article", "caixa cartao-talento");
      artigo.dataset.pesquisavel = "true";
      const capa = el("div", "cartao-talento__capa");
      if (talento.banner) {
        const imagem = document.createElement("img");
        imagem.src = talento.banner;
        imagem.alt = "";
        capa.append(imagem);
      }
      const corpo = el("div", "cartao-talento__corpo");
      const tags = el("div", "grupo-etiquetas");
      talento.competencias.slice(0, 4).forEach((nome) => tags.append(etiqueta(nome)));
      const projecto = el("p", "cartao-talento__projecto");
      projecto.append(document.createTextNode("Projecto: "), el("strong", "", talento.projecto));
      const accoes = el("div", "grupo-botoes");
      const verPerfil = botao("Ver perfil", ver, { variante: "primario" });
      verPerfil.classList.add("botao-painel--cheio");
      accoes.append(verPerfil, botao(talento.guardado ? "★ Guardado" : "☆ Guardar", () => ui().executar(comunidade().alternarTalentoGuardado(sessao, talento.id)), { pressionado: talento.guardado, chave: `guardar-talento-${talento.id}` }));
      corpo.append(avatar(talento, "avatar-painel--cartao"), botaoTexto(talento.nome, ver, "cartao-talento__nome"), el("small", "texto-suave", talento.titulo), tags, projecto,
        el("p", talento.melhor ? "cartao-talento__compat" : "cartao-talento__compat cartao-talento__compat--sem", talento.melhor ? `${talento.melhor.percentagem}% para «${talento.melhor.titulo}»` : "Sem correspondência nas vagas abertas"), accoes);
      artigo.append(capa, corpo);
      grelha.append(artigo);
    });
    return [filtros, grelha];
  }

  ui().registarVista("vagas-empresa", vistaVagasEmpresa);
  ui().registarVista("quadro", vistaQuadro);
  ui().registarVista("talentos", vistaTalentos);
})();
