"use strict";

(function configurarServicosHub() {
  // "Em decisão" é a coluna Resposta do quadro de candidatos antes de a empresa decidir.
  const ESTADOS_CANDIDATURA = Object.freeze(["Enviada", "Em análise", "Entrevista", "Em decisão", "Seleccionada", "Não seleccionada"]);
  const JUSTIFICACAO_MINIMA = 5;
  const ESTADOS_EMPRESA = Object.freeze(["Pendente", "Aprovada", "Rejeitada"]);
  const ESTADOS_DENUNCIA = Object.freeze(["Pendente", "Em análise", "Resolvida", "Arquivada"]);
  const ESTADOS_CONTA_BLOQUEADA = Object.freeze(["Suspensa temporariamente", "Banida"]);
  const CHAVE_RECUPERACAO_DEMO = "itcTalentHubRecuperacaoDemo";

  function repo() {
    if (!window.ITCRepositorioLocal) {
      throw new Error("O repositório local não está carregado.");
    }
    return window.ITCRepositorioLocal;
  }

  function normalizarEmail(email) {
    return String(email || "").trim().toLocaleLowerCase("pt-PT");
  }

  function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function validarUrlSegura(valor) {
    const texto = String(valor || "").trim();
    if (!texto) return true;
    try {
      const url = new URL(texto.startsWith("http://") || texto.startsWith("https://") ? texto : `https://${texto}`);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }

  // As imagens chegam já reduzidas pela interface; o limite protege o localStorage de valores maiores.
  const MAXIMO_IMAGEM = 400000;

  function imagemValida(valor) {
    return typeof valor === "string" && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(valor) && valor.length <= MAXIMO_IMAGEM;
  }

  function normalizarUrl(valor) {
    const texto = String(valor || "").trim();
    if (!texto) return "";
    if (texto.startsWith("http://") || texto.startsWith("https://")) return texto;
    return `https://${texto}`;
  }

  function gerarIniciais(nome) {
    const partes = String(nome || "").trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return "IT";
    return partes.slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  }

  function dataHojeIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function dataHoraActual() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    const hora = String(agora.getHours()).padStart(2, "0");
    const min = String(agora.getMinutes()).padStart(2, "0");
    return `${ano}-${mes}-${dia} ${hora}:${min}`;
  }

  function adicionarNotificacao(dados, { destinatarioTipo, destinatarioId, titulo, mensagem, tipo = "info", ligacao = "" }) {
    if (!Array.isArray(dados.notificacoes)) dados.notificacoes = [];
    dados.notificacoes.unshift({
      id: repo().proximoId(dados, "notificacao"),
      destinatarioTipo,
      destinatarioId,
      titulo,
      mensagem,
      tipo,
      ligacao,
      lida: false,
      criadaEm: dataHoraActual()
    });
  }

  function adicionarLogAuditoria(dados, { administrador, actor, accao, alvo, motivo, estadoAnterior, estadoNovo, resultado = "Sucesso", categoria = "Administração" }) {
    if (!Array.isArray(dados.logsAuditoria)) dados.logsAuditoria = [];
    dados.logsAuditoria.unshift({
      id: repo().proximoId(dados, "log"),
      data: dataHoraActual(),
      actor: actor || administrador || "Administração ITC",
      categoria,
      accao,
      alvo,
      resultado,
      motivo,
      estadoAnterior,
      estadoNovo
    });
  }

  function sanitizarUtilizadorParaSessao(utilizador) {
    return {
      id: utilizador.id,
      perfilId: utilizador.perfilId,
      perfilPublicoId: utilizador.perfilPublicoId || utilizador.perfilId || utilizador.id,
      tipo: utilizador.tipo,
      nome: utilizador.nome,
      iniciais: utilizador.iniciais || gerarIniciais(utilizador.nome),
      funcao: utilizador.funcao,
      rotaInicial: utilizador.rotaInicial,
      demonstrativa: true
    };
  }

  // --- AUTENTICAÇÃO, REGISTO, ACTIVAÇÃO E RECUPERAÇÃO ---

  function autenticarCredenciais(email, palavraPasse) {
    const dados = repo().lerBase();
    const emailNorm = normalizarEmail(email);
    const utilizador = dados.utilizadores.find((u) => normalizarEmail(u.email) === emailNorm);

    if (!utilizador) {
      return { sucesso: false, motivo: "credenciais" };
    }

    const hashCalculado = repo().gerarHashPalavraPasse(String(palavraPasse || ""), utilizador.sal);
    if (hashCalculado !== utilizador.palavraPasseHash) {
      return { sucesso: false, motivo: "credenciais" };
    }

    if (ESTADOS_CONTA_BLOQUEADA.includes(utilizador.estado)) {
      return { sucesso: false, motivo: "acesso", estado: utilizador.estado };
    }

    if (utilizador.tipo === "talento" && utilizador.activada === false) {
      return { sucesso: false, motivo: "inactiva" };
    }

    return { sucesso: true, conta: sanitizarUtilizadorParaSessao(utilizador) };
  }

  function autenticarContaDemo(tipo) {
    const dados = repo().lerBase();
    const idsDemo = {
      talento: "talento-demo",
      empresa: "empresa-demo",
      administrador: "admin-demo"
    };
    const utilizador = dados.utilizadores.find((u) => u.id === idsDemo[tipo] && u.tipo === tipo)
      || dados.utilizadores.find((u) => u.tipo === tipo);

    if (!utilizador) {
      return { sucesso: false, motivo: "indisponivel" };
    }
    if (ESTADOS_CONTA_BLOQUEADA.includes(utilizador.estado)) {
      return { sucesso: false, motivo: "acesso", estado: utilizador.estado };
    }
    return { sucesso: true, conta: sanitizarUtilizadorParaSessao(utilizador) };
  }

  function registarTalento({ nome, email, palavraPasse, curso, ano, tipoTalento }) {
    const nomeLimpo = String(nome || "").trim();
    const emailNorm = normalizarEmail(email);
    if (nomeLimpo.length < 3) return { sucesso: false, erro: "Indica um nome completo válido." };
    if (!validarEmail(emailNorm)) return { sucesso: false, erro: "Introduz um email válido." };
    if (String(palavraPasse || "").length < 8) return { sucesso: false, erro: "A palavra-passe deve ter pelo menos 8 caracteres." };

    const dados = repo().lerBase();
    if (dados.utilizadores.some((u) => normalizarEmail(u.email) === emailNorm)) {
      return { sucesso: false, erro: "Já existe uma conta associada a este email." };
    }

    const talentoId = repo().proximoId(dados, "talento");
    const utilizadorId = `talento-${talentoId}`;
    const iniciais = gerarIniciais(nomeLimpo);
    const sal = repo().gerarSal();
    const palavraPasseHash = repo().gerarHashPalavraPasse(palavraPasse, sal);
    const cursoFinal = String(curso || "Programação de Sistemas").trim();
    const anoFinal = String(ano || "3.º ano").trim();
    const tipoFinal = tipoTalento === "Antigo aluno" ? "Antigo aluno" : "Estudante finalista";

    const novoTalento = {
      id: talentoId,
      utilizadorId,
      nome: nomeLimpo,
      iniciais,
      email: emailNorm,
      telefone: "",
      curso: cursoFinal,
      ano: anoFinal,
      tipoTalento: tipoFinal,
      localizacao: "Maputo, Moçambique",
      fotoPerfil: "",
      bio: `${tipoFinal} do ITC em ${cursoFinal}. Perfil em construção no ITC Talent Hub.`,
      disponibilidade: "Imediata",
      estadoEmpregabilidade: "Disponível para estágio",
      competenciasTecnicas: [],
      competenciasInterpessoais: [],
      competencias: [],
      experiencias: [],
      formacaoAcademica: [{
        id: `form-${Date.now()}`,
        instituicao: "Instituto de Transportes e Comunicações (ITC)",
        curso: cursoFinal,
        periodo: anoFinal,
        estado: tipoFinal === "Antigo aluno" ? "Concluído" : "Em curso"
      }],
      certificados: [],
      idiomas: [{ id: `idi-${Date.now()}`, idioma: "Português", nivel: "Nativo" }],
      github: "",
      portfolio: "",
      contaActivada: true
    };

    const novoUtilizador = {
      id: utilizadorId,
      perfilId: talentoId,
      perfilPublicoId: talentoId,
      tipo: "talento",
      nome: nomeLimpo,
      iniciais,
      funcao: `Talento · ${anoFinal}`,
      email: emailNorm,
      sal,
      palavraPasseHash,
      rotaInicial: "pages/dashboard.html",
      estado: "Activa",
      activada: true
    };

    dados.talentos.push(novoTalento);
    dados.utilizadores.push(novoUtilizador);
    adicionarNotificacao(dados, {
      destinatarioTipo: "talento",
      destinatarioId: talentoId,
      titulo: "Bem-vindo ao ITC Talent Hub",
      mensagem: "Completa o teu perfil profissional e publica o teu primeiro projecto para te destacares.",
      tipo: "sucesso",
      ligacao: "edit-profile.html"
    });
    repo().guardarBase(dados);
    return { sucesso: true, conta: sanitizarUtilizadorParaSessao(novoUtilizador) };
  }

  function activarTalento({ email, codigoActivacao, palavraPasse }) {
    const emailNorm = normalizarEmail(email);
    const codigoLimpo = String(codigoActivacao || "").trim().toUpperCase();
    if (!validarEmail(emailNorm)) return { sucesso: false, erro: "Indica o email institucional do talento." };
    if (!codigoLimpo) return { sucesso: false, erro: "Indica o código de activação." };
    if (String(palavraPasse || "").length < 8) return { sucesso: false, erro: "Define uma palavra-passe com pelo menos 8 caracteres." };

    const dados = repo().lerBase();
    const talento = dados.talentos.find((t) => normalizarEmail(t.email) === emailNorm);
    const utilizador = dados.utilizadores.find((u) => normalizarEmail(u.email) === emailNorm && u.tipo === "talento");

    if (!talento || !utilizador) {
      return { sucesso: false, erro: "Não foi encontrado um registo prévio de talento com esse email." };
    }

    if (talento.contaActivada && utilizador.activada) {
      return { sucesso: false, erro: "Esta conta de talento já se encontra activada. Utiliza o formulário de entrada." };
    }

    if (talento.codigoActivacaoDemo && codigoLimpo !== String(talento.codigoActivacaoDemo).toUpperCase()) {
      return { sucesso: false, erro: "Código de activação inválido para este registo de demonstração." };
    }

    const sal = repo().gerarSal();
    utilizador.sal = sal;
    utilizador.palavraPasseHash = repo().gerarHashPalavraPasse(palavraPasse, sal);
    utilizador.activada = true;
    utilizador.estado = "Activa";
    talento.contaActivada = true;

    adicionarNotificacao(dados, {
      destinatarioTipo: "talento",
      destinatarioId: talento.id,
      titulo: "Conta de talento activada",
      mensagem: "A tua conta do ITC foi activada com sucesso. Já podes candidatar-te a oportunidades.",
      tipo: "sucesso",
      ligacao: "profile.html"
    });
    adicionarLogAuditoria(dados, {
      administrador: "Sistema (Activação)",
      accao: "Conta de talento activada",
      alvo: talento.nome,
      motivo: "Activação demonstrativa concluída pelo próprio talento",
      estadoAnterior: "Pendente de activação",
      estadoNovo: "Activa"
    });
    repo().guardarBase(dados);
    return { sucesso: true, conta: sanitizarUtilizadorParaSessao(utilizador) };
  }

  function registarEmpresa({ nome, email, palavraPasse, area, localizacao, website, descricao }) {
    const nomeLimpo = String(nome || "").trim();
    const emailNorm = normalizarEmail(email);
    if (nomeLimpo.length < 3) return { sucesso: false, erro: "Indica o nome da organização." };
    if (!validarEmail(emailNorm)) return { sucesso: false, erro: "Introduz um email institucional válido." };
    if (String(palavraPasse || "").length < 8) return { sucesso: false, erro: "A palavra-passe deve ter pelo menos 8 caracteres." };
    if (!validarUrlSegura(website)) return { sucesso: false, erro: "O website deve começar por http:// ou https://." };

    const dados = repo().lerBase();
    if (dados.utilizadores.some((u) => normalizarEmail(u.email) === emailNorm)) {
      return { sucesso: false, erro: "Já existe uma conta associada a este email." };
    }

    const empresaId = repo().proximoId(dados, "empresa");
    const utilizadorId = `empresa-${empresaId}`;
    const sigla = gerarIniciais(nomeLimpo);
    const sal = repo().gerarSal();
    const palavraPasseHash = repo().gerarHashPalavraPasse(palavraPasse, sal);
    const areaFinal = String(area || "Tecnologia e Serviços").trim();

    const novaEmpresa = {
      id: empresaId,
      utilizadorId,
      nome: nomeLimpo,
      sigla,
      area: areaFinal,
      localizacao: String(localizacao || "Maputo, Moçambique").trim(),
      descricao: String(descricao || "Organização parceira registada no ITC Talent Hub.").trim(),
      experienciaTalentos: "Em fase de configuração do perfil de acolhimento.",
      areasTrabalho: [areaFinal],
      website: normalizarUrl(website),
      equipa: "Equipa em crescimento",
      emailContacto: emailNorm,
      estadoAprovacao: "Pendente",
      motivoAprovacao: "Registo submetido; aguarda aprovação da administração.",
      criadaEm: dataHojeIso()
    };

    const novoUtilizador = {
      id: utilizadorId,
      perfilId: empresaId,
      perfilPublicoId: empresaId,
      tipo: "empresa",
      nome: nomeLimpo,
      iniciais: sigla,
      funcao: `Empresa · ${areaFinal}`,
      email: emailNorm,
      sal,
      palavraPasseHash,
      rotaInicial: "pages/company/company-dashboard.html",
      estado: "Activa",
      activada: true
    };

    dados.empresas.push(novaEmpresa);
    dados.utilizadores.push(novoUtilizador);
    adicionarNotificacao(dados, {
      destinatarioTipo: "empresa",
      destinatarioId: empresaId,
      titulo: "Registo submetido para aprovação",
      mensagem: "A tua empresa está em análise administrativa. Assim que for aprovada poderás publicar oportunidades.",
      tipo: "aviso",
      ligacao: "company-profile.html"
    });
    adicionarNotificacao(dados, {
      destinatarioTipo: "administrador",
      destinatarioId: 1,
      titulo: "Nova empresa pendente de aprovação",
      mensagem: `${nomeLimpo} submeteu registo para aprovação na plataforma.`,
      tipo: "info",
      ligacao: "entities.html"
    });
    adicionarLogAuditoria(dados, {
      administrador: "Sistema (Registo)",
      accao: "Registo de empresa submetido",
      alvo: nomeLimpo,
      motivo: "Nova organização aguarda aprovação administrativa",
      estadoAnterior: "Não registada",
      estadoNovo: "Pendente"
    });
    repo().guardarBase(dados);
    return { sucesso: true, conta: sanitizarUtilizadorParaSessao(novoUtilizador) };
  }

  function solicitarRecuperacaoDemo(email) {
    const emailNorm = normalizarEmail(email);
    if (!validarEmail(emailNorm)) {
      return { sucesso: false, erro: "Introduz um endereço de email válido." };
    }
    const dados = repo().lerBase();
    const utilizador = dados.utilizadores.find((u) => normalizarEmail(u.email) === emailNorm);
    const codigo = `ITC-${Math.floor(100000 + Math.random() * 899999)}`;

    try {
      sessionStorage.setItem(CHAVE_RECUPERACAO_DEMO, JSON.stringify({
        email: emailNorm,
        codigoHash: repo().sha256(codigo),
        expiraEm: Date.now() + 10 * 60 * 1000,
        existe: Boolean(utilizador)
      }));
    } catch {
      return { sucesso: false, erro: "Não foi possível preparar a recuperação demonstrativa nesta sessão." };
    }

    return {
      sucesso: true,
      contaEncontrada: Boolean(utilizador),
      codigoDemonstrativo: utilizador ? codigo : null,
      mensagem: utilizador
        ? "Modo demonstrativo local: nenhum email foi enviado. Utiliza o código local apresentado abaixo."
        : "Se o endereço existir nesta demonstração, um código local seria gerado. Verifica o email introduzido."
    };
  }

  function redefinirPalavraPasseDemo({ email, codigo, novaPalavraPasse }) {
    const emailNorm = normalizarEmail(email);
    const codigoLimpo = String(codigo || "").trim().toUpperCase();
    if (String(novaPalavraPasse || "").length < 8) {
      return { sucesso: false, erro: "A nova palavra-passe deve ter pelo menos 8 caracteres." };
    }

    let pedido = null;
    try {
      pedido = JSON.parse(sessionStorage.getItem(CHAVE_RECUPERACAO_DEMO) || "null");
    } catch {
      pedido = null;
    }

    if (!pedido || pedido.email !== emailNorm || Date.now() > pedido.expiraEm || !pedido.existe) {
      return { sucesso: false, erro: "Pedido de recuperação inválido ou expirado." };
    }

    if (repo().sha256(codigoLimpo) !== pedido.codigoHash) {
      return { sucesso: false, erro: "O código de verificação demonstrativo não confere." };
    }

    const dados = repo().lerBase();
    const utilizador = dados.utilizadores.find((u) => normalizarEmail(u.email) === emailNorm);
    if (!utilizador) {
      return { sucesso: false, erro: "Conta não encontrada." };
    }

    const novoSal = repo().gerarSal();
    utilizador.sal = novoSal;
    utilizador.palavraPasseHash = repo().gerarHashPalavraPasse(novaPalavraPasse, novoSal);
    repo().guardarBase(dados);
    try {
      sessionStorage.removeItem(CHAVE_RECUPERACAO_DEMO);
    } catch {
      // ignora erro ao limpar chave temporária
    }
    return { sucesso: true };
  }

  // --- PERFIL DO TALENTO ---

  function obterTalentoPorId(id) {
    const dados = repo().lerBase();
    return dados.talentos.find((t) => String(t.id) === String(id)) || null;
  }

  function obterTalentoDaSessao(sessao) {
    if (!sessao || sessao.tipo !== "talento") return null;
    const dados = repo().lerBase();
    return dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId))
      || dados.talentos.find((t) => t.utilizadorId === sessao.id)
      || null;
  }

  function calcularPercentagemPerfil(talento, totalProjectos = 0) {
    if (!talento) return 0;
    const pontos = [
      Boolean(talento.nome),
      Boolean(talento.curso && talento.ano),
      Boolean(talento.localizacao),
      Boolean(talento.bio && talento.bio.length >= 20),
      Boolean((talento.competenciasTecnicas || []).length > 0 || (talento.competencias || []).length > 0),
      Boolean((talento.competenciasInterpessoais || []).length > 0),
      Boolean((talento.experiencias || []).length > 0),
      Boolean((talento.formacaoAcademica || []).length > 0),
      Boolean((talento.certificados || []).length > 0 || (talento.idiomas || []).length > 0),
      Boolean(talento.github || talento.portfolio || totalProjectos > 0)
    ];
    return Math.round((pontos.filter(Boolean).length / pontos.length) * 100);
  }

  function actualizarPerfilTalento(sessao, payload) {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Apenas o próprio talento pode editar este perfil." };
    }
    const nome = String(payload.nome || "").trim();
    const curso = String(payload.curso || "").trim();
    const bio = String(payload.bio || "").trim();
    if (nome.length < 3) return { sucesso: false, erro: "Indica o nome completo (mínimo 3 caracteres)." };
    if (!curso) return { sucesso: false, erro: "Indica o curso de formação." };
    if (bio.length < 10) return { sucesso: false, erro: "Escreve um resumo profissional com pelo menos 10 caracteres." };
    if (!validarUrlSegura(payload.github) || !validarUrlSegura(payload.portfolio)) {
      return { sucesso: false, erro: "As ligações externas devem começar por http:// ou https://." };
    }

    const dados = repo().lerBase();
    const talento = dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId) || t.utilizadorId === sessao.id);
    if (!talento) return { sucesso: false, erro: "Perfil de talento não encontrado." };

    const tecnicas = Array.isArray(payload.competenciasTecnicas)
      ? payload.competenciasTecnicas
      : String(payload.competenciasTecnicas || "").split(",").map((s) => s.trim()).filter(Boolean);
    const interpessoais = Array.isArray(payload.competenciasInterpessoais)
      ? payload.competenciasInterpessoais
      : String(payload.competenciasInterpessoais || "").split(",").map((s) => s.trim()).filter(Boolean);

    talento.nome = nome;
    talento.iniciais = gerarIniciais(nome);
    talento.curso = curso;
    talento.ano = String(payload.ano || talento.ano).trim();
    talento.tipoTalento = String(payload.tipoTalento || talento.tipoTalento || "Estudante finalista").trim();
    talento.localizacao = String(payload.localizacao || "").trim();
    talento.telefone = String(payload.telefone || "").trim();
    talento.bio = bio;
    talento.disponibilidade = String(payload.disponibilidade || talento.disponibilidade || "Imediata").trim();
    talento.estadoEmpregabilidade = String(payload.estadoEmpregabilidade || talento.estadoEmpregabilidade || "Disponível para estágio").trim();
    talento.competenciasTecnicas = tecnicas;
    talento.competenciasInterpessoais = interpessoais;
    talento.competencias = Array.from(new Set([...tecnicas, ...interpessoais]));
    talento.github = normalizarUrl(payload.github);
    talento.portfolio = normalizarUrl(payload.portfolio);
    if (payload.removerFoto === true) {
      talento.fotoPerfil = "";
    } else if (typeof payload.fotoPerfil === "string" && payload.fotoPerfil.startsWith("data:image/")) {
      talento.fotoPerfil = payload.fotoPerfil;
    }

    const utilizador = dados.utilizadores.find((u) => u.id === sessao.id);
    if (utilizador) {
      utilizador.nome = talento.nome;
      utilizador.iniciais = talento.iniciais;
      utilizador.funcao = `Talento · ${talento.ano}`;
    }

    dados.projectos.forEach((p) => {
      if (String(p.talentoId || p.autorId) === String(talento.id)) {
        p.autor = talento.nome;
        p.iniciais = talento.iniciais;
        p.curso = talento.curso;
      }
    });

    repo().guardarBase(dados);
    return { sucesso: true, talento, sessaoAtualizada: utilizador ? sanitizarUtilizadorParaSessao(utilizador) : null };
  }

  function guardarItemCurricularTalento(sessao, seccao, item) {
    const seccoesPermitidas = ["experiencias", "formacaoAcademica", "certificados", "idiomas"];
    if (!sessao || sessao.tipo !== "talento") return { sucesso: false, erro: "Sem permissão para alterar este perfil." };
    if (!seccoesPermitidas.includes(seccao)) return { sucesso: false, erro: "Secção curricular inválida." };

    if (seccao === "certificados" && item.ligacao && !validarUrlSegura(item.ligacao)) {
      return { sucesso: false, erro: "A ligação do certificado deve usar http:// ou https://." };
    }

    const dados = repo().lerBase();
    const talento = dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId) || t.utilizadorId === sessao.id);
    if (!talento) return { sucesso: false, erro: "Perfil não encontrado." };
    if (!Array.isArray(talento[seccao])) talento[seccao] = [];

    const limpo = { ...item };
    if (seccao === "certificados" && limpo.ligacao) limpo.ligacao = normalizarUrl(limpo.ligacao);

    if (limpo.id) {
      const idx = talento[seccao].findIndex((x) => String(x.id) === String(limpo.id));
      if (idx >= 0) talento[seccao][idx] = limpo;
      else talento[seccao].push(limpo);
    } else {
      limpo.id = `${seccao.slice(0, 4)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      talento[seccao].push(limpo);
    }

    repo().guardarBase(dados);
    return { sucesso: true, talento };
  }

  function removerItemCurricularTalento(sessao, seccao, itemId) {
    const seccoesPermitidas = ["experiencias", "formacaoAcademica", "certificados", "idiomas"];
    if (!sessao || sessao.tipo !== "talento") return { sucesso: false, erro: "Sem permissão para alterar este perfil." };
    if (!seccoesPermitidas.includes(seccao)) return { sucesso: false, erro: "Secção curricular inválida." };

    const dados = repo().lerBase();
    const talento = dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId) || t.utilizadorId === sessao.id);
    if (!talento) return { sucesso: false, erro: "Perfil não encontrado." };

    talento[seccao] = (talento[seccao] || []).filter((x) => String(x.id) !== String(itemId));
    repo().guardarBase(dados);
    return { sucesso: true, talento };
  }

  // --- PROJECTOS ---

  function listarProjectosPublicos() {
    const dados = repo().lerBase();
    return dados.projectos.filter((p) => (p.estadoModeracao || "Publicado") === "Publicado");
  }

  function listarProjectosDoTalento(talentoId) {
    const dados = repo().lerBase();
    return dados.projectos.filter((p) => String(p.talentoId || p.autorId) === String(talentoId));
  }

  function obterProjectoPorId(id, sessao = null) {
    const dados = repo().lerBase();
    const projecto = dados.projectos.find((p) => String(p.id) === String(id)) || null;
    if (!projecto) return null;
    const estado = projecto.estadoModeracao || "Publicado";
    if (estado === "Publicado") return projecto;
    const ehAdmin = sessao?.tipo === "administrador";
    const ehAutor = sessao?.tipo === "talento" && String(sessao.perfilId || sessao.perfilPublicoId) === String(projecto.talentoId || projecto.autorId);
    return (ehAdmin || ehAutor) ? projecto : null;
  }

  const AREAS_PROJECTO = Object.freeze(["Mobilidade", "Gestão", "Comunidade", "Educação", "Energia", "Redes", "Segurança", "Serviços"]);

  // Regras comuns a criar e editar. Devolve o erro a mostrar ou os campos já limpos.
  function validarProjecto(dados, talentoId, payload, idActual = null) {
    const titulo = String(payload.titulo || "").trim().slice(0, 60);
    const resumo = String(payload.resumo || "").trim().slice(0, 220);
    const descricao = String(payload.descricao || "").trim().slice(0, 1200);
    const area = String(payload.area || "").trim();
    const listaTecnologias = Array.isArray(payload.tecnologias) ? payload.tecnologias : String(payload.tecnologias || "").split(",");
    const tecnologias = [...new Set(listaTecnologias.map((item) => String(item).trim().slice(0, 30)).filter(Boolean))].slice(0, 15);
    const repositorio = String(payload.repositorio || "").trim();
    const capa = payload.capa || "";

    if (titulo.length < 3) return { erro: "Escreve um nome com pelo menos 3 caracteres." };
    const repetido = dados.projectos.some((p) => String(p.talentoId || p.autorId) === String(talentoId)
      && String(p.id) !== String(idActual) && p.titulo.toLocaleLowerCase("pt-PT") === titulo.toLocaleLowerCase("pt-PT"));
    if (repetido) return { erro: "Já tens um projecto com esse nome." };
    if (!resumo) return { erro: "Escreve um resumo do projecto." };
    if (!AREAS_PROJECTO.includes(area)) return { erro: "Escolhe a área do projecto." };
    if (!tecnologias.length) return { erro: "Escolhe pelo menos uma tecnologia." };
    if (repositorio && !/^https:\/\/[^\s/]+\.[^\s]+$/i.test(repositorio)) return { erro: "A ligação do repositório deve começar por https://" };
    if (capa && !imagemValida(capa)) return { erro: "A capa tem de ser uma imagem PNG, JPEG ou WebP." };
    if (!validarUrlSegura(payload.demonstracao)) return { erro: "A ligação de demonstração deve utilizar http:// ou https://." };

    return { campos: { titulo, sigla: gerarIniciais(titulo), resumo, descricao: descricao || resumo, area, tecnologias, repositorio, capa } };
  }

  function criarProjecto(sessao, payload) {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Apenas perfis TALENTO podem publicar projectos." };
    }
    const dados = repo().lerBase();
    const talento = dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId) || t.utilizadorId === sessao.id);
    if (!talento) return { sucesso: false, erro: "Perfil de talento não encontrado." };

    const validacao = validarProjecto(dados, talento.id, payload);
    if (validacao.erro) return { sucesso: false, erro: validacao.erro };

    const id = repo().proximoId(dados, "projecto");
    const visuais = ["movimento", "dados", "rede", "energia"];
    const novoProjecto = {
      id,
      talentoId: talento.id,
      ...validacao.campos,
      autor: talento.nome,
      autorId: talento.id,
      autorTipo: "talento",
      iniciais: talento.iniciais,
      curso: talento.curso,
      data: dataHojeIso(),
      demonstracao: normalizarUrl(payload.demonstracao),
      visual: visuais[id % visuais.length],
      visualizacoes: 0,
      destaque: false,
      estadoModeracao: "Publicado"
    };

    dados.projectos.unshift(novoProjecto);
    repo().guardarBase(dados);
    return { sucesso: true, projecto: novoProjecto };
  }

  function actualizarProjecto(sessao, id, payload) {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Sem permissão para editar este projecto." };
    }
    const dados = repo().lerBase();
    const projecto = dados.projectos.find((p) => String(p.id) === String(id));
    if (!projecto) return { sucesso: false, erro: "Projecto não encontrado." };
    const talentoId = projecto.talentoId || projecto.autorId;
    if (String(talentoId) !== String(sessao.perfilId || sessao.perfilPublicoId)) {
      return { sucesso: false, erro: "Só podes editar os teus próprios projectos." };
    }

    // O diálogo não mostra a demonstração: sem valor novo, fica a que já existia.
    const demonstracao = payload.demonstracao === undefined ? projecto.demonstracao : payload.demonstracao;
    const validacao = validarProjecto(dados, talentoId, { ...payload, demonstracao }, projecto.id);
    if (validacao.erro) return { sucesso: false, erro: validacao.erro };

    Object.assign(projecto, validacao.campos, { demonstracao: normalizarUrl(demonstracao) });
    repo().guardarBase(dados);
    return { sucesso: true, projecto };
  }

  function eliminarProjecto(sessao, id) {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Sem permissão para eliminar este projecto." };
    }
    const dados = repo().lerBase();
    const indice = dados.projectos.findIndex((p) => String(p.id) === String(id));
    if (indice < 0) return { sucesso: false, erro: "Projecto não encontrado." };

    const projecto = dados.projectos[indice];
    if (String(projecto.talentoId || projecto.autorId) !== String(sessao.perfilId || sessao.perfilPublicoId)) {
      return { sucesso: false, erro: "Só podes eliminar os teus próprios projectos." };
    }

    dados.projectos.splice(indice, 1);
    adicionarLogAuditoria(dados, {
      administrador: `${sessao.nome} (Autor)`,
      accao: "Projecto eliminado pelo autor",
      alvo: `${projecto.titulo} (#${projecto.id})`,
      motivo: "Remoção solicitada pelo talento proprietário",
      estadoAnterior: projecto.estadoModeracao || "Publicado",
      estadoNovo: "Eliminado pelo autor"
    });
    repo().guardarBase(dados);
    return { sucesso: true };
  }

  // --- EMPRESA & OPORTUNIDADES ---

  function obterEmpresaPorId(id) {
    const dados = repo().lerBase();
    return dados.empresas.find((e) => String(e.id) === String(id)) || null;
  }

  function obterEmpresaDaSessao(sessao) {
    if (!sessao || sessao.tipo !== "empresa") return null;
    const dados = repo().lerBase();
    return dados.empresas.find((e) => String(e.id) === String(sessao.perfilId || sessao.perfilPublicoId))
      || dados.empresas.find((e) => e.utilizadorId === sessao.id)
      || null;
  }

  function actualizarPerfilEmpresa(sessao, payload) {
    if (!sessao || sessao.tipo !== "empresa") {
      return { sucesso: false, erro: "Apenas a própria empresa pode alterar estes dados." };
    }
    const nome = String(payload.nome || "").trim();
    const area = String(payload.area || "").trim();
    const localizacao = String(payload.localizacao || "").trim();
    const descricao = String(payload.descricao || "").trim();
    if (nome.length < 2) return { sucesso: false, erro: "Indica o nome da empresa." };
    if (!area) return { sucesso: false, erro: "Indica o sector ou área de actuação." };
    if (descricao.length < 10) return { sucesso: false, erro: "Escreve uma descrição institucional clara." };
    if (!validarUrlSegura(payload.website)) return { sucesso: false, erro: "O website deve começar por http:// ou https://." };

    const dados = repo().lerBase();
    const empresa = dados.empresas.find((e) => String(e.id) === String(sessao.perfilId || sessao.perfilPublicoId) || e.utilizadorId === sessao.id);
    if (!empresa) return { sucesso: false, erro: "Perfil da empresa não encontrado." };

    empresa.nome = nome;
    empresa.sigla = gerarIniciais(nome);
    empresa.area = area;
    empresa.localizacao = localizacao || empresa.localizacao;
    empresa.equipa = String(payload.equipa || empresa.equipa).trim();
    empresa.website = normalizarUrl(payload.website);
    empresa.descricao = descricao;
    empresa.experienciaTalentos = String(payload.experienciaTalentos || empresa.experienciaTalentos).trim();
    empresa.areasTrabalho = String(payload.areasTrabalho || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (payload.emailContacto && validarEmail(payload.emailContacto)) {
      empresa.emailContacto = normalizarEmail(payload.emailContacto);
    }

    const utilizador = dados.utilizadores.find((u) => u.id === sessao.id);
    if (utilizador) {
      utilizador.nome = empresa.nome;
      utilizador.iniciais = empresa.sigla;
      utilizador.funcao = `Empresa · ${empresa.area}`;
    }

    dados.oportunidades.forEach((op) => {
      if (String(op.empresaId) === String(empresa.id)) {
        op.empresa = empresa.nome;
        op.sigla = empresa.sigla;
      }
    });

    dados.candidaturas.forEach((cand) => {
      const op = dados.oportunidades.find((o) => o.id === cand.oportunidadeId);
      if (op && String(op.empresaId) === String(empresa.id)) {
        cand.empresa = empresa.nome;
      }
    });

    repo().guardarBase(dados);
    return { sucesso: true, empresa, sessaoAtualizada: utilizador ? sanitizarUtilizadorParaSessao(utilizador) : null };
  }

  function submeterEmpresaParaAprovacao(sessao) {
    if (!sessao || sessao.tipo !== "empresa") {
      return { sucesso: false, erro: "Acesso reservado a empresas." };
    }
    const dados = repo().lerBase();
    const empresa = dados.empresas.find((e) => String(e.id) === String(sessao.perfilId || sessao.perfilPublicoId) || e.utilizadorId === sessao.id);
    if (!empresa) return { sucesso: false, erro: "Empresa não encontrada." };

    if (empresa.estadoAprovacao === "Aprovada") {
      return { sucesso: false, erro: "Esta empresa já se encontra aprovada." };
    }

    const anterior = empresa.estadoAprovacao;
    empresa.estadoAprovacao = "Pendente";
    empresa.motivoAprovacao = "Submetida para nova revisão pela administração.";

    adicionarNotificacao(dados, {
      destinatarioTipo: "administrador",
      destinatarioId: 1,
      titulo: "Pedido de aprovação de empresa",
      mensagem: `${empresa.nome} submeteu o perfil institucional para aprovação.`,
      tipo: "info",
      ligacao: "entities.html"
    });
    adicionarLogAuditoria(dados, {
      administrador: `${empresa.nome} (Empresa)`,
      accao: "Submissão para aprovação",
      alvo: empresa.nome,
      motivo: "Empresa solicitou revisão institucional",
      estadoAnterior: anterior,
      estadoNovo: "Pendente"
    });
    repo().guardarBase(dados);
    return { sucesso: true, empresa };
  }

  // Uma empresa só publica e recebe candidaturas se estiver aprovada e a conta não estiver suspensa nem banida.
  function empresaPodeRecrutar(dados, empresa) {
    if (!empresa || empresa.estadoAprovacao !== "Aprovada") return false;
    const conta = dados.utilizadores.find((u) => u.tipo === "empresa" && (u.id === empresa.utilizadorId || String(u.perfilId) === String(empresa.id)));
    return !conta || !ESTADOS_CONTA_BLOQUEADA.includes(conta.estado);
  }

  function listarOportunidadesPublicas() {
    const dados = repo().lerBase();
    return dados.oportunidades.filter((op) => {
      if ((op.estadoModeracao || "Publicado") !== "Publicado") return false;
      return empresaPodeRecrutar(dados, dados.empresas.find((e) => String(e.id) === String(op.empresaId)));
    });
  }

  function listarOportunidadesDaEmpresa(empresaId) {
    const dados = repo().lerBase();
    return dados.oportunidades.filter((op) => String(op.empresaId) === String(empresaId));
  }

  function obterOportunidadePorId(id, sessao = null) {
    const dados = repo().lerBase();
    const op = dados.oportunidades.find((item) => String(item.id) === String(id)) || null;
    if (!op) return null;
    const empresa = dados.empresas.find((e) => String(e.id) === String(op.empresaId));
    const publica = (op.estadoModeracao || "Publicado") === "Publicado" && empresaPodeRecrutar(dados, empresa);
    if (publica) return op;
    const ehAdmin = sessao?.tipo === "administrador";
    const ehDona = sessao?.tipo === "empresa" && String(sessao.perfilId || sessao.perfilPublicoId) === String(op.empresaId);
    return (ehAdmin || ehDona) ? op : null;
  }

  function criarOportunidade(sessao, payload) {
    if (!sessao || sessao.tipo !== "empresa") {
      return { sucesso: false, erro: "Apenas contas de EMPRESA podem publicar oportunidades." };
    }
    const dados = repo().lerBase();
    const empresa = dados.empresas.find((e) => String(e.id) === String(sessao.perfilId || sessao.perfilPublicoId) || e.utilizadorId === sessao.id);
    if (!empresa) return { sucesso: false, erro: "Perfil da empresa não encontrado." };

    // Regra de negócio 1: Apenas empresas aprovadas podem publicar oportunidades.
    if (empresa.estadoAprovacao !== "Aprovada") {
      return {
        sucesso: false,
        erro: `Apenas empresas aprovadas podem publicar oportunidades. Estado actual: ${empresa.estadoAprovacao}.`
      };
    }

    const titulo = String(payload.titulo || "").trim();
    const tipo = String(payload.tipo || "").trim();
    const modalidade = String(payload.modalidade || "").trim();
    const localizacao = String(payload.localizacao || "").trim();
    const prazo = String(payload.prazo || "").trim();
    const descricao = String(payload.descricao || "").trim();
    const requisitos = String(payload.requisitos || "").trim();
    const competencias = String(payload.competencias || "").split(",").map((s) => s.trim()).filter(Boolean);
    const vagas = Math.max(1, Number(payload.vagas || 1));

    if (!titulo || !tipo || !modalidade || !localizacao || !prazo || !descricao || !competencias.length) {
      return { sucesso: false, erro: "Preenche todos os campos obrigatórios da oportunidade." };
    }

    const id = repo().proximoId(dados, "oportunidade");
    const nova = {
      id,
      empresaId: empresa.id,
      titulo,
      empresa: empresa.nome,
      sigla: empresa.sigla,
      tipo,
      localizacao,
      modalidade,
      vagas,
      resumo: String(payload.resumo || descricao.slice(0, 140)).trim(),
      descricao,
      requisitos: requisitos || "Estudantes finalistas ou antigos alunos do ITC com interesse na área.",
      competencias,
      prazo,
      publicadaEm: dataHojeIso(),
      estado: "Aberta",
      estadoModeracao: "Publicado",
      documentos: ["CV", ...(payload.documentos || []).filter((nome) => nome !== "CV")]
    };

    dados.oportunidades.unshift(nova);

    // Notificar talentos activos com competências ou área relevante
    dados.talentos.slice(0, 3).forEach((talento) => {
      adicionarNotificacao(dados, {
        destinatarioTipo: "talento",
        destinatarioId: talento.id,
        titulo: "Nova oportunidade publicada",
        mensagem: `${empresa.nome} publicou "${titulo}" (${tipo} · ${modalidade}).`,
        tipo: "info",
        ligacao: `opportunity-details.html?id=${id}`
      });
    });

    repo().guardarBase(dados);
    return { sucesso: true, oportunidade: nova };
  }

  function actualizarOportunidade(sessao, id, payload) {
    if (!sessao || sessao.tipo !== "empresa") {
      return { sucesso: false, erro: "Sem permissão para editar oportunidades." };
    }
    const dados = repo().lerBase();
    const op = dados.oportunidades.find((item) => String(item.id) === String(id));
    if (!op) return { sucesso: false, erro: "Oportunidade não encontrada." };
    const empresa = dados.empresas.find((e) => String(e.id) === String(sessao.perfilId || sessao.perfilPublicoId) || e.utilizadorId === sessao.id);
    if (!empresa || String(op.empresaId) !== String(empresa.id)) {
      return { sucesso: false, erro: "Só podes editar oportunidades da tua própria empresa." };
    }

    const competencias = String(payload.competencias || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!String(payload.titulo || "").trim() || !String(payload.tipo || "").trim() || !String(payload.modalidade || "").trim() || !String(payload.localizacao || "").trim() || !String(payload.prazo || "").trim() || !String(payload.descricao || "").trim() || !competencias.length) {
      return { sucesso: false, erro: "Preenche todos os campos obrigatórios." };
    }

    op.titulo = String(payload.titulo).trim();
    op.tipo = String(payload.tipo).trim();
    op.modalidade = String(payload.modalidade).trim();
    op.localizacao = String(payload.localizacao).trim();
    op.prazo = String(payload.prazo).trim();
    op.vagas = Math.max(1, Number(payload.vagas || op.vagas || 1));
    op.descricao = String(payload.descricao).trim();
    op.resumo = String(payload.resumo || op.descricao.slice(0, 140)).trim();
    op.requisitos = String(payload.requisitos || op.requisitos || "").trim();
    op.competencias = competencias;

    dados.candidaturas.forEach((cand) => {
      if (cand.oportunidadeId === op.id) cand.titulo = op.titulo;
    });

    repo().guardarBase(dados);
    return { sucesso: true, oportunidade: op };
  }

  function alterarEstadoOportunidade(sessao, id, novoEstado) {
    if (!["Aberta", "Encerrada"].includes(novoEstado)) {
      return { sucesso: false, erro: "Estado de oportunidade inválido." };
    }
    const dados = repo().lerBase();
    const op = dados.oportunidades.find((item) => String(item.id) === String(id));
    if (!op) return { sucesso: false, erro: "Oportunidade não encontrada." };

    const ehAdmin = sessao?.tipo === "administrador";
    const ehDona = sessao?.tipo === "empresa" && String(sessao.perfilId || sessao.perfilPublicoId) === String(op.empresaId);
    if (!ehAdmin && !ehDona) {
      return { sucesso: false, erro: "Sem permissão para alterar o estado desta oportunidade." };
    }

    const anterior = op.estado || "Aberta";
    op.estado = novoEstado;

    if (ehAdmin) {
      adicionarLogAuditoria(dados, {
        administrador: sessao.nome,
        accao: novoEstado === "Encerrada" ? "Oportunidade encerrada" : "Oportunidade reaberta",
        alvo: `${op.titulo} (#${op.id})`,
        motivo: "Alteração administrativa de estado",
        estadoAnterior: anterior,
        estadoNovo: novoEstado
      });
    }

    repo().guardarBase(dados);
    return { sucesso: true, oportunidade: op };
  }

  // --- CANDIDATURAS & FAVORITOS ---

  function calcularCompatibilidade(talento, oportunidade) {
    const skillsTalento = new Set([...(talento.competenciasTecnicas || []), ...(talento.competencias || [])].map((s) => s.toLocaleLowerCase("pt-PT")));
    const req = (oportunidade.competencias || []).map((s) => s.toLocaleLowerCase("pt-PT"));
    if (!req.length) return 75;
    let acertos = 0;
    req.forEach((comp) => {
      if (Array.from(skillsTalento).some((s) => s.includes(comp) || comp.includes(s))) acertos += 1;
    });
    return Math.min(98, Math.round(62 + (acertos / req.length) * 34));
  }

  function candidatarOportunidade(sessao, oportunidadeId, mensagem = "") {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Apenas utilizadores com perfil TALENTO podem candidatar-se." };
    }

    const dados = repo().lerBase();
    // Regra 4: A candidatura deve pertencer a um talento e a uma oportunidade existentes.
    const talento = dados.talentos.find((t) => String(t.id) === String(sessao.perfilId || sessao.perfilPublicoId) || t.utilizadorId === sessao.id);
    const oportunidade = dados.oportunidades.find((op) => String(op.id) === String(oportunidadeId));

    if (!talento) return { sucesso: false, erro: "Perfil de talento inexistente." };
    if (!oportunidade || (oportunidade.estadoModeracao || "Publicado") !== "Publicado") {
      return { sucesso: false, erro: "A oportunidade seleccionada não está disponível." };
    }

    const empresa = dados.empresas.find((e) => String(e.id) === String(oportunidade.empresaId));
    if (!empresaPodeRecrutar(dados, empresa)) {
      return { sucesso: false, erro: "Esta vaga já não aceita candidaturas." };
    }

    // Regra 2: Uma oportunidade encerrada não aceita candidaturas.
    if (oportunidade.estado === "Encerrada") {
      return { sucesso: false, erro: "Esta oportunidade já foi encerrada e não aceita novas candidaturas." };
    }

    // Regra 3: Um talento não pode candidatar-se duas vezes à mesma oportunidade.
    const duplicada = dados.candidaturas.some((c) => Number(c.oportunidadeId) === Number(oportunidade.id) && Number(c.talentoId) === Number(talento.id));
    if (duplicada) {
      return { sucesso: false, erro: "Já submeteste uma candidatura para esta oportunidade." };
    }

    const hoje = dataHojeIso();
    const candidatura = {
      id: repo().proximoId(dados, "candidatura"),
      oportunidadeId: oportunidade.id,
      talentoId: talento.id,
      titulo: oportunidade.titulo,
      empresa: empresa.nome,
      mensagem: String(mensagem || "").trim() || `Candidatura submetida através do portfólio de ${talento.nome}.`,
      compatibilidade: calcularCompatibilidade(talento, oportunidade),
      estado: "Enviada",
      data: hoje,
      actualizadaEm: hoje,
      historicoEstados: [
        { estado: "Enviada", data: hoje, nota: "Candidatura submetida pelo talento." }
      ]
    };

    dados.candidaturas.unshift(candidatura);
    adicionarNotificacao(dados, {
      destinatarioTipo: "talento",
      destinatarioId: talento.id,
      titulo: "Candidatura submetida",
      mensagem: `A tua candidatura a "${oportunidade.titulo}" na ${empresa.nome} foi registada.`,
      tipo: "sucesso",
      ligacao: "applications.html"
    });
    adicionarNotificacao(dados, {
      destinatarioTipo: "empresa",
      destinatarioId: empresa.id,
      titulo: "Nova candidatura recebida",
      mensagem: `${talento.nome} candidatou-se a "${oportunidade.titulo}".`,
      tipo: "info",
      ligacao: "candidates.html"
    });

    repo().guardarBase(dados);
    return { sucesso: true, candidatura };
  }

  function jaCandidatado(talentoId, oportunidadeId) {
    const dados = repo().lerBase();
    return dados.candidaturas.some((c) => String(c.talentoId) === String(talentoId) && String(c.oportunidadeId) === String(oportunidadeId));
  }

  function listarCandidaturasDoTalento(talentoId) {
    const dados = repo().lerBase();
    return dados.candidaturas
      .filter((c) => String(c.talentoId) === String(talentoId))
      .map((c) => {
        const op = dados.oportunidades.find((o) => String(o.id) === String(c.oportunidadeId));
        return {
          ...c,
          titulo: op?.titulo || c.titulo,
          empresa: op?.empresa || c.empresa,
          estadoOportunidade: op?.estado || "Aberta"
        };
      });
  }

  function listarCandidaturasDaEmpresa(empresaId) {
    const dados = repo().lerBase();
    const opsEmpresa = new Set(dados.oportunidades.filter((o) => String(o.empresaId) === String(empresaId)).map((o) => Number(o.id)));
    return dados.candidaturas
      .filter((c) => opsEmpresa.has(Number(c.oportunidadeId)))
      .map((c) => {
        const talento = dados.talentos.find((t) => String(t.id) === String(c.talentoId));
        const op = dados.oportunidades.find((o) => String(o.id) === String(c.oportunidadeId));
        return {
          ...c,
          nomeTalento: talento?.nome || "Talento ITC",
          iniciais: talento?.iniciais || "IT",
          curso: talento?.curso || "",
          ano: talento?.ano || "",
          estadoEmpregabilidade: talento?.estadoEmpregabilidade || "",
          tituloOportunidade: op?.titulo || c.titulo,
          compatibilidade: c.compatibilidade || (talento && op ? calcularCompatibilidade(talento, op) : 80)
        };
      });
  }

  function actualizarEstadoCandidatura(sessao, candidaturaId, novoEstado, nota = "") {
    if (!ESTADOS_CANDIDATURA.includes(novoEstado)) {
      return { sucesso: false, erro: "Estado de candidatura inválido." };
    }
    const dados = repo().lerBase();
    const candidatura = dados.candidaturas.find((c) => String(c.id) === String(candidaturaId));
    if (!candidatura) return { sucesso: false, erro: "Candidatura não encontrada." };

    const op = dados.oportunidades.find((o) => String(o.id) === String(candidatura.oportunidadeId));
    const ehAdmin = sessao?.tipo === "administrador";
    const ehDona = sessao?.tipo === "empresa" && op && String(op.empresaId) === String(sessao.perfilId || sessao.perfilPublicoId);
    if (!ehAdmin && !ehDona) {
      return { sucesso: false, erro: "Não tens permissão para alterar o estado desta candidatura." };
    }

    const anterior = candidatura.estado;
    const hoje = dataHojeIso();
    candidatura.estado = novoEstado;
    candidatura.actualizadaEm = hoje;
    if (!Array.isArray(candidatura.historicoEstados)) candidatura.historicoEstados = [];
    candidatura.historicoEstados.push({
      estado: novoEstado,
      data: hoje,
      nota: String(nota || "").trim() || `Estado actualizado de "${anterior}" para "${novoEstado}".`
    });

    adicionarNotificacao(dados, {
      destinatarioTipo: "talento",
      destinatarioId: candidatura.talentoId,
      titulo: "Estado da candidatura actualizado",
      mensagem: `A candidatura a "${op?.titulo || candidatura.titulo}" (${op?.empresa || candidatura.empresa}) passou para "${novoEstado}".`,
      tipo: novoEstado === "Seleccionada" || novoEstado === "Entrevista" ? "sucesso" : novoEstado === "Não seleccionada" ? "aviso" : "info",
      ligacao: "applications.html"
    });

    if (ehAdmin) {
      adicionarLogAuditoria(dados, {
        administrador: sessao.nome,
        accao: "Estado de candidatura alterado",
        alvo: `Candidatura #${candidatura.id}`,
        motivo: nota || "Ajuste administrativo",
        estadoAnterior: anterior,
        estadoNovo: novoEstado
      });
    }

    repo().guardarBase(dados);
    return { sucesso: true, candidatura };
  }

  function alternarFavorito(sessao, oportunidadeId) {
    if (!sessao || sessao.tipo !== "talento") {
      return { sucesso: false, erro: "Inicia sessão como Talento para guardar oportunidades." };
    }
    const dados = repo().lerBase();
    if (!Array.isArray(dados.favoritos)) dados.favoritos = [];
    const talentoId = sessao.perfilId || sessao.perfilPublicoId;
    const op = dados.oportunidades.find((o) => String(o.id) === String(oportunidadeId));
    if (!op) return { sucesso: false, erro: "Oportunidade não encontrada." };

    const idx = dados.favoritos.findIndex((f) => String(f.talentoId) === String(talentoId) && String(f.oportunidadeId) === String(oportunidadeId));
    let guardada = false;
    if (idx >= 0) {
      dados.favoritos.splice(idx, 1);
      guardada = false;
    } else {
      dados.favoritos.push({
        id: repo().proximoId(dados, "favorito"),
        talentoId,
        oportunidadeId: op.id,
        guardadaEm: dataHojeIso()
      });
      guardada = true;
    }
    repo().guardarBase(dados);
    return { sucesso: true, guardada };
  }

  function ehFavorita(talentoId, oportunidadeId) {
    const dados = repo().lerBase();
    return (dados.favoritos || []).some((f) => String(f.talentoId) === String(talentoId) && String(f.oportunidadeId) === String(oportunidadeId));
  }

  function listarFavoritosDoTalento(talentoId) {
    const dados = repo().lerBase();
    const ids = new Set((dados.favoritos || []).filter((f) => String(f.talentoId) === String(talentoId)).map((f) => Number(f.oportunidadeId)));
    return listarOportunidadesPublicas().filter((op) => ids.has(Number(op.id)));
  }

  // --- NOTIFICAÇÕES ---

  function listarNotificacoes(sessao) {
    if (!sessao) return [];
    const dados = repo().lerBase();
    return (dados.notificacoes || []).filter((n) => {
      if (n.destinatarioTipo !== sessao.tipo) return false;
      if (sessao.tipo === "administrador") return true;
      return String(n.destinatarioId) === String(sessao.perfilId || sessao.perfilPublicoId) || String(n.destinatarioId) === String(sessao.id);
    });
  }

  function contarNotificacoesNaoLidas(sessao) {
    return listarNotificacoes(sessao).filter((n) => !n.lida).length;
  }

  function marcarNotificacaoLida(sessao, id) {
    if (!sessao) return false;
    const dados = repo().lerBase();
    const item = (dados.notificacoes || []).find((n) => String(n.id) === String(id));
    if (!item) return false;
    item.lida = true;
    repo().guardarBase(dados);
    return true;
  }

  function marcarTodasNotificacoesLidas(sessao) {
    if (!sessao) return false;
    const dados = repo().lerBase();
    (dados.notificacoes || []).forEach((n) => {
      const pertence = n.destinatarioTipo === sessao.tipo && (
        sessao.tipo === "administrador"
        || String(n.destinatarioId) === String(sessao.perfilId || sessao.perfilPublicoId)
        || String(n.destinatarioId) === String(sessao.id)
      );
      if (pertence) n.lida = true;
    });
    repo().guardarBase(dados);
    return true;
  }

  // --- DENÚNCIAS & MODERAÇÃO ---

  function submeterDenuncia(sessao, { alvoTipo, alvoId, categoria, descricao }) {
    if (!sessao) {
      return { sucesso: false, erro: "Inicia sessão para submeter uma denúncia." };
    }
    if (!["oportunidade", "empresa", "projecto"].includes(alvoTipo)) {
      return { sucesso: false, erro: "Tipo de conteúdo denunciado inválido." };
    }
    const cat = String(categoria || "").trim();
    const desc = String(descricao || "").trim();
    if (!cat || desc.length < 12) {
      return { sucesso: false, erro: "Selecciona a categoria e descreve o motivo (mínimo 12 caracteres)." };
    }

    const dados = repo().lerBase();
    let alvoTitulo = `${alvoTipo} #${alvoId}`;
    if (alvoTipo === "oportunidade") {
      const op = dados.oportunidades.find((o) => String(o.id) === String(alvoId));
      if (!op) return { sucesso: false, erro: "Oportunidade não encontrada." };
      alvoTitulo = `${op.titulo} (${op.empresa})`;
    } else if (alvoTipo === "empresa") {
      const emp = dados.empresas.find((e) => String(e.id) === String(alvoId));
      if (!emp) return { sucesso: false, erro: "Empresa não encontrada." };
      alvoTitulo = emp.nome;
    } else if (alvoTipo === "projecto") {
      const proj = dados.projectos.find((p) => String(p.id) === String(alvoId));
      if (!proj) return { sucesso: false, erro: "Projecto não encontrado." };
      alvoTitulo = `${proj.titulo} (${proj.autor})`;
    }

    const denuncia = {
      id: repo().proximoId(dados, "denuncia"),
      denuncianteTipo: sessao.tipo,
      denuncianteId: sessao.perfilId || sessao.perfilPublicoId || sessao.id,
      denuncianteNome: sessao.nome,
      alvoTipo,
      alvoId,
      alvoTitulo,
      categoria: cat,
      descricao: desc,
      estado: "Pendente",
      decisaoAdministrativa: "",
      criadaEm: dataHoraActual(),
      analisadaEm: ""
    };

    if (!Array.isArray(dados.denuncias)) dados.denuncias = [];
    dados.denuncias.unshift(denuncia);

    adicionarNotificacao(dados, {
      destinatarioTipo: "administrador",
      destinatarioId: 1,
      titulo: "Nova denúncia submetida",
      mensagem: `${sessao.nome} reportou ${alvoTitulo} (${cat}).`,
      tipo: "aviso",
      ligacao: "reports.html"
    });

    repo().guardarBase(dados);
    return { sucesso: true, denuncia };
  }

  function listarDenunciasDoUtilizador(sessao) {
    if (!sessao) return [];
    const dados = repo().lerBase();
    const idSessao = String(sessao.perfilId || sessao.perfilPublicoId || sessao.id);
    return (dados.denuncias || []).filter((d) => d.denuncianteTipo === sessao.tipo && String(d.denuncianteId) === idSessao);
  }

  function listarTodasDenuncias(sessao) {
    if (!sessao || sessao.tipo !== "administrador") return [];
    return repo().lerBase().denuncias || [];
  }

  function analisarDenuncia(sessao, denunciaId, { estado, decisaoAdministrativa }) {
    if (!sessao || sessao.tipo !== "administrador") {
      return { sucesso: false, erro: "Apenas o administrador pode analisar denúncias." };
    }
    if (!ESTADOS_DENUNCIA.includes(estado)) {
      return { sucesso: false, erro: "Estado de denúncia inválido." };
    }
    const decisao = String(decisaoAdministrativa || "").trim();
    if (decisao.length < JUSTIFICACAO_MINIMA) {
      return { sucesso: false, erro: `Escreve uma justificação com pelo menos ${JUSTIFICACAO_MINIMA} caracteres.` };
    }

    const dados = repo().lerBase();
    const denuncia = (dados.denuncias || []).find((d) => String(d.id) === String(denunciaId));
    if (!denuncia) return { sucesso: false, erro: "Denúncia não encontrada." };

    const anterior = denuncia.estado;
    denuncia.estado = estado;
    denuncia.decisaoAdministrativa = decisao;
    denuncia.analisadaEm = dataHoraActual();

    adicionarNotificacao(dados, {
      destinatarioTipo: denuncia.denuncianteTipo,
      destinatarioId: denuncia.denuncianteId,
      titulo: "Denúncia analisada",
      mensagem: `A tua denúncia sobre "${denuncia.alvoTitulo}" passou para "${estado}". Decisão: ${decisao}`,
      tipo: estado === "Resolvida" ? "sucesso" : "info",
      ligacao: denuncia.denuncianteTipo === "talento" ? "applications.html" : "company-dashboard.html"
    });

    adicionarLogAuditoria(dados, {
      administrador: sessao.nome,
      accao: "Denúncia analisada",
      alvo: `Denúncia #${denuncia.id} (${denuncia.alvoTitulo})`,
      motivo: decisao,
      estadoAnterior: anterior,
      estadoNovo: estado
    });

    repo().guardarBase(dados);
    return { sucesso: true, denuncia };
  }

  // --- ADMINISTRAÇÃO & AUDITORIA ---

  function obterIndicadoresPlataforma() {
    const dados = repo().lerBase();
    const talentos = dados.talentos.length;
    const empresas = dados.empresas.length;
    const empresasPendentes = dados.empresas.filter((e) => e.estadoAprovacao === "Pendente").length;
    const empresasAprovadas = dados.empresas.filter((e) => e.estadoAprovacao === "Aprovada").length;
    const projectos = dados.projectos.length;
    const projectosPublicados = dados.projectos.filter((p) => (p.estadoModeracao || "Publicado") === "Publicado").length;
    const oportunidades = dados.oportunidades.length;
    const oportunidadesAbertas = listarOportunidadesPublicas().filter((o) => (o.estado || "Aberta") === "Aberta").length;
    const candidaturas = dados.candidaturas.length;
    const denunciasPendentes = (dados.denuncias || []).filter((d) => ["Pendente", "Em análise"].includes(d.estado)).length;
    const contasSinalizadas = dados.utilizadores.filter((u) => u.estado !== "Activa" || u.risco === "Elevado").length;
    const paraRever = empresasPendentes + denunciasPendentes + contasSinalizadas;

    return {
      talentos,
      empresas,
      empresasPendentes,
      empresasAprovadas,
      projectos,
      projectosPublicados,
      oportunidades,
      oportunidadesAbertas,
      candidaturas,
      denunciasPendentes,
      contasSinalizadas,
      paraRever,
      totalUtilizadores: dados.utilizadores.length,
      totalLogs: dados.logsAuditoria.length
    };
  }

  function aprovarOuRejeitarEmpresa(sessao, empresaId, novoEstado, motivo) {
    if (!sessao || sessao.tipo !== "administrador") {
      return { sucesso: false, erro: "Acção exclusiva do administrador." };
    }
    if (!["Aprovada", "Rejeitada", "Pendente"].includes(novoEstado)) {
      return { sucesso: false, erro: "Estado de aprovação inválido." };
    }
    const motivoLimpo = String(motivo || "").trim();
    if (motivoLimpo.length < JUSTIFICACAO_MINIMA) {
      return { sucesso: false, erro: `Escreve uma justificação com pelo menos ${JUSTIFICACAO_MINIMA} caracteres.` };
    }

    const dados = repo().lerBase();
    const empresa = dados.empresas.find((e) => String(e.id) === String(empresaId));
    if (!empresa) return { sucesso: false, erro: "Empresa não encontrada." };

    const anterior = empresa.estadoAprovacao;
    empresa.estadoAprovacao = novoEstado;
    empresa.motivoAprovacao = motivoLimpo;

    adicionarNotificacao(dados, {
      destinatarioTipo: "empresa",
      destinatarioId: empresa.id,
      titulo: novoEstado === "Aprovada" ? "Empresa aprovada" : "Actualização do registo da empresa",
      mensagem: novoEstado === "Aprovada"
        ? "A tua empresa foi aprovada! Já podes publicar oportunidades de estágio e emprego."
        : `Estado actualizado para ${novoEstado}. Motivo: ${motivoLimpo}`,
      tipo: novoEstado === "Aprovada" ? "sucesso" : "aviso",
      ligacao: "company-profile.html"
    });

    adicionarLogAuditoria(dados, {
      administrador: sessao.nome,
      accao: novoEstado === "Aprovada" ? "Empresa aprovada" : novoEstado === "Rejeitada" ? "Empresa rejeitada" : "Empresa em revisão",
      alvo: empresa.nome,
      motivo: motivoLimpo,
      estadoAnterior: anterior,
      estadoNovo: novoEstado
    });

    repo().guardarBase(dados);
    return { sucesso: true, empresa };
  }

  function moderarConteudo(sessao, tipo, id, acao, motivo) {
    if (!sessao || sessao.tipo !== "administrador") {
      return { sucesso: false, erro: "Acção exclusiva do administrador." };
    }
    const motivoLimpo = String(motivo || "").trim();
    if (motivoLimpo.length < JUSTIFICACAO_MINIMA) {
      return { sucesso: false, erro: `Escreve uma justificação com pelo menos ${JUSTIFICACAO_MINIMA} caracteres.` };
    }
    const mapa = { ocultar: "Ocultado", remover: "Removido", restaurar: "Publicado" };
    const novoEstado = mapa[acao];
    if (!novoEstado) return { sucesso: false, erro: "Acção de moderação inválida." };

    const dados = repo().lerBase();
    const colecao = tipo === "projecto" ? dados.projectos : dados.oportunidades;
    const item = colecao.find((x) => String(x.id) === String(id));
    if (!item) return { sucesso: false, erro: "O conteúdo seleccionado não existe." };

    const anterior = item.estadoModeracao || "Publicado";
    item.estadoModeracao = novoEstado;

    if (tipo === "projecto") {
      adicionarNotificacao(dados, {
        destinatarioTipo: "talento",
        destinatarioId: item.talentoId || item.autorId,
        titulo: `Projecto ${novoEstado.toLocaleLowerCase("pt-PT")}`,
        mensagem: `O projecto "${item.titulo}" foi marcado como ${novoEstado}. Motivo: ${motivoLimpo}`,
        tipo: novoEstado === "Publicado" ? "sucesso" : "aviso",
        ligacao: "projects.html"
      });
    } else {
      adicionarNotificacao(dados, {
        destinatarioTipo: "empresa",
        destinatarioId: item.empresaId,
        titulo: `Oportunidade ${novoEstado.toLocaleLowerCase("pt-PT")}`,
        mensagem: `A oportunidade "${item.titulo}" foi marcada como ${novoEstado}. Motivo: ${motivoLimpo}`,
        tipo: novoEstado === "Publicado" ? "sucesso" : "aviso",
        ligacao: "company-dashboard.html"
      });
    }

    adicionarLogAuditoria(dados, {
      administrador: sessao.nome,
      accao: `${acao[0].toUpperCase()}${acao.slice(1)} ${tipo}`,
      alvo: `${tipo === "projecto" ? "Projecto" : "Oportunidade"} #${id} (${item.titulo})`,
      motivo: motivoLimpo,
      estadoAnterior: anterior,
      estadoNovo: novoEstado
    });

    repo().guardarBase(dados);
    return { sucesso: true, item };
  }

  function alterarEstadoConta(sessao, utilizadorId, acao, motivo) {
    if (!sessao || sessao.tipo !== "administrador") {
      return { sucesso: false, erro: "Acção exclusiva do administrador." };
    }
    const motivoLimpo = String(motivo || "").trim();
    if (motivoLimpo.length < JUSTIFICACAO_MINIMA) {
      return { sucesso: false, erro: `Escreve uma justificação com pelo menos ${JUSTIFICACAO_MINIMA} caracteres.` };
    }
    const mapa = { suspender: "Suspensa temporariamente", banir: "Banida", reactivar: "Activa", libertar: "Activa" };
    const novoEstado = mapa[acao];
    if (!novoEstado) return { sucesso: false, erro: "Acção inválida." };

    const dados = repo().lerBase();
    const utilizador = dados.utilizadores.find((u) => String(u.id) === String(utilizadorId));
    if (!utilizador) return { sucesso: false, erro: "Utilizador não encontrado." };
    if (utilizador.tipo === "administrador") {
      return { sucesso: false, erro: "Não é permitido suspender ou banir a conta administrativa." };
    }

    const anterior = utilizador.estado || "Activa";
    utilizador.estado = novoEstado;
    utilizador.motivoSinalizacao = motivoLimpo;

    adicionarLogAuditoria(dados, {
      administrador: sessao.nome,
      accao: { suspender: "Suspendeu a conta", banir: "Baniu a conta", reactivar: "Reactivou a conta", libertar: "Libertou a conta" }[acao],
      alvo: utilizador.nome,
      motivo: motivoLimpo,
      estadoAnterior: anterior,
      estadoNovo: novoEstado
    });

    repo().guardarBase(dados);
    return { sucesso: true, utilizador };
  }

  function listarTodasContasAdmin(sessao) {
    if (!sessao || sessao.tipo !== "administrador") return { talentos: [], empresas: [], utilizadores: [] };
    const dados = repo().lerBase();
    return {
      talentos: dados.talentos,
      empresas: dados.empresas,
      utilizadores: dados.utilizadores.filter((u) => u.tipo !== "administrador").map((u) => ({
        id: u.id,
        tipo: u.tipo,
        perfilId: u.perfilId,
        nome: u.nome,
        iniciais: u.iniciais,
        funcao: u.funcao,
        estado: u.estado,
        activada: u.activada,
        risco: u.risco || (u.estado !== "Activa" ? "Elevado" : "Baixo"),
        motivoSinalizacao: u.motivoSinalizacao || "Conta regular",
        sinalizadaEm: u.sinalizadaEm || dataHojeIso()
      }))
    };
  }

  function listarTodosConteudosAdmin(sessao) {
    if (!sessao || sessao.tipo !== "administrador") return [];
    const dados = repo().lerBase();
    return [
      ...dados.projectos.map((p) => ({
        id: p.id,
        tipo: "projecto",
        rotuloTipo: "Projecto",
        autor: p.autor,
        titulo: p.titulo,
        texto: p.resumo,
        estado: p.estadoModeracao || "Publicado"
      })),
      ...dados.oportunidades.map((o) => ({
        id: o.id,
        tipo: "oportunidade",
        rotuloTipo: "Oportunidade",
        autor: o.empresa,
        titulo: o.titulo,
        texto: o.resumo,
        estado: `${o.estadoModeracao || "Publicado"} · ${o.estado || "Aberta"}`
      }))
    ];
  }

  function listarTodasCandidaturasAdmin(sessao) {
    if (!sessao || sessao.tipo !== "administrador") return [];
    const dados = repo().lerBase();
    return dados.candidaturas.map((c) => {
      const talento = dados.talentos.find((t) => String(t.id) === String(c.talentoId));
      const op = dados.oportunidades.find((o) => String(o.id) === String(c.oportunidadeId));
      return {
        ...c,
        nomeTalento: talento?.nome || "Talento ITC",
        titulo: op?.titulo || c.titulo,
        empresa: op?.empresa || c.empresa
      };
    });
  }

  function listarLogsAuditoria(sessao) {
    if (!sessao || sessao.tipo !== "administrador") return [];
    return repo().lerBase().logsAuditoria || [];
  }

  // --- PERFIL PÚBLICO SEGURO (SEM DADOS PRIVADOS) ---

  function obterPerfilPublico(tipo, id) {
    if (!["talento", "empresa"].includes(tipo) || !id) return null;
    const dados = repo().lerBase();

    if (tipo === "talento") {
      const t = dados.talentos.find((item) => String(item.id) === String(id));
      if (!t) return null;
      const u = dados.utilizadores.find((user) => user.id === t.utilizadorId);
      if (u && ["Suspensa temporariamente", "Banida"].includes(u.estado)) return null;

      return {
        id: t.id,
        tipo: "talento",
        nome: t.nome,
        iniciais: t.iniciais,
        fotoPerfil: t.fotoPerfil || "",
        titulo: `${t.curso} · ${t.ano}`,
        tipoTalento: t.tipoTalento,
        localizacao: t.localizacao,
        disponibilidade: t.disponibilidade,
        estadoEmpregabilidade: t.estadoEmpregabilidade,
        bio: t.bio,
        competencias: t.competencias || [],
        competenciasTecnicas: t.competenciasTecnicas || [],
        competenciasInterpessoais: t.competenciasInterpessoais || [],
        experiencias: t.experiencias || [],
        formacaoAcademica: t.formacaoAcademica || [],
        certificados: t.certificados || [],
        idiomas: t.idiomas || [],
        github: t.github || "",
        portfolio: t.portfolio || "",
        actividades: dados.projectos
          .filter((p) => String(p.talentoId || p.autorId) === String(t.id) && (p.estadoModeracao || "Publicado") === "Publicado")
          .map((p) => ({
            tipo: "Projecto",
            titulo: p.titulo,
            resumo: p.resumo,
            caminho: `pages/projects/project-details.html?id=${p.id}`,
            meta: p.area
          }))
      };
    }

    const e = dados.empresas.find((item) => String(item.id) === String(id));
    if (!e || e.estadoAprovacao !== "Aprovada") return null;

    return {
      id: e.id,
      tipo: "empresa",
      nome: e.nome,
      iniciais: e.sigla,
      titulo: e.area,
      localizacao: e.localizacao,
      equipa: e.equipa,
      website: e.website,
      bio: e.descricao,
      experienciaTalentos: e.experienciaTalentos,
      competencias: e.areasTrabalho || [],
      actividades: dados.oportunidades
        .filter((o) => String(o.empresaId) === String(e.id) && (o.estadoModeracao || "Publicado") === "Publicado")
        .map((o) => ({
          tipo: "Oportunidade",
          titulo: o.titulo,
          resumo: o.resumo,
          caminho: `pages/opportunities/opportunity-details.html?id=${o.id}`,
          meta: `${o.localizacao} · ${o.modalidade} · ${o.estado || "Aberta"}`
        }))
    };
  }

  function obterDadosPublicosLanding() {
    const dados = repo().lerBase();
    const projectosPublicos = listarProjectosPublicos();
    const oportunidadesPublicas = listarOportunidadesPublicas();
    const talentos = dados.talentos;
    const empresasAprovadas = dados.empresas.filter((e) => e.estadoAprovacao === "Aprovada");
    const cursos = (dados.cursosITC || []).map((curso) => ({
      ...curso,
      totalTalentos: talentos.filter((t) => t.curso === curso.nome).length,
      totalProjectos: projectosPublicos.filter((p) => p.curso === curso.nome).length
    }));

    return {
      indicadores: {
        talentos: talentos.length,
        empresasAprovadas: empresasAprovadas.length,
        projectos: projectosPublicos.length,
        oportunidadesAbertas: oportunidadesPublicas.filter((o) => (o.estado || "Aberta") === "Aberta").length,
        candidaturas: dados.candidaturas.length
      },
      projectosDestaque: projectosPublicos.slice(0, 3),
      oportunidadesDestaque: oportunidadesPublicas.filter((o) => (o.estado || "Aberta") === "Aberta").slice(0, 3),
      cursos
    };
  }

  window.ITCHubServicos = {
    ESTADOS_CANDIDATURA,
    ESTADOS_EMPRESA,
    ESTADOS_DENUNCIA,
    JUSTIFICACAO_MINIMA,
    adicionarNotificacao,
    adicionarLogAuditoria,
    dataHoraActual,
    dataHojeIso,
    normalizarEmail,
    validarEmail,
    validarUrlSegura,
    imagemValida,
    empresaPodeRecrutar,
    AREAS_PROJECTO,
    normalizarUrl,
    gerarIniciais,
    autenticarCredenciais,
    autenticarContaDemo,
    registarTalento,
    activarTalento,
    registarEmpresa,
    solicitarRecuperacaoDemo,
    redefinirPalavraPasseDemo,
    obterTalentoPorId,
    obterTalentoDaSessao,
    calcularPercentagemPerfil,
    actualizarPerfilTalento,
    guardarItemCurricularTalento,
    removerItemCurricularTalento,
    listarProjectosPublicos,
    listarProjectosDoTalento,
    obterProjectoPorId,
    criarProjecto,
    actualizarProjecto,
    eliminarProjecto,
    obterEmpresaPorId,
    obterEmpresaDaSessao,
    actualizarPerfilEmpresa,
    submeterEmpresaParaAprovacao,
    listarOportunidadesPublicas,
    listarOportunidadesDaEmpresa,
    obterOportunidadePorId,
    criarOportunidade,
    actualizarOportunidade,
    alterarEstadoOportunidade,
    calcularCompatibilidade,
    candidatarOportunidade,
    jaCandidatado,
    listarCandidaturasDoTalento,
    listarCandidaturasDaEmpresa,
    actualizarEstadoCandidatura,
    alternarFavorito,
    ehFavorita,
    listarFavoritosDoTalento,
    listarNotificacoes,
    contarNotificacoesNaoLidas,
    marcarNotificacaoLida,
    marcarTodasNotificacoesLidas,
    submeterDenuncia,
    listarDenunciasDoUtilizador,
    listarTodasDenuncias,
    analisarDenuncia,
    obterIndicadoresPlataforma,
    aprovarOuRejeitarEmpresa,
    moderarConteudo,
    alterarEstadoConta,
    listarTodasContasAdmin,
    listarTodosConteudosAdmin,
    listarTodasCandidaturasAdmin,
    listarLogsAuditoria,
    obterPerfilPublico,
    obterDadosPublicosLanding
  };
})();
