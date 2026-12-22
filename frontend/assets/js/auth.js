"use strict";

(function configurarAutenticacaoVisual() {
  function obterGrupo(campo) {
    return campo.closest(".formulario__grupo");
  }

  function definirErro(campo, mensagem) {
    const grupo = obterGrupo(campo);
    const erro = grupo?.querySelector(`[data-erro='${campo.name}']`);

    grupo?.classList.toggle("formulario__grupo--erro", Boolean(mensagem));
    campo.setAttribute("aria-invalid", String(Boolean(mensagem)));

    if (erro) {
      erro.textContent = mensagem;
    }
  }

  function validarEmail(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
  }

  function obterMensagemAutenticacaoFalhada(resultado) {
    if (resultado?.motivo !== "acesso") return "Email ou palavra-passe incorrectos.";
    return resultado.estado === "Banida"
      ? "Esta conta foi banida. Contacta a administração do ITC."
      : "Esta conta está suspensa. Contacta a administração do ITC.";
  }

  function validarFormulario(formulario) {
    let valido = true;
    const campos = Array.from(formulario.elements).filter((campo) => campo.name);

    campos.forEach((campo) => {
      if (campo.type !== "checkbox" && campo.type !== "radio") {
        definirErro(campo, "");
      }
    });

    const nome = formulario.elements.nome;
    const email = formulario.elements.email;
    const palavraPasse = formulario.elements.palavraPasse;
    const confirmacao = formulario.elements.confirmacao;
    const termos = formulario.elements.termos;

    if (nome && nome.value.trim().length < 3) {
      definirErro(nome, "Indica um nome com pelo menos 3 caracteres.");
      valido = false;
    }

    if (!email.value.trim() || !validarEmail(email.value.trim())) {
      definirErro(email, "Introduz um endereço de email válido.");
      valido = false;
    }

    if (palavraPasse.value.length < 8) {
      definirErro(palavraPasse, "A palavra-passe deve ter pelo menos 8 caracteres.");
      valido = false;
    }

    if (confirmacao && confirmacao.value !== palavraPasse.value) {
      definirErro(confirmacao, "As palavras-passe não coincidem.");
      valido = false;
    }

    if (termos && !termos.checked) {
      window.ITCTalentHub?.mostrarToast("Confirma a utilização dos dados nesta demonstração.", "erro");
      valido = false;
    }

    const primeiroInvalido = formulario.querySelector("[aria-invalid='true']");
    primeiroInvalido?.focus();
    return valido;
  }

  function simularEnvio(formulario) {
    const botao = formulario.querySelector("button[type='submit']");
    const textoOriginal = botao.textContent;
    const tipo = formulario.dataset.formulario;
    const sessaoDemo = window.ITCSessaoDemo;

    botao.disabled = true;
    botao.textContent = tipo === "login" ? "A entrar…" : "A criar conta…";

    window.setTimeout(() => {
      function restaurarBotao() {
        botao.disabled = false;
        botao.textContent = textoOriginal;
      }

      try {
        if (!sessaoDemo || typeof sessaoDemo.autenticar !== "function") {
          throw new Error("O serviço de sessão demonstrativa não está disponível.");
        }

        let sessao;
        if (tipo === "login") {
          const resultado = sessaoDemo.autenticar(
            formulario.elements.email.value,
            formulario.elements.palavraPasse.value
          );

          if (!resultado?.sucesso) {
            const mensagem = obterMensagemAutenticacaoFalhada(resultado);
            definirErro(formulario.elements.email, mensagem);
            definirErro(formulario.elements.palavraPasse, mensagem);
            formulario.elements.email.focus();
            window.ITCTalentHub?.mostrarToast(mensagem, "erro");
            restaurarBotao();
            return;
          }

          sessao = resultado.sessao;
        } else {
          const servicos = window.ITCHubServicos;
          const perfil = formulario.elements.perfil?.value || "talento";
          const dadosRegisto = {
            nome: formulario.elements.nome.value.trim(),
            email: formulario.elements.email.value.trim(),
            palavraPasse: formulario.elements.palavraPasse.value
          };
          const resultado = perfil === "empresa"
            ? servicos?.registarEmpresa({
              ...dadosRegisto,
              website: formulario.elements.website.value.trim()
            })
            : servicos?.registarTalento(dadosRegisto);

          if (!resultado?.sucesso) {
            const mensagem = resultado?.erro || "O serviço de registo não está disponível.";
            window.ITCTalentHub?.mostrarToast(mensagem, "erro");
            restaurarBotao();
            return;
          }

          if (typeof sessaoDemo.criarSessao !== "function") {
            throw new Error("A função de criação de sessão não está disponível.");
          }
          sessao = sessaoDemo.criarSessao(resultado.conta);
        }

        if (!sessao || typeof sessaoDemo.obterDestinoDepoisLogin !== "function") {
          throw new Error("Não foi possível iniciar a sessão demonstrativa.");
        }

        window.ITCTalentHub?.mostrarToast(tipo === "login" ? "Sessão demonstrativa iniciada." : "Conta demonstrativa criada.");
        botao.textContent = "Concluído";
        window.setTimeout(() => {
          try {
            window.location.href = sessaoDemo.obterDestinoDepoisLogin(sessao);
          } catch (erro) {
            console.error("Falha ao encaminhar após autenticação.", erro);
            window.ITCTalentHub?.mostrarToast("A sessão foi iniciada, mas não foi possível abrir a área correspondente.", "erro");
            restaurarBotao();
          }
        }, 450);
      } catch (erro) {
        console.error("Falha no fluxo de autenticação ou registo.", erro);
        window.ITCTalentHub?.mostrarToast("Não foi possível concluir a operação. Tenta novamente.", "erro");
        restaurarBotao();
      }
    }, 700);
  }

  function actualizarCampoWebsite(formulario) {
    const grupo = formulario.querySelector("[data-campo-empresa]");
    const campoPerfil = formulario.elements.perfil;
    if (!grupo || !campoPerfil) return;

    const visivel = campoPerfil.value === "empresa";
    grupo.hidden = !visivel;
    grupo.querySelector("input").required = visivel;
  }

  function definirEstadoAcessosDemonstrativos(botaoActivo, activo) {
    document.querySelectorAll("[data-perfil-demo]").forEach((botao) => {
      botao.disabled = activo;
      botao.removeAttribute("aria-busy");
      const estado = botao.querySelector("[data-estado-acesso]");
      if (estado) estado.textContent = "→";
    });

    if (!activo || !botaoActivo) return;

    botaoActivo.setAttribute("aria-busy", "true");
    const estado = botaoActivo.querySelector("[data-estado-acesso]");
    if (estado) estado.textContent = "•••";
  }

  function entrarComoPerfilDemonstrativo(botao) {
    const tipo = botao.dataset.perfilDemo;
    const conta = (window.dadosDemonstracao?.contasDemo || []).find((item) => item.tipo === tipo);
    const sessaoDemo = window.ITCSessaoDemo;

    if (!conta || !sessaoDemo) {
      window.ITCTalentHub?.mostrarToast("Este perfil demonstrativo não está disponível.", "erro");
      return;
    }

    definirEstadoAcessosDemonstrativos(botao, true);

    try {
      const resultado = sessaoDemo.autenticarDemo(conta.tipo);
      if (!resultado?.sucesso) {
        const mensagem = obterMensagemAutenticacaoFalhada(resultado);
        definirEstadoAcessosDemonstrativos(botao, false);
        window.ITCTalentHub?.mostrarToast(mensagem, "erro");
        botao.focus();
        return;
      }

      const perfil = botao.dataset.rotuloPerfil || "utilizador";
      window.ITCTalentHub?.mostrarToast(`A entrar como ${perfil}.`);

      window.setTimeout(() => {
        try {
          window.location.href = sessaoDemo.obterDestinoDepoisLogin(resultado.sessao);
        } catch (erro) {
          console.error("Falha ao encaminhar após autenticação demonstrativa.", erro);
          definirEstadoAcessosDemonstrativos(botao, false);
          window.ITCTalentHub?.mostrarToast("Não foi possível abrir a área correspondente.", "erro");
          botao.focus();
        }
      }, 350);
    } catch (erro) {
      console.error("Falha no acesso demonstrativo.", erro);
      definirEstadoAcessosDemonstrativos(botao, false);
      window.ITCTalentHub?.mostrarToast("Não foi possível iniciar esta sessão demonstrativa.", "erro");
      botao.focus();
    }
  }

  function iniciar() {
    const formularioRegisto = document.querySelector("[data-formulario='registo']");
    if (formularioRegisto) {
      const perfil = new URLSearchParams(window.location.search).get("perfil");
      const opcao = Array.from(formularioRegisto.elements.perfil).find((campo) => campo.value === perfil);
      if (opcao) opcao.checked = true;
    }

    document.querySelectorAll("[data-perfil-demo]").forEach((botao) => {
      botao.addEventListener("click", () => entrarComoPerfilDemonstrativo(botao));
    });

    document.querySelectorAll("[data-mostrar-palavra-passe]").forEach((botao) => {
      botao.addEventListener("click", () => {
        // No registo, um só botão mostra a palavra-passe e a confirmação.
        const campos = Array.from(botao.form.querySelectorAll("input[name='palavraPasse'], input[name='confirmacao']"));
        const mostrar = campos[0].type === "password";
        campos.forEach((campo) => {
          campo.type = mostrar ? "text" : "password";
        });

        if (campos.length > 1) {
          botao.textContent = mostrar ? "Ocultar palavras-passe" : "Mostrar palavras-passe";
          botao.setAttribute("aria-pressed", String(mostrar));
          return;
        }

        botao.textContent = mostrar ? "Ocultar" : "Ver";
        botao.setAttribute("aria-label", mostrar ? "Ocultar palavra-passe" : "Mostrar palavra-passe");
      });
    });

    document.querySelectorAll("[data-formulario='login'], [data-formulario='registo']").forEach((formulario) => {
      actualizarCampoWebsite(formulario);
      formulario.querySelectorAll("input[name='perfil']").forEach((campo) => {
        campo.addEventListener("change", () => actualizarCampoWebsite(formulario));
      });

      formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        if (validarFormulario(formulario)) {
          simularEnvio(formulario);
        }
      });
    });

    document.querySelectorAll("[data-accao-indisponivel]").forEach((ligacao) => {
      ligacao.addEventListener("click", (evento) => {
        evento.preventDefault();
        window.ITCTalentHub?.mostrarToast("A recuperação de conta será ligada ao back-end.");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
