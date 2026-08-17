"use strict";

(function configurarProjectos() {
  function renderizarLista() {
    const aplicacao = window.ITCTalentHub;
    const lista = document.querySelector("[data-lista='projectos']");

    if (!aplicacao || !lista) {
      return;
    }

    const pesquisa = document.querySelector("[data-filtro='pesquisa-projectos']");
    const area = document.querySelector("[data-filtro='area-projectos']");
    const vazio = document.querySelector("[data-estado-vazio='projectos']");

    function filtrar() {
      const termo = pesquisa ? pesquisa.value.trim().toLocaleLowerCase("pt-PT") : "";
      const areaSeleccionada = area ? area.value : "";
      const resultados = aplicacao.dados.projectos.filter((projecto) => {
        const texto = [projecto.titulo, projecto.autor, projecto.area, ...projecto.tecnologias].join(" ").toLocaleLowerCase("pt-PT");
        return texto.includes(termo) && (!areaSeleccionada || projecto.area === areaSeleccionada);
      });

      lista.replaceChildren(...resultados.map(aplicacao.criarCartaoProjecto));
      lista.hidden = resultados.length === 0;
      if (vazio) vazio.hidden = resultados.length > 0;
    }

    if (pesquisa) {
      pesquisa.addEventListener("input", filtrar);
    }
    if (area) {
      area.addEventListener("change", filtrar);
    }
    document.querySelector("[data-limpar-filtros]")?.addEventListener("click", () => {
      if (pesquisa) pesquisa.value = "";
      if (area) area.value = "";
      filtrar();
      pesquisa?.focus();
    });
    filtrar();
  }

  function renderizarDetalhe() {
    const aplicacao = window.ITCTalentHub;
    const titulo = document.querySelector("[data-projecto='titulo']");

    if (!aplicacao || !titulo) {
      return;
    }

    const id = Number(new URLSearchParams(window.location.search).get("id") || 1);
    const projecto = aplicacao.dados.projectos.find((item) => item.id === id) || aplicacao.dados.projectos[0];
    const campos = ["titulo", "sigla", "area", "resumo", "descricao", "iniciais", "autor", "curso"];

    campos.forEach((campo) => {
      document.querySelectorAll(`[data-projecto='${campo}']`).forEach((elemento) => {
        elemento.textContent = projecto[campo];
      });
    });

    const tecnologias = document.querySelector("[data-projecto='tecnologias']");
    tecnologias?.replaceChildren(...projecto.tecnologias.map(aplicacao.criarTag));

    document.querySelector("[data-projecto-link='demonstracao']")?.setAttribute("href", projecto.demonstracao);
    document.querySelector("[data-projecto-link='repositorio']")?.setAttribute("href", projecto.repositorio);
    document.title = `${projecto.titulo} — ITC Talent Hub`;
  }

  function configurarFormulario() {
    const formulario = document.querySelector("[data-formulario='projecto']");

    if (!formulario || formulario.dataset.configurado === "true") {
      return;
    }
    formulario.dataset.configurado = "true";

    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const obrigatorios = ["titulo", "resumo", "descricao", "area", "tecnologias"];
      let valido = true;

      obrigatorios.forEach((nome) => {
        const campo = formulario.elements[nome];
        const vazio = !campo.value.trim();
        const erro = formulario.querySelector(`[data-erro='${nome}']`);
        campo.setAttribute("aria-invalid", String(vazio));
        campo.closest(".formulario__grupo")?.classList.toggle("formulario__grupo--erro", vazio);

        if (erro) {
          erro.textContent = vazio ? "Este campo é obrigatório." : "";
        }

        valido = valido && !vazio;
      });

      if (!valido) {
        formulario.querySelector("[aria-invalid='true']")?.focus();
        return;
      }

      window.ITCTalentHub?.mostrarToast("Projecto publicado nesta demonstração.");
      window.setTimeout(() => {
        if (window.ITCAreaAutenticada) window.ITCAreaAutenticada.navegar("projecto", { id: 1 });
        else window.location.href = "project-details.html?id=1";
      }, 700);
    });
  }

  function iniciarVista() {
    renderizarLista();
    renderizarDetalhe();
    configurarFormulario();
  }

  document.addEventListener("componentes:prontos", iniciarVista);
  document.addEventListener("vista:pronta", iniciarVista);
  document.addEventListener("DOMContentLoaded", configurarFormulario);
})();
