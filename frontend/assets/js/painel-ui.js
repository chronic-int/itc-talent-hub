"use strict";

// Peças comuns das vistas dos dashboards e encaminhamento: cada página interna traz um [data-vista] e o
// módulo registado para essa vista desenha-o. Todo o texto do utilizador entra com textContent.
(function configurarPainel() {
  const vistas = new Map();
  const estadoVistas = new Map();
  let vistaActual = "";

  const sessaoActual = () => window.ITCSessaoDemo?.obterSessao();

  function el(etiqueta, classe, conteudo) {
    const elemento = document.createElement(etiqueta);
    if (classe) elemento.className = classe;
    if (conteudo !== undefined && conteudo !== null) elemento.textContent = String(conteudo);
    return elemento;
  }

  function botao(rotulo, accao, { variante = "", pressionado, rotuloAcessivel, chave } = {}) {
    const elemento = el("button", `botao-painel${variante ? ` botao-painel--${variante}` : ""}`, rotulo);
    elemento.type = "button";
    if (pressionado !== undefined) elemento.setAttribute("aria-pressed", String(Boolean(pressionado)));
    if (rotuloAcessivel) elemento.setAttribute("aria-label", rotuloAcessivel);
    if (chave) elemento.dataset.chaveFoco = chave;
    elemento.addEventListener("click", accao);
    return elemento;
  }

  function etiqueta(texto, tom) {
    return el("span", `etiqueta${tom ? ` etiqueta--${tom}` : ""}`, texto);
  }

  function avatar(pessoa, classe = "") {
    const elemento = el("span", `avatar-painel ${classe}`.trim());
    elemento.setAttribute("aria-hidden", "true");
    if (pessoa?.foto) {
      const imagem = document.createElement("img");
      imagem.src = pessoa.foto;
      imagem.alt = "";
      elemento.append(imagem);
    } else {
      elemento.textContent = pessoa?.iniciais || "";
    }
    return elemento;
  }

  function caixa(titulo, conteudo = [], { ligacao, classe = "" } = {}) {
    const elemento = el("section", `caixa ${classe}`.trim());
    if (titulo) {
      const cabeca = el("header", "caixa__cabeca");
      cabeca.append(el("h2", "", titulo));
      if (ligacao) cabeca.append(ligacao);
      elemento.append(cabeca);
    }
    elemento.append(...conteudo);
    return elemento;
  }

  function vazio(texto) {
    return el("p", "caixa__vazio", texto);
  }

  function linha({ pessoa, titulo, apoio, etiqueta: textoEtiqueta, tom, accoes = [], extra, aoAbrir }) {
    const item = el("li", "linha-lista");
    item.dataset.pesquisavel = "true";
    if (pessoa) item.append(avatar(pessoa));
    const texto = el("span", "linha-lista__texto");
    const nome = aoAbrir ? botaoTexto(titulo, aoAbrir, "linha-lista__titulo") : el("strong", "linha-lista__titulo", titulo);
    texto.append(nome);
    if (apoio) texto.append(el("small", "", apoio));
    item.append(texto);
    if (extra) item.append(extra);
    if (textoEtiqueta !== undefined && textoEtiqueta !== null && textoEtiqueta !== "") item.append(etiqueta(textoEtiqueta, tom));
    if (accoes.length) {
      const grupo = el("span", "linha-lista__accoes");
      grupo.append(...accoes);
      item.append(grupo);
    }
    return item;
  }

  function lista(itens, textoVazio) {
    if (!itens.length) return vazio(textoVazio);
    const elemento = el("ul", "lista-linhas");
    elemento.append(...itens);
    return elemento;
  }

  function botaoTexto(texto, accao, classe = "") {
    const elemento = el("button", `botao-texto ${classe}`.trim(), texto);
    elemento.type = "button";
    elemento.addEventListener("click", accao);
    return elemento;
  }

  function filtros(nomes, activo, aoEscolher, rotulo) {
    const grupo = el("div", "filtros-painel");
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", rotulo);
    nomes.forEach((nome) => grupo.append(botao(nome, () => aoEscolher(nome), { pressionado: nome === activo, chave: `filtro-${rotulo}-${nome}` })));
    return grupo;
  }

  function mensagemErro() {
    const elemento = el("p", "erro-painel");
    elemento.setAttribute("role", "alert");
    elemento.hidden = true;
    return elemento;
  }

  function mostrarErro(elemento, texto) {
    elemento.textContent = texto || "";
    elemento.hidden = !texto;
  }

  // Executa uma acção dos serviços: em erro mostra-o, em sucesso avisa as outras partes da interface.
  function executar(resultado, { sucesso, erroEm } = {}) {
    if (!resultado?.sucesso) {
      const texto = resultado?.erro || "Não foi possível concluir a acção.";
      if (erroEm) mostrarErro(erroEm, texto);
      else window.ITCTalentHub?.mostrarToast(texto, "erro");
      return false;
    }
    if (sucesso) window.ITCTalentHub?.mostrarToast(sucesso);
    document.dispatchEvent(new CustomEvent("dados:alterados"));
    return true;
  }

  // ---------- Diálogos ----------

  // Até 760 px os diálogos abrem como painel que sobe de baixo, com pega, botões fixos e fecho ao puxar.
  const ecraMovel = () => window.matchMedia("(max-width: 760px)").matches;
  const movimentoReduzido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DISTANCIA_FECHO = 90;
  const CAMPOS_EDITAVEIS = "input:not([type='file']):not([type='checkbox']):not([type='radio']), textarea, select";

  let dialogoAberto = null;
  // O painel ocupa um passo do histórico para o botão «voltar» do telemóvel o fechar primeiro.
  let ignorarProximoVoltar = false;
  let historicoPendente = null;
  let resolverHistorico = null;

  // Os botões e a mensagem de erro passam para um rodapé, que no telemóvel fica fixo em baixo.
  function agruparRodape(janela) {
    const accoes = [...janela.children].filter((filho) => filho.classList.contains("dialogo-painel__accoes")).pop();
    if (!accoes) return null;
    const rodape = el("div", "dialogo-painel__rodape");
    [...janela.children].filter((filho) => filho === accoes || filho.classList.contains("erro-painel")).forEach((filho) => rodape.append(filho));
    janela.append(rodape);
    return rodape;
  }

  function abrirDialogo({ titulo, conteudo, largura = "", aoFechar, temAlteracoes }) {
    const herdaHistorico = Boolean(dialogoAberto?.noHistorico);
    if (dialogoAberto) dialogoAberto.fechar({ substituir: true });
    const origem = document.activeElement;
    const chaveOrigem = origem?.dataset?.chaveFoco;
    const veu = el("div", "veu-painel");
    const janela = el("div", `dialogo-painel${largura ? ` dialogo-painel--${largura}` : ""}`);
    janela.setAttribute("role", "dialog");
    janela.setAttribute("aria-modal", "true");
    janela.setAttribute("aria-label", titulo);
    janela.tabIndex = -1;
    const pega = el("div", "dialogo-painel__pega");
    pega.setAttribute("aria-hidden", "true");
    janela.append(pega, ...conteudo);
    const rodape = agruparRodape(janela);
    const aviso = el("p", "dialogo-painel__aviso", "Tens alterações por guardar. Usa «Cancelar» para as descartar.");
    aviso.setAttribute("role", "status");
    aviso.hidden = true;
    (rodape || janela).prepend(aviso);
    veu.append(janela);
    document.body.append(veu);
    document.body.classList.add("dialogo-painel-aberto");

    const valoresIniciais = new Map([...janela.querySelectorAll(CAMPOS_EDITAVEIS)].map((campo) => [campo, campo.value]));
    let ficheirosEscolhidos = false;
    janela.addEventListener("change", (evento) => {
      if (evento.target.type === "file") ficheirosEscolhidos = true;
    });
    const porGuardar = () => Boolean(temAlteracoes?.()) || ficheirosEscolhidos
      || [...janela.querySelectorAll(CAMPOS_EDITAVEIS)].some((campo) => valoresIniciais.has(campo) && campo.value !== valoresIniciais.get(campo));

    function avisar() {
      aviso.hidden = false;
      janela.classList.remove("dialogo-painel--abanar");
      void janela.offsetWidth;
      janela.classList.add("dialogo-painel--abanar");
    }

    function fechar({ substituir = false, peloVoltar = false } = {}) {
      if (dialogoAberto?.janela !== janela) return;
      document.removeEventListener("keydown", teclado, true);
      dialogoAberto = null;
      if (substituir || !ecraMovel() || movimentoReduzido()) veu.remove();
      else {
        veu.classList.add("veu-painel--a-sair");
        window.setTimeout(() => veu.remove(), 200);
      }
      if (!document.querySelector(".veu-painel:not(.veu-painel--a-sair)") && !substituir) document.body.classList.remove("dialogo-painel-aberto");
      // Só recua o histórico se o passo do painel ainda for o actual (uma navegação entretanto já o deixou para trás).
      if (estado.noHistorico && !substituir && !peloVoltar && window.history.state?.folha) {
        ignorarProximoVoltar = true;
        historicoPendente = new Promise((resolver) => { resolverHistorico = resolver; });
        // Se o navegador não chegar a avisar, a navegação seguinte não fica presa.
        window.setTimeout(() => terminarRecuo(), 400);
        window.history.back();
      }
      aoFechar?.();
      if (!substituir) devolverFoco(origem, chaveOrigem);
    }

    // Tocar fora ou puxar não deita fora o que foi escrito: avisa e deixa o painel aberto.
    function pedirFecho() {
      if (ecraMovel() && porGuardar()) {
        avisar();
        return;
      }
      fechar();
    }

    function teclado(evento) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        evento.stopPropagation();
        fechar();
        return;
      }
      if (evento.key !== "Tab") return;
      const focaveis = [...janela.querySelectorAll("button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])")]
        .filter((elemento) => elemento.getClientRects().length);
      if (!focaveis.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }

    // Puxar o painel pela pega: acompanha o dedo e fecha a partir de 90 px.
    let inicioPuxar = null;
    pega.addEventListener("pointerdown", (evento) => {
      if (!ecraMovel()) return;
      inicioPuxar = evento.clientY;
      pega.setPointerCapture(evento.pointerId);
      janela.classList.add("dialogo-painel--a-puxar");
    });
    pega.addEventListener("pointermove", (evento) => {
      if (inicioPuxar === null) return;
      janela.style.setProperty("--puxado", `${Math.max(0, evento.clientY - inicioPuxar)}px`);
    });
    const largar = (evento) => {
      if (inicioPuxar === null) return;
      const distancia = evento.clientY - inicioPuxar;
      inicioPuxar = null;
      janela.classList.remove("dialogo-painel--a-puxar");
      janela.style.removeProperty("--puxado");
      if (distancia > DISTANCIA_FECHO) pedirFecho();
    };
    pega.addEventListener("pointerup", largar);
    pega.addEventListener("pointercancel", largar);

    veu.addEventListener("click", (evento) => {
      if (evento.target === veu) pedirFecho();
    });
    document.addEventListener("keydown", teclado, true);

    const estado = { fechar, janela, noHistorico: herdaHistorico };
    if (!herdaHistorico && ecraMovel()) {
      window.history.pushState({ ...(window.history.state || {}), folha: true }, "", window.location.href);
      estado.noHistorico = true;
    }
    dialogoAberto = estado;
    (janela.querySelector("textarea, input, button") || janela).focus();
    return dialogoAberto;
  }

  // Chamado pela área autenticada em cada «voltar»: devolve true se o painel tratou o evento.
  function terminarRecuo() {
    ignorarProximoVoltar = false;
    historicoPendente = null;
    resolverHistorico?.();
    resolverHistorico = null;
  }

  function tratarVoltar() {
    if (ignorarProximoVoltar) {
      terminarRecuo();
      return true;
    }
    if (dialogoAberto?.noHistorico) {
      dialogoAberto.fechar({ peloVoltar: true });
      return true;
    }
    return false;
  }

  // Uma navegação espera que o recuo do histórico pedido ao fechar um painel termine antes de juntar o seu passo.
  function historicoPronto() {
    return historicoPendente || Promise.resolve();
  }

  // Se a vista se redesenhou entretanto, o foco volta ao botão equivalente ou ao título da página.
  function devolverFoco(origem, chave) {
    if (origem && document.contains(origem)) {
      origem.focus();
      return;
    }
    const equivalente = chave && document.querySelector(`[data-chave-foco="${CSS.escape(chave)}"]`);
    const titulo = document.querySelector("#conteudo .cabeca-pagina h1");
    const destino = equivalente || titulo;
    if (!destino) return;
    if (destino === titulo) titulo.tabIndex = -1;
    destino.focus();
  }

  function fecharDialogo() {
    dialogoAberto?.fechar();
  }

  // Acções administrativas pedem sempre uma justificação, que fica no registo de auditoria.
  function pedirJustificacao(titulo, aoConfirmar) {
    const minimo = window.ITCHubServicos?.JUSTIFICACAO_MINIMA || 5;
    const campo = el("textarea", "campo-painel");
    campo.rows = 3;
    campo.maxLength = 300;
    campo.placeholder = `Escreve pelo menos ${minimo} caracteres`;
    campo.setAttribute("aria-label", "Justificação");
    const erro = mensagemErro();
    const confirmar = botao("Confirmar", () => {
      if (campo.value.trim().length < minimo) {
        mostrarErro(erro, `Escreve uma justificação com pelo menos ${minimo} caracteres.`);
        campo.focus();
        return;
      }
      const resultado = aoConfirmar(campo.value.trim());
      if (executar(resultado, { erroEm: erro, sucesso: "Feito. A decisão ficou na auditoria." })) dialogo.fechar();
    }, { variante: "primario" });
    campo.addEventListener("input", () => mostrarErro(erro, ""));
    const accoes = el("div", "dialogo-painel__accoes");
    accoes.append(botao("Cancelar", () => dialogo.fechar()), confirmar);
    const dialogo = abrirDialogo({
      titulo: "Justificação",
      largura: "estreito",
      conteudo: [el("strong", "dialogo-painel__titulo", titulo), el("p", "texto-suave", "A justificação fica no registo de auditoria."), campo, accoes, erro]
    });
  }

  // Confirmação de acções que não se desfazem (apagar, retirar). aoCancelar permite voltar ao diálogo anterior.
  function confirmar({ titulo, texto, rotulo, sucesso, aoConfirmar, aoCancelar }) {
    const erro = mensagemErro();
    const accoes = el("div", "dialogo-painel__accoes");
    const dialogo = abrirDialogo({
      titulo,
      largura: "estreito",
      conteudo: [el("h2", "dialogo-painel__titulo", titulo), el("p", "texto-suave", texto), erro, accoes]
    });
    // Com aoCancelar, o diálogo anterior substitui este e herda o seu passo no histórico.
    accoes.append(botao("Cancelar", () => (aoCancelar ? aoCancelar() : dialogo.fechar())), botao(rotulo, () => {
      if (executar(aoConfirmar(), { erroEm: erro, sucesso })) dialogo.fechar();
    }, { variante: "perigo" }));
  }

  // ---------- Imagens ----------

  const TIPOS_IMAGEM = ["image/png", "image/jpeg", "image/webp"];

  // Reduz a imagem antes de a guardar: o localStorage é pequeno e o conteúdo original não é necessário.
  function lerImagem(ficheiro, ladoMaximo = 900) {
    return new Promise((resolver, rejeitar) => {
      if (!ficheiro || !TIPOS_IMAGEM.includes(ficheiro.type)) {
        rejeitar(new Error("Usa uma imagem PNG, JPEG ou WebP."));
        return;
      }
      if (ficheiro.size > 5 * 1024 * 1024) {
        rejeitar(new Error("A imagem tem de ter no máximo 5 MB."));
        return;
      }
      const url = URL.createObjectURL(ficheiro);
      const imagem = new Image();
      imagem.onload = () => {
        const escala = Math.min(1, ladoMaximo / Math.max(imagem.width, imagem.height));
        const tela = document.createElement("canvas");
        tela.width = Math.max(1, Math.round(imagem.width * escala));
        tela.height = Math.max(1, Math.round(imagem.height * escala));
        tela.getContext("2d").drawImage(imagem, 0, 0, tela.width, tela.height);
        URL.revokeObjectURL(url);
        let qualidade = 0.8;
        let resultado = tela.toDataURL("image/jpeg", qualidade);
        while (resultado.length > 380000 && qualidade > 0.35) {
          qualidade -= 0.15;
          resultado = tela.toDataURL("image/jpeg", qualidade);
        }
        resolver(resultado);
      };
      imagem.onerror = () => {
        URL.revokeObjectURL(url);
        rejeitar(new Error("Não foi possível ler a imagem."));
      };
      imagem.src = url;
    });
  }

  function campoFicheiro(rotulo, { aceitar, multiplo = false, aoEscolher }) {
    const contentor = el("label", "botao-painel botao-painel--ficheiro");
    contentor.append(el("span", "", rotulo));
    const entrada = document.createElement("input");
    entrada.type = "file";
    entrada.className = "ficheiro-oculto";
    entrada.accept = aceitar;
    entrada.multiple = multiplo;
    entrada.addEventListener("change", () => {
      const ficheiros = [...(entrada.files || [])];
      entrada.value = "";
      if (ficheiros.length) aoEscolher(ficheiros);
    });
    contentor.append(entrada);
    return contentor;
  }

  // ---------- Ilustrações ----------

  const NS = "http://www.w3.org/2000/svg";

  function svg(atributos, filhos = []) {
    const elemento = document.createElementNS(NS, atributos.tag || "svg");
    Object.entries(atributos).forEach(([nome, valor]) => {
      if (nome !== "tag") elemento.setAttribute(nome, valor);
    });
    elemento.append(...filhos);
    return elemento;
  }

  // Traço geométrico de cada projecto, escolhido pelo tipo de visual (ou pelo id), desenhado com animação.
  const TRACOS_ARTE = {
    movimento: ["M20 100V70H120V30H220V55H285", "var(--painel-arte-1)"],
    dados: ["M40 100V70M100 100V45M160 100V80M220 100V30M265 100V60", "var(--painel-arte-2)"],
    rede: ["M15 90L80 40L140 75L205 25L285 60", "var(--painel-arte-3)"],
    energia: ["M20 60H90V25H170V95H240V45H285", "var(--painel-arte-2)"],
    vaga: ["M20 95L90 60L150 80L220 35L280 50", "var(--painel-arte-1)"]
  };

  // Com capa escolhida pelo talento mostra a imagem; sem ela, o traço geométrico.
  function arteProjecto({ visual, id, capa }, altura = 120) {
    if (capa) {
      const imagem = document.createElement("img");
      imagem.className = "arte arte--capa";
      imagem.src = capa;
      imagem.alt = "";
      imagem.style.setProperty("--arte-altura", `${altura}px`);
      return imagem;
    }
    const nomes = Object.keys(TRACOS_ARTE);
    const [traco, cor] = TRACOS_ARTE[visual] || TRACOS_ARTE[nomes[Math.abs(Number(id) || 0) % nomes.length]];
    const grelha = svg({ tag: "path", d: "M0 30H300M0 60H300M0 90H300M60 0V120M150 0V120M240 0V120", class: "arte__grelha" });
    const risco = svg({ tag: "path", d: traco, class: "arte__risco", pathLength: "1" });
    const elemento = svg({ viewBox: "0 0 300 120", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true", class: "arte" }, [grelha, risco]);
    elemento.style.setProperty("--arte-altura", `${altura}px`);
    elemento.style.setProperty("--arte-fundo", cor);
    return elemento;
  }

  function ilustracao(tipo) {
    if (tipo === "mapa") {
      return svg({ viewBox: "0 0 640 220", preserveAspectRatio: "xMidYMid slice", role: "img", "aria-label": "Mapa com uma rota", class: "media-painel" }, [
        svg({ tag: "path", d: "M-10 60H650M-10 160H650M120 -10V230M330 -10V230M520 -10V230", class: "media-painel__ruas" }),
        svg({ tag: "path", d: "M40 190L120 160H330V60H520L600 30", class: "media-painel__rota" })
      ]);
    }
    return svg({ viewBox: "0 0 640 220", preserveAspectRatio: "none", role: "img", "aria-label": "Gráfico de barras de um painel de dados", class: "media-painel" }, [
      svg({ tag: "path", d: "M70 200V130M160 200V90M250 200V150M340 200V60M430 200V105M520 200V40", class: "media-painel__barras" })
    ]);
  }

  function banner(perfil) {
    if (perfil.banner) {
      const imagem = document.createElement("img");
      imagem.className = "perfil-capa";
      imagem.src = perfil.banner;
      imagem.alt = "Banner do perfil";
      return imagem;
    }
    const pontos = [[160, 40], [330, 100], [520, 30], [700, 105], [880, 45]].map(([cx, cy]) => svg({ tag: "circle", cx, cy, r: 4 }));
    return svg({ viewBox: "0 0 1040 150", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true", class: "perfil-capa" }, [
      svg({ tag: "path", d: "M-10 110L160 40L330 100L520 30L700 105L880 45L1050 90M160 40L520 30M330 100L700 105", class: "perfil-capa__linhas" }),
      svg({ tag: "g", class: "perfil-capa__pontos" }, pontos)
    ]);
  }

  // ---------- Navegação ----------

  function irPara(area, parametros = {}) {
    const sessao = sessaoActual();
    if (!sessao) return;
    if (window.ITCAreaAutenticada) window.ITCAreaAutenticada.navegar(area, parametros);
    else window.location.href = window.ITCSessaoDemo.criarUrlArea(sessao, area, parametros);
  }

  function verPerfil(tipo, id) {
    const sessao = sessaoActual();
    const propria = window.ITCComunidade.autorDaSessao(sessao);
    if (propria && propria.autorTipo === tipo && String(propria.autorId) === String(id)) {
      irPara(sessao.tipo === "empresa" ? "empresa-perfil" : sessao.tipo === "talento" ? "perfil" : "ver-perfil", sessao.tipo === "administrador" ? { tipo, id } : {});
      return;
    }
    irPara("ver-perfil", { tipo, id });
  }

  function parametro(nome) {
    return new URL(window.location.href).searchParams.get(nome);
  }

  // Estado de cada vista (filtros, rascunhos) que sobrevive às novas renderizações.
  function estado(nome, inicial) {
    if (!estadoVistas.has(nome)) estadoVistas.set(nome, { ...inicial });
    return estadoVistas.get(nome);
  }

  function registarVista(nome, desenhar) {
    vistas.set(nome, desenhar);
  }

  function renderizar() {
    const contentor = document.querySelector("#conteudo [data-vista]");
    const sessao = sessaoActual();
    if (!contentor || !sessao || !window.ITCComunidade) return;
    const nome = contentor.dataset.vista;
    const desenhar = vistas.get(nome);
    if (!desenhar) return;
    const chaveFoco = document.activeElement?.dataset?.chaveFoco;
    vistaActual = nome;
    const novo = desenhar(sessao, contentor) || [];
    contentor.replaceChildren(...[].concat(novo));
    if (chaveFoco) contentor.querySelector(`[data-chave-foco="${CSS.escape(chaveFoco)}"]`)?.focus({ preventScroll: true });
    window.ITCTalentHub?.reaplicarPesquisa?.();
  }

  function redesenhar() {
    renderizar();
  }

  document.addEventListener("componentes:prontos", renderizar);
  document.addEventListener("vista:pronta", () => {
    fecharDialogo();
    // Avisa os módulos antes de desenhar, para limparem estado que só faz sentido na vista anterior.
    document.dispatchEvent(new CustomEvent("painel:nova-vista"));
    renderizar();
  });
  document.addEventListener("dados:alterados", renderizar);
  // As vistas desenham uma versão própria até 760 px: ao passar o limite, voltam a desenhar-se.
  window.matchMedia("(max-width: 760px)").addEventListener("change", () => {
    fecharDialogo();
    renderizar();
  });

  window.ITCPainel = {
    el, botao, botaoTexto, etiqueta, avatar, caixa, vazio, linha, lista, filtros, mensagemErro, mostrarErro, executar,
    abrirDialogo, fecharDialogo, tratarVoltar, ecraMovel, historicoPronto, confirmar, pedirJustificacao, lerImagem, campoFicheiro, arteProjecto, ilustracao, banner,
    irPara, verPerfil, parametro, estado, registarVista, redesenhar, vistaActual: () => vistaActual
  };
})();
