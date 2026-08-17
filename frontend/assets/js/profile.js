"use strict";

(function configurarPerfil() {
  function preencherPerfil() {
    const aplicacao = window.ITCTalentHub;

    if (!aplicacao) {
      return;
    }

    const perfil = aplicacao.dados.estudanteActual;
    const campos = {
      iniciais: perfil.iniciais,
      nome: perfil.nome,
      curso: perfil.curso,
      ano: perfil.ano,
      localizacao: perfil.localizacao,
      bio: perfil.bio,
      github: perfil.github,
      portfolio: perfil.portfolio
    };

    Object.entries(campos).forEach(([campo, valor]) => {
      document.querySelectorAll(`[data-perfil='${campo}']`).forEach((elemento) => {
        elemento.textContent = valor;
      });
    });

    const competencias = document.querySelector("[data-perfil='competencias']");

    if (competencias) {
      competencias.replaceChildren(...perfil.competencias.map(aplicacao.criarTag));
    }

    const listaProjectos = document.querySelector("[data-lista='perfil-projectos']");

    if (listaProjectos) {
      const projectos = aplicacao.dados.projectos.filter((projecto) => projecto.autor === perfil.nome);
      listaProjectos.replaceChildren(...projectos.map(aplicacao.criarCartaoProjecto));
    }
  }

  function configurarFormulario() {
    const formulario = document.querySelector("[data-formulario='perfil']");

    if (!formulario || formulario.dataset.configurado === "true") {
      return;
    }
    formulario.dataset.configurado = "true";

    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const nome = formulario.elements.nome;
      const curso = formulario.elements.curso;
      const bio = formulario.elements.bio;
      let valido = true;

      [[nome, "Indica o nome completo."], [curso, "Indica o curso."], [bio, "Escreve uma apresentação curta."]].forEach(([campo, mensagem]) => {
        const erro = formulario.querySelector(`[data-erro='${campo.name}']`);
        const vazio = !campo.value.trim();
        campo.setAttribute("aria-invalid", String(vazio));
        campo.closest(".formulario__grupo")?.classList.toggle("formulario__grupo--erro", vazio);

        if (erro) {
          erro.textContent = vazio ? mensagem : "";
        }

        valido = valido && !vazio;
      });

      if (!valido) {
        formulario.querySelector("[aria-invalid='true']")?.focus();
        return;
      }

      window.ITCTalentHub?.mostrarToast("Perfil actualizado nesta demonstração.");
      window.setTimeout(() => {
        if (window.ITCAreaAutenticada) window.ITCAreaAutenticada.navegar("perfil");
        else window.location.href = "profile.html";
      }, 700);
    });
  }

  function iniciarVista() {
    preencherPerfil();
    configurarFormulario();
  }

  document.addEventListener("componentes:prontos", iniciarVista);
  document.addEventListener("vista:pronta", iniciarVista);
  document.addEventListener("DOMContentLoaded", configurarFormulario);
})();
