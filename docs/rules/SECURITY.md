# Regras de Segurança

## Objectivo

Aplicar uma base de segurança concreta e proporcional ao MVP. A protecção deve cobrir os riscos reais sem transformar o projecto numa arquitectura difícil de manter pela equipa.

Segurança é obrigatória no servidor. Validações no browser melhoram a experiência, mas não são uma barreira de confiança.

## Princípios

- Negar por defeito operações sem autorização.
- Validar entradas e controlar saídas.
- Utilizar o menor privilégio necessário.
- Limitar recursos expostos ao utilizador.
- Não revelar detalhes internos em respostas públicas.
- Manter segredos fora do repositório.
- Testar casos negativos, não apenas o fluxo feliz.

## SQL Injection

Obrigatório:

- consultas parametrizadas ou camada de persistência que faça parametrização real;
- validação de paginação, ordenação e campos dinâmicos através de listas permitidas;
- conta MySQL própria da aplicação com permissões mínimas;
- revisão de qualquer SQL dinâmico.

Proibido:

- concatenar entradas do utilizador em SQL;
- usar interpolação, `format` ou f-strings para valores SQL;
- aceitar nomes de colunas ou direcções de ordenação sem lista permitida;
- executar várias instruções recebidas do cliente.

## XSS

- Manter escape automático nos templates.
- Codificar saídas de acordo com o contexto HTML, atributo, URL ou JavaScript.
- Não marcar conteúdo do utilizador como seguro.
- Evitar `innerHTML` e APIs equivalentes quando `textContent` ou construção segura do DOM resolverem.
- Validar URLs e esquemas permitidos.
- Adoptar política de segurança de conteúdo compatível com a aplicação durante a integração.
- Não guardar HTML arbitrário em biografias, projectos ou mensagens do MVP.

## CSRF

- Usar token CSRF em formulários e pedidos autenticados que alterem estado.
- Nunca criar, editar ou remover dados através de `GET`.
- Validar token no servidor.
- Configurar cookies de sessão com `HttpOnly` e política `SameSite` adequada.
- Activar `Secure` em produção sob HTTPS.
- Não aceitar mudança de estado apenas porque a sessão existe.

## Code Injection

Proibido:

- `eval` ou `exec` com dados externos;
- importação dinâmica baseada em entrada do utilizador;
- construção de comandos do sistema com concatenação;
- execução de templates fornecidos por utilizadores;
- interpretação de caminhos ou extensões sem validação.

Quando uma operação dinâmica for necessária:

- usar lista explícita de opções permitidas;
- separar comando e argumentos;
- normalizar e validar caminhos;
- executar com privilégios mínimos;
- rejeitar valores desconhecidos.

## DoS e abuso de recursos

Aplicar controlos simples onde exista risco:

- limite de tamanho para pedido e upload;
- paginação e limite máximo em listagens;
- limite de tentativas em login, registo e recuperação futura;
- limite de frequência em operações sensíveis ou dispendiosas;
- consultas indexadas e sem varrimentos desnecessários;
- timeouts em chamadas externas futuras;
- processamento pesado fora do pedido quando vier a ser necessário;
- resposta controlada a erros e indisponibilidade.

Não aplicar limites arbitrários a todas as páginas. Concentrar protecção em autenticação, uploads, pesquisa, candidaturas e operações que escrevem dados.

## Autenticação e sessão

- Hash de palavras-passe com algoritmo apropriado fornecido por biblioteca reconhecida.
- Nunca guardar ou registar palavras-passe em texto simples.
- Mensagem de login inválido sem revelar se o email existe.
- Renovar sessão depois de autenticação.
- Logout deve invalidar a sessão activa.
- Expiração coerente com a utilização prevista.
- Cookies de sessão não acessíveis a JavaScript quando não for necessário.

## Autorização

Validar no servidor:

- tipo de utilizador;
- propriedade do recurso;
- estado da operação;
- relação entre estudante, empresa, oportunidade e candidatura.

Esconder um botão não substitui autorização. Cada rota deve impedir acesso indevido directamente.

## Uploads

- Limitar tamanho e quantidade.
- Validar extensão e conteúdo real.
- Gerar nome interno seguro e não reutilizar directamente o nome enviado.
- Impedir caminhos relativos e travessia de directórios.
- Guardar fora de áreas executáveis.
- Servir com tipo de conteúdo correcto.
- Não aceitar HTML, scripts ou executáveis no MVP.

## Validação de entrada

- Validar tipo, tamanho, formato e intervalo.
- Normalizar email e campos que o exijam.
- Rejeitar campos inesperados em operações sensíveis.
- Não confiar em IDs ou perfil enviados pelo cliente.
- Usar mensagens de erro úteis sem expor estrutura interna.

## Erros e registos

- Respostas públicas sem stack trace, SQL ou configuração.
- Registos internos com contexto suficiente para diagnóstico.
- Nunca registar palavras-passe, tokens de sessão, chaves ou conteúdo privado desnecessário.
- Identificar operações por IDs técnicos, evitando dados pessoais quando possível.
- Diferenciar falha esperada do utilizador e erro interno.

## Segredos e configuração

- `.env` nunca acompanhado pelo Git.
- `.env.example` apenas com marcadores.
- Chaves diferentes por ambiente.
- Invalidar imediatamente qualquer segredo exposto.
- Não colocar credenciais em documentação, testes, URLs ou mensagens de erro.

## Cabeçalhos e transporte

Na preparação para produção:

- HTTPS obrigatório;
- tipo de conteúdo explícito;
- protecção contra interpretação indevida de conteúdo;
- política de enquadramento ou `frame-ancestors` adequada;
- política de referência compatível com privacidade;
- política de segurança de conteúdo ajustada aos recursos realmente utilizados.

## Dependências

- Adicionar apenas dependências necessárias.
- Fixar versões compatíveis para execução reproduzível.
- Rever avisos de segurança antes de marcos publicáveis.
- Remover pacotes abandonados ou não utilizados.

## Testes mínimos de segurança

- SQL Injection em autenticação, pesquisa e filtros.
- XSS armazenado e reflectido em campos de texto.
- Pedido sem token CSRF e com token inválido.
- Acesso a recurso de outro utilizador.
- Candidatura duplicada.
- Upload demasiado grande ou de tipo proibido.
- Excesso de tentativas em operações sensíveis.
- Resposta pública sem detalhes internos após erro.

## Lista de revisão

- A entrada foi validada no servidor?
- A consulta é parametrizada?
- A autorização verifica perfil e propriedade?
- A saída pode conter conteúdo do utilizador?
- A operação precisa de CSRF?
- Existem limites de tamanho, frequência ou paginação adequados?
- Os erros e registos evitam segredos?
- Foram testados os casos de abuso relevantes?
