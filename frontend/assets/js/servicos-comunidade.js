"use strict";

// Regras dos dashboards (feed, perfis, recrutamento e administração) sobre a mesma base local do servicos-hub.js.
// As verificações de perfil aqui são só demonstração: a protecção real fica no servidor PHP.
(function configurarServicosComunidade() {
  const TIPOS_PUBLICACAO = Object.freeze(["Projecto", "Conquista", "Pergunta", "Vaga"]);
  const DOCUMENTOS_VAGA = Object.freeze(["CV", "Declaração de matrícula", "Certificado de notas", "Carta de recomendação"]);
  const TIPOS_DOCUMENTO = Object.freeze(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/png", "image/jpeg", "image/webp"]);
  const COLUNAS_QUADRO = Object.freeze(["Enviada", "Em análise", "Entrevista", "Em decisão"]);
  const MAXIMO_FOTOS = 4;
  const MAXIMO_COMPETENCIAS = 12;
  const CATEGORIAS_REGISTO = Object.freeze(["Segurança", "Acesso", "Administração", "Conteúdo", "Recrutamento"]);

  const repo = () => window.ITCRepositorioLocal;
  const hub = () => window.ITCHubServicos;
  const falha = (erro) => ({ sucesso: false, erro });

  function guardar(dados) {
    repo().guardarBase(dados);
    return { sucesso: true };
  }

  function texto(valor, maximo) {
    return String(valor || "").trim().slice(0, maximo);
  }

  // ---------- Identidade ----------

  function autorDaSessao(sessao) {
    if (!sessao) return null;
    return { autorTipo: sessao.tipo === "administrador" ? "instituto" : sessao.tipo, autorId: Number(sessao.perfilId) || 1 };
  }

  function chaveDaSessao(sessao) {
    const autor = autorDaSessao(sessao);
    return autor ? `${autor.autorTipo}:${autor.autorId}` : "";
  }

  function obterMembro(dados, tipo, id) {
    if (tipo === "talento") {
      const talento = dados.talentos.find((item) => String(item.id) === String(id));
      if (!talento) return null;
      return {
        tipo, id: talento.id, nome: talento.nome, iniciais: talento.iniciais || hub().gerarIniciais(talento.nome),
        foto: talento.fotoPerfil || "", banner: talento.banner || "",
        papel: `Talento · ${talento.curso}`, titulo: talento.tituloPerfil || `${talento.curso} · ${talento.ano}`,
        local: `${String(talento.localizacao || "").split(",")[0]} · ${talento.estadoEmpregabilidade || "Talento do ITC"}`,
        bio: talento.bio || "", competencias: competenciasDe(talento)
      };
    }
    if (tipo === "empresa") {
      const empresa = dados.empresas.find((item) => String(item.id) === String(id));
      if (!empresa) return null;
      return {
        tipo, id: empresa.id, nome: empresa.nome, iniciais: empresa.sigla || hub().gerarIniciais(empresa.nome),
        foto: empresa.logotipo || "", banner: empresa.banner || "",
        papel: "Empresa", titulo: empresa.tituloPerfil || empresa.area || "Empresa",
        local: `${String(empresa.localizacao || "").split(",")[0]} · Recebe estagiários do ITC`,
        bio: empresa.descricao || "", contacto: empresa.emailContacto || "", sector: empresa.area || ""
      };
    }
    if (tipo === "instituto") {
      const instituto = dados.instituto || {};
      return {
        tipo, id: 1, nome: "Administração ITC", iniciais: "AD", foto: instituto.foto || "", banner: instituto.banner || "",
        papel: "Instituto", titulo: "Instituto de Transportes e Comunicações", local: "Maputo",
        bio: "Conta oficial de administração da comunidade ITC Talent Hub."
      };
    }
    return null;
  }

  function competenciasDe(talento) {
    const lista = [...(talento?.competencias || []), ...(talento?.competenciasTecnicas || [])];
    return [...new Map(lista.map((nome) => [normalizar(nome), nome])).values()];
  }

  function normalizar(valor) {
    return String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\d+$/, "").trim();
  }

  // Uma competência conta quando o nome de uma contém o da outra (HTML5 cobre HTML).
  function avaliarCompatibilidade(competenciasTalento, competenciasVaga) {
    const doTalento = competenciasTalento.map(normalizar);
    const pedidas = competenciasVaga || [];
    const tem = pedidas.filter((nome) => doTalento.some((minha) => minha && (minha.includes(normalizar(nome)) || normalizar(nome).includes(minha))));
    const falta = pedidas.filter((nome) => !tem.includes(nome));
    const percentagem = pedidas.length ? Math.round((tem.length / pedidas.length) * 100) : 100;
    return { percentagem, tem, falta };
  }

  function registar(dados, sessao, { accao, alvo, categoria, motivo = "", resultado = "Sucesso", estadoAnterior, estadoNovo }) {
    hub().adicionarLogAuditoria(dados, { actor: sessao?.nome || "sistema", accao, alvo, categoria, motivo, resultado, estadoAnterior, estadoNovo });
    // A frase da acção já diz o que aconteceu; o alvo fica guardado só como referência técnica.
    dados.logsAuditoria[0].descricao = accao;
  }

  // ---------- Feed ----------

  function quando(dataTexto) {
    const data = new Date(String(dataTexto || "").replace(" ", "T"));
    if (Number.isNaN(data.getTime())) return "";
    const minutos = Math.round((Date.now() - data.getTime()) / 60000);
    if (minutos < 1) return "agora";
    if (minutos < 60) return `há ${minutos} min`;
    if (minutos < 24 * 60) return `há ${Math.round(minutos / 60)} h`;
    const dias = Math.round(minutos / (24 * 60));
    if (dias === 1) return "ontem";
    if (dias < 7) return `há ${dias} dias`;
    return data.toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: data.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
  }

  function vagaVisivel(oportunidade, dados) {
    if (!oportunidade || (oportunidade.estadoModeracao || "Publicado") !== "Publicado") return false;
    return hub().empresaPodeRecrutar(dados, dados.empresas.find((item) => item.id === oportunidade.empresaId));
  }

  function enriquecerPublicacao(dados, publicacao, sessao) {
    const chave = chaveDaSessao(sessao);
    const autor = obterMembro(dados, publicacao.autorTipo, publicacao.autorId) || { nome: "Conta removida", iniciais: "?", papel: "" };
    const gostei = publicacao.gostosPor.includes(chave);
    const resultado = {
      id: publicacao.id, tipo: publicacao.tipo, texto: publicacao.texto, quando: quando(publicacao.criadaEm),
      autor, minha: chave === `${publicacao.autorTipo}:${publicacao.autorId}`,
      gostos: (publicacao.gostosBase || 0) + publicacao.gostosPor.length, gostei,
      guardada: publicacao.guardadaPor.includes(chave), denunciada: publicacao.denunciadaPor.includes(chave),
      fotos: publicacao.fotos || [], ilustracao: publicacao.ilustracao || "",
      comentarios: (publicacao.comentarios || []).map((comentario) => ({
        id: comentario.id, texto: comentario.texto, autor: obterMembro(dados, comentario.autorTipo, comentario.autorId)?.nome || "Conta removida"
      }))
    };

    if (publicacao.sondagem) {
      const votosPor = publicacao.sondagem.votosPor || {};
      const meuVoto = Object.prototype.hasOwnProperty.call(votosPor, chave) ? votosPor[chave] : null;
      const contagem = publicacao.sondagem.opcoes.map((opcao, indice) => (opcao.votosBase || 0) + Object.values(votosPor).filter((voto) => voto === indice).length);
      const total = contagem.reduce((soma, valor) => soma + valor, 0);
      resultado.sondagem = {
        total, meuVoto,
        opcoes: publicacao.sondagem.opcoes.map((opcao, indice) => ({ texto: opcao.texto, percentagem: total ? Math.round((contagem[indice] / total) * 100) : 0 }))
      };
    }
    if (publicacao.evento) {
      const participantes = publicacao.evento.participantes || [];
      resultado.evento = { nome: publicacao.evento.nome, data: publicacao.evento.data, vou: participantes.includes(chave), participantes: participantes.length };
    }
    if (publicacao.oportunidadeId) {
      const oportunidade = dados.oportunidades.find((item) => item.id === publicacao.oportunidadeId);
      if (vagaVisivel(oportunidade, dados)) {
        const talentoId = sessao?.tipo === "talento" ? Number(sessao.perfilId) : null;
        resultado.vaga = {
          id: oportunidade.id, titulo: oportunidade.titulo, aberta: (oportunidade.estado || "Aberta") === "Aberta",
          documentos: oportunidade.documentos || ["CV"], prazo: oportunidade.prazo,
          dona: sessao?.tipo === "empresa" && Number(sessao.perfilId) === oportunidade.empresaId,
          candidatada: Boolean(talentoId && dados.candidaturas.some((c) => c.oportunidadeId === oportunidade.id && c.talentoId === talentoId))
        };
      }
    }
    if (publicacao.projectoId) {
      const projecto = dados.projectos.find((item) => item.id === publicacao.projectoId && (item.estadoModeracao || "Publicado") === "Publicado");
      if (projecto) resultado.projecto = { id: projecto.id, titulo: projecto.titulo, tecnologias: projecto.tecnologias || [] };
    }
    return resultado;
  }

  function listarPublicacoes(sessao, { filtro = "Tudo", autorTipo, autorId } = {}) {
    if (!sessao) return [];
    const dados = repo().lerBase();
    const chave = chaveDaSessao(sessao);
    return dados.publicacoes
      .filter((publicacao) => publicacao.estadoModeracao === "Publicado")
      .filter((publicacao) => !autorTipo || (publicacao.autorTipo === autorTipo && String(publicacao.autorId) === String(autorId)))
      .filter((publicacao) => {
        if (filtro === "Projectos") return publicacao.tipo === "Projecto";
        if (filtro === "Vagas") return publicacao.tipo === "Vaga";
        if (filtro === "Eventos") return Boolean(publicacao.evento);
        if (filtro === "Guardados") return publicacao.guardadaPor.includes(chave);
        return true;
      })
      .sort((a, b) => String(b.criadaEm).localeCompare(String(a.criadaEm)))
      .map((publicacao) => enriquecerPublicacao(dados, publicacao, sessao));
  }

  function imagemValida(valor) {
    return hub().imagemValida(valor);
  }

  function publicar(sessao, pedido) {
    if (!sessao) return falha("Inicia sessão para publicar.");
    const autor = autorDaSessao(sessao);
    const tipo = TIPOS_PUBLICACAO.includes(pedido.tipo) ? pedido.tipo : "Projecto";
    if (tipo === "Vaga" && sessao.tipo !== "empresa") return falha("Só as empresas publicam vagas.");
    const conteudo = texto(pedido.texto, 2000);
    const fotos = (pedido.fotos || []).slice(0, MAXIMO_FOTOS);
    if (!fotos.every(imagemValida)) return falha("As imagens têm de ser PNG, JPEG ou WebP e pequenas.");

    const dados = repo().lerBase();
    const nova = {
      id: repo().proximoId(dados, "publicacao"), ...autor, tipo, texto: conteudo, criadaEm: hub().dataHoraActual(),
      gostosBase: 0, gostosPor: [], guardadaPor: [], denunciadaPor: [], comentarios: [], fotos, estadoModeracao: "Publicado"
    };

    if (pedido.extra === "sondagem") {
      const opcoes = (pedido.opcoes || []).map((opcao) => texto(opcao, 80));
      if (!conteudo || opcoes.length < 2 || opcoes.some((opcao) => !opcao)) return falha("Escreve a pergunta e as duas opções.");
      nova.sondagem = { opcoes: opcoes.map((opcao) => ({ texto: opcao, votosBase: 0 })), votosPor: {} };
    }
    if (pedido.extra === "evento") {
      const nome = texto(pedido.evento?.nome, 120);
      const data = String(pedido.evento?.data || "");
      if (!nome || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return falha("Indica o nome e a data do evento.");
      nova.evento = { nome, data, participantes: [] };
    }
    if (pedido.extra === "projecto") {
      const projecto = dados.projectos.find((item) => item.id === Number(pedido.projectoId) && String(item.talentoId) === String(autor.autorId));
      if (sessao.tipo !== "talento" || !projecto) return falha("Escolhe um dos teus projectos.");
      nova.projectoId = projecto.id;
    }
    if (tipo === "Vaga") {
      const oportunidade = dados.oportunidades.find((item) => item.id === Number(pedido.oportunidadeId) && item.empresaId === autor.autorId && (item.estado || "Aberta") === "Aberta");
      if (!oportunidade) return falha("Escolhe uma das tuas vagas abertas.");
      nova.oportunidadeId = oportunidade.id;
    }
    if (!conteudo && !fotos.length && !nova.evento && !nova.projectoId && !nova.oportunidadeId) return falha("Escreve algo ou junta uma imagem.");

    dados.publicacoes.unshift(nova);
    registar(dados, sessao, { accao: "Publicou no feed", alvo: `Publicação #${nova.id}`, categoria: "Conteúdo" });
    return guardar(dados);
  }

  function alterarPublicacao(sessao, id, alterar) {
    if (!sessao) return falha("Inicia sessão.");
    const dados = repo().lerBase();
    const publicacao = dados.publicacoes.find((item) => item.id === Number(id) && item.estadoModeracao === "Publicado");
    if (!publicacao) return falha("Esta publicação já não está disponível.");
    const erro = alterar(publicacao, chaveDaSessao(sessao), dados);
    if (erro) return falha(erro);
    return guardar(dados);
  }

  function alternarNaLista(lista, chave) {
    const indice = lista.indexOf(chave);
    if (indice >= 0) lista.splice(indice, 1);
    else lista.push(chave);
  }

  const alternarGosto = (sessao, id) => alterarPublicacao(sessao, id, (publicacao, chave) => { alternarNaLista(publicacao.gostosPor, chave); });
  const alternarGuardada = (sessao, id) => alterarPublicacao(sessao, id, (publicacao, chave) => { alternarNaLista(publicacao.guardadaPor, chave); });

  function votar(sessao, id, indice) {
    return alterarPublicacao(sessao, id, (publicacao, chave) => {
      if (!publicacao.sondagem || !publicacao.sondagem.opcoes[indice]) return "Opção inválida.";
      publicacao.sondagem.votosPor = publicacao.sondagem.votosPor || {};
      publicacao.sondagem.votosPor[chave] = Number(indice);
      return "";
    });
  }

  function alternarParticipacao(sessao, id) {
    return alterarPublicacao(sessao, id, (publicacao, chave) => {
      if (!publicacao.evento) return "Esta publicação não tem evento.";
      publicacao.evento.participantes = publicacao.evento.participantes || [];
      alternarNaLista(publicacao.evento.participantes, chave);
      return "";
    });
  }

  function comentar(sessao, id, conteudo) {
    const limpo = texto(conteudo, 500);
    if (!limpo) return falha("Escreve um comentário.");
    return alterarPublicacao(sessao, id, (publicacao, chave, dados) => {
      const [autorTipo, autorId] = chave.split(":");
      publicacao.comentarios.push({ id: repo().proximoId(dados, "comentario"), autorTipo, autorId: Number(autorId), texto: limpo, criadoEm: hub().dataHoraActual() });
      return "";
    });
  }

  function apagarPublicacao(sessao, id) {
    if (!sessao) return falha("Inicia sessão.");
    const dados = repo().lerBase();
    const chave = chaveDaSessao(sessao);
    const indice = dados.publicacoes.findIndex((item) => item.id === Number(id) && `${item.autorTipo}:${item.autorId}` === chave);
    if (indice < 0) return falha("Só podes apagar as tuas publicações.");
    dados.publicacoes.splice(indice, 1);
    registar(dados, sessao, { accao: "Apagou a sua publicação", alvo: `Publicação #${id}`, categoria: "Conteúdo" });
    return guardar(dados);
  }

  function denunciarPublicacao(sessao, id) {
    return alterarPublicacao(sessao, id, (publicacao, chave, dados) => {
      if (`${publicacao.autorTipo}:${publicacao.autorId}` === chave) return "Não podes denunciar a tua publicação.";
      if (publicacao.denunciadaPor.includes(chave)) return "Já denunciaste esta publicação.";
      publicacao.denunciadaPor.push(chave);
      const autor = obterMembro(dados, publicacao.autorTipo, publicacao.autorId)?.nome || "conta removida";
      dados.denuncias.unshift({
        id: repo().proximoId(dados, "denuncia"), denuncianteTipo: sessao.tipo, denuncianteId: sessao.perfilId, denuncianteNome: sessao.nome,
        alvoTipo: "publicacao", alvoId: publicacao.id, alvoTitulo: `Publicação de ${autor}`, categoria: "Publicação denunciada no feed",
        descricao: texto(publicacao.texto, 140), estado: "Pendente", decisaoAdministrativa: "", criadaEm: hub().dataHoraActual(), analisadaEm: ""
      });
      hub().adicionarNotificacao(dados, { destinatarioTipo: "administrador", destinatarioId: 1, titulo: "Nova denúncia", mensagem: `Publicação de ${autor} denunciada por ${sessao.nome}.`, tipo: "aviso", ligacao: "reports.html" });
      registar(dados, sessao, { accao: `Denunciou uma publicação de ${autor}`, alvo: `Publicação #${publicacao.id}`, categoria: "Segurança" });
      return "";
    });
  }

  // ---------- Perfis ----------

  function obterPerfil(sessao, tipo, id) {
    if (!sessao) return null;
    const dados = repo().lerBase();
    const membro = obterMembro(dados, tipo, id);
    if (!membro) return null;
    const meu = chaveDaSessao(sessao) === `${tipo}:${membro.id}`;
    const publicacoes = dados.publicacoes.filter((item) => item.estadoModeracao === "Publicado" && item.autorTipo === tipo && item.autorId === membro.id).length;
    const perfil = { ...membro, meu, publicacoes };

    if (tipo === "talento") {
      const talento = dados.talentos.find((item) => item.id === membro.id);
      perfil.projectos = dados.projectos.filter((item) => item.talentoId === membro.id && (item.estadoModeracao || "Publicado") === "Publicado");
      perfil.experiencias = talento.experiencias || [];
      perfil.repositorio = talento.github || "";
      perfil.curso = `${talento.curso} · ${talento.ano}`;
      perfil.guardado = sessao.tipo === "empresa" && (dados.talentosGuardados || []).some((item) => item.empresaId === Number(sessao.perfilId) && item.talentoId === membro.id);
    }
    if (tipo === "empresa") {
      perfil.vagas = dados.oportunidades.filter((item) => item.empresaId === membro.id && vagaVisivel(item, dados) && (meu || (item.estado || "Aberta") === "Aberta"));
      perfil.vagasAbertas = perfil.vagas.filter((item) => (item.estado || "Aberta") === "Aberta").length;
      perfil.talentosGuardados = (dados.talentosGuardados || []).filter((item) => item.empresaId === membro.id).length;
      if (sessao.tipo === "talento") {
        const minhas = dados.candidaturas.filter((c) => c.talentoId === Number(sessao.perfilId)).map((c) => c.oportunidadeId);
        perfil.vagas = perfil.vagas.map((vaga) => ({ ...vaga, candidatada: minhas.includes(vaga.id) }));
      }
    }
    return perfil;
  }

  function actualizarPerfil(sessao, { titulo, bio, competencias, experiencia, repositorio }) {
    if (!sessao || !["talento", "empresa"].includes(sessao.tipo)) return falha("Só podes editar o teu perfil.");
    const dados = repo().lerBase();
    const colecao = sessao.tipo === "talento" ? dados.talentos : dados.empresas;
    const registo = colecao.find((item) => item.id === Number(sessao.perfilId));
    if (!registo) return falha("Perfil não encontrado.");
    const tituloLimpo = texto(titulo, 120);
    const bioLimpa = texto(bio, 600);
    if (tituloLimpo.length < 3) return falha("O título precisa de pelo menos 3 caracteres.");
    registo.tituloPerfil = tituloLimpo;
    if (sessao.tipo === "talento") {
      registo.bio = bioLimpa;
      if (competencias !== undefined) {
        const lista = [...new Set((Array.isArray(competencias) ? competencias : String(competencias).split(",")).map((item) => texto(item, 40)).filter(Boolean))];
        if (lista.length > MAXIMO_COMPETENCIAS) return falha(`Podes ter até ${MAXIMO_COMPETENCIAS} competências.`);
        registo.competencias = lista;
        registo.competenciasTecnicas = lista;
      }
      if (repositorio !== undefined) {
        const ligacao = texto(repositorio, 200);
        if (ligacao && !hub().validarUrlSegura(ligacao)) return falha("O repositório tem de ser uma ligação http ou https.");
        registo.github = ligacao ? hub().normalizarUrl(ligacao) : "";
      }
      if (experiencia !== undefined) {
        const cargo = texto(experiencia, 120);
        registo.experiencias = cargo ? [{ id: "exp-1", cargo, entidade: "", periodo: "", descricao: "" }, ...(registo.experiencias || []).slice(1)] : [];
      }
    } else {
      registo.descricao = bioLimpa;
    }
    return guardar(dados);
  }

  function definirImagem(sessao, campo, valor) {
    if (!sessao || !["foto", "banner"].includes(campo)) return falha("Imagem inválida.");
    if (valor && !imagemValida(valor)) return falha("Usa uma imagem PNG, JPEG ou WebP.");
    const dados = repo().lerBase();
    let registo;
    if (sessao.tipo === "talento") registo = dados.talentos.find((item) => item.id === Number(sessao.perfilId));
    if (sessao.tipo === "empresa") registo = dados.empresas.find((item) => item.id === Number(sessao.perfilId));
    if (sessao.tipo === "administrador") registo = dados.instituto = dados.instituto || {};
    if (!registo) return falha("Perfil não encontrado.");
    const nomeCampo = campo === "banner" ? "banner" : sessao.tipo === "empresa" ? "logotipo" : sessao.tipo === "talento" ? "fotoPerfil" : "foto";
    registo[nomeCampo] = valor || "";
    return guardar(dados);
  }

  function alternarTalentoGuardado(sessao, talentoId) {
    if (sessao?.tipo !== "empresa") return falha("Só as empresas guardam talentos.");
    const dados = repo().lerBase();
    if (!dados.talentos.some((item) => item.id === Number(talentoId))) return falha("Talento não encontrado.");
    dados.talentosGuardados = dados.talentosGuardados || [];
    const empresaId = Number(sessao.perfilId);
    const indice = dados.talentosGuardados.findIndex((item) => item.empresaId === empresaId && item.talentoId === Number(talentoId));
    if (indice >= 0) dados.talentosGuardados.splice(indice, 1);
    else dados.talentosGuardados.push({ empresaId, talentoId: Number(talentoId), guardadoEm: hub().dataHojeIso() });
    return guardar(dados);
  }

  // ---------- Talento ----------

  function listarVagasParaTalento(sessao) {
    if (sessao?.tipo !== "talento") return [];
    const dados = repo().lerBase();
    const talento = dados.talentos.find((item) => item.id === Number(sessao.perfilId));
    const competencias = competenciasDe(talento);
    return dados.oportunidades
      .filter((item) => vagaVisivel(item, dados) && (item.estado || "Aberta") === "Aberta")
      .map((item) => ({
        ...item, ...avaliarCompatibilidade(competencias, item.competencias),
        guardada: (dados.favoritos || []).some((f) => String(f.talentoId) === String(talento.id) && f.oportunidadeId === item.id),
        candidatada: dados.candidaturas.some((c) => c.talentoId === talento.id && c.oportunidadeId === item.id)
      }))
      .sort((a, b) => b.percentagem - a.percentagem);
  }

  function documentoValido(documento) {
    return documento && documento.ficheiro && texto(documento.ficheiro, 120).length > 0 && TIPOS_DOCUMENTO.includes(documento.tipo);
  }

  function submeterCandidatura(sessao, oportunidadeId, { mensagem, documentos = {}, projectoId }) {
    if (sessao?.tipo !== "talento") return falha("Só os talentos se candidatam.");
    const base = repo().lerBase();
    const oportunidade = base.oportunidades.find((item) => item.id === Number(oportunidadeId));
    if (!oportunidade) return falha("Vaga não encontrada.");
    if (!vagaVisivel(oportunidade, base)) return falha("Esta vaga já não aceita candidaturas.");
    const pedidos = oportunidade.documentos || ["CV"];
    const falta = pedidos.filter((nome) => !documentoValido(documentos[nome]));
    if (falta.length) return falha(`Falta anexar: ${falta.join(", ")}.`);

    const resultado = hub().candidatarOportunidade(sessao, oportunidade.id, texto(mensagem, 1500));
    if (!resultado.sucesso) return resultado;

    const dados = repo().lerBase();
    const candidatura = dados.candidaturas.find((item) => item.id === resultado.candidatura.id);
    const projecto = dados.projectos.find((item) => item.id === Number(projectoId) && item.talentoId === Number(sessao.perfilId));
    candidatura.projectoId = projecto ? projecto.id : null;
    candidatura.notaPrivada = "";
    candidatura.documentos = pedidos.map((nome) => ({
      nome, ficheiro: texto(documentos[nome].ficheiro, 120), tipo: documentos[nome].tipo, anexadoEm: hub().dataHojeIso()
    }));
    registar(dados, sessao, { accao: `Candidatou-se a «${oportunidade.titulo}»`, alvo: `Candidatura #${candidatura.id}`, categoria: "Recrutamento" });
    return guardar(dados);
  }

  const ETAPA_RESPOSTA = 3;

  function etapaDaCandidatura(estado) {
    if (estado === "Seleccionada" || estado === "Não seleccionada" || estado === "Em decisão") return 3;
    const indice = COLUNAS_QUADRO.indexOf(estado);
    return indice < 0 ? 0 : indice;
  }

  function listarCandidaturasDoTalento(sessao) {
    if (sessao?.tipo !== "talento") return [];
    const dados = repo().lerBase();
    return dados.candidaturas
      .filter((item) => item.talentoId === Number(sessao.perfilId))
      .map((item) => {
        const oportunidade = dados.oportunidades.find((o) => o.id === item.oportunidadeId);
        const etapa = etapaDaCandidatura(item.estado);
        return { id: item.id, oportunidadeId: item.oportunidadeId, titulo: oportunidade?.titulo || item.titulo, empresa: oportunidade?.empresa || item.empresa, estado: item.estado, etapa, podeRetirar: etapa < ETAPA_RESPOSTA };
      });
  }

  // Só o próprio talento e só antes da Resposta. Os documentos e a nota privada vivem dentro da candidatura e saem com ela.
  function retirarCandidatura(sessao, id) {
    if (sessao?.tipo !== "talento") return falha("Só o talento pode retirar a candidatura.");
    const dados = repo().lerBase();
    const indice = dados.candidaturas.findIndex((item) => item.id === Number(id));
    const candidatura = dados.candidaturas[indice];
    if (!candidatura || candidatura.talentoId !== Number(sessao.perfilId)) return falha("Candidatura não encontrada.");
    if (etapaDaCandidatura(candidatura.estado) >= ETAPA_RESPOSTA) return falha("Esta candidatura já está na etapa de resposta e não pode ser retirada.");

    const oportunidade = dados.oportunidades.find((item) => item.id === candidatura.oportunidadeId);
    const titulo = oportunidade?.titulo || candidatura.titulo || "vaga";
    dados.candidaturas.splice(indice, 1);
    if (oportunidade) {
      hub().adicionarNotificacao(dados, {
        destinatarioTipo: "empresa", destinatarioId: oportunidade.empresaId, titulo: "Candidatura retirada",
        mensagem: `${sessao.nome} retirou a candidatura a "${titulo}".`, tipo: "info", ligacao: "candidates.html"
      });
    }
    registar(dados, sessao, { accao: `Retirou a candidatura a «${titulo}»`, alvo: `Candidatura #${candidatura.id}`, categoria: "Recrutamento", estadoAnterior: candidatura.estado, estadoNovo: "Retirada" });
    return guardar(dados);
  }

  // ---------- Empresa ----------

  function empresaDaSessao(dados, sessao) {
    return sessao?.tipo === "empresa" ? dados.empresas.find((item) => item.id === Number(sessao.perfilId)) : null;
  }

  function listarVagasDaEmpresa(sessao) {
    const dados = repo().lerBase();
    const empresa = empresaDaSessao(dados, sessao);
    if (!empresa) return [];
    return dados.oportunidades.filter((item) => item.empresaId === empresa.id).map((item) => ({
      ...item, candidatos: dados.candidaturas.filter((c) => c.oportunidadeId === item.id).length,
      oculta: (item.estadoModeracao || "Publicado") !== "Publicado"
    }));
  }

  function publicarVaga(sessao, { titulo, competencias, documentos, prazo }) {
    const dados = repo().lerBase();
    const empresa = empresaDaSessao(dados, sessao);
    if (!empresa) return falha("Só as empresas publicam vagas.");
    const tituloLimpo = texto(titulo, 120);
    if (tituloLimpo.length < 3) return falha("Escreve o título da vaga (pelo menos 3 caracteres).");
    const prazoLimpo = /^\d{4}-\d{2}-\d{2}$/.test(String(prazo || "")) ? prazo : "";
    if (!prazoLimpo || prazoLimpo < hub().dataHojeIso()) return falha("Escolhe um prazo a partir de hoje.");
    const lista = String(competencias || "").split(",").map((item) => texto(item, 40)).filter(Boolean);
    if (!lista.length) return falha("Indica pelo menos uma competência.");

    const resultado = hub().criarOportunidade(sessao, {
      titulo: tituloLimpo, tipo: "Estágio", modalidade: "Presencial", localizacao: String(empresa.localizacao || "Maputo").split(",")[0],
      prazo: prazoLimpo, descricao: `${empresa.nome} procura talento do ITC para ${tituloLimpo}.`, competencias: lista.join(", "),
      documentos: (documentos || []).filter((nome) => DOCUMENTOS_VAGA.includes(nome))
    });
    if (!resultado.sucesso) return resultado;

    const base = repo().lerBase();
    base.publicacoes.unshift({
      id: repo().proximoId(base, "publicacao"), autorTipo: "empresa", autorId: empresa.id, tipo: "Vaga", texto: `Abrimos uma nova vaga: ${tituloLimpo}.`,
      criadaEm: hub().dataHoraActual(), gostosBase: 0, gostosPor: [], guardadaPor: [], denunciadaPor: [], comentarios: [], fotos: [],
      oportunidadeId: resultado.oportunidade.id, estadoModeracao: "Publicado"
    });
    registar(base, sessao, { accao: `Publicou a vaga «${tituloLimpo}»`, alvo: `Vaga #${resultado.oportunidade.id}`, categoria: "Conteúdo" });
    return guardar(base);
  }

  function alternarVagaAberta(sessao, id) {
    const dados = repo().lerBase();
    const vaga = dados.oportunidades.find((item) => item.id === Number(id));
    if (!vaga || !empresaDaSessao(dados, sessao) || vaga.empresaId !== Number(sessao.perfilId)) return falha("Só podes alterar as tuas vagas.");
    const aberta = (vaga.estado || "Aberta") === "Aberta";
    const resultado = hub().alterarEstadoOportunidade(sessao, vaga.id, aberta ? "Encerrada" : "Aberta");
    if (!resultado.sucesso) return resultado;
    const base = repo().lerBase();
    registar(base, sessao, { accao: `${aberta ? "Fechou" : "Reabriu"} a vaga «${vaga.titulo}»`, alvo: `Vaga #${vaga.id}`, categoria: "Conteúdo" });
    return guardar(base);
  }

  function candidaturaDaEmpresa(dados, sessao, id) {
    const empresa = empresaDaSessao(dados, sessao);
    const candidatura = dados.candidaturas.find((item) => item.id === Number(id));
    const oportunidade = candidatura && dados.oportunidades.find((item) => item.id === candidatura.oportunidadeId);
    if (!empresa || !oportunidade || oportunidade.empresaId !== empresa.id) return null;
    return { candidatura, oportunidade, talento: dados.talentos.find((item) => item.id === candidatura.talentoId) };
  }

  function listarQuadro(sessao) {
    const dados = repo().lerBase();
    const empresa = empresaDaSessao(dados, sessao);
    if (!empresa) return [];
    return dados.candidaturas
      .map((item) => candidaturaDaEmpresa(dados, sessao, item.id))
      .filter(Boolean)
      .map(({ candidatura, oportunidade, talento }) => ({
        id: candidatura.id, talentoId: talento.id, nome: talento.nome, iniciais: talento.iniciais, foto: talento.fotoPerfil || "",
        vaga: oportunidade.titulo, estado: candidatura.estado, coluna: etapaDaCandidatura(candidatura.estado),
        compatibilidade: avaliarCompatibilidade(competenciasDe(talento), oportunidade.competencias).percentagem
      }));
  }

  // Mover pelo quadro limpa sempre uma decisão anterior: o talento passa a ver o estado da nova coluna.
  function moverCandidatura(sessao, id, coluna) {
    const dados = repo().lerBase();
    const encontrada = candidaturaDaEmpresa(dados, sessao, id);
    if (!encontrada) return falha("Candidatura não encontrada.");
    const destino = Number(coluna);
    if (!(destino >= 0 && destino < COLUNAS_QUADRO.length)) return falha("Coluna inválida.");
    if (etapaDaCandidatura(encontrada.candidatura.estado) === destino && COLUNAS_QUADRO[destino] === encontrada.candidatura.estado) return { sucesso: true };
    const resultado = hub().actualizarEstadoCandidatura(sessao, id, COLUNAS_QUADRO[destino]);
    if (!resultado.sucesso) return resultado;
    const base = repo().lerBase();
    registar(base, sessao, { accao: `Moveu a candidatura de ${encontrada.talento.nome} para ${["Enviada", "Análise", "Entrevista", "Resposta"][destino]}`, alvo: `Candidatura #${id}`, categoria: "Recrutamento" });
    return guardar(base);
  }

  function decidirCandidatura(sessao, id, decisao) {
    const estados = { aceitar: "Seleccionada", entrevista: "Entrevista", recusar: "Não seleccionada" };
    const rotulos = { aceitar: "Candidatura aceite", entrevista: "Chamada para entrevista", recusar: "Candidatura não seleccionada" };
    const dados = repo().lerBase();
    const encontrada = candidaturaDaEmpresa(dados, sessao, id);
    if (!encontrada || !estados[decisao]) return falha("Não foi possível decidir esta candidatura.");
    const resultado = hub().actualizarEstadoCandidatura(sessao, id, estados[decisao]);
    if (!resultado.sucesso) return resultado;
    const base = repo().lerBase();
    registar(base, sessao, { accao: `${rotulos[decisao]}: ${encontrada.talento.nome} · ${encontrada.oportunidade.titulo}`, alvo: `Candidatura #${id}`, categoria: "Recrutamento" });
    return guardar(base);
  }

  // A consulta fica na auditoria; o administrador vê que houve consulta, nunca os documentos nem a nota privada.
  function abrirAnalise(sessao, id) {
    const dados = repo().lerBase();
    const encontrada = candidaturaDaEmpresa(dados, sessao, id);
    if (!encontrada) return null;
    const { candidatura, oportunidade, talento } = encontrada;
    registar(dados, sessao, { accao: `Consultou a candidatura de ${talento.nome}`, alvo: `Candidatura #${id}`, categoria: "Acesso" });
    repo().guardarBase(dados);
    const competencias = competenciasDe(talento);
    const projecto = dados.projectos.find((item) => item.id === candidatura.projectoId) || dados.projectos.find((item) => item.talentoId === talento.id);
    return {
      id: candidatura.id, talentoId: talento.id, nome: talento.nome, iniciais: talento.iniciais, foto: talento.fotoPerfil || "",
      vaga: oportunidade.titulo, estado: candidatura.estado, curso: `${talento.curso} · ${talento.ano}`, bio: talento.bio, competencias,
      compatibilidade: avaliarCompatibilidade(competencias, oportunidade.competencias),
      documentos: candidatura.documentos || [], mensagem: candidatura.mensagem || "Sem mensagem.",
      projecto: projecto ? projecto.titulo : "Nenhum", notaPrivada: candidatura.notaPrivada || ""
    };
  }

  function guardarNotaPrivada(sessao, id, nota) {
    const dados = repo().lerBase();
    const encontrada = candidaturaDaEmpresa(dados, sessao, id);
    if (!encontrada) return falha("Candidatura não encontrada.");
    encontrada.candidatura.notaPrivada = texto(nota, 1000);
    return guardar(dados);
  }

  function listarTalentosParaEmpresa(sessao) {
    const dados = repo().lerBase();
    const empresa = empresaDaSessao(dados, sessao);
    if (!empresa) return [];
    const abertas = dados.oportunidades.filter((item) => item.empresaId === empresa.id && (item.estado || "Aberta") === "Aberta" && vagaVisivel(item, dados));
    return dados.talentos.map((talento) => {
      const competencias = competenciasDe(talento);
      const melhor = abertas.map((vaga) => ({ titulo: vaga.titulo, percentagem: avaliarCompatibilidade(competencias, vaga.competencias).percentagem }))
        .sort((a, b) => b.percentagem - a.percentagem)[0];
      const projecto = dados.projectos.find((item) => item.talentoId === talento.id && (item.estadoModeracao || "Publicado") === "Publicado");
      return {
        id: talento.id, nome: talento.nome, iniciais: talento.iniciais, foto: talento.fotoPerfil || "", banner: talento.banner || "",
        titulo: talento.tituloPerfil || `${talento.curso} · ${talento.ano}`, competencias, projecto: projecto ? projecto.titulo : "Ainda sem projecto",
        melhor: melhor && melhor.percentagem ? melhor : null,
        guardado: (dados.talentosGuardados || []).some((item) => item.empresaId === empresa.id && item.talentoId === talento.id)
      };
    });
  }

  // ---------- Administração ----------

  function soAdministrador(sessao) {
    return sessao?.tipo === "administrador";
  }

  function estadoDaConta(dados, utilizador) {
    if (utilizador.tipo === "empresa") {
      const empresa = dados.empresas.find((item) => item.id === utilizador.perfilId);
      if (empresa && empresa.estadoAprovacao !== "Aprovada" && utilizador.estado === "Activa") return empresa.estadoAprovacao;
    }
    if (utilizador.estado === "Suspensa temporariamente" || utilizador.estado === "Banida") return "Suspensa";
    return utilizador.estado || "Activa";
  }

  function listarContas(sessao) {
    if (!soAdministrador(sessao)) return [];
    const dados = repo().lerBase();
    return dados.utilizadores.filter((item) => item.tipo !== "administrador").map((item) => ({
      id: item.id, nome: item.nome, iniciais: item.iniciais, email: item.email, tipo: item.tipo === "empresa" ? "Empresa" : "Talento",
      perfilId: item.perfilId, estado: estadoDaConta(dados, item)
    }));
  }

  function accaoConta(sessao, utilizadorId, accao, motivo) {
    if (!soAdministrador(sessao)) return falha("Acção exclusiva do administrador.");
    const dados = repo().lerBase();
    const utilizador = dados.utilizadores.find((item) => item.id === utilizadorId);
    if (!utilizador) return falha("Conta não encontrada.");
    if (accao === "aprovar" || accao === "rejeitar") {
      if (utilizador.tipo !== "empresa") return falha("Só as empresas precisam de aprovação.");
      const resultado = hub().aprovarOuRejeitarEmpresa(sessao, utilizador.perfilId, accao === "aprovar" ? "Aprovada" : "Rejeitada", motivo);
      return resultado.sucesso ? { sucesso: true } : resultado;
    }
    const resultado = hub().alterarEstadoConta(sessao, utilizadorId, accao, motivo);
    if (!resultado.sucesso) return resultado;
    // Uma conta suspensa perde as sessões abertas e deixa de conseguir entrar.
    if (accao === "suspender") {
      const base = repo().lerBase();
      base.sessoesActivas = base.sessoesActivas.filter((item) => item.utilizadorId !== utilizadorId);
      guardar(base);
    }
    return { sucesso: true };
  }

  function listarConteudos(sessao) {
    if (!soAdministrador(sessao)) return [];
    const dados = repo().lerBase();
    return [
      ...dados.publicacoes.map((item) => ({
        tipo: "publicacao", id: item.id, titulo: obterMembro(dados, item.autorTipo, item.autorId)?.nome || "Conta removida",
        texto: item.texto || "(publicação sem texto)", oculto: item.estadoModeracao !== "Publicado"
      })),
      ...dados.oportunidades.map((item) => ({
        tipo: "oportunidade", id: item.id, titulo: item.titulo, texto: item.empresa, oculto: (item.estadoModeracao || "Publicado") !== "Publicado"
      }))
    ];
  }

  function moderar(sessao, tipo, id, accao, motivo) {
    if (!soAdministrador(sessao)) return falha("Acção exclusiva do administrador.");
    if (tipo === "oportunidade") {
      const resultado = hub().moderarConteudo(sessao, "oportunidade", id, accao, motivo);
      return resultado.sucesso ? { sucesso: true } : resultado;
    }
    const limpo = texto(motivo, 300);
    if (limpo.length < hub().JUSTIFICACAO_MINIMA) return falha(`Escreve uma justificação com pelo menos ${hub().JUSTIFICACAO_MINIMA} caracteres.`);
    const dados = repo().lerBase();
    const publicacao = dados.publicacoes.find((item) => item.id === Number(id));
    if (!publicacao || !["ocultar", "restaurar"].includes(accao)) return falha("Publicação não encontrada.");
    const anterior = publicacao.estadoModeracao;
    publicacao.estadoModeracao = accao === "ocultar" ? "Ocultado" : "Publicado";
    const autor = obterMembro(dados, publicacao.autorTipo, publicacao.autorId)?.nome || "conta removida";
    registar(dados, sessao, { accao: `${accao === "ocultar" ? "Ocultou" : "Restaurou"} conteúdo de ${autor}`, alvo: `Publicação #${publicacao.id}`, categoria: "Administração", motivo: limpo, estadoAnterior: anterior, estadoNovo: publicacao.estadoModeracao });
    return guardar(dados);
  }

  function listarDenuncias(sessao) {
    if (!soAdministrador(sessao)) return [];
    return (repo().lerBase().denuncias || []).map((item) => ({
      id: item.id, alvo: item.alvoTitulo, por: item.denuncianteNome, categoria: item.categoria,
      aberta: ["Pendente", "Em análise"].includes(item.estado), estado: ["Pendente", "Em análise"].includes(item.estado) ? "Aberta" : item.estado
    }));
  }

  function resolverDenuncia(sessao, id, motivo) {
    const resultado = hub().analisarDenuncia(sessao, id, { estado: "Resolvida", decisaoAdministrativa: motivo });
    return resultado.sucesso ? { sucesso: true } : resultado;
  }

  function listarRegistos(sessao, categoria = "Todos") {
    if (!soAdministrador(sessao)) return [];
    return (repo().lerBase().logsAuditoria || [])
      .map((item) => ({
        id: item.id, data: item.data, actor: item.actor || item.administrador || "sistema", categoria: item.categoria || "Administração",
        descricao: item.descricao || (item.alvo ? `${item.accao}: ${item.alvo}` : item.accao), motivo: item.motivo || ""
      }))
      .filter((item) => categoria === "Todos" || item.categoria === categoria)
      .sort((a, b) => String(b.data).localeCompare(String(a.data)) || b.id - a.id);
  }

  function listarSessoes(sessao) {
    return soAdministrador(sessao) ? repo().lerBase().sessoesActivas : [];
  }

  function terminarSessaoActiva(sessao, id, motivo) {
    if (!soAdministrador(sessao)) return falha("Acção exclusiva do administrador.");
    const limpo = texto(motivo, 300);
    if (limpo.length < hub().JUSTIFICACAO_MINIMA) return falha(`Escreve uma justificação com pelo menos ${hub().JUSTIFICACAO_MINIMA} caracteres.`);
    const dados = repo().lerBase();
    const alvo = dados.sessoesActivas.find((item) => item.id === Number(id));
    if (!alvo) return falha("Esta sessão já terminou.");
    dados.sessoesActivas = dados.sessoesActivas.filter((item) => item.id !== alvo.id);
    registar(dados, sessao, { accao: `Terminou a sessão de ${alvo.nome}`, alvo: alvo.dispositivo, categoria: "Segurança", motivo: limpo });
    return guardar(dados);
  }

  function obterResumoAdmin(sessao) {
    if (!soAdministrador(sessao)) return null;
    const dados = repo().lerBase();
    const contas = listarContas(sessao);
    return {
      contas: contas.length,
      empresasPorAprovar: contas.filter((item) => item.estado === "Pendente").length,
      denunciasAbertas: (dados.denuncias || []).filter((item) => ["Pendente", "Em análise"].includes(item.estado)).length,
      sessoes: dados.sessoesActivas.length,
      conteudos: dados.publicacoes.length + dados.oportunidades.length
    };
  }

  function contarTalentosGuardados(sessao) {
    if (sessao?.tipo !== "empresa") return 0;
    return (repo().lerBase().talentosGuardados || []).filter((item) => item.empresaId === Number(sessao.perfilId)).length;
  }

  window.ITCComunidade = {
    TIPOS_PUBLICACAO, DOCUMENTOS_VAGA, TIPOS_DOCUMENTO, COLUNAS_QUADRO, CATEGORIAS_REGISTO, MAXIMO_FOTOS, MAXIMO_COMPETENCIAS,
    autorDaSessao, avaliarCompatibilidade, quando,
    listarPublicacoes, publicar, alternarGosto, alternarGuardada, votar, alternarParticipacao, comentar, apagarPublicacao, denunciarPublicacao,
    obterPerfil, actualizarPerfil, definirImagem, alternarTalentoGuardado,
    listarVagasParaTalento, submeterCandidatura, listarCandidaturasDoTalento, retirarCandidatura,
    listarVagasDaEmpresa, publicarVaga, alternarVagaAberta, listarQuadro, moverCandidatura, decidirCandidatura, abrirAnalise, guardarNotaPrivada,
    listarTalentosParaEmpresa, contarTalentosGuardados,
    listarContas, accaoConta, listarConteudos, moderar, listarDenuncias, resolverDenuncia, listarRegistos, listarSessoes, terminarSessaoActiva, obterResumoAdmin
  };
})();
