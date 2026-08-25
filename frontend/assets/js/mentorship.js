"use strict";

(function configurarMentoria() {
  function renderizarLista() {
    const aplicacao = window.ITCTalentHub;
    const lista = document.querySelector("[data-lista='mentores']");

    if (!aplicacao || !lista) {
      return;
    }

    const pesquisa = document.querySelector("[data-filtro='pesquisa-mentores']");
    const disponibilidade = document.querySelector("[data-filtro='disponibilidade-mentores']");
    const vazio = document.querySelector("[data-estado-vazio='mentores']");
    const contador = document.querySelector("[data-contador='mentores']");

    function filtrar() {
      const termo = pesquisa ? pesquisa.value.trim().toLocaleLowerCase("pt-PT") : "";
      const resultados = aplicacao.dados.mentores.filter((mentor) => {
        const texto = [mentor.nome, mentor.area, ...mentor.competencias].join(" ").toLocaleLowerCase("pt-PT");
        const emEspera = mentor.disponibilidade === "Lista de espera";
        const correspondeDisponibilidade = !disponibilidade || !disponibilidade.value
          || (disponibilidade.value === "espera" ? emEspera : !emEspera);
        return texto.includes(termo) && correspondeDisponibilidade;
      });

      lista.replaceChildren(...resultados.map(aplicacao.criarCartaoMentor));
      lista.hidden = resultados.length === 0;
      if (vazio) vazio.hidden = resultados.length > 0;
      if (contador) contador.textContent = `${resultados.length} ${resultados.length === 1 ? "mentor" : "mentores"}`;
    }

    if (pesquisa) {
      pesquisa.addEventListener("input", filtrar);
    }
    if (disponibilidade) {
      disponibilidade.addEventListener("change", filtrar);
    }
    document.querySelector("[data-limpar-filtros-mentores]")?.addEventListener("click", () => {
      if (pesquisa) pesquisa.value = "";
      if (disponibilidade) disponibilidade.value = "";
      filtrar();
      pesquisa?.focus();
    });
    filtrar();
  }

  function renderizarPerfil() {
    const aplicacao = window.ITCTalentHub;
    const nome = document.querySelector("[data-mentor='nome']");

    if (!aplicacao || !nome) {
      return;
    }

    const id = Number(new URLSearchParams(window.location.search).get("id") || 1);
    const mentor = aplicacao.dados.mentores.find((item) => item.id === id) || aplicacao.dados.mentores[0];
    const campos = ["nome", "iniciais", "area", "disponibilidade", "experiencia", "bio", "contacto"];

    campos.forEach((campo) => {
      document.querySelectorAll(`[data-mentor='${campo}']`).forEach((elemento) => {
        elemento.textContent = campo === "experiencia" ? `${mentor.experiencia} de experiência` : mentor[campo];
      });
    });

    document.querySelector("[data-mentor='competencias']")?.replaceChildren(...mentor.competencias.map(aplicacao.criarTag));
    document.title = `${mentor.nome} — ITC Talent Hub`;

    const botao = document.querySelector("[data-pedir-mentoria]");
    if (botao && botao.dataset.configurado !== "true") {
      botao.dataset.configurado = "true";
      botao.addEventListener("click", () => {
        botao.disabled = true;
        botao.textContent = "Pedido registado";
        aplicacao.mostrarToast("Pedido de mentoria registado nesta demonstração.");
      });
    }
  }

  const pedidosMentoria = window.dadosDemonstracao?.pedidosMentoria || [];

  function renderizarProjectosMentor() {
    const aplicacao = window.ITCTalentHub;
    const lista = document.querySelector("[data-projectos-mentor]");
    if (!aplicacao || !lista) return;
    lista.replaceChildren(...aplicacao.dados.projectos.slice(0, 2).map(aplicacao.criarCartaoProjecto));
  }

  function criarCartaoPedido(pedido) {
    const artigo = document.createElement("article");
    artigo.className = "cartao cartao-pedido";
    const topo = document.createElement("header");
    topo.className = "cartao-pedido__topo";
    const autor = document.createElement("div");
    autor.className = "autor-miniatura";
    const avatar = document.createElement("span");
    avatar.className = "avatar avatar--pequeno";
    avatar.textContent = pedido.iniciais;
    const identidade = document.createElement("span");
    const nome = document.createElement("strong");
    nome.textContent = pedido.nome;
    const curso = document.createElement("small");
    curso.textContent = pedido.curso;
    identidade.append(nome, curso);
    autor.append(avatar, identidade);
    const estado = document.createElement("span");
    estado.className = "estado-candidatura";
    estado.textContent = pedido.estado;
    topo.append(autor, estado);
    const tema = document.createElement("span");
    tema.className = "badge badge--suave";
    tema.textContent = pedido.tema;
    const objectivo = document.createElement("p");
    objectivo.textContent = pedido.objectivo;
    const accoes = document.createElement("div");
    accoes.className = "cartao-pedido__accoes";
    if (pedido.estado === "Pendente") {
      ["Aceitar", "Recusar"].forEach((rotulo) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = `botao ${rotulo === "Aceitar" ? "botao--primario" : "botao--secundario"} botao--pequeno`;
        botao.textContent = rotulo;
        botao.addEventListener("click", () => {
          pedido.estado = rotulo === "Aceitar" ? "Aceite" : "Recusado";
          renderizarPedidos();
          window.ITCTalentHub?.mostrarToast(`Pedido ${pedido.estado.toLocaleLowerCase("pt-PT")} nesta demonstração.`);
        });
        accoes.append(botao);
      });
    }
    artigo.append(topo, tema, objectivo, accoes);
    return artigo;
  }

  function renderizarPedidos() {
    const lista = document.querySelector("[data-lista-pedidos]");
    if (!lista) return;
    const termo = document.querySelector("[data-pesquisa-pedidos]")?.value.trim().toLocaleLowerCase("pt-PT") || "";
    const filtro = document.querySelector("[data-filtro-pedido].activo")?.dataset.filtroPedido || "todos";
    const visiveis = pedidosMentoria.filter((pedido) => {
      const correspondeTermo = !termo || `${pedido.nome} ${pedido.curso} ${pedido.objectivo}`.toLocaleLowerCase("pt-PT").includes(termo);
      const correspondeEstado = filtro === "todos" || pedido.estado.toLocaleLowerCase("pt-PT") === filtro;
      return correspondeTermo && correspondeEstado;
    });
    if (visiveis.length) {
      lista.replaceChildren(...visiveis.map(criarCartaoPedido));
      return;
    }
    const vazio = document.createElement("div");
    vazio.className = "estado-vazio";
    const titulo = document.createElement("h2");
    titulo.textContent = "Nenhum pedido neste filtro";
    const descricao = document.createElement("p");
    descricao.textContent = "Altera a pesquisa ou o estado para consultar outros pedidos.";
    vazio.append(titulo, descricao);
    lista.replaceChildren(vazio);
  }

  function configurarPedidos() {
    const pesquisa = document.querySelector("[data-pesquisa-pedidos]");
    if (pesquisa && pesquisa.dataset.eventoPedidos !== "true") {
      pesquisa.addEventListener("input", renderizarPedidos);
      pesquisa.dataset.eventoPedidos = "true";
    }
    document.querySelectorAll("[data-filtro-pedido]").forEach((botao) => {
      if (botao.dataset.eventoPedidos === "true") return;
      botao.dataset.eventoPedidos = "true";
      botao.addEventListener("click", () => {
        document.querySelectorAll("[data-filtro-pedido]").forEach((item) => {
          const activo = item === botao;
          item.classList.toggle("activo", activo);
          item.setAttribute("aria-pressed", String(activo));
        });
        renderizarPedidos();
      });
    });
    renderizarPedidos();
  }

  function iniciarVista() {
    renderizarLista();
    renderizarPerfil();
    renderizarProjectosMentor();
    configurarPedidos();
  }

  document.addEventListener("componentes:prontos", iniciarVista);
  document.addEventListener("vista:pronta", iniciarVista);
})();
