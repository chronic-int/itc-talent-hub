"use strict";

(function configurarAnalytics() {
  const HOST_PRODUCAO = "itc-talent-hub.vercel.app";
  const CAMINHO_SCRIPT = "/_vercel/insights/script.js";

  if (window.location.protocol !== "https:" || window.location.hostname !== HOST_PRODUCAO) {
    return;
  }

  if (document.querySelector("script[data-itc-analytics]")) {
    return;
  }

  window.va = window.va || function enfileirarEventoAnalytics() {
    (window.vaq = window.vaq || []).push(arguments);
  };

  window.va("beforeSend", (evento) => {
    try {
      const url = new URL(evento.url);

      if (url.protocol !== "https:" || url.hostname !== HOST_PRODUCAO) {
        return null;
      }

      return {
        ...evento,
        url: `${url.origin}${url.pathname}`
      };
    } catch {
      return null;
    }
  });

  const script = document.createElement("script");
  script.src = CAMINHO_SCRIPT;
  script.defer = true;
  script.dataset.itcAnalytics = "true";
  script.addEventListener("error", () => script.remove(), { once: true });
  document.head.append(script);
})();
