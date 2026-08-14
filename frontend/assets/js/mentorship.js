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
      const termo = pesquisa.value.trim().toLocaleLowerCase("pt-PT");
      const resultados = aplicacao.dados.mentores.filter((mentor) => {
        const texto = [mentor.nome, mentor.area, ...mentor.competencias].join(" ").toLocaleLowerCase("pt-PT");
        const emEspera = mentor.disponibilidade === "Lista de espera";
        const correspondeDisponibilidade = !disponibilidade.value
          || (disponibilidade.value === "espera" ? emEspera : !emEspera);
        return texto.includes(termo) && correspondeDisponibilidade;
      });

      lista.replaceChildren(...resultados.map(aplicacao.criarCartaoMentor));
      lista.hidden = resultados.length === 0;
      vazio.hidden = resultados.length > 0;
      contador.textContent = `${resultados.length} ${resultados.length === 1 ? "mentor" : "mentores"}`;
    }

    pesquisa.addEventListener("input", filtrar);
    disponibilidade.addEventListener("change", filtrar);
    document.querySelector("[data-limpar-filtros-mentores]")?.addEventListener("click", () => {
      pesquisa.value = "";
      disponibilidade.value = "";
      filtrar();
      pesquisa.focus();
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

    document.querySelector("[data-mentor='competencias']").replaceChildren(...mentor.competencias.map(aplicacao.criarTag));
    document.title = `${mentor.nome} — ITC Talent Hub`;

    const botao = document.querySelector("[data-pedir-mentoria]");
    botao.addEventListener("click", () => {
      botao.disabled = true;
      botao.textContent = "Pedido registado";
      aplicacao.mostrarToast("Pedido de mentoria registado nesta demonstração.");
    });
  }

  document.addEventListener("componentes:prontos", () => {
    renderizarLista();
    renderizarPerfil();
  });
})();
