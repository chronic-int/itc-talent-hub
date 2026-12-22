"use strict";

// Vistas partilhadas pelos três perfis: feed, perfis e galeria de projectos do talento.
(function configurarVistasComunidade() {
  const ui = () => window.ITCPainel;
  const comunidade = () => window.ITCComunidade;
  const hub = () => window.ITCHubServicos;

  const AREA_FEED = { talento: "dashboard", empresa: "empresa-dashboard", administrador: "feed" };
  const FILTROS_FEED = ["Tudo", "Projectos", "Vagas", "Eventos", "Guardados"];
  const COMPETENCIAS_PERFIL_COMPLETO = 5;
  const CATALOGO_COMPETENCIAS = Object.freeze(["HTML", "CSS", "JavaScript", "PHP", "Python", "Java", "C#", "MySQL", "Git", "UI/UX", "Figma", "Linux", "Redes", "Excel"]);

  function formatarDia(valor) {
    const data = new Date(`${valor}T12:00:00`);
    if (Number.isNaN(data.getTime())) return valor;
    return data.toLocaleDateString("pt-PT", { day: "numeric", month: "short" }).replace(".", "");
  }

  function compositor() {
    return ui().estado("compositor", { texto: "", tipo: "Projecto", extra: "", fotos: [], op1: "", op2: "", evNome: "", evData: "", projectoId: null, oportunidadeId: null, erro: "" });
  }

  function limparCompositor() {
    Object.assign(compositor(), { texto: "", tipo: "Projecto", extra: "", fotos: [], op1: "", op2: "", evNome: "", evData: "", projectoId: null, oportunidadeId: null, erro: "" });
  }

  // Leva um projecto para o compositor do feed, já com o texto e o anexo preenchidos.
  function partilharNoFeed(sessao, projecto) {
    limparCompositor();
    Object.assign(compositor(), { texto: `Vejam o meu projecto ${projecto.titulo}: ${projecto.resumo || ""}`.trim(), tipo: "Projecto", extra: "projecto", projectoId: projecto.id });
    ui().fecharDialogo();
    ui().irPara(AREA_FEED[sessao.tipo]);
  }

  function campoTexto(valor, rotulo, aoMudar, { tipo = "text", linhas, classe = "" } = {}) {
    const campo = document.createElement(linhas ? "textarea" : "input");
    if (linhas) campo.rows = linhas;
    else campo.type = tipo;
    campo.className = `campo-painel ${classe}`.trim();
    campo.value = valor || "";
    campo.setAttribute("aria-label", rotulo);
    campo.placeholder = rotulo;
    campo.addEventListener("input", () => aoMudar(campo.value));
    return campo;
  }

  // ---------- Compositor ----------

  function desenharCompositor(sessao) {
    const { el, botao, avatar, campoFicheiro, mostrarErro, mensagemErro } = ui();
    const rascunho = compositor();
    const autor = comunidade().autorDaSessao(sessao);
    const eu = comunidade().obterPerfil(sessao, autor.autorTipo, autor.autorId) || { iniciais: sessao.iniciais };
    const caixa = el("section", "caixa compositor");
    caixa.setAttribute("aria-label", "Nova publicação");

    const topo = el("div", "compositor__topo");
    topo.append(avatar(eu), campoTexto(rascunho.texto, "Partilha um projecto, uma conquista ou uma dúvida…", (valor) => { rascunho.texto = valor; }, { linhas: 2 }));

    const tipos = ["Projecto", "Conquista", "Pergunta", ...(sessao.tipo === "empresa" ? ["Vaga"] : [])];
    const linhaTipos = el("div", "grupo-botoes");
    linhaTipos.setAttribute("role", "group");
    linhaTipos.setAttribute("aria-label", "Tipo de publicação");
    tipos.forEach((tipo) => linhaTipos.append(botao(tipo, () => { rascunho.tipo = tipo; ui().redesenhar(); }, { pressionado: rascunho.tipo === tipo, chave: `tipo-${tipo}` })));
    caixa.append(topo, linhaTipos);

    if (rascunho.fotos.length) {
      const previas = el("div", "compositor__previas");
      rascunho.fotos.forEach((foto, indice) => {
        const imagem = document.createElement("img");
        imagem.src = foto;
        imagem.alt = `Imagem ${indice + 1} a publicar`;
        previas.append(imagem);
      });
      previas.append(botao("Remover imagens", () => { rascunho.fotos = []; ui().redesenhar(); }, { variante: "fantasma" }));
      caixa.append(previas);
    }

    if (rascunho.tipo === "Vaga") {
      const abertas = comunidade().listarVagasDaEmpresa(sessao).filter((vaga) => (vaga.estado || "Aberta") === "Aberta" && !vaga.oculta);
      if (!abertas.some((vaga) => vaga.id === rascunho.oportunidadeId)) rascunho.oportunidadeId = abertas[0]?.id || null;
      const linha = el("div", "grupo-botoes");
      linha.append(el("span", "texto-suave", abertas.length ? "Vaga anexada:" : "Não tens vagas abertas para anexar."));
      abertas.forEach((vaga) => linha.append(botao(vaga.titulo, () => { rascunho.oportunidadeId = vaga.id; ui().redesenhar(); }, { pressionado: rascunho.oportunidadeId === vaga.id, chave: `vaga-anexo-${vaga.id}` })));
      caixa.append(linha);
    }
    if (rascunho.extra === "sondagem") {
      const linha = el("div", "compositor__campos");
      linha.append(campoTexto(rascunho.op1, "Opção 1", (valor) => { rascunho.op1 = valor; }), campoTexto(rascunho.op2, "Opção 2", (valor) => { rascunho.op2 = valor; }));
      caixa.append(linha);
    }
    if (rascunho.extra === "evento") {
      const linha = el("div", "compositor__campos");
      linha.append(campoTexto(rascunho.evNome, "Nome do evento", (valor) => { rascunho.evNome = valor; }), campoTexto(rascunho.evData, "Data do evento", (valor) => { rascunho.evData = valor; }, { tipo: "date" }));
      caixa.append(linha);
    }
    if (rascunho.extra === "projecto") {
      const meus = hub().listarProjectosDoTalento(sessao.perfilId);
      if (!meus.some((projecto) => projecto.id === rascunho.projectoId)) rascunho.projectoId = meus[0]?.id || null;
      const linha = el("div", "grupo-botoes");
      linha.append(el("span", "texto-suave", "Projecto anexado:"));
      meus.forEach((projecto) => linha.append(botao(projecto.titulo, () => { rascunho.projectoId = projecto.id; ui().redesenhar(); }, { pressionado: rascunho.projectoId === projecto.id, chave: `proj-anexo-${projecto.id}` })));
      caixa.append(linha);
    }

    const erro = mensagemErro();
    const barra = el("div", "compositor__barra");
    barra.append(campoFicheiro("Imagens", {
      aceitar: "image/png,image/jpeg,image/webp",
      multiplo: true,
      aoEscolher: async (ficheiros) => {
        const livres = comunidade().MAXIMO_FOTOS - rascunho.fotos.length;
        if (livres <= 0) {
          mostrarErro(erro, `Podes juntar até ${comunidade().MAXIMO_FOTOS} imagens.`);
          return;
        }
        try {
          const lidas = await Promise.all(ficheiros.slice(0, livres).map((ficheiro) => ui().lerImagem(ficheiro, 1000)));
          rascunho.fotos.push(...lidas);
          rascunho.erro = ficheiros.length > livres ? `Só ficaram ${livres} imagens: o máximo é ${comunidade().MAXIMO_FOTOS}.` : "";
          ui().redesenhar();
        } catch (falha) {
          mostrarErro(erro, falha.message);
        }
      }
    }));
    const extras = [["sondagem", "Sondagem"], ["evento", "Evento"], ...(sessao.tipo === "talento" ? [["projecto", "Anexar projecto"]] : [])];
    extras.forEach(([chave, rotulo]) => barra.append(botao(rotulo, () => { rascunho.extra = rascunho.extra === chave ? "" : chave; rascunho.erro = ""; ui().redesenhar(); }, { pressionado: rascunho.extra === chave, chave: `extra-${chave}` })));
    barra.append(el("span", "espacador"), botao("Publicar", () => {
      const resultado = comunidade().publicar(sessao, {
        tipo: rascunho.tipo, texto: rascunho.texto, fotos: rascunho.fotos, extra: rascunho.extra, opcoes: [rascunho.op1, rascunho.op2],
        evento: { nome: rascunho.evNome, data: rascunho.evData }, projectoId: rascunho.projectoId, oportunidadeId: rascunho.oportunidadeId
      });
      if (!resultado.sucesso) {
        rascunho.erro = resultado.erro;
        ui().redesenhar();
        return;
      }
      limparCompositor();
      ui().estado("feed", { filtro: "Tudo" }).filtro = "Tudo";
      ui().executar(resultado, { sucesso: "Publicado no feed." });
    }, { variante: "primario", chave: "publicar" }));
    caixa.append(barra, erro);
    if (rascunho.erro) ui().mostrarErro(erro, rascunho.erro);
    return caixa;
  }

  // ---------- Publicação ----------

  function desenharPublicacao(sessao, publicacao) {
    const { el, botao, botaoTexto, avatar, etiqueta } = ui();
    const estadoFeed = ui().estado("feed", { filtro: "Tudo", abertos: new Set(), comentario: "" });
    estadoFeed.abertos = estadoFeed.abertos || new Set();
    const artigo = el("article", "caixa publicacao");
    artigo.dataset.pesquisavel = "true";
    const id = publicacao.id;
    const accao = (funcao, sucesso) => () => ui().executar(funcao(sessao, id), { sucesso });

    const cabeca = el("header", "publicacao__cabeca");
    const verAutor = () => ui().verPerfil(publicacao.autor.tipo, publicacao.autor.id);
    const botaoAvatar = el("button", "publicacao__avatar");
    botaoAvatar.type = "button";
    botaoAvatar.setAttribute("aria-label", `Ver perfil de ${publicacao.autor.nome}`);
    botaoAvatar.append(avatar(publicacao.autor));
    botaoAvatar.addEventListener("click", verAutor);
    const quem = el("span", "publicacao__quem");
    quem.append(botaoTexto(publicacao.autor.nome, verAutor, "publicacao__nome"), el("small", "", `${publicacao.autor.papel} · ${publicacao.quando}`));
    cabeca.append(botaoAvatar, quem, etiqueta(publicacao.tipo));
    artigo.append(cabeca);

    if (publicacao.texto) artigo.append(el("p", "publicacao__texto", publicacao.texto));
    if (publicacao.fotos.length) {
      const fotos = el("div", "publicacao__fotos");
      publicacao.fotos.forEach((foto) => {
        const imagem = document.createElement("img");
        imagem.src = foto;
        imagem.alt = `Imagem publicada por ${publicacao.autor.nome}`;
        imagem.loading = "lazy";
        fotos.append(imagem);
      });
      artigo.append(fotos);
    }
    if (publicacao.ilustracao) artigo.append(ui().ilustracao(publicacao.ilustracao));

    if (publicacao.sondagem) {
      const sondagem = el("div", "sondagem");
      publicacao.sondagem.opcoes.forEach((opcao, indice) => {
        const escolhida = publicacao.sondagem.meuVoto === indice;
        const opcaoBotao = botao("", () => ui().executar(comunidade().votar(sessao, id, indice)), { pressionado: escolhida, chave: `voto-${id}-${indice}` });
        opcaoBotao.classList.add("sondagem__opcao");
        opcaoBotao.style.setProperty("--percentagem", `${opcao.percentagem}%`);
        opcaoBotao.append(el("span", "", `${escolhida ? "✓ " : ""}${opcao.texto}`), el("strong", "", `${opcao.percentagem}%`));
        sondagem.append(opcaoBotao);
      });
      sondagem.append(el("small", "texto-suave", `${publicacao.sondagem.total} votos`));
      artigo.append(sondagem);
    }
    if (publicacao.evento) {
      const anexo = el("div", "anexo-publicacao");
      anexo.append(el("span", "anexo-publicacao__data", formatarDia(publicacao.evento.data)));
      const texto = el("span", "anexo-publicacao__texto");
      texto.append(el("strong", "", publicacao.evento.nome), el("small", "", `${publicacao.evento.participantes} ${publicacao.evento.participantes === 1 ? "participante" : "participantes"}`));
      anexo.append(texto, botao(publicacao.evento.vou ? "✓ Vou participar" : "Participar", accao(comunidade().alternarParticipacao), { pressionado: publicacao.evento.vou, chave: `evento-${id}` }));
      artigo.append(anexo);
    }
    if (publicacao.vaga) {
      const vaga = publicacao.vaga;
      const anexo = el("div", "anexo-publicacao");
      const texto = el("span", "anexo-publicacao__texto");
      texto.append(el("strong", "", vaga.titulo), el("small", "", `Pede: ${vaga.documentos.join(", ")} · até ${window.ITCTalentHub.formatarData(vaga.prazo)}`));
      anexo.append(texto);
      if (sessao.tipo === "talento" && vaga.aberta) {
        anexo.append(vaga.candidatada
          ? botao("✓ Candidatura enviada", () => ui().irPara("candidaturas"))
          : botao("Candidatar", () => window.ITCCandidatura?.abrir(vaga.id), { variante: "primario", chave: `candidatar-${id}` }));
      } else if (vaga.dona) {
        anexo.append(botao("Ver candidatos", () => ui().irPara("candidatos")));
      } else if (!vaga.aberta) {
        anexo.append(etiqueta("Fechada"));
      }
      artigo.append(anexo);
    }
    if (publicacao.projecto) {
      const anexo = el("div", "anexo-publicacao");
      const texto = el("span", "anexo-publicacao__texto");
      texto.append(el("strong", "", publicacao.projecto.titulo), el("small", "", "Projecto no portfólio"));
      anexo.append(texto, etiqueta(publicacao.projecto.tecnologias.slice(0, 3).join(" · ")));
      artigo.append(anexo);
    }

    const aberto = estadoFeed.abertos.has(id);
    // A animação corre só depois de um toque em «gostar», não sempre que o feed se redesenha.
    const botaoGosto = botao(`${publicacao.gostei ? "♥" : "♡"} ${publicacao.gostos}`, () => {
      estadoFeed.gostoAnimado = publicacao.gostei ? null : id;
      accao(comunidade().alternarGosto)();
    }, { variante: "fantasma", pressionado: publicacao.gostei, rotuloAcessivel: `Gostar · ${publicacao.gostos}`, chave: `gosto-${id}` });
    if (estadoFeed.gostoAnimado === id && publicacao.gostei) {
      botaoGosto.classList.add("botao-gosto--animado");
      estadoFeed.gostoAnimado = null;
    }
    const accoes = el("div", "publicacao__accoes");
    accoes.append(
      botaoGosto,
      botao(`Comentar · ${publicacao.comentarios.length}`, () => {
        if (aberto) estadoFeed.abertos.delete(id);
        else estadoFeed.abertos.add(id);
        ui().redesenhar();
      }, { variante: "fantasma", chave: `comentar-${id}` }),
      botao(publicacao.guardada ? "★ Guardado" : "☆ Guardar", accao(comunidade().alternarGuardada), { variante: "fantasma", pressionado: publicacao.guardada, chave: `guardar-${id}` })
    );
    if (publicacao.minha) {
      accoes.append(botao("Apagar", () => {
        if (window.confirm("Apagar esta publicação? Não se pode desfazer.")) ui().executar(comunidade().apagarPublicacao(sessao, id), { sucesso: "Publicação apagada." });
      }, { variante: "fantasma" }));
    } else if (sessao.tipo !== "administrador") {
      accoes.append(botao(publicacao.denunciada ? "Denunciado" : "Denunciar", () => {
        if (!publicacao.denunciada) ui().executar(comunidade().denunciarPublicacao(sessao, id), { sucesso: "Denúncia enviada à administração." });
      }, { variante: "fantasma", pressionado: publicacao.denunciada, chave: `denunciar-${id}` }));
    }
    artigo.append(accoes);

    if (aberto) {
      const zona = el("div", "publicacao__comentarios");
      publicacao.comentarios.forEach((comentario) => {
        const linha = el("p", "");
        linha.append(el("strong", "", comentario.autor), document.createTextNode(` ${comentario.texto}`));
        zona.append(linha);
      });
      const formulario = el("form", "publicacao__comentar");
      const campo = campoTexto(estadoFeed.comentario, "Escreve um comentário", (valor) => { estadoFeed.comentario = valor; });
      campo.maxLength = 500;
      campo.dataset.chaveFoco = `campo-comentario-${id}`;
      const enviar = el("button", "botao-painel botao-painel--primario", "Enviar");
      enviar.type = "submit";
      formulario.append(campo, enviar);
      formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const resultado = comunidade().comentar(sessao, id, campo.value);
        // O rascunho limpa-se antes de a vista se redesenhar com o comentário novo.
        if (resultado.sucesso) estadoFeed.comentario = "";
        ui().executar(resultado);
      });
      zona.append(formulario);
      artigo.append(zona);
    }
    return artigo;
  }

  // ---------- Coluna lateral ----------

  function linhaLateral(titulo, apoio, textoEtiqueta, aoAbrir) {
    const { el, etiqueta } = ui();
    const item = el("li", "");
    const botaoLinha = el("button", "linha-lista linha-lista--botao");
    botaoLinha.type = "button";
    botaoLinha.dataset.pesquisavel = "true";
    const texto = el("span", "linha-lista__texto");
    texto.append(el("strong", "linha-lista__titulo", titulo));
    if (apoio) texto.append(el("small", "", apoio));
    botaoLinha.append(texto, etiqueta(textoEtiqueta));
    botaoLinha.addEventListener("click", aoAbrir);
    item.append(botaoLinha);
    return item;
  }

  function caixaLateral(titulo, itens, textoVazio) {
    return ui().caixa(titulo, [ui().lista(itens, textoVazio)]);
  }

  function lateralDoFeed(sessao) {
    if (sessao.tipo === "talento") {
      const candidaturas = comunidade().listarCandidaturasDoTalento(sessao);
      const vagas = comunidade().listarVagasParaTalento(sessao).filter((vaga) => !vaga.candidatada).slice(0, 4);
      return [
        caixaLateral("As tuas candidaturas", candidaturas.map((item) => linhaLateral(item.titulo, item.empresa, item.estado, () => ui().irPara("candidaturas"))), "Ainda não tens candidaturas."),
        caixaLateral("Vagas para ti", vagas.map((vaga) => linhaLateral(vaga.titulo, vaga.empresa, `${vaga.percentagem}%`, () => ui().irPara("oportunidades"))), "Sem vagas novas por agora.")
      ];
    }
    if (sessao.tipo === "empresa") {
      const recentes = comunidade().listarQuadro(sessao).sort((a, b) => b.id - a.id).slice(0, 4);
      return [caixaLateral("Candidaturas recentes", recentes.map((item) => linhaLateral(item.nome, item.vaga, item.estado, () => ui().irPara("candidatos"))), "Ainda sem candidaturas.")];
    }
    const resumo = comunidade().obterResumoAdmin(sessao);
    return [caixaLateral("Por decidir", [
      linhaLateral("Empresas pendentes", "Aprovar ou rejeitar", String(resumo.empresasPorAprovar), () => ui().irPara("empresas")),
      linhaLateral("Denúncias", "Abertas", String(resumo.denunciasAbertas), () => ui().irPara("denuncias"))
    ], "")];
  }

  function colunas(principal, lateral) {
    const { el } = ui();
    const grelha = el("div", `inicio${lateral.length ? "" : " inicio--uma-coluna"}`);
    const coluna = el("div", "inicio__principal");
    coluna.append(...principal);
    grelha.append(coluna);
    if (lateral.length) {
      const lado = el("aside", "inicio__lateral");
      lado.setAttribute("aria-label", "Resumo");
      lado.append(...lateral);
      grelha.append(lado);
    }
    return grelha;
  }

  function listaPublicacoes(sessao, publicacoes, textoVazio) {
    if (!publicacoes.length) return [ui().el("p", "caixa caixa__vazio", textoVazio)];
    return publicacoes.map((publicacao) => desenharPublicacao(sessao, publicacao));
  }

  // ---------- Feed ----------

  function vistaFeed(sessao) {
    const estadoFeed = ui().estado("feed", { filtro: "Tudo", abertos: new Set(), comentario: "" });
    const publicacoes = comunidade().listarPublicacoes(sessao, { filtro: estadoFeed.filtro });
    const principal = [
      desenharCompositor(sessao),
      ui().filtros(FILTROS_FEED, estadoFeed.filtro, (nome) => { estadoFeed.filtro = nome; ui().redesenhar(); }, "Filtrar o feed"),
      ...listaPublicacoes(sessao, publicacoes, estadoFeed.filtro === "Guardados" ? "Ainda não guardaste publicações." : "Ainda não há publicações aqui. Publica a primeira.")
    ];
    return colunas(principal, lateralDoFeed(sessao));
  }

  // ---------- Perfil ----------

  function alvoDoPerfil(sessao, contentor) {
    if (contentor.dataset.perfilProprio === "true") {
      const autor = comunidade().autorDaSessao(sessao);
      return { tipo: autor.autorTipo, id: autor.autorId };
    }
    return { tipo: ui().parametro("tipo") || "talento", id: ui().parametro("id") || "1" };
  }

  function cartao(arte, titulo, apoio, rotulo, aoClicar) {
    const { el, botao, arteProjecto } = ui();
    const artigo = el("article", "caixa cartao-perfil");
    artigo.dataset.pesquisavel = "true";
    const corpo = el("div", "cartao-perfil__corpo");
    corpo.append(el("strong", "", titulo), el("span", "texto-suave", apoio), botao(rotulo, aoClicar));
    artigo.append(arteProjecto(arte, 120), corpo);
    return artigo;
  }

  function abasDoPerfil(perfil) {
    if (perfil.tipo === "instituto") return ["Publicações", "Sobre"];
    return ["Publicações", perfil.tipo === "empresa" ? "Vagas" : "Projectos", "Sobre"];
  }

  function cabecaDoPerfil(sessao, perfil, estadoPerfil) {
    const { el, botao, avatar, campoFicheiro, executar } = ui();
    const caixa = el("section", "caixa perfil-cabeca");
    caixa.append(ui().banner(perfil));

    if (perfil.meu) {
      const trocar = (campo) => async ([ficheiro]) => {
        try {
          const imagem = await ui().lerImagem(ficheiro, campo === "banner" ? 1200 : 400);
          executar(comunidade().definirImagem(sessao, campo, imagem), { sucesso: campo === "banner" ? "Banner actualizado." : "Foto actualizada." });
        } catch (falha) {
          window.ITCTalentHub.mostrarToast(falha.message, "erro");
        }
      };
      const imagens = el("div", "perfil-cabeca__imagens");
      imagens.append(
        campoFicheiro("Alterar banner", { aceitar: "image/png,image/jpeg,image/webp", aoEscolher: trocar("banner") }),
        campoFicheiro("Alterar foto", { aceitar: "image/png,image/jpeg,image/webp", aoEscolher: trocar("foto") })
      );
      if (perfil.foto || perfil.banner) {
        imagens.append(botao("Repor imagens", () => {
          comunidade().definirImagem(sessao, "foto", "");
          executar(comunidade().definirImagem(sessao, "banner", ""), { sucesso: "Imagens repostas." });
        }, { variante: "fantasma" }));
      }
      caixa.append(imagens);
    }

    const corpo = el("div", "perfil-cabeca__corpo");
    const topo = el("div", "perfil-cabeca__topo");
    topo.append(avatar(perfil, `avatar-painel--perfil${perfil.tipo === "empresa" ? " avatar-painel--empresa" : ""}`));
    const accoes = el("div", "grupo-botoes");
    const podeEditar = perfil.meu && perfil.tipo !== "instituto";
    if (podeEditar) {
      accoes.append(botao(estadoPerfil.editar ? "Guardar" : "Editar perfil", () => {
        if (!estadoPerfil.editar) {
          Object.assign(estadoPerfil, { editar: true, titulo: perfil.titulo, bio: perfil.bio });
          ui().redesenhar();
          return;
        }
        const resultado = comunidade().actualizarPerfil(sessao, { titulo: estadoPerfil.titulo, bio: estadoPerfil.bio });
        if (resultado.sucesso) estadoPerfil.editar = false;
        executar(resultado, { sucesso: "Perfil guardado." });
      }, { variante: "primario", chave: "editar-perfil" }));
      if (estadoPerfil.editar) accoes.append(botao("Cancelar", () => { estadoPerfil.editar = false; ui().redesenhar(); }));
    }
    if (!perfil.meu) accoes.append(botao("← Voltar", () => window.history.back()));
    accoes.append(botao(estadoPerfil.copiado ? "Ligação copiada" : "Partilhar", async () => {
      const ligacao = window.ITCSessaoDemo.criarUrlArea(sessao, "ver-perfil", { tipo: perfil.tipo, id: perfil.id });
      try {
        await navigator.clipboard.writeText(ligacao);
        estadoPerfil.copiado = true;
      } catch {
        window.ITCTalentHub.mostrarToast("Não foi possível copiar a ligação.", "erro");
      }
      ui().redesenhar();
    }, { chave: "partilhar-perfil" }));
    if (!perfil.meu && sessao.tipo === "empresa" && perfil.tipo === "talento") {
      accoes.append(botao(perfil.guardado ? "★ Guardado" : "☆ Guardar talento", () => executar(comunidade().alternarTalentoGuardado(sessao, perfil.id)), { pressionado: perfil.guardado, chave: "guardar-talento" }));
    }
    topo.append(accoes);
    corpo.append(topo, el("h2", "perfil-cabeca__nome", perfil.nome));

    if (estadoPerfil.editar && podeEditar) {
      const edicao = el("div", "perfil-cabeca__edicao");
      edicao.append(
        campoTexto(estadoPerfil.titulo, "Título do perfil", (valor) => { estadoPerfil.titulo = valor; }),
        campoTexto(estadoPerfil.bio, "Sobre", (valor) => { estadoPerfil.bio = valor; }, { linhas: 3 })
      );
      corpo.append(edicao);
    } else {
      corpo.append(el("p", "perfil-cabeca__titulo", perfil.titulo));
    }
    corpo.append(el("p", "texto-suave", perfil.local));

    const numeros = el("div", "perfil-cabeca__numeros");
    const contagens = [[perfil.publicacoes, "publicações"]];
    if (perfil.tipo === "talento") contagens.push([perfil.projectos.length, "projectos"], [perfil.competencias.length, "competências"]);
    if (perfil.tipo === "empresa") {
      contagens.push([perfil.vagasAbertas, "vagas abertas"]);
      if (perfil.meu) contagens.push([perfil.talentosGuardados, "talentos guardados"]);
    }
    contagens.forEach(([valor, rotulo]) => {
      const item = el("span", "");
      item.append(el("strong", "", valor), document.createTextNode(` ${rotulo}`));
      numeros.append(item);
    });
    corpo.append(numeros);
    caixa.append(corpo);

    const abas = el("div", "abas-perfil");
    abas.setAttribute("role", "group");
    abas.setAttribute("aria-label", "Secções do perfil");
    abasDoPerfil(perfil).forEach((nome) => {
      const aba = botao(nome, () => { estadoPerfil.aba = nome; ui().redesenhar(); }, { pressionado: estadoPerfil.aba === nome, chave: `aba-${nome}` });
      aba.className = "aba-perfil";
      abas.append(aba);
    });
    caixa.append(abas);
    return caixa;
  }

  function conteudoDaAba(sessao, perfil, estadoPerfil) {
    const { el } = ui();
    if (estadoPerfil.aba === "Projectos") {
      if (!perfil.projectos.length) return [el("p", "caixa caixa__vazio", "Ainda sem projectos publicados.")];
      const grelha = el("div", "grelha-cartoes");
      perfil.projectos.forEach((projecto) => grelha.append(cartao(projecto, projecto.titulo, `${projecto.resumo} · ${(projecto.tecnologias || []).join(", ")}`,
        perfil.meu ? "Partilhar no feed" : "Ver projecto",
        () => (perfil.meu ? partilharNoFeed(sessao, projecto) : abrirProjecto(sessao, projecto)))));
      return [grelha];
    }
    if (estadoPerfil.aba === "Vagas") {
      if (!perfil.vagas.length) return [el("p", "caixa caixa__vazio", "Sem vagas abertas.")];
      const grelha = el("div", "grelha-cartoes");
      perfil.vagas.forEach((vaga) => {
        let rotulo = "Ver publicações";
        let accao = () => { estadoPerfil.aba = "Publicações"; ui().redesenhar(); };
        if (perfil.meu) {
          rotulo = "Gerir vagas";
          accao = () => ui().irPara("publicar-oportunidade");
        } else if (sessao.tipo === "talento") {
          rotulo = vaga.candidatada ? "Candidatura enviada" : "Candidatar";
          accao = () => (vaga.candidatada ? ui().irPara("candidaturas") : window.ITCCandidatura?.abrir(vaga.id));
        }
        grelha.append(cartao({ visual: "vaga" }, vaga.titulo, `${vaga.competencias.join(" · ")} · até ${window.ITCTalentHub.formatarData(vaga.prazo)}`, rotulo, accao));
      });
      return [grelha];
    }
    if (estadoPerfil.aba === "Sobre") {
      const caixa = el("section", "caixa");
      caixa.append(el("p", "perfil-sobre", perfil.bio || "Sem descrição."));
      const factos = perfil.tipo === "talento"
        ? [["Curso", perfil.curso], ["Competências", perfil.competencias.join(", ")], ["Experiência", perfil.experiencias[0]?.cargo || "Ainda sem experiência registada"], ["Repositório", perfil.repositorio || "Ainda sem repositório ligado"]]
        : perfil.tipo === "empresa"
          ? [["Sector", perfil.sector], ["Local", perfil.local.split(" · ")[0]], ["Contacto", perfil.contacto]]
          : [["Instituição", perfil.titulo], ["Local", perfil.local]];
      const lista = el("dl", "lista-factos");
      factos.forEach(([chave, valor]) => {
        const linha = el("div", "lista-factos__linha");
        linha.append(el("dt", "", chave), el("dd", "", valor || "—"));
        lista.append(linha);
      });
      caixa.append(lista);
      if (perfil.meu && perfil.tipo === "talento") {
        const rodape = el("div", "perfil-sobre__accoes");
        rodape.append(ui().botao("Editar competências", () => abrirCompetencias(sessao, perfil), { chave: "editar-competencias" }));
        caixa.append(rodape);
      }
      return [caixa];
    }
    const publicacoes = comunidade().listarPublicacoes(sessao, { autorTipo: perfil.tipo, autorId: perfil.id });
    return listaPublicacoes(sessao, publicacoes, perfil.meu ? "Ainda não publicaste nada. Publica a primeira no Feed." : "Ainda não há publicações aqui.");
  }

  function lateralDoPerfil(sessao, perfil) {
    if (perfil.meu && perfil.tipo === "talento") {
      const passo = (titulo, apoio, feito, alteracao) => linhaLateral(titulo, apoio, feito ? "Feito" : "Adicionar", () => {
        if (feito) {
          ui().estado(`perfil-${perfil.tipo}-${perfil.id}`, {}).aba = "Sobre";
          ui().redesenhar();
          return;
        }
        ui().executar(comunidade().actualizarPerfil(sessao, { titulo: perfil.titulo, bio: perfil.bio, ...alteracao }), { sucesso: "Perfil actualizado." });
      });
      return [caixaLateral("Completar o perfil", [
        linhaLateral("Competências", `${perfil.competencias.length} de pelo menos ${COMPETENCIAS_PERFIL_COMPLETO}`,
          perfil.competencias.length >= COMPETENCIAS_PERFIL_COMPLETO ? "Feito" : "Adicionar", () => abrirCompetencias(sessao, perfil)),
        passo("Experiência", "Monitoria de laboratório", perfil.experiencias.length > 0, { experiencia: "Monitoria de laboratório, 2026" }),
        passo("Repositório", "Ligar o GitHub", Boolean(perfil.repositorio), { repositorio: "https://github.com/exemplo/movemaputo" })
      ], "")];
    }
    if (perfil.meu && perfil.tipo === "empresa") {
      const abertas = perfil.vagas.filter((vaga) => (vaga.estado || "Aberta") === "Aberta");
      return [caixaLateral("Vagas abertas", abertas.map((vaga) => linhaLateral(vaga.titulo, `até ${window.ITCTalentHub.formatarData(vaga.prazo)}`, "Gerir", () => ui().irPara("publicar-oportunidade"))), "Sem vagas abertas.")];
    }
    if (!perfil.meu && perfil.tipo === "talento") {
      return [caixaLateral("Competências", perfil.competencias.map((nome) => linhaLateral(nome, "", "✓", () => {
        ui().estado(`perfil-${perfil.tipo}-${perfil.id}`, {}).aba = "Sobre";
        ui().redesenhar();
      })), "Sem competências registadas.")];
    }
    return [];
  }

  // Diálogo de competências: escolha da lista ou "Outra competência", com o efeito nas vagas abertas à vista.
  function abrirCompetencias(sessao, perfil) {
    const { el, botao, mensagemErro, mostrarErro, executar } = ui();
    const maximo = comunidade().MAXIMO_COMPETENCIAS;
    let escolhidas = [...perfil.competencias];
    const vagas = comunidade().listarVagasParaTalento(sessao);
    const erro = mensagemErro();
    const contagem = el("p", "texto-suave");
    const escolha = el("div", "");
    const efeito = el("div", "compatibilidade-vagas");

    function alternar(nome) {
      if (escolhidas.includes(nome)) escolhidas = escolhidas.filter((item) => item !== nome);
      else if (escolhidas.length >= maximo) {
        mostrarErro(erro, `Podes ter até ${maximo} competências.`);
        return;
      } else escolhidas = [...escolhidas, nome];
      mostrarErro(erro, "");
      actualizar(nome);
    }

    // Os botões são desenhados de novo; o foco volta ao que foi tocado.
    function actualizar(chaveFoco) {
      contagem.textContent = `${escolhidas.length} escolhidas · até ${maximo}`;
      const opcoes = [...new Set([...CATALOGO_COMPETENCIAS, ...perfil.competencias, ...escolhidas])];
      escolha.replaceChildren(escolhaMultipla(opcoes, (nome) => escolhidas.includes(nome), alternar, "Competências"));
      if (chaveFoco) [...escolha.querySelectorAll("button")].find((item) => item.textContent === chaveFoco)?.focus();
      efeito.replaceChildren(el("strong", "campo-dialogo__rotulo", "Efeito nas vagas abertas"), ...(vagas.length ? vagas.map((vaga) => {
        const { percentagem } = comunidade().avaliarCompatibilidade(escolhidas, vaga.competencias);
        const linha = el("div", "");
        const cabeca = el("div", "compatibilidade-vaga__linha");
        cabeca.append(el("span", "", vaga.titulo), el("strong", "", `${percentagem}%`));
        const barra = el("div", "compatibilidade-vaga__barra");
        const valor = el("span", "compatibilidade-vaga__valor");
        valor.style.setProperty("--valor", `${percentagem}%`);
        barra.append(valor);
        linha.append(cabeca, barra);
        return linha;
      }) : [el("p", "texto-suave", "Não há vagas abertas neste momento.")]));
    }

    const nova = campoTexto("", "Outra competência", () => mostrarErro(erro, ""));
    nova.maxLength = 24;
    const juntar = () => {
      const nome = nova.value.trim();
      if (nome.length < 2) {
        mostrarErro(erro, "Escreve a competência a juntar.");
        nova.focus();
        return;
      }
      const existente = [...CATALOGO_COMPETENCIAS, ...escolhidas].find((item) => item.toLocaleLowerCase("pt-PT") === nome.toLocaleLowerCase("pt-PT"));
      const nomeFinal = existente || nome[0].toLocaleUpperCase("pt-PT") + nome.slice(1);
      if (!escolhidas.includes(nomeFinal)) {
        if (escolhidas.length >= maximo) {
          mostrarErro(erro, `Podes ter até ${maximo} competências.`);
          return;
        }
        escolhidas = [...escolhidas, nomeFinal];
      }
      nova.value = "";
      mostrarErro(erro, "");
      actualizar();
      nova.focus();
    };
    nova.addEventListener("keydown", (evento) => {
      if (evento.key !== "Enter") return;
      evento.preventDefault();
      juntar();
    });
    const adicionar = el("div", "campo-adicionar");
    adicionar.append(nova, botao("Juntar", juntar));

    actualizar();
    const cabeca = el("div", "");
    cabeca.append(el("h2", "dialogo-painel__titulo", "As tuas competências"), contagem);
    const accoes = el("div", "dialogo-painel__accoes");
    const dialogo = ui().abrirDialogo({ titulo: "As tuas competências", conteudo: [cabeca, escolha, adicionar, efeito, erro, accoes], temAlteracoes: () => escolhidas.join("|") !== perfil.competencias.join("|") });
    accoes.append(botao("Cancelar", () => dialogo.fechar()), botao("Guardar", () => {
      if (!escolhidas.length) {
        mostrarErro(erro, "Escolhe pelo menos uma competência.");
        return;
      }
      const resultado = comunidade().actualizarPerfil(sessao, { titulo: perfil.titulo, bio: perfil.bio, competencias: escolhidas });
      if (executar(resultado, { erroEm: erro, sucesso: "Competências guardadas." })) dialogo.fechar();
    }, { variante: "primario" }));
  }

  function vistaPerfil(sessao, contentor) {
    const alvo = alvoDoPerfil(sessao, contentor);
    const perfil = comunidade().obterPerfil(sessao, alvo.tipo, alvo.id);
    if (!perfil) return ui().el("p", "caixa caixa__vazio", "Este perfil não existe ou já não está disponível.");
    const estadoPerfil = ui().estado(`perfil-${perfil.tipo}-${perfil.id}`, { aba: "Publicações", editar: false, copiado: false });
    if (!abasDoPerfil(perfil).includes(estadoPerfil.aba)) estadoPerfil.aba = "Publicações";
    const titulo = document.querySelector("#conteudo .cabeca-pagina h1");
    if (titulo && contentor.dataset.perfilProprio !== "true") titulo.textContent = perfil.nome;
    return [cabecaDoPerfil(sessao, perfil, estadoPerfil), colunas(conteudoDaAba(sessao, perfil, estadoPerfil), lateralDoPerfil(sessao, perfil))];
  }

  // ---------- Galeria de projectos ----------

  const projectoDoTalento = (sessao, projecto) => sessao.tipo === "talento" && String(projecto.talentoId) === String(sessao.perfilId);

  function abrirProjecto(sessao, projecto) {
    const { el, botao, etiqueta, arteProjecto } = ui();
    const corpo = el("div", "dialogo-projecto__corpo");
    const tags = el("div", "grupo-etiquetas");
    (projecto.tecnologias || []).forEach((nome) => tags.append(etiqueta(nome)));
    const accoes = el("div", "dialogo-painel__accoes");
    accoes.append(botao("Fechar", () => ui().fecharDialogo()));
    if (/^https:\/\//i.test(projecto.repositorio || "")) {
      const repositorio = el("a", "botao-painel", "Abrir repositório");
      repositorio.href = projecto.repositorio;
      repositorio.target = "_blank";
      repositorio.rel = "noopener noreferrer";
      accoes.append(repositorio);
    }
    if (projectoDoTalento(sessao, projecto)) {
      accoes.append(botao("Editar", () => abrirFormularioProjecto(sessao, projecto)),
        botao("Partilhar no feed", () => partilharNoFeed(sessao, projecto), { variante: "primario" }));
    }
    corpo.append(el("h2", "dialogo-painel__titulo", projecto.titulo), el("p", "", projecto.descricao || projecto.resumo), tags,
      el("small", "texto-suave", `${projecto.visualizacoes || 0} visualizações`), accoes);
    ui().abrirDialogo({ titulo: `Projecto ${projecto.titulo}`, largura: "projecto", conteudo: [arteProjecto(projecto, 250), corpo] });
  }

  function campoComRotulo(rotulo, campo) {
    const { el } = ui();
    const contentor = el("label", "campo-dialogo");
    contentor.append(el("span", "campo-dialogo__rotulo", rotulo), campo);
    return contentor;
  }

  // Botões de escolha múltipla (tecnologias, competências): cada botão alterna e indica o estado em aria-pressed.
  function escolhaMultipla(opcoes, estaEscolhida, aoAlternar, rotulo) {
    const { el, botao } = ui();
    const grupo = el("div", "grupo-botoes");
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", rotulo);
    opcoes.forEach((nome) => {
      const opcao = botao(nome, () => {
        aoAlternar(nome);
        opcao.setAttribute("aria-pressed", String(estaEscolhida(nome)));
      }, { pressionado: estaEscolhida(nome) });
      grupo.append(opcao);
    });
    return grupo;
  }

  // Criar e editar usam o mesmo diálogo; o rascunho sobrevive à confirmação de apagar, se esta for cancelada.
  function abrirFormularioProjecto(sessao, projecto = null, rascunhoAnterior = null) {
    const { el, botao, campoFicheiro, mensagemErro, mostrarErro, executar } = ui();
    const rascunhoDe = (origem) => ({
      titulo: origem?.titulo || "", resumo: origem?.resumo || "", descricao: origem?.descricao || "",
      area: origem?.area || "", tecnologias: [...(origem?.tecnologias || [])], repositorio: origem?.repositorio || "", capa: origem?.capa || ""
    });
    const rascunho = rascunhoAnterior || rascunhoDe(projecto);
    const original = JSON.stringify(rascunhoDe(projecto));
    const erro = mensagemErro();
    const limparErro = () => mostrarErro(erro, "");

    const campo = (chave, { maximo, linhas, tipo = "text", exemplo = "" }) => {
      const entrada = campoTexto(rascunho[chave], exemplo, (valor) => { rascunho[chave] = valor; limparErro(); }, { tipo, linhas });
      entrada.maxLength = maximo;
      entrada.removeAttribute("aria-label");
      return entrada;
    };

    const area = document.createElement("select");
    area.className = "campo-painel";
    area.append(new Option("Seleccionar", ""), ...hub().AREAS_PROJECTO.map((nome) => new Option(nome, nome, false, nome === rascunho.area)));
    area.addEventListener("change", () => { rascunho.area = area.value; limparErro(); });

    const tecnologias = [...new Set([...CATALOGO_COMPETENCIAS, ...rascunho.tecnologias])];
    const escolha = escolhaMultipla(tecnologias, (nome) => rascunho.tecnologias.includes(nome), (nome) => {
      rascunho.tecnologias = rascunho.tecnologias.includes(nome) ? rascunho.tecnologias.filter((item) => item !== nome) : [...rascunho.tecnologias, nome];
      limparErro();
    }, "Tecnologias usadas");
    const grupoTecnologias = el("div", "campo-dialogo");
    grupoTecnologias.append(el("span", "campo-dialogo__rotulo", "Tecnologias usadas"), escolha);

    const capa = el("div", "escolha-capa");
    function desenharCapa() {
      const partes = [];
      if (rascunho.capa) {
        const imagem = document.createElement("img");
        imagem.className = "escolha-capa__imagem";
        imagem.src = rascunho.capa;
        imagem.alt = "Capa escolhida";
        partes.push(imagem);
      }
      partes.push(campoFicheiro(rascunho.capa ? "Trocar capa" : "Escolher capa (opcional)", {
        aceitar: "image/png,image/jpeg,image/webp",
        aoEscolher: async ([ficheiro]) => {
          try {
            rascunho.capa = await ui().lerImagem(ficheiro, 1200);
            limparErro();
            desenharCapa();
          } catch (falha) {
            mostrarErro(erro, falha.message);
          }
        }
      }));
      if (rascunho.capa) partes.push(botao("Remover", () => { rascunho.capa = ""; desenharCapa(); }, { variante: "fantasma" }));
      capa.replaceChildren(...partes);
    }
    desenharCapa();

    const conteudo = [
      el("h2", "dialogo-painel__titulo", projecto ? "Editar projecto" : "Novo projecto"),
      campoComRotulo("Nome do projecto", campo("titulo", { maximo: 60, exemplo: "Ex.: Horário ITC" })),
      campoComRotulo("Resumo", campo("resumo", { maximo: 220, exemplo: "O que faz, numa frase" })),
      campoComRotulo("Descrição", campo("descricao", { maximo: 1200, linhas: 3, exemplo: "O problema, o que fizeste e o resultado" })),
      campoComRotulo("Área", area),
      grupoTecnologias,
      campoComRotulo("Repositório (opcional)", campo("repositorio", { maximo: 200, tipo: "url", exemplo: "https://github.com/…" })),
      capa
    ];
    if (projecto) {
      conteudo.push(botao("Apagar projecto", () => ui().confirmar({
        titulo: `Apagar «${projecto.titulo}»?`,
        texto: "O projecto sai do teu perfil e da galeria. As publicações do feed ficam.",
        rotulo: "Apagar",
        sucesso: "Projecto apagado.",
        aoConfirmar: () => {
          const resultado = hub().eliminarProjecto(sessao, projecto.id);
          if (resultado.sucesso) ui().estado("galeria", { filtro: "Todos" }).filtro = "Todos";
          return resultado;
        },
        aoCancelar: () => abrirFormularioProjecto(sessao, projecto, rascunho)
      }), { variante: "perigo-contorno" }));
    }
    const accoes = el("div", "dialogo-painel__accoes");
    conteudo.push(erro, accoes);
    const dialogo = ui().abrirDialogo({ titulo: projecto ? "Editar projecto" : "Novo projecto", conteudo, temAlteracoes: () => JSON.stringify(rascunho) !== original });
    accoes.append(botao("Cancelar", () => dialogo.fechar()), botao(projecto ? "Guardar" : "Adicionar", () => {
      const resultado = projecto ? hub().actualizarProjecto(sessao, projecto.id, rascunho) : hub().criarProjecto(sessao, rascunho);
      if (!executar(resultado, { erroEm: erro, sucesso: projecto ? "Projecto actualizado." : "Projecto adicionado." })) return;
      if (!projecto) ui().estado("galeria", { filtro: "Todos" }).filtro = "Todos";
      dialogo.fechar();
    }, { variante: "primario" }));
  }

  function vistaProjectos(sessao) {
    const { el, botao, botaoTexto, etiqueta, arteProjecto } = ui();
    const estadoGaleria = ui().estado("galeria", { filtro: "Todos" });
    const todos = hub().listarProjectosDoTalento(sessao.perfilId).filter((projecto) => (projecto.estadoModeracao || "Publicado") !== "Removido");
    const usadas = [...new Set(todos.flatMap((projecto) => projecto.tecnologias || []))];
    if (!usadas.includes(estadoGaleria.filtro)) estadoGaleria.filtro = "Todos";
    const visiveis = todos.filter((projecto) => estadoGaleria.filtro === "Todos" || (projecto.tecnologias || []).includes(estadoGaleria.filtro));
    const topo = el("div", "barra-vista");
    topo.append(ui().filtros(["Todos", ...usadas], estadoGaleria.filtro, (nome) => { estadoGaleria.filtro = nome; ui().redesenhar(); }, "Filtrar projectos"),
      botao("Novo projecto", () => abrirFormularioProjecto(sessao), { variante: "primario", chave: "novo-projecto" }));

    if (!visiveis.length) return [topo, el("p", "caixa caixa__vazio", todos.length ? "Nenhum projecto com este filtro." : "Ainda não tens projectos. Adiciona o primeiro: é o que as empresas vêem.")];
    const galeria = el("div", "galeria-projectos");
    visiveis.forEach((projecto, indice) => {
      const artigo = el("article", "caixa projecto-galeria");
      artigo.dataset.pesquisavel = "true";
      artigo.style.setProperty("--atraso", `${indice * 0.14}s`);
      const palco = el("button", "projecto-galeria__palco");
      palco.type = "button";
      palco.setAttribute("aria-label", `Abrir o projecto ${projecto.titulo}`);
      palco.append(arteProjecto(projecto, 190));
      palco.addEventListener("click", () => abrirProjecto(sessao, projecto));
      const corpo = el("div", "projecto-galeria__corpo");
      const cabeca = el("div", "projecto-galeria__cabeca");
      cabeca.append(botaoTexto(projecto.titulo, () => abrirProjecto(sessao, projecto), "projecto-galeria__titulo"), el("small", "texto-suave", `${projecto.visualizacoes || 0} visualizações`));
      const tags = el("div", "grupo-etiquetas");
      (projecto.tecnologias || []).forEach((nome) => tags.append(etiqueta(nome)));
      const accoes = el("div", "grupo-botoes");
      accoes.append(botao("Ver projecto", () => abrirProjecto(sessao, projecto), { variante: "primario" }),
        botao("Editar", () => abrirFormularioProjecto(sessao, projecto), { chave: `editar-projecto-${projecto.id}`, rotuloAcessivel: `Editar ${projecto.titulo}` }));
      if (projecto.estadoModeracao && projecto.estadoModeracao !== "Publicado") accoes.append(etiqueta(projecto.estadoModeracao, "erro"));
      corpo.append(cabeca, el("p", "texto-suave projecto-galeria__resumo", projecto.resumo), tags, accoes);
      artigo.append(palco, corpo);
      galeria.append(artigo);
    });
    return [topo, galeria];
  }

  // A antiga página de publicação abre agora a galeria com o diálogo de novo projecto (?novo=1), uma só vez.
  function abrirNovoProjectoPedido() {
    const sessao = window.ITCSessaoDemo?.obterSessao();
    if (ui().vistaActual() !== "projectos" || ui().parametro("novo") !== "1" || sessao?.tipo !== "talento") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("novo");
    window.history.replaceState(window.history.state, "", url);
    abrirFormularioProjecto(sessao);
  }
  document.addEventListener("componentes:prontos", abrirNovoProjectoPedido);
  document.addEventListener("vista:pronta", abrirNovoProjectoPedido);

  // Um erro antigo do compositor não deve reaparecer ao voltar ao feed.
  document.addEventListener("painel:nova-vista", () => {
    compositor().erro = "";
  });

  ui().registarVista("feed", vistaFeed);
  ui().registarVista("perfil", vistaPerfil);
  ui().registarVista("projectos", vistaProjectos);

  window.ITCVistasComunidade = { desenharPublicacao, linhaLateral, caixaLateral, colunas, abrirProjecto };
})();
