"use strict";

(function iniciarPaginaInicial() {
  const dados = window.dadosDemonstracao;
  const projectos = dados.projectos.filter((projecto) => projecto.destaque).slice(0, 3);
  const portfolio = dados.projectos.filter((projecto) => projecto.autorId === dados.talentoActual.id && projecto.autorTipo === "talento");
  const oportunidadesEmpresa = dados.oportunidades.filter((oportunidade) => oportunidade.empresa === dados.empresaActual.nome);

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function criarBotao(classe, texto) {
    const botao = criarElemento("button", classe, texto);
    botao.type = "button";
    return botao;
  }

  function criarMarca(classe) {
    const marca = criarElemento("div", classe);
    const logo = criarElemento("img", "inicio-logotipo");
    logo.src = "../assets/images/logo-itc-oficial.png";
    logo.alt = "";
    logo.width = 45;
    logo.height = 17;
    marca.append(logo, document.createTextNode("Talent Hub"));
    return marca;
  }

  function criarIcone(vista) {
    const caminhos = {
      perfil: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
      portfolio: "M3 5h18v15H3z M3 9h18 M7 13h4v4H7z M14 13h4m-4 4h4",
      projectos: "m12 3 9 5-9 5-9-5z M3 13l9 5 9-5 M3 18l9 5 9-5",
      oportunidades: "M3 7h18v14H3z M8 7V4h8v3 M3 12h18 M10 12v3h4v-3",
      candidaturas: "M16 3H4v18h16v-7 M8 14l3 3 9-10",
      candidatos: "M3 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17 3a4 4 0 0 1 0 8 M19 14a4 4 0 0 1 3 4v3"
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const caminho = document.createElementNS(svg.namespaceURI, "path");
    caminho.setAttribute("d", caminhos[vista]);
    svg.append(caminho);
    return svg;
  }

  function criarLinha(sigla, titulo, subtitulo, estado) {
    const fragmento = document.createDocumentFragment();
    if (sigla) fragmento.append(criarElemento("span", "previa-lista__sigla", sigla));
    const texto = criarElemento("span", "previa-lista__texto");
    texto.append(criarElemento("strong", "", titulo), criarElemento("small", "", subtitulo));
    fragmento.append(texto);
    if (estado) fragmento.append(criarElemento("span", "previa-estado", estado));
    return fragmento;
  }

  function criarLista(linhas) {
    const lista = criarElemento("ul", "previa-lista");
    linhas.forEach(([sigla, titulo, subtitulo, estado]) => {
      const linha = criarElemento("li", "previa-linha");
      linha.append(criarLinha(sigla, titulo, subtitulo, estado));
      lista.append(linha);
    });
    return lista;
  }

  function criarEtiquetas(tecnologias) {
    const lista = criarElemento("ul", "previa-etiquetas");
    tecnologias.forEach((tecnologia) => lista.append(criarElemento("li", "", tecnologia)));
    return lista;
  }

  function configurarMenu() {
    const botao = document.querySelector(".navbar__alternador");
    const menu = document.querySelector("#menu-principal");
    const ligacoes = Array.from(menu.querySelectorAll(".navbar__links a"));

    function definirEstado(aberto) {
      botao.setAttribute("aria-expanded", String(aberto));
      botao.setAttribute("aria-label", aberto ? "Fechar navegação" : "Abrir navegação");
      menu.classList.toggle("navbar__conteudo--aberto", aberto);
    }

    function actualizarLocalizacao() {
      const destino = window.location.hash || "#inicio";
      ligacoes.forEach((ligacao) => {
        if (ligacao.hash === destino) ligacao.setAttribute("aria-current", "location");
        else ligacao.removeAttribute("aria-current");
      });
    }

    botao.addEventListener("click", () => definirEstado(botao.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (evento) => {
      const ligacao = evento.target.closest("a");
      if (!ligacao) return;
      const aberto = botao.getAttribute("aria-expanded") === "true";
      definirEstado(false);
      if (aberto && ligacao.getAttribute("href").startsWith("#")) {
        const destino = document.getElementById(ligacao.hash.slice(1));
        if (destino) {
          destino.tabIndex = -1;
          destino.focus({ preventScroll: true });
        }
      }
    });
    document.addEventListener("keydown", (evento) => {
      if (evento.key !== "Escape" || botao.getAttribute("aria-expanded") !== "true") return;
      definirEstado(false);
      botao.focus();
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", () => definirEstado(false));
    window.addEventListener("hashchange", actualizarLocalizacao);
    actualizarLocalizacao();
  }

  function configurarPrevia() {
    const menu = document.querySelector("[data-previa-menu]");
    const titulo = document.querySelector("[data-previa-titulo]");
    const subtitulo = document.querySelector("[data-previa-subtitulo]");
    const conteudo = document.querySelector("[data-previa-conteudo]");
    const botoesPerfil = Array.from(document.querySelectorAll("[data-previa-perfil]"));
    const vistas = {
      talento: [
        ["perfil", "Perfil", "Apresenta as tuas competências e percurso."],
        ["portfolio", "Portfólio", "Organiza os teus trabalhos num único lugar."],
        ["projectos", "Projectos", "Soluções desenvolvidas por estudantes do ITC."],
        ["oportunidades", "Oportunidades", "Descobre oportunidades de carreira."],
        ["candidaturas", "Candidaturas", "Acompanha o estado das tuas candidaturas."]
      ],
      empresa: [
        ["oportunidades", "Oportunidades", "Consulta as oportunidades da tua empresa."],
        ["candidatos", "Candidatos", "Acompanha os candidatos às oportunidades."]
      ]
    };
    let perfil = "talento";
    let vista = "projectos";
    let projectoSeleccionado = projectos[0];

    function apresentarProjectos(focarProjecto = false) {
      const grelha = criarElemento("div", "previa-projectos");
      const lista = criarElemento("ul", "previa-lista");
      const resumo = criarElemento("div", "previa-detalhe");
      const botoes = new Map();

      function seleccionarProjecto(projecto) {
        projectoSeleccionado = projecto;
        botoes.forEach((botao, id) => botao.setAttribute("aria-pressed", String(id === projecto.id)));
        const visual = criarElemento("div", "previa-visual-projecto", projecto.sigla);
        visual.setAttribute("aria-hidden", "true");
        const abrir = criarBotao("previa-accao", "Ver detalhes →");
        abrir.setAttribute("aria-label", `Ver detalhes de ${projecto.titulo}`);
        abrir.addEventListener("click", apresentarDetalhe);
        resumo.replaceChildren(
          visual,
          criarElemento("h4", "", projecto.titulo),
          criarElemento("p", "", projecto.resumo),
          criarEtiquetas(projecto.tecnologias),
          abrir
        );
      }

      projectos.forEach((projecto) => {
        const linha = criarElemento("li");
        const botao = criarBotao("");
        botao.append(criarLinha(projecto.sigla, projecto.titulo, projecto.area), criarElemento("span", "", "›"));
        botao.addEventListener("click", () => seleccionarProjecto(projecto));
        botoes.set(projecto.id, botao);
        linha.append(botao);
        lista.append(linha);
      });
      grelha.append(lista, resumo);
      conteudo.replaceChildren(grelha);
      seleccionarProjecto(projectoSeleccionado);
      if (focarProjecto) botoes.get(projectoSeleccionado.id).focus({ preventScroll: true });
    }

    function apresentarDetalhe() {
      const projecto = projectoSeleccionado;
      titulo.textContent = projecto.titulo;
      subtitulo.textContent = `${projecto.area} · ${projecto.curso}`;
      const detalhe = criarElemento("article", "previa-detalhe");
      const voltar = criarBotao("previa-accao previa-accao--voltar", "← Voltar aos projectos");
      voltar.addEventListener("click", () => {
        titulo.textContent = "Projectos";
        subtitulo.textContent = "Soluções desenvolvidas por estudantes do ITC.";
        apresentarProjectos(true);
      });
      detalhe.append(
        criarElemento("h4", "", "Sobre o projecto"),
        criarElemento("p", "", projecto.descricao),
        criarElemento("p", "", `Autor: ${projecto.autor}`),
        criarEtiquetas(projecto.tecnologias)
      );
      conteudo.replaceChildren(voltar, detalhe);
      titulo.focus({ preventScroll: true });
    }

    function apresentarPerfil() {
      const talento = dados.talentoActual;
      const painel = criarElemento("section", "previa-perfil previa-detalhe");
      const cabecalho = criarElemento("div", "previa-perfil__cabecalho");
      cabecalho.append(criarLinha(talento.iniciais, talento.nome, talento.curso));
      painel.append(cabecalho, criarElemento("p", "", talento.bio), criarEtiquetas(talento.competencias));
      conteudo.replaceChildren(painel);
    }

    function apresentarVista() {
      const configuracao = vistas[perfil].find(([chave]) => chave === vista);
      titulo.textContent = configuracao[1];
      subtitulo.textContent = configuracao[2];
      menu.querySelectorAll("button").forEach((botao) => {
        botao.setAttribute("aria-pressed", String(botao.dataset.vista === vista));
      });

      switch (vista) {
        case "projectos":
          apresentarProjectos();
          break;
        case "perfil":
          apresentarPerfil();
          break;
        case "portfolio":
          conteudo.replaceChildren(criarLista(portfolio
            .map((projecto) => [projecto.sigla, projecto.titulo, projecto.tecnologias.join(" · "), "Publicado"])));
          break;
        case "candidaturas":
          conteudo.replaceChildren(criarLista(dados.candidaturas.slice(0, 3)
            .map((candidatura) => ["", candidatura.titulo, candidatura.empresa, candidatura.estado])));
          break;
        case "candidatos":
          conteudo.replaceChildren(criarLista(dados.candidatosEmpresa.slice(0, 3)
            .map((candidato) => [candidato.iniciais, candidato.nome, candidato.oportunidade, candidato.estado])));
          break;
        case "oportunidades": {
          const oportunidades = perfil === "empresa" ? oportunidadesEmpresa : dados.oportunidades;
          conteudo.replaceChildren(criarLista(oportunidades.slice(0, 3)
            .map((oportunidade) => [oportunidade.sigla, oportunidade.titulo, oportunidade.empresa, oportunidade.tipo])));
          break;
        }
      }
    }

    function seleccionarPerfil(novoPerfil) {
      perfil = novoPerfil;
      vista = perfil === "talento" ? "projectos" : "oportunidades";
      botoesPerfil.forEach((botao) => botao.setAttribute("aria-pressed", String(botao.dataset.previaPerfil === perfil)));
      document.querySelector("[data-previa-iniciais]").textContent = perfil === "talento" ? dados.talentoActual.iniciais : dados.empresaActual.iniciais;
      document.querySelector("[data-previa-descricao]").textContent = perfil === "talento"
        ? "Como talento, podes apresentar o teu perfil, partilhar o portfólio e acompanhar as tuas candidaturas."
        : "Como empresa, podes divulgar oportunidades, consultar candidatos e acompanhar o processo de recrutamento.";
      menu.replaceChildren(...vistas[perfil].map(([chave, rotulo]) => {
        const botao = criarBotao("");
        botao.dataset.vista = chave;
        botao.setAttribute("aria-controls", "previa-painel");
        botao.append(criarIcone(chave), document.createTextNode(rotulo));
        botao.addEventListener("click", () => {
          vista = chave;
          apresentarVista();
        });
        return botao;
      }));
      apresentarVista();
    }

    botoesPerfil.forEach((botao) => botao.addEventListener("click", () => seleccionarPerfil(botao.dataset.previaPerfil)));
    seleccionarPerfil(perfil);
  }

  const vistasPerfis = {
    talento: [
      { titulo: "Oportunidades", rotulo: "Vagas", linhas: dados.oportunidades.slice(0, 3).map((op) => [op.titulo, op.tipo]) },
      { titulo: "Portfólio", linhas: portfolio.map((projecto) => [projecto.titulo, projecto.area]) },
      { titulo: "Candidaturas", linhas: dados.candidaturas.slice(0, 3).map((candidatura) => [candidatura.titulo, candidatura.estado]) },
      { titulo: "Perfil", linhas: [[dados.talentoActual.nome, ""], [dados.talentoActual.curso, ""], ["Competências", dados.talentoActual.competencias.slice(0, 2).join(" · ")]] }
    ],
    empresa: [
      { titulo: "Gerir oportunidades", rotulo: "Vagas", linhas: oportunidadesEmpresa.slice(0, 3).map((op) => [op.titulo, op.tipo]) },
      { titulo: "Candidatos", linhas: dados.candidatosEmpresa.slice(0, 3).map((candidato) => [candidato.nome, candidato.estado]) },
      { titulo: "Perfil da empresa", rotulo: "Perfil", linhas: [[dados.empresaActual.nome, ""], [dados.empresaActual.area, ""], [dados.empresaActual.localizacao, ""]] }
    ],
    administrador: [
      { titulo: "Painel de administração", rotulo: "Painel", linhas: [["Perfis públicos", String(dados.perfisPublicos.length)], ["Projectos", String(dados.projectos.length)], ["Oportunidades", String(dados.oportunidades.length)]] },
      { titulo: "Moderação", linhas: [...projectos.slice(0, 2).map((projecto) => [projecto.titulo, "Projecto"]), ...dados.oportunidades.slice(0, 1).map((oportunidade) => [oportunidade.titulo, "Oportunidade"])] },
      { titulo: "Contas sinalizadas", rotulo: "Contas", linhas: dados.contasSinalizadas.slice(0, 3).map((conta) => [conta.nome, conta.estado]) },
      { titulo: "Auditoria", linhas: dados.logsAuditoria.slice(0, 3).map((registo) => [registo.accao, registo.resultado]) }
    ]
  };

  function configurarCarrossel(cartao) {
    const vistas = vistasPerfis[cartao.dataset.carrossel];
    const janela = cartao.querySelector("[data-slide-perfil]");
    const caixaPontos = cartao.querySelector("[data-slide-pontos]");
    const anuncio = criarElemento("span", "sr-only");
    anuncio.setAttribute("role", "status");
    cartao.append(anuncio);
    let indice = 0;
    const pontos = vistas.map((vista, posicao) => {
      const ponto = criarBotao("");
      ponto.setAttribute("aria-label", `Mostrar ${vista.titulo} (${posicao + 1} de ${vistas.length})`);
      ponto.addEventListener("click", () => mostrar(posicao));
      return ponto;
    });

    function mostrar(posicao, anunciar = true) {
      indice = (posicao + vistas.length) % vistas.length;
      const vista = vistas[indice];
      const corpo = criarElemento("div", "mini-painel__corpo");
      const menu = criarElemento("div", "mini-painel__menu");
      vistas.forEach((entrada, numero) => {
        const nome = criarElemento("span", "", entrada.rotulo || entrada.titulo);
        if (numero === indice) nome.setAttribute("aria-current", "true");
        menu.append(nome);
      });
      const conteudo = criarElemento("div", "mini-painel__conteudo");
      const lista = criarElemento("ul");
      vista.linhas.forEach(([titulo, estado]) => {
        const linha = criarElemento("li");
        linha.append(criarElemento("span", "", titulo));
        if (estado) linha.append(criarElemento("small", "", estado));
        lista.append(linha);
      });
      conteudo.append(criarElemento("h4", "", vista.titulo), lista);
      corpo.append(menu, conteudo);
      janela.replaceChildren(criarMarca("mini-painel__topo"), corpo);
      pontos.forEach((ponto, numero) => ponto.setAttribute("aria-pressed", String(numero === indice)));
      if (anunciar) anuncio.textContent = `${vista.titulo}, vista ${indice + 1} de ${vistas.length}.`;
    }

    caixaPontos.replaceChildren(...pontos);
    cartao.querySelector("[data-slide-anterior]").addEventListener("click", () => mostrar(indice - 1));
    cartao.querySelector("[data-slide-seguinte]").addEventListener("click", () => mostrar(indice + 1));
    mostrar(0, false);
  }

  function preencherExplorar() {
    const grupos = [
      ["[data-explorar-oportunidades]", dados.oportunidades.slice(0, 3), "opportunities/opportunity-details.html", "empresa"],
      ["[data-explorar-projectos]", projectos, "projects/project-details.html", "area"]
    ];
    grupos.forEach(([selector, exemplos, destino, campo]) => {
      const lista = document.querySelector(selector);
      exemplos.forEach((exemplo) => {
        const linha = criarElemento("li");
        const ligacao = criarElemento("a");
        ligacao.href = `${destino}?id=${exemplo.id}`;
        ligacao.append(criarLinha(exemplo.sigla, exemplo.titulo, exemplo[campo]), criarElemento("span", "", "→"));
        linha.append(ligacao);
        lista.append(linha);
      });
    });
  }

  function desenharRede() {
    const tela = document.querySelector("[data-rede-mercado]");
    const contentor = tela.parentElement;
    const contexto = tela.getContext("2d");
    if (!contexto) return;

    function desenhar() {
      // Sem o posicionamento CSS esperado, o canvas conserva o tamanho do HTML.
      // Medir o contentor evita que a resolução do buffer altere a própria medição.
      if (getComputedStyle(tela).position !== "absolute") return;
      const { width: largura, height: altura } = contentor.getBoundingClientRect();
      if (!largura || !altura) return;
      const escala = Math.min(window.devicePixelRatio || 1, 2, 2048 / largura, 1024 / altura);
      tela.width = Math.round(largura * escala);
      tela.height = Math.round(altura * escala);
      contexto.scale(escala, escala);
      const ponto = (x, y) => ({
        x: largura * x,
        y: altura * y
      });

      // Uma malha ondulada cria profundidade, limitada à composição do hero.
      for (let linha = 0; linha < 36; linha += 1) {
        const profundidade = linha / 35;
        for (let coluna = 0; coluna < 73; coluna += 1) {
          const x = coluna / 72;
          const onda = Math.sin(x * 11 + profundidade * 4) * .064 + Math.cos(x * 5 - profundidade * 8) * .038;
          const posicao = ponto(x, .47 + profundidade * .56 + onda * (1.2 - profundidade));
          const intensidade = Math.max(.05, (.3 + .32 * Math.sin(x * 10 + profundidade * 4)) * (1 - profundidade * .48));
          contexto.fillStyle = `rgba(110, 174, 255, ${intensidade})`;
          contexto.beginPath();
          contexto.arc(posicao.x, posicao.y, .5 + profundidade * .7, 0, Math.PI * 2);
          contexto.fill();
        }
      }

      const pontos = [[.06,.64], [.22,.53], [.37,.35], [.47,.67], [.58,.48], [.71,.24], [.8,.62], [.91,.39], [.98,.12], [.67,.83]];
      const ligacoes = [[0,2], [1,4], [1,3], [2,4], [2,5], [3,4], [3,6], [4,5], [4,7], [5,7], [5,8], [6,7], [6,9], [7,8], [3,9]];
      ligacoes.forEach(([origem, destino], indice) => {
        const a = ponto(...pontos[origem]);
        const b = ponto(...pontos[destino]);
        const arco = altura * (.12 + (indice % 3) * .065);
        const gradiente = contexto.createLinearGradient(a.x, a.y, b.x, b.y);
        gradiente.addColorStop(0, "rgba(91, 151, 255, .18)");
        gradiente.addColorStop(.55, "rgba(115, 180, 255, .72)");
        gradiente.addColorStop(1, "rgba(130, 198, 255, .4)");
        contexto.beginPath();
        contexto.moveTo(a.x, a.y);
        contexto.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - arco, b.x, b.y);
        contexto.lineWidth = 1;
        contexto.strokeStyle = gradiente;
        contexto.stroke();
      });

      pontos.forEach(([x, y], indice) => {
        const posicao = ponto(x, y);
        const raio = indice % 3 === 0 ? 3.6 : 2.5;
        const brilho = contexto.createRadialGradient(posicao.x, posicao.y, 0, posicao.x, posicao.y, 17);
        brilho.addColorStop(0, "rgba(121, 192, 255, .65)");
        brilho.addColorStop(1, "rgba(54, 114, 239, 0)");
        contexto.fillStyle = brilho;
        contexto.fillRect(posicao.x - 17, posicao.y - 17, 34, 34);
        contexto.beginPath();
        contexto.arc(posicao.x, posicao.y, raio, 0, Math.PI * 2);
        contexto.fillStyle = "#e6f3ff";
        contexto.fill();
      });
    }

    desenhar();
    new ResizeObserver(desenhar).observe(contentor);
  }

  configurarMenu();
  configurarPrevia();
  document.querySelectorAll("[data-carrossel]").forEach(configurarCarrossel);
  preencherExplorar();
  desenharRede();
})();
