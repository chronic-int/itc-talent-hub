"use strict";

(function configurarDashboards() {
  const dados = window.dadosDemonstracao || {};

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function calcularPercentagem(campos) {
    if (!campos.length) return 0;
    const preenchidos = campos.filter((campo) => Array.isArray(campo) ? campo.length > 0 : Boolean(String(campo || "").trim())).length;
    return Math.round((preenchidos / campos.length) * 100);
  }

  function formatarData(data, opcoes = { day: "2-digit", month: "short" }) {
    const valor = data instanceof Date ? data : new Date(data);
    if (Number.isNaN(valor.getTime())) return "Data indisponível";
    return new Intl.DateTimeFormat("pt-PT", opcoes).format(valor).replace(".", "");
  }

  function obterSaudacao() {
    const hora = new Date().getHours();
    if (hora < 12) return "Bom dia";
    if (hora < 19) return "Boa tarde";
    return "Boa noite";
  }

  function obterResumoEstudante() {
    const estudante = dados.estudanteActual || {};
    const projectos = (dados.projectos || []).filter((projecto) => projecto.autorId === estudante.id && projecto.autorTipo === "estudante");
    const candidaturas = dados.candidaturas || [];
    const activas = candidaturas.filter((candidatura) => candidatura.estado !== "Não seleccionada");
    const mentores = (dados.mentores || []).filter((mentor) => mentor.disponibilidade !== "Lista de espera");
    const completude = calcularPercentagem([estudante.bio, estudante.competencias, estudante.github, estudante.portfolio, estudante.localizacao]);

    return {
      perfil: "estudante",
      nome: estudante.nome,
      metricas: [
        { chave: "perfil", rotulo: "Perfil completo", valor: `${completude}%`, destino: "profile/edit-profile.html" },
        { chave: "projectos", rotulo: "Projectos publicados", valor: projectos.length, destino: "projects/projects.html" },
        { chave: "candidaturas", rotulo: "Candidaturas activas", valor: activas.length, destino: "opportunities/applications.html" },
        { chave: "mentores", rotulo: "Mentores disponíveis", valor: mentores.length, destino: "mentorship/mentors.html" }
      ],
      actividade: [
        ...activas.slice(0, 2).map((candidatura) => ({
          icone: "✓",
          titulo: candidatura.titulo,
          detalhe: `${candidatura.empresa} · ${formatarData(candidatura.data)}`,
          estado: candidatura.estado,
          destino: `opportunities/opportunity-details.html?id=${candidatura.oportunidadeId}`
        })),
        ...projectos.slice(0, 1).map((projecto) => ({
          icone: "◇",
          titulo: projecto.titulo,
          detalhe: `Publicado em ${formatarData(projecto.data)}`,
          estado: "Publicado",
          destino: `projects/project-details.html?id=${projecto.id}`
        }))
      ],
      prioridades: [
        { titulo: "Rever o perfil", detalhe: completude === 100 ? "Confirma se a informação continua actual." : "Completa a informação profissional em falta.", destino: "profile/edit-profile.html" },
        { titulo: "Actualizar um projecto", detalhe: "Mantém resultados e ligações de demonstração claros.", destino: projectos[0] ? `projects/project-details.html?id=${projectos[0].id}` : "projects/create-project.html" },
        { titulo: "Explorar mentores", detalhe: "Encontra orientação para projectos e carreira.", destino: "mentorship/mentors.html" }
      ]
    };
  }

  function obterResumoEmpresa() {
    const empresa = dados.empresaActual || {};
    const oportunidades = (dados.oportunidades || []).filter((oportunidade) => oportunidade.empresa === empresa.nome);
    const candidatos = dados.candidatosEmpresa || [];
    const novos = candidatos.filter((candidato) => candidato.estado === "Novo");
    const emAnalise = candidatos.filter((candidato) => ["Novo", "Em análise", "Entrevista"].includes(candidato.estado));
    const completude = calcularPercentagem([empresa.area, empresa.localizacao, empresa.descricao, empresa.website, empresa.equipa]);

    return {
      perfil: "empresa",
      nome: empresa.nome,
      metricas: [
        { chave: "oportunidades", rotulo: "Oportunidades activas", valor: oportunidades.length, destino: "../opportunities/opportunities.html" },
        { chave: "candidaturas", rotulo: "Novas candidaturas", valor: novos.length, destino: "candidates.html" },
        { chave: "analise", rotulo: "Candidatos em análise", valor: emAnalise.length, destino: "candidates.html" },
        { chave: "perfil", rotulo: "Perfil completo", valor: `${completude}%`, destino: "company-profile.html" }
      ],
      actividade: candidatos.slice(0, 3).map((candidato) => ({
        icone: candidato.iniciais,
        titulo: candidato.nome,
        detalhe: `${candidato.oportunidade} · ${candidato.compatibilidade}% de compatibilidade`,
        estado: candidato.estado,
        destino: `candidates.html?pesquisa=${encodeURIComponent(candidato.nome)}`
      })),
      prioridades: [
        { titulo: "Publicar uma oportunidade", detalhe: "Cria critérios claros e inclusivos.", destino: "../opportunities/create-opportunity.html" },
        { titulo: "Rever candidatos", detalhe: `${emAnalise.length} perfis aguardam acompanhamento.`, destino: "candidates.html" },
        { titulo: "Confirmar perfil", detalhe: completude === 100 ? "Mantém cultura e contactos públicos actualizados." : "Completa a presença pública da empresa.", destino: "company-profile.html" }
      ]
    };
  }

  function obterResumoMentor() {
    const mentor = dados.mentorActual || {};
    const pedidos = dados.pedidosMentoria || [];
    const pendentes = pedidos.filter((pedido) => pedido.estado === "Pendente");
    const sessoes = dados.sessoesMentoria || [];

    return {
      perfil: "mentor",
      nome: mentor.nome,
      metricas: [
        { chave: "pedidos", rotulo: "Pedidos pendentes", valor: pendentes.length, destino: "mentorship-requests.html" },
        { chave: "sessoes", rotulo: "Sessões realizadas", valor: mentor.sessoesRealizadas || 0, destino: "mentorship-requests.html" },
        { chave: "projectos", rotulo: "Projectos acompanhados", valor: mentor.projectosAcompanhados || 0, destino: "../projects/projects.html" },
        { chave: "disponibilidade", rotulo: "Disponibilidade", valor: mentor.disponibilidade || "Indisponível", destino: "mentor-profile.html?id=1" }
      ],
      sessoes: sessoes.map((sessao) => ({
        icone: sessao.iniciais,
        titulo: sessao.nome,
        detalhe: `${sessao.tema} · ${formatarData(sessao.data, { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`,
        estado: sessao.estado,
        destino: `../community/public-profile.html?tipo=estudante&id=${sessao.estudanteId}`
      })),
      prioridades: [
        { titulo: "Rever pedidos", detalhe: `${pendentes.length} pedidos precisam de decisão.`, destino: "mentorship-requests.html" },
        { titulo: "Preparar sessões", detalhe: `${sessoes.length} sessões estão confirmadas.`, destino: "mentorship-requests.html" },
        { titulo: "Descobrir projectos", detalhe: "Encontra trabalho que possa beneficiar de orientação.", destino: "../projects/projects.html" }
      ]
    };
  }

  function obterResumoAdministrador() {
    const publicacoes = dados.publicacoes || [];
    const sinalizadas = publicacoes.filter((publicacao) => publicacao.sinalizada || publicacao.estado === "Em revisão");
    const contas = dados.contasSinalizadas || [];
    const contasPendentes = contas.filter((conta) => !["Suspensa temporariamente", "Banida"].includes(conta.estado));
    const logs = dados.logsAuditoria || [];
    const paraRever = sinalizadas.length + contasPendentes.length;

    return {
      perfil: "administrador",
      nome: "Administração ITC",
      metricas: [
        { chave: "perfis", rotulo: "Perfis públicos", valor: (dados.perfisPublicos || []).length, destino: "../feed.html" },
        { chave: "projectos", rotulo: "Projectos", valor: (dados.projectos || []).length, destino: "../projects/projects.html" },
        { chave: "oportunidades", rotulo: "Oportunidades", valor: (dados.oportunidades || []).length, destino: "../opportunities/opportunities.html" },
        { chave: "revisao", rotulo: "Para rever", valor: paraRever, destino: "moderation.html" }
      ],
      actividade: [
        ...sinalizadas.slice(0, 2).map((publicacao) => ({
          icone: "!",
          titulo: publicacao.titulo,
          detalhe: publicacao.motivoSinalizacao || "Conteúdo em revisão",
          estado: "Conteúdo",
          destino: "moderation.html"
        })),
        ...contasPendentes.slice(0, 2).map((conta) => ({
          icone: conta.iniciais,
          titulo: conta.nome,
          detalhe: conta.motivo,
          estado: conta.risco,
          destino: "suspicious-accounts.html"
        }))
      ].slice(0, 3),
      prioridades: [
        { titulo: "Rever conteúdo", detalhe: `${sinalizadas.length} itens aguardam decisão.`, destino: "moderation.html" },
        { titulo: "Analisar contas", detalhe: `${contasPendentes.length} contas permanecem sinalizadas.`, destino: "suspicious-accounts.html" },
        { titulo: "Consultar auditoria", detalhe: `${logs.length} registos demonstrativos disponíveis.`, destino: "audit-logs.html" }
      ],
      ultimaRevisao: logs[0]?.data || "",
      actividadeSemanal: dados.actividadeSemanal || []
    };
  }

  const construtoresResumo = {
    estudante: obterResumoEstudante,
    empresa: obterResumoEmpresa,
    mentor: obterResumoMentor,
    administrador: obterResumoAdministrador
  };

  function obterResumoDashboard(perfil) {
    const construir = construtoresResumo[perfil];
    if (!construir) throw new Error("O perfil deste dashboard não é reconhecido.");
    return construir();
  }

  function preencherCabecalho(resumo, contexto) {
    const nome = contexto.querySelector("[data-dashboard-nome]");
    const saudacao = contexto.querySelector("[data-dashboard-saudacao]");
    const data = contexto.querySelector("[data-dashboard-data]");
    if (nome) nome.textContent = resumo.nome?.split(" ")[0] || "Utilizador";
    if (saudacao) saudacao.textContent = obterSaudacao();
    if (data) data.textContent = formatarData(new Date(), { day: "2-digit", month: "long", year: "numeric" });
  }

  function preencherMetricas(resumo, contexto) {
    resumo.metricas.forEach((metrica) => {
      const componente = contexto.querySelector(`[data-metrica-dashboard='${metrica.chave}']`);
      if (!componente) return;
      const valor = componente.querySelector("[data-valor-metrica]");
      const rotulo = componente.querySelector("[data-rotulo-metrica]");
      const ligacao = componente.querySelector("a");
      if (valor) valor.textContent = String(metrica.valor).padStart(typeof metrica.valor === "number" ? 2 : 0, "0");
      if (rotulo) rotulo.textContent = metrica.rotulo;
      if (ligacao) {
        ligacao.href = metrica.destino;
        ligacao.setAttribute("aria-label", `${metrica.rotulo}: ${metrica.valor}. Abrir detalhes.`);
      }
      if (metrica.chave === "revisao") {
        const totalRevisao = contexto.querySelector("[data-dashboard-total-revisao]");
        if (totalRevisao) totalRevisao.textContent = `${metrica.valor} item${metrica.valor === 1 ? "" : "s"} pendente${metrica.valor === 1 ? "" : "s"}`;
      }
    });
  }

  function criarItemActividade(item) {
    const contentor = criarElemento("div", "item-actividade");
    const icone = criarElemento("span", "item-actividade__icone", item.icone || "•");
    icone.setAttribute("aria-hidden", "true");
    const texto = criarElemento("span");
    texto.append(criarElemento("strong", "", item.titulo), criarElemento("small", "", item.detalhe));
    contentor.append(icone, texto);

    if (item.estado) contentor.append(criarElemento("span", "estado-candidatura", item.estado));
    if (item.destino) {
      const ligacao = criarElemento("a", "ligacao-seta", "↗");
      ligacao.href = item.destino;
      ligacao.setAttribute("aria-label", `Abrir ${item.titulo}`);
      contentor.append(ligacao);
    }
    return contentor;
  }

  function criarEstadoVazio(mensagem) {
    const estado = criarElemento("div", "estado-vazio estado-vazio--compacto");
    estado.append(criarElemento("h3", "", "Sem informação para mostrar"), criarElemento("p", "", mensagem));
    return estado;
  }

  function preencherActividade(itens, contexto, selector = "[data-actividade-dashboard]") {
    const lista = contexto.querySelector(selector);
    if (!lista) return;
    lista.setAttribute("aria-live", "polite");
    lista.replaceChildren(...(itens.length ? itens.map(criarItemActividade) : [criarEstadoVazio("A actividade aparecerá aqui quando existir.")]));
  }

  function preencherPrioridades(itens, contexto) {
    const lista = contexto.querySelector("[data-prioridades-dashboard]");
    if (!lista) return;
    const componentes = itens.map((item, indice) => {
      const ligacao = criarElemento("a", "cartao-atalho");
      ligacao.href = item.destino;
      ligacao.append(
        criarElemento("span", "", String(indice + 1).padStart(2, "0")),
        criarElemento("strong", "", item.titulo),
        criarElemento("small", "", item.detalhe)
      );
      return ligacao;
    });
    lista.replaceChildren(...(componentes.length ? componentes : [criarEstadoVazio("Não existem tarefas pendentes.")]));
  }

  function preencherAdministracao(resumo, contexto) {
    const ultima = contexto.querySelector("[data-dashboard-ultima-revisao]");
    if (ultima) ultima.textContent = resumo.ultimaRevisao ? formatarData(resumo.ultimaRevisao.replace(" ", "T"), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Sem revisões";
    const grafico = contexto.querySelector("[data-actividade-semanal]");
    if (grafico && resumo.actividadeSemanal) {
      grafico.replaceChildren(...resumo.actividadeSemanal.map((item) => {
        const barra = criarElemento("span", "", String(item.total));
        barra.dataset.dia = item.dia;
        barra.style.setProperty("--valor-actividade", `${item.total}%`);
        return barra;
      }));
    }
  }

  function apresentarErro(contexto, mensagem) {
    const estado = contexto.querySelector("[data-estado-dashboard]");
    if (!estado) return;
    estado.hidden = false;
    estado.className = "estado-dashboard estado-dashboard--erro";
    const titulo = criarElemento("h2", "", "Não foi possível preparar o dashboard");
    const descricao = criarElemento("p", "", mensagem);
    const tentar = criarElemento("button", "botao botao--secundario", "Tentar novamente");
    tentar.type = "button";
    tentar.addEventListener("click", iniciarDashboard, { once: true });
    estado.replaceChildren(titulo, descricao, tentar);
  }

  function iniciarDashboard() {
    const contexto = document.querySelector("[data-dashboard-perfil]");
    if (!contexto) return;
    const perfil = contexto.dataset.dashboardPerfil;
    const estado = contexto.querySelector("[data-estado-dashboard]");
    contexto.setAttribute("aria-busy", "true");
    if (estado) estado.hidden = true;

    try {
      const sessao = window.ITCSessaoDemo?.obterSessao();
      if (sessao && sessao.tipo !== perfil) throw new Error("A sessão actual não possui acesso a este resumo.");
      const resumo = obterResumoDashboard(perfil);
      preencherCabecalho(resumo, contexto);
      preencherMetricas(resumo, contexto);
      preencherActividade(resumo.actividade || resumo.sessoes || [], contexto);
      preencherPrioridades(resumo.prioridades || [], contexto);
      if (perfil === "mentor") preencherActividade(resumo.sessoes || [], contexto, "[data-sessoes-dashboard]");
      if (perfil === "administrador") preencherAdministracao(resumo, contexto);
    } catch (erro) {
      apresentarErro(contexto, erro.message || "Ocorreu um erro inesperado.");
    } finally {
      contexto.setAttribute("aria-busy", "false");
    }
  }

  window.ITCDashboard = { obterResumoDashboard, iniciar: iniciarDashboard };
  document.addEventListener("componentes:prontos", iniciarDashboard);
  document.addEventListener("vista:pronta", iniciarDashboard);
  document.addEventListener("DOMContentLoaded", iniciarDashboard);
})();
