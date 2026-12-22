"use strict";

(function configurarAreaEmpresa() {
  const candidatos = window.dadosDemonstracao.candidatosEmpresa;

  function criarElemento(etiqueta, classe, texto) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function criarLinha(candidato) {
    const linha = document.createElement("tr");
    const identidade = document.createElement("td");
    const autor = criarElemento("span", "autor-miniatura");
    autor.append(criarElemento("span", "avatar avatar--pequeno", candidato.iniciais));
    const nome = criarElemento("span");
    nome.append(criarElemento("strong", "", candidato.nome), criarElemento("small", "", candidato.curso));
    autor.append(nome);
    identidade.append(autor);
    const estado = criarElemento("span", "estado-candidatura", candidato.estado);
    const accao = criarElemento("button", "botao botao--secundario botao--pequeno", "Avaliar");
    accao.type = "button";
    accao.addEventListener("click", () => window.ITCTalentHub?.mostrarToast(`Perfil de ${candidato.nome} aberto em modo demonstrativo.`));
    const celulas = [identidade, criarElemento("td", "", candidato.oportunidade), criarElemento("td", "", `${candidato.compatibilidade}%`), (() => { const td = document.createElement("td"); td.append(estado); return td; })(), (() => { const td = document.createElement("td"); td.append(accao); return td; })()];
    ["Candidato", "Oportunidade", "Compatibilidade", "Estado", "Acção"].forEach((rotulo, indice) => { celulas[indice].dataset.rotulo = rotulo; });
    celulas.forEach((celula) => linha.append(celula));
    return linha;
  }

  function renderizarCandidatos() {
    const lista = document.querySelector("[data-lista-candidatos]");
    if (!lista) return;
    const pesquisa = document.querySelector("[data-pesquisa-candidatos]")?.value.trim().toLocaleLowerCase("pt-PT") || "";
    const oportunidade = document.querySelector("[data-filtro-oportunidade]")?.value || "todas";
    const estado = document.querySelector("[data-filtro-candidato]")?.value || "todos";
    const visiveis = candidatos.filter((item) => (!pesquisa || `${item.nome} ${item.curso}`.toLocaleLowerCase("pt-PT").includes(pesquisa)) && (oportunidade === "todas" || item.chave === oportunidade) && (estado === "todos" || item.filtro === estado));
    lista.replaceChildren(...visiveis.map(criarLinha));
    const total = document.querySelector("[data-total-candidatos]");
    if (total) total.textContent = `${visiveis.length} candidato${visiveis.length === 1 ? "" : "s"}`;
  }

  function iniciar() {
    renderizarCandidatos();
    ["[data-pesquisa-candidatos]", "[data-filtro-oportunidade]", "[data-filtro-candidato]"].forEach((selector) => document.querySelector(selector)?.addEventListener("input", renderizarCandidatos));
    document.querySelector("[data-editar-empresa]")?.addEventListener("click", () => window.ITCTalentHub?.mostrarToast("A edição do perfil será ligada ao back-end; os dados públicos ficam inalterados nesta demonstração."));
  }

  document.addEventListener("DOMContentLoaded", iniciar);
  document.addEventListener("vista:pronta", iniciar);
})();
