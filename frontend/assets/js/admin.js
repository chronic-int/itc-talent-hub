"use strict";

(function configurarAdministracao() {
  document.addEventListener("componentes:prontos", () => {
    document.querySelectorAll("[data-moderar]").forEach((botao) => {
      botao.addEventListener("click", () => {
        window.ITCTalentHub?.mostrarToast("Item aberto para revisão simulada.");
      });
    });
  });
})();
