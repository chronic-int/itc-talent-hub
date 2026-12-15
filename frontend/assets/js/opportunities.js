"use strict";

(function configurarOportunidades() {
  function renderizarLista() {
    const aplicacao = window.ITCTalentHub;
    const lista = document.querySelector("[data-lista='oportunidades']");

    if (!aplicacao || !lista) {
      return;
    }

    const pesquisa = document.querySelector("[data-filtro='pesquisa-oportunidades']");
    const tipo = document.querySelector("[data-filtro='tipo-oportunidades']");
    const modalidade = document.querySelector("[data-filtro='modalidade-oportunidades']");
    const vazio = document.querySelector("[data-estado-vazio='oportunidades']");
    const contador = document.querySelector("[data-contador='oportunidades']");

    function filtrar() {
      const termo = pesquisa ? pesquisa.value.trim().toLocaleLowerCase("pt-PT") : "";
      const tipoVal = tipo ? tipo.value : "";
      const modalidadeVal = modalidade ? modalidade.value : "";
      const resultados = aplicacao.dados.oportunidades.filter((oportunidade) => {
        const texto = [oportunidade.titulo, oportunidade.empresa, ...oportunidade.competencias].join(" ").toLocaleLowerCase("pt-PT");
        return texto.includes(termo)
          && (!tipoVal || oportunidade.tipo === tipoVal)
          && (!modalidadeVal || oportunidade.modalidade === modalidadeVal);
      });

      lista.replaceChildren(...resultados.map(aplicacao.criarCartaoOportunidade));
      lista.hidden = resultados.length === 0;
      if (vazio) vazio.hidden = resultados.length > 0;
      if (contador) contador.textContent = `${resultados.length} ${resultados.length === 1 ? "oportunidade" : "oportunidades"}`;
    }

    [pesquisa, tipo, modalidade].filter(Boolean).forEach((campo) => campo.addEventListener(campo === pesquisa ? "input" : "change", filtrar));
    document.querySelector("[data-limpar-filtros]")?.addEventListener("click", () => {
      if (pesquisa) pesquisa.value = "";
      if (tipo) tipo.value = "";
      if (modalidade) modalidade.value = "";
      filtrar();
      pesquisa?.focus();
    });
    filtrar();
  }

  function renderizarDetalhe() {
    const aplicacao = window.ITCTalentHub;
    const titulo = document.querySelector("[data-oportunidade='titulo']");

    if (!aplicacao || !titulo) {
      return;
    }

    const id = Number(new URLSearchParams(window.location.search).get("id") || 1);
    const oportunidade = aplicacao.dados.oportunidades.find((item) => item.id === id) || aplicacao.dados.oportunidades[0];
    const campos = ["titulo", "empresa", "sigla", "tipo", "localizacao", "modalidade"];

    campos.forEach((campo) => {
      document.querySelectorAll(`[data-oportunidade='${campo}']`).forEach((elemento) => {
        elemento.textContent = oportunidade[campo];
      });
    });

    const descEl = document.querySelector("[data-oportunidade='descricao']");
    if (descEl) descEl.textContent = oportunidade.descricao;
    const prazoEl = document.querySelector("[data-oportunidade='prazo']");
    if (prazoEl) prazoEl.textContent = aplicacao.formatarData(oportunidade.prazo, { year: "numeric" });
    const pubEl = document.querySelector("[data-oportunidade='publicadaEm']");
    if (pubEl) pubEl.textContent = aplicacao.formatarData(oportunidade.publicadaEm, { year: "numeric" });
    document.querySelector("[data-oportunidade='competencias']")?.replaceChildren(...oportunidade.competencias.map(aplicacao.criarTag));
    document.title = `${oportunidade.titulo} — ITC Talent Hub`;

    const chave = `itc-candidatura-${oportunidade.id}`;
    const candidatar = document.querySelector("[data-candidatar]");
    const guardar = document.querySelector("[data-guardar]");

    if (candidatar) {
      if (sessionStorage.getItem(chave)) {
        candidatar.textContent = "Candidatura enviada";
        candidatar.disabled = true;
      }

      if (candidatar.dataset.configurado !== "true") {
        candidatar.dataset.configurado = "true";
        candidatar.addEventListener("click", () => {
          sessionStorage.setItem(chave, "enviada");
          candidatar.textContent = "Candidatura enviada";
          candidatar.disabled = true;
          aplicacao.mostrarToast("Candidatura registada nesta demonstração.");
        });
      }
    }

    if (guardar && guardar.dataset.configurado !== "true") {
      guardar.dataset.configurado = "true";
      guardar.addEventListener("click", () => {
        const guardada = guardar.getAttribute("aria-pressed") === "true";
        guardar.setAttribute("aria-pressed", String(!guardada));
        guardar.textContent = guardada ? "Guardar oportunidade" : "Oportunidade guardada";
        aplicacao.mostrarToast(guardada ? "Oportunidade removida dos guardados." : "Oportunidade guardada.");
      });
    }
  }

  function configurarFormulario() {
    const formulario = document.querySelector("[data-formulario='oportunidade']");

    if (!formulario || formulario.dataset.configurado === "true") {
      return;
    }
    formulario.dataset.configurado = "true";

    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const obrigatorios = ["titulo", "empresa", "tipo", "modalidade", "localizacao", "prazo", "descricao", "competencias"];
      let valido = true;

      obrigatorios.forEach((nome) => {
        const campo = formulario.elements[nome];
        const invalido = !campo.value.trim();
        const erro = formulario.querySelector(`[data-erro='${nome}']`);
        campo.setAttribute("aria-invalid", String(invalido));
        campo.closest(".formulario__grupo")?.classList.toggle("formulario__grupo--erro", invalido);
        erro.textContent = invalido ? "Este campo é obrigatório." : "";
        valido = valido && !invalido;
      });

      if (!valido) {
        formulario.querySelector("[aria-invalid='true']")?.focus();
        return;
      }

      window.ITCTalentHub?.mostrarToast("Oportunidade publicada nesta demonstração.");
      window.setTimeout(() => {
        if (window.ITCAreaAutenticada) window.ITCAreaAutenticada.navegar("oportunidade", { id: 1 });
        else window.location.href = "opportunity-details.html?id=1";
      }, 700);
    });
  }

  function renderizarCandidaturas() {
    const aplicacao = window.ITCTalentHub;
    const corpoTabela = document.querySelector("[data-lista='candidaturas']");

    if (!aplicacao || !corpoTabela) {
      return;
    }

    const vistaCandidaturas = corpoTabela.closest(".app-conteudo");
    const pesquisa = vistaCandidaturas?.querySelector("[data-pesquisa-candidaturas]");
    if (!pesquisa) {
      throw new Error("A vista de candidaturas não contém o seu campo de pesquisa.");
    }

    const vazio = vistaCandidaturas.querySelector("[data-estado-vazio='candidaturas']");
    let filtroEstado = "";

    function criarLinha(candidatura) {
      const linha = document.createElement("tr");
      const classeEstado = candidatura.estado === "Entrevista" ? "estado-candidatura--sucesso" : candidatura.estado === "Não seleccionada" ? "estado-candidatura--inactivo" : "";
      const valores = [candidatura.titulo, candidatura.empresa, aplicacao.formatarData(candidatura.data, { year: "numeric" })];

      valores.forEach((valor, indice) => {
        const celula = document.createElement("td");
        const texto = indice === 0 ? document.createElement("strong") : document.createElement("span");
        celula.dataset.rotulo = ["Oportunidade", "Empresa", "Data"][indice];
        texto.textContent = valor;
        celula.append(texto);
        linha.append(celula);
      });

      const estado = document.createElement("td");
      estado.dataset.rotulo = "Estado";
      const badge = document.createElement("span");
      badge.className = `estado-candidatura ${classeEstado}`.trim();
      badge.textContent = candidatura.estado;
      estado.append(badge);

      const accao = document.createElement("td");
      accao.className = "tabela__accao";
      const ligacao = document.createElement("a");
      ligacao.className = "ligacao-seta";
      ligacao.href = `opportunity-details.html?id=${candidatura.oportunidadeId}`;
      ligacao.setAttribute("aria-label", `Ver ${candidatura.titulo}`);
      ligacao.textContent = "↗";
      accao.append(ligacao);
      linha.append(estado, accao);
      return linha;
    }

    function filtrar() {
      const termo = pesquisa.value.trim().toLocaleLowerCase("pt-PT");
      const resultados = aplicacao.dados.candidaturas.filter((candidatura) => {
        const activa = candidatura.estado !== "Não seleccionada";
        const correspondeEstado = !filtroEstado || (filtroEstado === "activas" ? activa : !activa);
        return `${candidatura.titulo} ${candidatura.empresa}`.toLocaleLowerCase("pt-PT").includes(termo) && correspondeEstado;
      });

      corpoTabela.replaceChildren(...resultados.map(criarLinha));
      vazio.hidden = resultados.length > 0;
    }

    pesquisa.addEventListener("input", filtrar);
    vistaCandidaturas.querySelectorAll("[data-estado-candidaturas]").forEach((tab) => {
      tab.addEventListener("click", () => {
        vistaCandidaturas.querySelectorAll("[data-estado-candidaturas]").forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
        filtroEstado = tab.dataset.estadoCandidaturas;
        filtrar();
      });
    });
    filtrar();
  }

  function configurarCandidatosEmpresa() {
    document.querySelectorAll("[data-rever-candidato]").forEach((botao) => {
      botao.addEventListener("click", () => {
        window.ITCTalentHub?.mostrarToast("Perfil do candidato aberto em modo demonstrativo.");
      });
    });
  }

  function iniciarVista() {
    renderizarLista();
    renderizarDetalhe();
    renderizarCandidaturas();
    configurarCandidatosEmpresa();
    configurarFormulario();
  }

  document.addEventListener("componentes:prontos", iniciarVista);
  document.addEventListener("vista:pronta", iniciarVista);
  document.addEventListener("DOMContentLoaded", configurarFormulario);
})();
