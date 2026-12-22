"use strict";

(function configurarRepositorioLocal() {
  // A versão 3 acrescenta o feed, as sessões, os documentos das candidaturas e os talentos guardados.
  const CHAVE_ARMAZENAMENTO = "itcTalentHubDadosV3";
  const VERSAO_ESQUEMA = 3;
  let cacheMemoria = null;

  function clonar(valor) {
    return JSON.parse(JSON.stringify(valor));
  }

  // Implementação síncrona de SHA-256 para hashing demonstrativo no navegador sem guardar palavras-passe em texto simples.
  function sha256(mensagem) {
    function rodarDireita(valor, bits) {
      return (valor >>> bits) | (valor << (32 - bits));
    }

    const constantes = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const estado = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];

    const bytes = Array.from(new TextEncoder().encode(String(mensagem || "")));
    const comprimentoBits = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) {
      bytes.push(0);
    }
    const alto = Math.floor(comprimentoBits / 0x100000000);
    const baixo = comprimentoBits >>> 0;
    for (let i = 3; i >= 0; i--) bytes.push((alto >>> (i * 8)) & 0xff);
    for (let i = 3; i >= 0; i--) bytes.push((baixo >>> (i * 8)) & 0xff);

    const palavras = new Array(64);
    for (let offset = 0; offset < bytes.length; offset += 64) {
      for (let i = 0; i < 16; i++) {
        const idx = offset + i * 4;
        palavras[i] = ((bytes[idx] << 24) | (bytes[idx + 1] << 16) | (bytes[idx + 2] << 8) | bytes[idx + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rodarDireita(palavras[i - 15], 7) ^ rodarDireita(palavras[i - 15], 18) ^ (palavras[i - 15] >>> 3);
        const s1 = rodarDireita(palavras[i - 2], 17) ^ rodarDireita(palavras[i - 2], 19) ^ (palavras[i - 2] >>> 10);
        palavras[i] = (palavras[i - 16] + s0 + palavras[i - 7] + s1) >>> 0;
      }

      let [a, b, c, d, e, f, g, h] = estado;
      for (let i = 0; i < 64; i++) {
        const S1 = rodarDireita(e, 6) ^ rodarDireita(e, 11) ^ rodarDireita(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + constantes[i] + palavras[i]) >>> 0;
        const S0 = rodarDireita(a, 2) ^ rodarDireita(a, 13) ^ rodarDireita(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      estado[0] = (estado[0] + a) >>> 0;
      estado[1] = (estado[1] + b) >>> 0;
      estado[2] = (estado[2] + c) >>> 0;
      estado[3] = (estado[3] + d) >>> 0;
      estado[4] = (estado[4] + e) >>> 0;
      estado[5] = (estado[5] + f) >>> 0;
      estado[6] = (estado[6] + g) >>> 0;
      estado[7] = (estado[7] + h) >>> 0;
    }

    return estado.map((valor) => valor.toString(16).padStart(8, "0")).join("");
  }

  function gerarHashPalavraPasse(palavraPasse, sal) {
    return sha256(`${sal}:${palavraPasse}`);
  }

  function gerarSal() {
    return `sal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function construirBaseInicial() {
    const origem = window.dadosDemonstracao || {};
    const talentos = clonar(origem.talentos || []);
    const empresas = clonar(origem.empresas || []);
    const utilizadores = clonar([...(origem.contasDemo || []), ...(origem.contasComunidade || [])]);
    const projectos = clonar(origem.projectos || []);
    const documentosPedidos = origem.documentosPorOportunidade || {};
    const oportunidades = clonar(origem.oportunidades || []).map((oportunidade) => ({
      ...oportunidade,
      documentos: clonar(documentosPedidos[oportunidade.id] || ["CV"])
    }));
    // Só ficam o nome, o tipo e a data de cada documento, nunca o conteúdo.
    const candidaturas = clonar(origem.candidaturas || []).map((candidatura) => {
      const oportunidade = oportunidades.find((item) => item.id === candidatura.oportunidadeId);
      return {
        ...candidatura,
        projectoId: null,
        notaPrivada: "",
        documentos: (oportunidade?.documentos || ["CV"]).map((nome) => ({
          nome,
          ficheiro: `exemplo-${nome.toLocaleLowerCase("pt-PT").replace(/\s+/g, "-")}.pdf`,
          tipo: "application/pdf",
          anexadoEm: candidatura.data
        }))
      };
    });
    const publicacoes = clonar(origem.publicacoes || []).map((publicacao) => ({
      gostosPor: [],
      guardadaPor: [],
      denunciadaPor: [],
      fotos: [],
      estadoModeracao: "Publicado",
      ...publicacao
    }));
    const sessoesActivas = clonar(origem.sessoesActivas || []);
    const favoritos = clonar(origem.favoritos || []);
    const notificacoes = clonar(origem.notificacoes || []);
    const denuncias = clonar(origem.denuncias || []);
    const logsAuditoria = clonar(origem.logsAuditoria || []).map((registo) => ({ ...registo, actor: registo.actor || registo.administrador })).sort((a, b) => String(b.data).localeCompare(String(a.data)));

    return {
      versao: VERSAO_ESQUEMA,
      cursosITC: clonar(origem.cursosITC || []),
      talentos,
      empresas,
      utilizadores,
      projectos,
      oportunidades,
      candidaturas,
      favoritos,
      notificacoes,
      denuncias,
      logsAuditoria,
      publicacoes,
      sessoesActivas,
      talentosGuardados: [],
      contadores: {
        talento: talentos.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        empresa: empresas.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        projecto: projectos.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        oportunidade: oportunidades.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        candidatura: candidaturas.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        favorito: favoritos.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        notificacao: notificacoes.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        denuncia: denuncias.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        log: logsAuditoria.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        publicacao: publicacoes.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0),
        comentario: publicacoes.reduce((max, item) => Math.max(max, ...(item.comentarios || []).map((c) => Number(c.id) || 0)), 0),
        sessao: sessoesActivas.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0)
      }
    };
  }

  function estruturaValida(dados) {
    return Boolean(
      dados
      && dados.versao === VERSAO_ESQUEMA
      && Array.isArray(dados.talentos)
      && Array.isArray(dados.empresas)
      && Array.isArray(dados.utilizadores)
      && Array.isArray(dados.projectos)
      && Array.isArray(dados.oportunidades)
      && Array.isArray(dados.candidaturas)
      && Array.isArray(dados.publicacoes)
      && Array.isArray(dados.sessoesActivas)
    );
  }

  function lerBase() {
    if (cacheMemoria && estruturaValida(cacheMemoria)) {
      return clonar(cacheMemoria);
    }

    try {
      const bruto = localStorage.getItem(CHAVE_ARMAZENAMENTO);
      if (bruto) {
        const analisado = JSON.parse(bruto);
        if (estruturaValida(analisado)) {
          cacheMemoria = analisado;
          return clonar(analisado);
        }
      }
    } catch (erro) {
      console.warn("Falha ao ler dados locais; a usar base inicial.", erro);
    }

    const inicial = construirBaseInicial();
    guardarBase(inicial);
    return clonar(inicial);
  }

  function guardarBase(dados) {
    cacheMemoria = clonar(dados);
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(cacheMemoria));
      return true;
    } catch (erro) {
      console.warn("Não foi possível persistir em localStorage; mantido em memória.", erro);
      return false;
    }
  }

  function proximoId(dados, entidade) {
    if (!dados.contadores) dados.contadores = {};
    dados.contadores[entidade] = (Number(dados.contadores[entidade]) || 0) + 1;
    return dados.contadores[entidade];
  }

  function reiniciarBase() {
    const inicial = construirBaseInicial();
    guardarBase(inicial);
    return clonar(inicial);
  }

  window.ITCRepositorioLocal = {
    CHAVE_ARMAZENAMENTO,
    sha256,
    gerarHashPalavraPasse,
    gerarSal,
    lerBase,
    guardarBase,
    proximoId,
    reiniciarBase
  };
})();
