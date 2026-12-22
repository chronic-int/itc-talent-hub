"use strict";

// Metade esquerda das páginas de entrada e de registo. Só altera a apresentação:
// a validação e a autenticação demonstrativa continuam em auth.js.
(function configurarApresentacaoAutenticacao() {
  const PERFIS_LOGIN = ["talento", "empresa", "administrador"];
  const INTERVALO_ROTACAO = 5000;
  const TOTAL_NOS_REDE = 34;
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

  function lerCorRede(estilo, variavel) {
    return estilo.getPropertyValue(variavel).trim();
  }

  function configurarRede(canvas, area) {
    const estilo = window.getComputedStyle(document.body);
    const cores = {
      linha: lerCorRede(estilo, "--auth-rede-linha"),
      rato: lerCorRede(estilo, "--auth-rede-rato"),
      no: lerCorRede(estilo, "--auth-rede-no")
    };
    const contexto = canvas.getContext("2d");
    let posicaoRato = null;

    function calcularNos(largura, altura, segundos) {
      const nos = [];
      for (let indice = 0; indice < TOTAL_NOS_REDE; indice += 1) {
        const baseX = ((indice * 0.618) % 1) * largura;
        const baseY = ((indice * 0.414 + 0.13) % 1) * altura;
        nos.push([
          baseX + Math.sin(segundos * 0.4 + indice) * 18,
          baseY + Math.cos(segundos * 0.35 + indice * 1.7) * 18
        ]);
      }
      return nos;
    }

    function desenharLinha(origem, destino, cor) {
      contexto.strokeStyle = cor;
      contexto.beginPath();
      contexto.moveTo(origem[0], origem[1]);
      contexto.lineTo(destino[0], destino[1]);
      contexto.stroke();
    }

    function desenhar(tempo) {
      const largura = canvas.clientWidth;
      const altura = canvas.clientHeight;
      if (!largura || !altura) return;

      const densidade = window.devicePixelRatio || 1;
      const larguraReal = Math.round(largura * densidade);
      const alturaReal = Math.round(altura * densidade);
      if (canvas.width !== larguraReal || canvas.height !== alturaReal) {
        canvas.width = larguraReal;
        canvas.height = alturaReal;
      }

      contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
      contexto.clearRect(0, 0, largura, altura);

      const segundos = movimentoReduzido.matches ? 0 : tempo / 1000;
      const nos = calcularNos(largura, altura, segundos);

      nos.forEach((no, indice) => {
        for (let seguinte = indice + 1; seguinte < nos.length; seguinte += 1) {
          const distancia = Math.hypot(no[0] - nos[seguinte][0], no[1] - nos[seguinte][1]);
          if (distancia < 150) {
            desenharLinha(no, nos[seguinte], `rgba(${cores.linha}, ${(1 - distancia / 150) * 0.28})`);
          }
        }

        if (posicaoRato) {
          const distanciaRato = Math.hypot(no[0] - posicaoRato[0], no[1] - posicaoRato[1]);
          if (distanciaRato < 200) {
            desenharLinha(no, posicaoRato, `rgba(${cores.rato}, ${(1 - distanciaRato / 200) * 0.75})`);
          }
        }

        contexto.fillStyle = `rgba(${cores.no}, 0.7)`;
        contexto.beginPath();
        contexto.arc(no[0], no[1], 2.2, 0, Math.PI * 2);
        contexto.fill();
      });
    }

    function animar(tempo) {
      desenhar(tempo);
      if (!movimentoReduzido.matches) {
        window.requestAnimationFrame(animar);
      }
    }

    area.addEventListener("mousemove", (evento) => {
      const limites = area.getBoundingClientRect();
      posicaoRato = [evento.clientX - limites.left, evento.clientY - limites.top];
      if (movimentoReduzido.matches) desenhar(0);
    });

    area.addEventListener("mouseleave", () => {
      posicaoRato = null;
      if (movimentoReduzido.matches) desenhar(0);
    });

    window.addEventListener("resize", () => {
      if (movimentoReduzido.matches) desenhar(0);
    });

    window.requestAnimationFrame(animar);

    return {
      temRatoPorCima: () => posicaoRato !== null
    };
  }

  function configurarLogin(area) {
    const cenas = area.querySelectorAll("[data-cena]");
    const paragens = area.querySelectorAll("[data-paragem]");
    const botoesPerfil = document.querySelectorAll("[data-perfil-demo]");
    const canvas = area.querySelector("[data-rede]");
    const rede = canvas ? configurarRede(canvas, area) : null;
    let perfilVisivel = "talento";
    let rotacao = null;

    function mostrarPerfil(perfil) {
      perfilVisivel = perfil;
      cenas.forEach((cena) => {
        cena.hidden = cena.dataset.cena !== perfil;
      });
      paragens.forEach((paragem) => {
        paragem.setAttribute("aria-pressed", String(paragem.dataset.paragem === perfil));
      });
      botoesPerfil.forEach((botao) => {
        botao.classList.toggle("auth-acesso-demo--activo", botao.dataset.perfilDemo === perfil);
      });
    }

    // A rotação é só uma apresentação inicial: depois de a pessoa escolher, não volta a mexer.
    function escolherPerfil(perfil) {
      window.clearInterval(rotacao);
      if (perfil !== perfilVisivel) mostrarPerfil(perfil);
    }

    paragens.forEach((paragem) => {
      paragem.addEventListener("click", () => escolherPerfil(paragem.dataset.paragem));
    });

    botoesPerfil.forEach((botao) => {
      botao.addEventListener("mouseenter", () => escolherPerfil(botao.dataset.perfilDemo));
      botao.addEventListener("focus", () => escolherPerfil(botao.dataset.perfilDemo));
    });

    area.querySelector("[data-paragens]").hidden = false;
    mostrarPerfil(perfilVisivel);

    if (!movimentoReduzido.matches) {
      rotacao = window.setInterval(() => {
        if (rede?.temRatoPorCima()) return;
        const seguinte = PERFIS_LOGIN[(PERFIS_LOGIN.indexOf(perfilVisivel) + 1) % PERFIS_LOGIN.length];
        mostrarPerfil(seguinte);
      }, INTERVALO_ROTACAO);
    }
  }

  const TEXTOS_REGISTO = {
    talento: {
      titulo: "Cria o teu cartão de embarque para o mercado.",
      tipo: "Talento ITC",
      rotuloNome: "Nome completo",
      dicaNome: "O teu nome",
      preenchimentoNome: "name",
      nomeVazio: "O teu nome aparece aqui"
    },
    empresa: {
      titulo: "Apresente a empresa ao talento do ITC.",
      tipo: "Empresa",
      rotuloNome: "Nome da empresa",
      dicaNome: "Nome da empresa",
      preenchimentoNome: "organization",
      nomeVazio: "O nome da empresa aparece aqui"
    }
  };

  function obterIniciais(nome) {
    const partes = nome.split(/\s+/).filter(Boolean);
    if (!partes.length) return "?";
    const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : "";
    return (partes[0].charAt(0) + ultima).toLocaleUpperCase("pt-PT");
  }

  function obterEstadoPalavraPasse(palavraPasse, confirmacao) {
    if (!palavraPasse) return "Mínimo de 8 caracteres";
    if (palavraPasse.length < 8) return "Ainda é curta";
    if (!confirmacao) return "Confirma a palavra-passe";
    return palavraPasse === confirmacao ? "As palavras-passe coincidem ✓" : "Ainda não coincidem";
  }

  function configurarRegisto(area) {
    const formulario = document.querySelector("[data-formulario='registo']");
    if (!formulario) return;

    const campos = formulario.elements;
    const previa = (nome) => area.querySelector(`[data-previa-${nome}]`);
    const elementos = {
      titulo: previa("titulo"),
      tipo: previa("tipo"),
      iniciais: previa("iniciais"),
      nome: previa("nome"),
      email: previa("email"),
      site: previa("site"),
      percentagem: previa("percentagem"),
      barra: previa("barra"),
      rotuloNome: formulario.querySelector("[data-rotulo-nome]"),
      estadoPalavraPasse: formulario.querySelector("[data-estado-palavra-passe]")
    };
    const etapas = area.querySelectorAll("[data-etapa]");

    function actualizar() {
      const perfil = campos.perfil.value === "empresa" ? "empresa" : "talento";
      const textos = TEXTOS_REGISTO[perfil];
      const nome = campos.nome.value.trim();
      const email = campos.email.value.trim();
      const site = campos.website.value.trim();
      const palavraPasse = campos.palavraPasse.value;
      const confirmacao = campos.confirmacao.value;

      const nomeValido = nome.length >= 3;
      const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const palavraPasseValida = palavraPasse.length >= 8;
      const coincidem = palavraPasseValida && palavraPasse === confirmacao;
      const termosAceites = campos.termos.checked;
      const concluidos = [nomeValido, emailValido, palavraPasseValida, coincidem, termosAceites].filter(Boolean).length;
      const percentagem = `${concluidos * 20}%`;

      elementos.titulo.textContent = textos.titulo;
      elementos.tipo.textContent = textos.tipo;
      elementos.rotuloNome.textContent = textos.rotuloNome;
      campos.nome.placeholder = textos.dicaNome;
      campos.nome.autocomplete = textos.preenchimentoNome;

      elementos.iniciais.textContent = obterIniciais(nome);
      elementos.nome.textContent = nome || textos.nomeVazio;
      elementos.email.textContent = email || "e o teu email aqui";
      elementos.site.textContent = site;
      elementos.site.hidden = perfil !== "empresa" || !site;
      elementos.percentagem.textContent = percentagem;
      elementos.barra.style.width = percentagem;

      const etapasConcluidas = {
        perfil: true,
        dados: nomeValido && emailValido,
        seguranca: coincidem && termosAceites
      };
      etapas.forEach((etapa) => {
        etapa.classList.toggle("auth-paragem--feita", etapasConcluidas[etapa.dataset.etapa]);
      });

      elementos.estadoPalavraPasse.textContent = obterEstadoPalavraPasse(palavraPasse, confirmacao);
      elementos.estadoPalavraPasse.classList.toggle("auth-palavras-passe__estado--certo", coincidem);
    }

    formulario.addEventListener("input", actualizar);
    formulario.addEventListener("change", actualizar);
    actualizar();
    // O browser pode preencher os campos sozinho depois do carregamento, sem eventos.
    window.addEventListener("load", () => window.setTimeout(actualizar, 500));
  }

  function iniciar() {
    const area = document.querySelector("[data-auth-visual]");
    if (!area) return;

    if (area.dataset.authVisual === "login") configurarLogin(area);
    if (area.dataset.authVisual === "registo") configurarRegisto(area);
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
