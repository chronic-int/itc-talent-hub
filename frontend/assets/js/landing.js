"use strict";

(function iniciarPaginaInicial() {
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function criarBotao(classe, texto, chave, accao) {
    const botao = criarElemento("button", classe, texto);
    botao.type = "button";
    // A chave permite devolver o foco ao mesmo controlo depois de a vista ser redesenhada.
    if (chave) botao.dataset.chave = chave;
    botao.addEventListener("click", accao);
    return botao;
  }

  // --- MENU DO TELEMÓVEL ---

  function configurarMenu() {
    const alternador = document.querySelector("[data-menu-alternador]");
    const menu = document.querySelector("[data-menu-movel]");
    if (!alternador || !menu) return;

    function definirAberto(aberto, devolverFoco) {
      alternador.setAttribute("aria-expanded", String(aberto));
      alternador.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
      menu.hidden = !aberto;
      if (!aberto && devolverFoco) alternador.focus();
    }

    definirAberto(false, false);
    alternador.addEventListener("click", () => definirAberto(menu.hidden, false));
    menu.addEventListener("click", (evento) => {
      if (evento.target instanceof Element && evento.target.closest("a")) definirAberto(false, false);
    });
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && !menu.hidden) definirAberto(false, true);
    });
  }

  // --- REDE ANIMADA DO TOPO ---

  function configurarRede() {
    const tela = document.querySelector("[data-rede]");
    if (!(tela instanceof HTMLCanvasElement) || !tela.getContext) return;
    const contexto = tela.getContext("2d");
    const nos = [[0.06, 0.64], [0.22, 0.53], [0.37, 0.35], [0.47, 0.67], [0.58, 0.48], [0.71, 0.24], [0.8, 0.62], [0.91, 0.39], [0.96, 0.14], [0.67, 0.83]];
    const ligacoes = [[0, 2], [1, 4], [1, 3], [2, 4], [2, 5], [3, 4], [3, 6], [4, 5], [4, 7], [5, 7], [5, 8], [6, 7], [6, 9], [7, 8], [3, 9]];
    let quadro = 0;
    let ultimo = 0;
    let visivel = true;

    function desenhar(tempo) {
      const largura = tela.clientWidth;
      const altura = tela.clientHeight;
      if (!largura) return;
      // Limitar a densidade evita custo excessivo em ecrãs de alta resolução.
      const densidade = Math.min(window.devicePixelRatio || 1, 2);
      if (tela.width !== Math.round(largura * densidade)) {
        tela.width = Math.round(largura * densidade);
        tela.height = Math.round(altura * densidade);
      }
      contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
      contexto.clearRect(0, 0, largura, altura);
      const s = movimentoReduzido.matches ? 0 : tempo / 1000;

      for (let linha = 0; linha < 30; linha++) {
        const profundidade = linha / 29;
        for (let coluna = 0; coluna < 73; coluna++) {
          const px = coluna / 72;
          const onda = Math.sin(px * 11 + profundidade * 4 + s * 0.7) * 0.06 + Math.cos(px * 5 - profundidade * 8 - s * 0.5) * 0.036;
          contexto.fillStyle = `rgba(110,174,255,${(0.08 + profundidade * 0.34) * Math.min(1, px * 2.5)})`;
          contexto.fillRect(px * largura, (0.47 + profundidade * 0.5 + onda * (1.2 - profundidade)) * altura, 1.6, 1.6);
        }
      }

      const pontos = nos.map(([a, b], i) => [a * largura + Math.sin(s * 0.6 + i * 1.7) * 7, b * altura + Math.cos(s * 0.5 + i * 2.3) * 9]);
      ligacoes.forEach(([a, b], i) => {
        const [x1, y1] = pontos[a];
        const [x2, y2] = pontos[b];
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2 - altura * (0.12 + (i % 3) * 0.065);
        contexto.strokeStyle = "rgba(115,180,255,.42)";
        contexto.lineWidth = 1.2;
        contexto.beginPath();
        contexto.moveTo(x1, y1);
        contexto.quadraticCurveTo(cx, cy, x2, y2);
        contexto.stroke();
        if (s && i % 2 === 0) {
          const p = (s * 0.22 + i * 0.13) % 1;
          const q = 1 - p;
          contexto.fillStyle = `rgba(200,230,255,${Math.sin(p * Math.PI)})`;
          contexto.beginPath();
          contexto.arc(q * q * x1 + 2 * q * p * cx + p * p * x2, q * q * y1 + 2 * q * p * cy + p * p * y2, 2.6, 0, 7);
          contexto.fill();
        }
      });

      pontos.forEach(([px, py], i) => {
        const brilho = contexto.createRadialGradient(px, py, 0, px, py, 17);
        brilho.addColorStop(0, "rgba(121,192,255,.65)");
        brilho.addColorStop(1, "rgba(121,192,255,0)");
        contexto.fillStyle = brilho;
        contexto.beginPath();
        contexto.arc(px, py, 17, 0, 7);
        contexto.fill();
        contexto.fillStyle = "#e6f3ff";
        contexto.beginPath();
        contexto.arc(px, py, i % 3 === 0 ? 3.6 : 2.5, 0, 7);
        contexto.fill();
      });
    }

    function ciclo(tempo) {
      if (tempo - ultimo > 40) {
        desenhar(tempo);
        ultimo = tempo;
      }
      quadro = requestAnimationFrame(ciclo);
    }

    function actualizar() {
      cancelAnimationFrame(quadro);
      quadro = 0;
      if (movimentoReduzido.matches || !visivel || document.hidden) {
        desenhar(performance.now());
        return;
      }
      quadro = requestAnimationFrame(ciclo);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entradas) => {
        visivel = entradas.some((entrada) => entrada.isIntersecting);
        actualizar();
      }).observe(tela);
    }
    document.addEventListener("visibilitychange", actualizar);
    movimentoReduzido.addEventListener?.("change", actualizar);
    window.addEventListener("resize", () => desenhar(performance.now()));
    actualizar();
  }

  // --- APARECIMENTO DAS SECÇÕES ---

  function configurarAparecimento() {
    if (movimentoReduzido.matches || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
    // A animação parte do estado visível: se o JavaScript falhar, nada fica escondido.
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        observador.unobserve(entrada.target);
        entrada.target.firstElementChild?.animate(
          [{ opacity: 0, transform: "translateY(34px)" }, { opacity: 1, transform: "none" }],
          { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" }
        );
      });
    }, { threshold: 0.2 });
    document.querySelectorAll("[data-revelar-inicio]").forEach((seccao) => {
      if (seccao.getBoundingClientRect().top > window.innerHeight) observador.observe(seccao);
    });
  }

  // --- DEMONSTRAÇÃO INTERACTIVA (apenas em memória) ---

  function configurarDemonstracao() {
    const raiz = document.querySelector("[data-demo]");
    if (!raiz) return null;
    const menu = raiz.querySelector("[data-demo-menu]");
    const conteudo = raiz.querySelector("[data-demo-conteudo]");
    const pesquisa = raiz.querySelector("[data-demo-pesquisa]");
    const sino = raiz.querySelector("[data-demo-sino]");
    const porLer = raiz.querySelector("[data-demo-por-ler]");
    const painelNotificacoes = raiz.querySelector("[data-demo-notificacoes]");
    const botoesPerfil = raiz.querySelectorAll("[data-perfil]");

    const projectos = [
      { nome: "MoveMaputo", area: "Mobilidade", texto: "Mapa colaborativo para descobrir rotas, paragens e transporte em Maputo.", autor: "Amélia Mucavele" },
      { nome: "StockFlow", area: "Gestão", texto: "Controlo de inventário pensado para pequenos negócios.", autor: "Nádia Bila" },
      { nome: "Campus Link", area: "Comunidade", texto: "Agenda académica para actividades, clubes e anúncios do campus.", autor: "Celso Mbanze" },
      { nome: "Energia Clara", area: "Energia", texto: "Painel que ajuda famílias a compreender o consumo de energia.", autor: "Lídia Matola" },
      { nome: "NetWatch Lab", area: "Redes", texto: "Monitorização didáctica de disponibilidade e latência.", autor: "Edson Cossa" }
    ];
    const areas = ["Todas", "Mobilidade", "Gestão", "Comunidade", "Energia", "Redes"];
    const proximoEstado = { "Novo": "Em análise", "Em análise": "Entrevista", "Entrevista": "Novo" };
    const perfis = {
      talento: {
        vistas: ["Dashboard", "Perfil", "Projectos", "Oportunidades", "Candidaturas"],
        sigla: "AM", nome: "Amélia Mucavele", sub: "Talento · 3.º ano",
        dica: "Pesquisar no Talent Hub",
        notificacoes: ["MobiTech está a analisar a tua candidatura.", "MoveMaputo recebeu 12 visualizações."]
      },
      empresa: {
        vistas: ["Dashboard", "Perfil da empresa", "Publicar oportunidade", "Candidatos", "Descobrir talento"],
        sigla: "MT", nome: "MobiTech", sub: "Empresa · Tecnologia",
        dica: "Pesquisar talento no ITC",
        notificacoes: ["Celso Mbanze candidatou-se a Desenvolvimento Web.", "Lídia Matola candidatou-se a Análise de Dados."]
      }
    };

    const estado = {
      perfil: "talento", vista: "Dashboard", pesquisa: "", area: "Todas", seleccionada: null,
      notificacoesAbertas: false, notificacoesLidas: false, novoTitulo: "", aviso: "", avisoErro: false,
      candidaturas: [
        { id: "o1", titulo: "Estágio em Desenvolvimento Web", detalhe: "MobiTech", estado: "Em análise" },
        { id: "o4", titulo: "Estágio em Análise de Dados", detalhe: "MobiTech", estado: "Entrevista" },
        { id: "o5", titulo: "Bolsa de Projecto UI/UX", detalhe: "BlueWave Systems", estado: "Enviada" }
      ],
      candidatos: [
        { nome: "Amélia Mucavele", detalhe: "Desenvolvimento Web · 92% de compatibilidade", estado: "Em análise" },
        { nome: "Nádia Bila", detalhe: "Análise de Dados · 88% de compatibilidade", estado: "Entrevista" },
        { nome: "Celso Mbanze", detalhe: "Desenvolvimento Web · 84% de compatibilidade", estado: "Novo" },
        { nome: "Lídia Matola", detalhe: "Análise de Dados · 73% de compatibilidade", estado: "Novo" }
      ],
      oportunidades: [
        { id: "o1", tipo: "Estágio", titulo: "Estágio em Desenvolvimento Web", empresa: "MobiTech", local: "Maputo · Híbrido", tags: "HTML · CSS · JavaScript" },
        { id: "o2", tipo: "Estágio", titulo: "Assistente de Redes", empresa: "Conecta Moçambique", local: "Matola · Presencial", tags: "Networking · Linux · Suporte" },
        { id: "o3", tipo: "Primeiro emprego", titulo: "Técnico Júnior de Suporte", empresa: "BlueWave Systems", local: "Maputo · Presencial", tags: "Windows · Hardware · Comunicação" },
        { id: "o4", tipo: "Estágio", titulo: "Estágio em Análise de Dados", empresa: "MobiTech", local: "Remoto", tags: "Python · SQL · Dados" },
        { id: "o6", tipo: "Programa", titulo: "Programa de Talentos 2027", empresa: "Conecta Moçambique", local: "Maputo · Presencial", tags: "Tecnologia · Operações · Equipa" }
      ]
    };
    let novasPublicacoes = 0;
    const ouvintesOportunidades = [];

    const eTalento = () => estado.perfil === "talento";
    const doisDigitos = (numero) => String(numero).padStart(2, "0");
    const corresponde = (...textos) => {
      const termo = estado.pesquisa.trim().toLowerCase();
      return !termo || textos.join(" ").toLowerCase().includes(termo);
    };

    function mudar(alteracoes) {
      const chaveFoco = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.chave : undefined;
      const mudouOportunidades = "oportunidades" in alteracoes;
      Object.assign(estado, alteracoes);
      renderizar();
      if (chaveFoco) raiz.querySelector(`[data-chave="${chaveFoco}"]`)?.focus();
      // O quadro de partidas mostra as mesmas oportunidades, incluindo as publicadas na demonstração.
      if (mudouOportunidades) ouvintesOportunidades.forEach((ouvinte) => ouvinte());
    }

    function irPara(vista) {
      return () => mudar({ vista, pesquisa: "", seleccionada: null, notificacoesAbertas: false, aviso: "" });
    }

    function mudarPerfil(perfil) {
      mudar({ perfil, vista: "Dashboard", pesquisa: "", seleccionada: null, notificacoesAbertas: false, aviso: "" });
    }

    function criarRegisto(titulo, detalhe, estadoTexto, accao, chave) {
      const linha = criarElemento("div", "inicio-registo inicio-linha");
      const texto = criarElemento("span", "inicio-registo__texto");
      texto.append(criarElemento("span", "inicio-registo__titulo", titulo), criarElemento("span", "inicio-registo__detalhe", detalhe));
      const marcador = accao
        ? criarBotao("inicio-estado inicio-estado--botao", estadoTexto, chave, accao)
        : criarElemento("span", "inicio-estado", estadoTexto);
      if (accao) marcador.setAttribute("aria-label", `${titulo}: ${estadoTexto}. Avançar estado`);
      linha.append(texto, marcador);
      return linha;
    }

    function criarPainel(titulo, filhos) {
      const painel = criarElemento("div", "inicio-painel");
      painel.append(criarElemento("h3", "inicio-painel__titulo", titulo), ...filhos);
      return painel;
    }

    function vistaDashboard() {
      const talento = eTalento();
      const bloco = criarElemento("div", "inicio-pilha inicio-pilha--larga");
      const cabecalho = criarElemento("div");
      cabecalho.append(
        criarElemento("h2", "inicio-demo-titulo inicio-demo-titulo--grande", talento ? "Olá, Amélia." : "Bom dia, MobiTech."),
        criarElemento("p", "inicio-demo-sub", talento ? "O teu perfil está activo. Acompanha as oportunidades mais recentes." : "Encontra talento através dos projectos que publicam.")
      );

      const minhas = estado.oportunidades.filter((oportunidade) => oportunidade.empresa === "MobiTech").length;
      const metricas = talento ? [
        ["Perfil completo", "84%", "Perfil"],
        ["Projectos publicados", "01", "Projectos"],
        ["Candidaturas activas", doisDigitos(estado.candidaturas.length), "Candidaturas"]
      ] : [
        ["Oportunidades activas", doisDigitos(minhas), "Publicar oportunidade"],
        ["Novas candidaturas", doisDigitos(estado.candidatos.filter((c) => c.estado === "Novo").length), "Candidatos"],
        ["Talentos guardados", "12", "Descobrir talento"]
      ];
      const grelha = criarElemento("div", "inicio-metricas");
      metricas.forEach(([nome, valor, vista]) => {
        const botao = criarBotao("inicio-metrica inicio-elevar", undefined, `metrica-${vista}`, irPara(vista));
        botao.append(criarElemento("span", "inicio-metrica__nome", nome), criarElemento("span", "inicio-metrica__valor", valor));
        grelha.append(botao);
      });

      const recentes = talento
        ? estado.candidaturas.slice(0, 3).map((c) => criarRegisto(c.titulo, c.detalhe, c.estado))
        : estado.candidatos.slice(0, 3).map((c) => criarRegisto(c.nome, c.detalhe, c.estado));
      const passos = (talento
        ? [["Explorar oportunidades", "Oportunidades"], ["Ver os teus projectos", "Projectos"], ["Completar o perfil", "Perfil"]]
        : [["Publicar uma vaga", "Publicar oportunidade"], ["Descobrir projectos", "Descobrir talento"], ["Avaliar candidatos", "Candidatos"]]
      ).map(([texto, vista], i) => {
        const botao = criarBotao("inicio-passo-demo inicio-linha", undefined, `passo-${vista}`, irPara(vista));
        botao.append(criarElemento("span", "inicio-passo-demo__numero", String(i + 1)), criarElemento("span", "", texto));
        return botao;
      });

      const duas = criarElemento("div", "inicio-duas");
      duas.append(criarPainel(talento ? "Actividade recente" : "Candidaturas recentes", recentes), criarPainel("Próximos passos", passos));
      bloco.append(cabecalho, grelha, duas);
      return bloco;
    }

    function vistaPerfil() {
      const talento = eTalento();
      const bloco = criarElemento("div", "inicio-perfil");
      const etiquetas = criarElemento("div", "inicio-etiquetas");
      (talento ? ["Python", "JavaScript", "MySQL", "UI/UX", "Comunicação"] : ["Desenvolvimento Web", "Análise de Dados"])
        .forEach((competencia) => etiquetas.append(criarElemento("span", "inicio-etiqueta", competencia)));
      bloco.append(
        criarElemento("span", "inicio-perfil__estado", talento ? "Disponível para estágio" : "Empresa de demonstração"),
        criarElemento("h2", "inicio-perfil__nome", perfis[estado.perfil].nome),
        criarElemento("span", "inicio-perfil__linha", talento ? "Programação de Sistemas · 3.º ano · Maputo" : "Tecnologia · Maputo"),
        etiquetas,
        criarElemento("p", "inicio-perfil__bio", talento
          ? "Estudante finalista focada em produtos digitais úteis, análise de dados e experiências web acessíveis."
          : "Desenvolve serviços web e de dados e recebe estagiários do ITC.")
      );
      return bloco;
    }

    function vistaProjectos() {
      const bloco = criarElemento("div", "inicio-pilha");
      const filtros = criarElemento("div", "inicio-etiquetas");
      filtros.setAttribute("role", "group");
      filtros.setAttribute("aria-label", "Filtrar por área");
      areas.forEach((area) => {
        const botao = criarBotao("inicio-filtro", area, `area-${area}`, () => mudar({ area }));
        botao.setAttribute("aria-pressed", String(estado.area === area));
        filtros.append(botao);
      });
      const lista = projectos.filter((p) => (estado.area === "Todas" || p.area === estado.area) && corresponde(p.nome, p.texto, p.autor, p.area));
      const cartoes = criarElemento("div", "inicio-cartoes");
      lista.forEach((p) => {
        const cartao = criarElemento("article", "inicio-cartao-demo inicio-cartao-demo--projecto inicio-elevar");
        cartao.append(
          criarElemento("span", "inicio-cartao-demo__tipo", p.area),
          criarElemento("h3", "inicio-cartao-demo__titulo", p.nome),
          criarElemento("p", "inicio-cartao-demo__texto", p.texto),
          criarElemento("span", "inicio-cartao-demo__autor", p.autor)
        );
        cartoes.append(cartao);
      });
      bloco.append(criarElemento("h2", "inicio-demo-titulo", eTalento() ? "Projectos do ITC" : "Descobrir talento"), filtros);
      bloco.append(lista.length ? cartoes : criarElemento("p", "inicio-vazio", "Nenhum projecto corresponde à pesquisa."));
      return bloco;
    }

    function vistaOportunidades() {
      const bloco = criarElemento("div", "inicio-pilha inicio-pilha--justa");
      const lista = estado.oportunidades.filter((o) => corresponde(o.titulo, o.empresa, o.tags));
      bloco.append(criarElemento("h2", "inicio-demo-titulo", `${lista.length} oportunidades`));

      const seleccionada = estado.oportunidades.find((o) => o.id === estado.seleccionada);
      if (seleccionada) {
        const jaCandidatou = estado.candidaturas.some((c) => c.id === seleccionada.id);
        const detalhe = criarElemento("div", "inicio-detalhe inicio-vista");
        const accoes = criarElemento("div", "inicio-detalhe__accoes");
        const candidatar = criarBotao("inicio-accao", jaCandidatou ? "Candidatura enviada ✓" : "Candidatar-me", "candidatar", () => {
          mudar({
            candidaturas: [{ id: seleccionada.id, titulo: seleccionada.titulo, detalhe: seleccionada.empresa, estado: "Enviada" }, ...estado.candidaturas],
            notificacoesLidas: false
          });
          // O botão fica desactivado; o foco passa para "Fechar" para não se perder.
          raiz.querySelector('[data-chave="fechar"]')?.focus();
        });
        candidatar.disabled = jaCandidatou;
        accoes.append(candidatar, criarBotao("inicio-accao inicio-accao--secundaria", "Fechar", "fechar", () => mudar({ seleccionada: null })));
        detalhe.append(
          criarElemento("span", "inicio-cartao-demo__tipo", seleccionada.tipo),
          criarElemento("h3", "inicio-detalhe__titulo", seleccionada.titulo),
          criarElemento("span", "inicio-detalhe__linha", `${seleccionada.empresa} · ${seleccionada.local}`),
          criarElemento("span", "inicio-detalhe__tags", seleccionada.tags),
          accoes
        );
        bloco.append(detalhe);
      }

      const cartoes = criarElemento("div", "inicio-cartoes");
      lista.forEach((o) => {
        const cartao = criarBotao("inicio-cartao-demo inicio-elevar", undefined, `oportunidade-${o.id}`, () => {
          mudar({ seleccionada: o.id });
          raiz.querySelector('[data-chave="candidatar"]')?.focus();
        });
        cartao.append(
          criarElemento("span", "inicio-cartao-demo__tipo", o.tipo),
          criarElemento("span", "inicio-cartao-demo__titulo", o.titulo),
          criarElemento("span", "inicio-cartao-demo__texto", `${o.empresa} · ${o.local}`)
        );
        cartoes.append(cartao);
      });
      bloco.append(lista.length ? cartoes : criarElemento("p", "inicio-vazio", "Nenhuma oportunidade corresponde à pesquisa."));
      return bloco;
    }

    function vistaCandidaturas() {
      const talento = eTalento();
      const bloco = criarElemento("div", "inicio-pilha inicio-pilha--justa");
      const registos = talento
        ? estado.candidaturas.filter((c) => corresponde(c.titulo, c.detalhe)).map((c) => criarRegisto(c.titulo, c.detalhe, c.estado))
        : estado.candidatos.filter((c) => corresponde(c.nome, c.detalhe)).map((c) => criarRegisto(c.nome, c.detalhe, c.estado, () => {
          mudar({ candidatos: estado.candidatos.map((f) => (f.nome === c.nome ? { ...f, estado: proximoEstado[f.estado] } : f)) });
        }, `candidato-${c.nome}`));
      const painel = criarElemento("div", "inicio-painel");
      painel.append(...(registos.length ? registos : [criarElemento("p", "inicio-registo inicio-vazio", "Nenhum resultado para a pesquisa.")]));
      bloco.append(
        criarElemento("h2", "inicio-demo-titulo", talento ? "As tuas candidaturas" : "Candidatos"),
        criarElemento("p", "inicio-demo-ajuda", talento ? "Acompanha o estado de cada processo." : "Clique no estado de um candidato para o fazer avançar."),
        painel
      );
      return bloco;
    }

    function vistaPublicar() {
      const formulario = criarElemento("form", "inicio-formulario");
      formulario.noValidate = true;
      const campo = criarElemento("label", "inicio-formulario__campo", "Título");
      const entrada = criarElemento("input");
      entrada.type = "text";
      entrada.maxLength = 120;
      entrada.placeholder = "Ex.: Estágio em Bases de Dados";
      entrada.value = estado.novoTitulo;
      entrada.dataset.chave = "novo-titulo";
      const aviso = criarElemento("span", `inicio-formulario__aviso${estado.avisoErro ? " inicio-formulario__aviso--erro" : ""}`, estado.aviso);
      aviso.setAttribute("aria-live", "polite");
      // Escrever não redesenha a vista, para não perder o foco nem o cursor.
      entrada.addEventListener("input", () => {
        estado.novoTitulo = entrada.value;
        estado.aviso = "";
        aviso.textContent = "";
      });
      campo.append(entrada);
      const publicar = criarElemento("button", "inicio-accao", "Publicar");
      publicar.type = "submit";
      publicar.dataset.chave = "publicar";
      formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const titulo = estado.novoTitulo.trim();
        if (!titulo) {
          mudar({ aviso: "Escreve um título para publicar.", avisoErro: true });
          raiz.querySelector('[data-chave="novo-titulo"]')?.focus();
          return;
        }
        novasPublicacoes += 1;
        mudar({
          oportunidades: [{ id: `n${novasPublicacoes}`, tipo: "Estágio", titulo, empresa: "MobiTech", local: "Maputo · Híbrido", tags: "Publicada nesta demonstração" }, ...estado.oportunidades],
          novoTitulo: "",
          aviso: "Publicada. Mude para \"Sou estudante\" e abra Oportunidades para a ver.",
          avisoErro: false
        });
      });
      formulario.append(criarElemento("h2", "inicio-demo-titulo", "Publicar oportunidade"), campo, publicar, aviso);
      return formulario;
    }

    function criarVista() {
      const vista = estado.vista;
      if (vista === "Dashboard") return vistaDashboard();
      if (vista === "Perfil" || vista === "Perfil da empresa") return vistaPerfil();
      if (vista === "Projectos" || vista === "Descobrir talento") return vistaProjectos();
      if (vista === "Oportunidades") return vistaOportunidades();
      if (vista === "Candidaturas" || vista === "Candidatos") return vistaCandidaturas();
      return vistaPublicar();
    }

    function renderizar() {
      const perfil = perfis[estado.perfil];
      botoesPerfil.forEach((botao) => botao.setAttribute("aria-pressed", String(botao.dataset.perfil === estado.perfil)));

      menu.replaceChildren(...perfil.vistas.map((vista) => {
        const botao = criarBotao("inicio-janela__item", vista, `menu-${vista}`, irPara(vista));
        if (vista === estado.vista) botao.setAttribute("aria-current", "page");
        return botao;
      }));

      raiz.querySelector("[data-demo-sigla]").textContent = perfil.sigla;
      raiz.querySelector("[data-demo-nome]").textContent = perfil.nome;
      raiz.querySelector("[data-demo-sub]").textContent = perfil.sub;
      pesquisa.placeholder = perfil.dica;
      if (pesquisa.value !== estado.pesquisa) pesquisa.value = estado.pesquisa;

      porLer.hidden = estado.notificacoesLidas;
      sino.setAttribute("aria-expanded", String(estado.notificacoesAbertas));
      sino.setAttribute("aria-label", estado.notificacoesLidas ? "Notificações" : "Notificações, há novas");
      painelNotificacoes.hidden = !estado.notificacoesAbertas;
      painelNotificacoes.replaceChildren(...perfil.notificacoes.map((texto) => criarElemento("div", "inicio-notificacoes__item", texto)));

      const vista = criarVista();
      vista.classList.add("inicio-vista");
      conteudo.replaceChildren(vista);
    }

    botoesPerfil.forEach((botao) => botao.addEventListener("click", () => mudarPerfil(botao.dataset.perfil)));

    pesquisa.addEventListener("input", () => {
      const vistasSemLista = ["Dashboard", "Perfil", "Perfil da empresa", "Publicar oportunidade"];
      const vista = vistasSemLista.includes(estado.vista) ? (eTalento() ? "Oportunidades" : "Descobrir talento") : estado.vista;
      mudar({ pesquisa: pesquisa.value, vista });
    });

    sino.addEventListener("click", () => mudar({ notificacoesAbertas: !estado.notificacoesAbertas, notificacoesLidas: true }));
    raiz.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && estado.notificacoesAbertas) {
        mudar({ notificacoesAbertas: false });
        sino.focus();
      }
    });

    renderizar();
    raiz.hidden = false;

    return {
      obterOportunidades: () => estado.oportunidades.slice(),
      aoMudarOportunidades: (ouvinte) => ouvintesOportunidades.push(ouvinte),
      abrirVaga: (id) => mudar({ perfil: "talento", vista: "Oportunidades", seleccionada: id, pesquisa: "", notificacoesAbertas: false, aviso: "" })
    };
  }

  // --- LINHA DO PERCURSO ---

  function configurarPercurso() {
    const rota = document.querySelector("[data-rota]");
    const feito = rota?.querySelector("[data-trilho-feito]");
    if (!rota || !feito) return;
    const pontos = rota.querySelectorAll("[data-ponto]");
    let pedido = 0;

    // Sem JavaScript ou com movimento reduzido, o CSS mostra o trilho completo e todas as paragens acesas.
    function percorrer() {
      pedido = 0;
      const caixa = rota.getBoundingClientRect();
      const rola = document.documentElement.scrollHeight > window.innerHeight + 40;
      const progresso = rola && !movimentoReduzido.matches
        ? Math.max(0, Math.min(1, (window.innerHeight * 0.6 - caixa.top) / caixa.height))
        : 1;
      feito.style.height = `${progresso * 100}%`;
      pontos.forEach((ponto) => {
        const passou = ponto.getBoundingClientRect().top - caixa.top <= progresso * caixa.height + 4;
        ponto.classList.toggle("inicio-paragem__ponto--por-chegar", !passou);
      });
    }

    function pedir() {
      if (!pedido) pedido = requestAnimationFrame(percorrer);
    }

    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    movimentoReduzido.addEventListener?.("change", pedir);
    percorrer();
  }

  // --- PARAGEM 1: O ENCONTRO ---

  function configurarEncontro() {
    const encontro = document.querySelector("[data-encontro]");
    const frase = document.querySelector("[data-encontro-frase]");
    if (!encontro || !frase) return;
    // Frases e ligações são exemplos inventados (identificados na página).
    const pares = [
      { alvo: 1, frase: "O mapa da Amélia mostra trabalho web que a MobiTech pode avaliar antes da entrevista." },
      { alvo: 2, frase: "O monitor de rede do Edson responde ao que a Conecta Moçambique procura." },
      { alvo: 0, frase: "O controlo de inventário da Nádia mostra à BlueWave que ela sabe organizar dados." }
    ];
    const projectos = encontro.querySelectorAll("[data-par]");
    const empresas = encontro.querySelectorAll("[data-empresa]");
    const fios = encontro.querySelectorAll("[data-fio]");

    function escolher(indice) {
      const par = pares[indice];
      projectos.forEach((botao, i) => {
        botao.setAttribute("aria-pressed", String(i === indice));
        botao.classList.toggle("inicio-no--activo", i === indice);
      });
      empresas.forEach((empresa, i) => empresa.classList.toggle("inicio-no--activo", i === par.alvo));
      fios.forEach((fio, i) => fio.classList.toggle("inicio-fio--activo", i === indice));
      frase.textContent = par.frase;
    }

    projectos.forEach((botao, i) => botao.addEventListener("click", () => escolher(i)));
  }

  // --- PARAGEM 2: QUADRO DE PARTIDAS ---

  function configurarPartidas(demonstracao) {
    const lista = document.querySelector("[data-partidas]");
    const filtros = document.querySelectorAll("[data-filtro]");
    if (!lista || !demonstracao) return;
    const estado = { filtro: "Todas", aberta: null };

    function criarCelula(classe, texto) {
      return criarElemento("span", classe, texto);
    }

    function renderizar(animar) {
      const oportunidades = demonstracao.obterOportunidades()
        .filter((oportunidade) => estado.filtro === "Todas" || oportunidade.tipo === estado.filtro);
      lista.replaceChildren(...oportunidades.map((oportunidade, i) => {
        const aberta = estado.aberta === oportunidade.id;
        const partida = criarElemento("div", `inicio-partida${aberta ? " inicio-partida--aberta" : ""}`);
        const idDetalhe = `partida-${oportunidade.id}`;
        const linha = criarBotao("inicio-quadro__linha inicio-quadro__toque", undefined, undefined, () => {
          estado.aberta = aberta ? null : oportunidade.id;
          renderizar(false);
          lista.querySelector(`[aria-controls="${idDetalhe}"]`)?.focus();
        });
        linha.setAttribute("aria-expanded", String(aberta));
        linha.setAttribute("aria-controls", idDetalhe);
        const destino = criarElemento("span", "inicio-quadro__destino");
        destino.append(criarCelula("inicio-quadro__titulo", oportunidade.titulo), criarCelula("inicio-quadro__tipo", oportunidade.tipo));
        const estadoVaga = criarElemento("span", "inicio-quadro__estado");
        const luz = criarElemento("span", "inicio-quadro__luz inicio-pulsa");
        luz.setAttribute("aria-hidden", "true");
        estadoVaga.append(luz, document.createTextNode("Aberta"));
        linha.append(
          criarCelula("inicio-quadro__numero", String(i + 1).padStart(2, "0")),
          destino,
          criarCelula("", oportunidade.empresa),
          criarCelula("inicio-quadro__local", oportunidade.local),
          estadoVaga
        );

        const detalhe = criarElemento("div", "inicio-quadro__detalhe inicio-vista");
        detalhe.id = idDetalhe;
        detalhe.hidden = !aberta;
        const ver = criarElemento("a", "inicio-botao inicio-botao--branco", "Ver na demonstração →");
        ver.href = "#plataforma";
        ver.addEventListener("click", () => demonstracao.abrirVaga(oportunidade.id));
        detalhe.append(criarElemento("span", "", oportunidade.tags), ver);
        partida.append(linha, detalhe);
        return partida;
      }));

      if (animar && !movimentoReduzido.matches && Element.prototype.animate) {
        lista.querySelectorAll(".inicio-partida").forEach((partida, i) => partida.animate(
          [{ opacity: 0, transform: "rotateX(-80deg)" }, { opacity: 1, transform: "none" }],
          { duration: 380, delay: i * 70, fill: "backwards" }
        ));
      }
    }

    filtros.forEach((botao) => botao.addEventListener("click", () => {
      estado.filtro = botao.dataset.filtro;
      estado.aberta = null;
      filtros.forEach((outro) => outro.setAttribute("aria-pressed", String(outro === botao)));
      renderizar(true);
    }));
    demonstracao.aoMudarOportunidades(() => renderizar(false));
    renderizar(false);
  }

  // --- PARAGEM 4: EMBARQUE ---

  function configurarEmbarque() {
    const lista = document.querySelector("[data-etapas]");
    const botoes = document.querySelectorAll("[data-passos]");
    if (!lista || !botoes.length) return;
    const etapas = {
      talento: [
        ["Cria a tua conta", "Como estudante ou antigo aluno do ITC.", "Amélia Mucavele", "Programação de Sistemas", "Criada"],
        ["Mostra o que fizeste", "Junta competências e projectos ao perfil.", "MoveMaputo", "Projecto no portfólio", "Publicado"],
        ["Candidata-te", "Escolhe uma vaga e acompanha o estado.", "Estágio em Desenvolvimento Web", "MobiTech", "Enviada"]
      ],
      empresa: [
        ["Registe a empresa", "Apresente a área em que trabalha.", "MobiTech", "Tecnologia · Maputo", "Criada"],
        ["Publique a vaga", "Estágio, primeiro emprego ou programa.", "Estágio em Desenvolvimento Web", "Maputo · Híbrido", "Aberta"],
        ["Conheça os candidatos", "Avalie pelos projectos que fizeram.", "Amélia Mucavele", "92% de compatibilidade (exemplo)", "Ver perfil"]
      ]
    };

    function mostrar(perfil) {
      botoes.forEach((botao) => botao.setAttribute("aria-pressed", String(botao.dataset.passos === perfil)));
      lista.replaceChildren(...etapas[perfil].map(([titulo, texto, nome, sub, accao], i) => {
        const etapa = criarElemento("li", "inicio-etapa inicio-vista");
        const bola = criarElemento("span", "inicio-bola", String(i + 1));
        bola.setAttribute("aria-hidden", "true");
        const mini = criarElemento("div", "inicio-etapa__mini inicio-elevar");
        const resumo = criarElemento("span", "inicio-etapa__resumo");
        resumo.append(criarElemento("span", "inicio-etapa__nome", nome), criarElemento("span", "inicio-etapa__sub", sub));
        mini.append(resumo, criarElemento("span", "inicio-etapa__accao", accao));
        etapa.append(bola, criarElemento("h3", "inicio-t inicio-etapa__titulo", titulo), criarElemento("p", "inicio-etapa__texto", texto), mini);
        return etapa;
      }));
    }

    botoes.forEach((botao) => botao.addEventListener("click", () => mostrar(botao.dataset.passos)));
  }

  configurarMenu();
  const demonstracao = configurarDemonstracao();
  configurarPartidas(demonstracao);
  configurarEncontro();
  configurarEmbarque();
  configurarPercurso();
  configurarRede();
  configurarAparecimento();
})();
