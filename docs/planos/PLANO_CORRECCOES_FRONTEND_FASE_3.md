# Plano de Correcções do Front-end — Fase 3

> **Registo histórico — não é especificação vigente.** Este plano preserva o âmbito e as decisões da altura; referências a perfis, feed, mentoria ou tecnologia que divirjam do estado actual estão suplantadas. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [a preparação de integração PHP/MySQL](../frontend-handoff.md). A nota não apaga o histórico nem autoriza a reactivação do plano.

> **Nota de estado — Fase 1:** este plano é histórico. As referências a Flask abaixo descrevem a proposta anterior e estão ultrapassadas; a decisão actual para o backend futuro é PHP + MySQL. Nenhuma integração é implementada nesta fase.

## Estado

**Aprovado e executado em 15 de Agosto de 2026.**

Este documento definiu a Fase 3 do front-end e permanece como referência dos objectivos, critérios de aceitação e limites acordados. A implementação técnica foi concluída localmente e validada no servidor de desenvolvimento.

Não foram executados `commit`, `merge`, criação de ramo, remoto ou `push`. Essas operações continuam sujeitas a autorização própria, porque as alterações das Fases 2 e 3 ainda se encontram por registar no ramo `feature/frontend-perfis-feed`.

### Resultado da execução

- painel persistente implementado nos quatro dashboards-base;
- áreas internas resolvidas por perfil, com histórico e compatibilidade das páginas anteriores;
- navbar, rodapé e chamadas da página inicial adaptados à sessão;
- limpeza integral das chaves da aplicação e bloqueio de conteúdo privado após logout;
- cartões dinâmicos revelados depois da renderização;
- comentários associados à identidade da sessão;
- perfil público de estudante, empresa, mentor e instituição, somente de leitura;
- apreciação demonstrativa de perfis e ligações a partir do feed e dos cartões.

Durante a execução, as páginas existentes foram reutilizadas como fontes versionadas das vistas internas. Não foi necessário duplicá-las na pasta `frontend/views/`, o que reduziu divergências sem alterar o comportamento aprovado.

## 1. Objectivo

Corrigir a continuidade da área autenticada, o estado visual da sessão, a segurança demonstrativa do logout, a apresentação das listas e a identidade dos comentários no feed.

O resultado deverá permitir que cada utilizador:

- permaneça no seu painel enquanto consulta os módulos a que tem acesso;
- volte à página inicial sem perder a sessão nem visualizar acções de autenticação indevidas;
- termine a sessão sem conseguir recuperar conteúdo privado através do botão “Voltar”;
- veja efectivamente os cartões correspondentes à contagem apresentada;
- comente com a própria identidade;
- abra e aprecie o perfil público de outros membros sem obter acesso a dados privados.

## 2. Diagnóstico confirmado

### 2.1 Saída involuntária do painel

A sidebar autenticada aponta actualmente para páginas públicas independentes, como:

```text
pages/projects/projects.html
pages/opportunities/opportunities.html
pages/mentorship/mentors.html
```

Essas páginas utilizam a navbar e o rodapé públicos. A sessão pode continuar activa, mas a interface deixa de parecer o painel do utilizador. Isto cria a sensação de que é necessário sair e entrar novamente no dashboard.

### 2.2 Botões de autenticação visíveis com sessão activa

O JavaScript atribui correctamente o atributo `hidden` às acções públicas, mas a regra CSS de `.navbar__accoes` declara `display: flex`. Esta declaração pode sobrepor a apresentação esperada do atributo `hidden`.

Também existe um breve intervalo entre o carregamento da navbar e a resolução da sessão, durante o qual as acções erradas podem aparecer.

### 2.3 Logout incompleto perante o histórico

O logout actual remove a sessão principal e a rota pretendida, mas deixa outros estados demonstrativos na mesma `sessionStorage`, incluindo interacções e decisões guardadas por módulos.

O navegador também pode conservar uma página privada no histórico ou na cache de navegação. O JavaScript não consegue apagar o histórico do navegador, mas pode impedir que uma página privada restaurada apresente qualquer conteúdo sem uma sessão válida.

### 2.4 Contador correcto e cartões invisíveis

As listas de projectos, oportunidades e mentores são preenchidas depois do evento `componentes:prontos`. Os modelos de cartão possuem `data-revelar`, que começa com opacidade zero.

O observador de revelação é iniciado antes de esses cartões dinâmicos serem inseridos. Como os novos cartões não são observados nem recebem a classe `revelado`, a contagem é actualizada, mas os cartões permanecem invisíveis.

### 2.5 Comentários sem identidade

Os comentários são actualmente guardados como texto simples. Durante a renderização, todos recebem o nome fixo “Comunidade”, mesmo quando foram criados por uma conta autenticada.

As publicações também não possuem uma ligação consistente entre a identidade do autor, o comentário e uma vista pública de perfil.

## 3. Decisão de arquitectura: painel persistente por perfil

### 3.1 Princípio

Cada perfil continuará a utilizar o respectivo dashboard como página-base:

```text
Estudante      pages/dashboard.html
Empresa        pages/company/company-dashboard.html
Mentor         pages/mentorship/mentor-dashboard.html
Administrador  pages/admin/admin-dashboard.html
```

As secções autorizadas serão apresentadas dentro do `<main>` desse dashboard. A sidebar, o cabeçalho, a identidade e a sessão permanecem montados enquanto apenas o conteúdo central muda.

### 3.2 Navegação interna

A área interna será identificada por uma consulta simples, compatível com o servidor estático:

```text
dashboard.html?area=inicio
dashboard.html?area=feed
dashboard.html?area=projectos
dashboard.html?area=projecto&id=1
dashboard.html?area=oportunidades
dashboard.html?area=oportunidade&id=1
dashboard.html?area=candidaturas
dashboard.html?area=mentoria
dashboard.html?area=perfil-publico&tipo=mentor&id=1
```

Os dashboards dos outros perfis utilizarão o mesmo conceito, respeitando as respectivas permissões.

O controlador interno deverá:

- interceptar apenas ligações pertencentes à área autenticada;
- actualizar o conteúdo principal sem desmontar a sidebar e o cabeçalho;
- utilizar `history.pushState()` para permitir navegação normal;
- reagir a `popstate` para os botões “Voltar” e “Avançar”;
- validar a área pedida antes de a mostrar;
- conservar a última área autorizada do perfil durante a sessão;
- repor o foco no título principal depois da mudança de área;
- actualizar título da página, item activo e endereço visível;
- apresentar carregamento, erro e estado vazio dentro do painel.

### 3.3 Conteúdo público e conteúdo autenticado

As páginas públicas continuarão disponíveis para visitantes sem sessão.

Quando existir sessão:

- as ligações da sidebar abrirão a versão interna do módulo;
- “Minha área” regressará ao dashboard e à última secção autorizada;
- uma ligação pública de projecto, oportunidade, mentor ou perfil será convertida para a vista equivalente dentro do painel;
- não será apresentada a navbar pública durante a navegação normal da área autenticada;
- formulários próprios do perfil, como publicação de projecto ou oportunidade, serão processados no respectivo painel.

## 4. Estrutura técnica proposta

### 4.1 Novos controladores

```text
frontend/assets/js/area-autenticada.js
frontend/assets/js/rotas-internas.js
frontend/assets/js/perfil-publico.js
```

Responsabilidades:

- `area-autenticada.js`: ciclo de vida do painel, troca de vista, foco, carregamento e histórico;
- `rotas-internas.js`: matriz entre perfil, área, parâmetros e função de renderização;
- `perfil-publico.js`: perfil somente de leitura, campos públicos e apreciações.

### 4.2 Vistas internas

Serão criados fragmentos internos versionados, sem conteúdo arbitrário do utilizador:

```text
frontend/views/shared/
  feed.html
  projects.html
  project-details.html
  opportunities.html
  opportunity-details.html
  mentors.html
  mentor-profile.html
  public-profile.html

frontend/views/student/
  dashboard.html
  profile.html
  edit-profile.html
  create-project.html
  applications.html

frontend/views/company/
  dashboard.html
  profile.html
  create-opportunity.html
  candidates.html

frontend/views/mentor/
  dashboard.html
  requests.html

frontend/views/admin/
  dashboard.html
  moderation.html
  suspicious-accounts.html
  audit-logs.html
```

Os fragmentos poderão reutilizar os componentes actuais. Dados dinâmicos continuarão a ser introduzidos com `textContent`, atributos validados e criação explícita de elementos.

### 4.3 Compatibilidade das páginas existentes

As páginas existentes não serão apagadas durante a migração. Primeiro serão mantidas como entradas públicas ou rotas de compatibilidade. Só depois do QA será decidido quais podem ser simplificadas, evitando ligações quebradas.

## 5. Correcção do estado da navbar

### 5.1 Regra visual

Será estabelecida uma regra transversal inequívoca:

```text
[hidden] deve permanecer invisível independentemente do display do componente.
```

### 5.2 Resolução da sessão antes de revelar acções

A navbar começará num estado neutro e só mostrará acções depois da leitura da sessão:

- sem sessão: “Entrar” e “Criar conta”;
- com sessão: avatar e “Minha área”;
- durante a resolução: nenhuma das duas variantes deverá piscar no ecrã.

### 5.3 Comportamento na página inicial

Quando um utilizador autenticado abrir a página inicial:

- “Entrar” e “Criar conta” não serão apresentados;
- “Minha área” abrirá o dashboard correcto e a última área autorizada;
- a identidade apresentada será a da sessão actual;
- a navbar móvel terá o mesmo comportamento da versão desktop.

## 6. Reforço do logout e da protecção da sessão

### 6.1 Limpeza de dados

Será criado um registo único das chaves pertencentes à demonstração do ITC Talent Hub. O logout removerá:

- identidade e tipo de perfil;
- rota pretendida e última área;
- mensagens pendentes da sessão;
- apreciações, guardados e comentários locais;
- candidaturas e formulários temporários;
- estados locais de moderação e auditoria;
- qualquer outra chave de sessão criada pelos módulos do projecto.

A limpeza será limitada às chaves da aplicação para não apagar dados que possam vir a pertencer a outro sistema no mesmo domínio.

### 6.2 Impedir recuperação de páginas privadas

Depois do logout:

1. a sessão será invalidada antes de qualquer redireccionamento;
2. o destino será aberto com `location.replace()`;
3. o painel privado começará oculto até a sessão ser validada;
4. `pageshow` voltará a validar a sessão, incluindo restauração pela cache do navegador;
5. `popstate` não poderá renderizar uma área interna sem sessão;
6. uma tentativa de regressar ao dashboard será imediatamente substituída pelo login;
7. nenhuma identidade, métrica ou conteúdo privado deverá aparecer momentaneamente.

Na futura integração Flask, esta protecção será complementada por invalidação da sessão no servidor e cabeçalhos `Cache-Control: no-store` nas respostas privadas.

### 6.3 Limite da demonstração

Esta fase reforça o comportamento no navegador, mas não será descrita como segurança real. A revogação definitiva da sessão dependerá do servidor Flask.

## 7. Correcção das listas de cartões

### 7.1 Ordem de renderização

A revelação visual será aplicada depois de cada `replaceChildren()` que insira cartões dinâmicos.

Será criada uma função reutilizável que:

- receba o contentor acabado de renderizar;
- revele imediatamente os cartões quando o movimento reduzido estiver activo;
- observe apenas os novos elementos quando as animações forem permitidas;
- não deixe elementos permanentemente com opacidade zero;
- possa ser chamada por projectos, oportunidades, mentores, dashboards e perfil público.

### 7.2 Coerência entre contador e conteúdo

Cada módulo actualizará numa única operação lógica:

- número de resultados;
- cartões visíveis;
- estado vazio;
- mensagem de erro;
- filtros activos.

O critério de aceitação será verificável:

```text
“6 encontrados” implica exactamente 6 cartões visíveis no DOM e no ecrã.
```

### 7.3 Módulos abrangidos

- projectos;
- oportunidades;
- mentores;
- projectos do perfil;
- destaques do dashboard;
- resultados inseridos nas vistas internas da Fase 3.

## 8. Comentários com identidade real da sessão

### 8.1 Novo formato dos comentários

Os comentários deixarão de ser textos simples e passarão a possuir uma estrutura demonstrativa:

```text
id
publicacaoId
autorId
autorTipo
autorNome
autorIniciais
texto
data
```

Ao comentar, o autor será obtido exclusivamente da sessão actual. O formulário não aceitará nome ou tipo de perfil fornecido manualmente.

### 8.2 Comentários fictícios existentes

Os comentários já presentes em `dados-demo.js` receberão autores fictícios identificáveis. Não será utilizado o rótulo genérico “Comunidade”, excepto em avisos institucionais que pertençam efectivamente à conta institucional do ITC.

### 8.3 Apresentação

Cada comentário mostrará:

- avatar ou iniciais;
- nome real da conta demonstrativa;
- tipo ou função pública;
- data;
- texto;
- ligação no avatar e no nome para o perfil público.

O novo comentário deverá aparecer imediatamente com a identidade do utilizador autenticado.

## 9. Perfil público somente de leitura

### 9.1 Acesso

O perfil será aberto dentro do painel persistente:

```text
?area=perfil-publico&tipo=<perfil>&id=<identificador>
```

Poderá ser alcançado através de:

- autor de uma publicação;
- autor de um comentário;
- sugestões do feed;
- cartões de projectos;
- candidatos, mentores e empresas, quando a permissão permitir essa informação pública.

### 9.2 Campos públicos por perfil

**Estudante:** nome, curso, ano, biografia pública, competências e projectos publicados.

**Empresa:** nome, sector, descrição pública, localização geral e oportunidades publicadas.

**Mentor:** nome, área, experiência, biografia, competências e disponibilidade pública.

**Instituição:** nome, apresentação e publicações institucionais.

Não serão apresentados:

- email de login;
- palavra-passe;
- telefone ou contacto privado;
- dados de sessão;
- sinalizações internas;
- motivos de moderação;
- logs de auditoria;
- informação de candidaturas privadas.

A identidade administrativa pessoal não será transformada num perfil público. Publicações administrativas serão associadas à conta institucional do ITC.

### 9.3 Apreciação do perfil

Qualquer utilizador autenticado poderá apreciar ou retirar a apreciação do perfil de outro membro.

Regras:

- não será possível apreciar o próprio perfil;
- a contagem e o estado serão demonstrativos e limitados à sessão;
- a acção será acessível por teclado e utilizará `aria-pressed`;
- o perfil permanecerá somente de leitura;
- a apreciação não criará seguidores, mensagens ou notificações em tempo real.

## 10. Segurança e integridade do cliente

- validar `area`, `tipo` e `id` contra listas permitidas;
- rejeitar áreas não autorizadas antes de obter ou renderizar a vista;
- construir texto e comentários com APIs seguras do DOM;
- não introduzir comentários, nomes ou biografias através de `innerHTML`;
- limitar o comprimento de comentários e normalizar espaços;
- validar ligações internas antes de as atribuir a `href`;
- não incluir credenciais ou estados internos no perfil público;
- manter mensagens de autenticação genéricas;
- preparar a futura repetição de todas as validações no servidor.

As protecções contra SQL Injection, CSRF e limitação de pedidos continuarão dependentes do futuro back-end. Esta fase continuará concentrada no front-end.

## 11. Fases de execução

### Fase 0 — Aprovação e ponto de controlo

- obter aprovação deste documento;
- confirmar que o âmbito corresponde às cinco correcções pedidas;
- registar o estado anterior à execução;
- não iniciar código nem operações Git antes da aprovação.

### Fase 1 — Preparação Git, mediante autorização própria

Proposta para manter o histórico limpo:

1. rever e registar a Fase 2 no ramo actual;
2. integrar o marco aprovado em `develop`;
3. criar um ramo específico para a Fase 3;
4. confirmar novamente a inexistência de remoto e de publicação não autorizada.

Estas operações não serão executadas apenas com a aprovação técnica do plano, salvo autorização explícita que também as inclua.

### Fase 2 — Painel persistente

- preparar o contentor de vista de cada dashboard;
- criar a matriz das áreas internas por perfil;
- migrar a sidebar para rotas internas;
- implementar histórico, foco, carregamento e acesso negado;
- migrar primeiro projectos, oportunidades e mentoria;
- migrar detalhes e formulários depois das listas.

### Fase 3 — Navbar e ciclo de sessão

- corrigir o comportamento de `hidden`;
- impedir o aparecimento momentâneo das acções erradas;
- conservar “Minha área” na página inicial;
- centralizar todas as chaves da sessão;
- limpar os dados da aplicação no logout;
- proteger `pageshow`, `popstate`, recarregamento e acesso directo.

### Fase 4 — Listas e revelação visual

- corrigir a ordem entre renderização e animação;
- centralizar a revelação de novos cartões;
- alinhar contador, cartões e estado vazio;
- testar os módulos públicos e internos.

### Fase 5 — Identidades, comentários e perfis públicos

- normalizar os autores e comentários fictícios;
- associar novos comentários à sessão;
- criar ligações clicáveis no nome e avatar;
- criar o perfil público por tipo;
- implementar a apreciação de perfis;
- confirmar que todos os dados apresentados pertencem à lista pública permitida.

### Fase 6 — QA, documentação e entrega

- executar a matriz funcional e de segurança da sessão;
- verificar consola, sintaxe, ligações, foco e responsividade;
- actualizar o mapa de páginas, integração e estado do projecto;
- apresentar o resultado antes de qualquer novo commit.

## 12. Matriz mínima de testes

### 12.1 Painel persistente

Para estudante, empresa, mentor e administrador:

1. iniciar sessão;
2. abrir todas as áreas autorizadas pela sidebar;
3. confirmar que sidebar e cabeçalho não são desmontados;
4. confirmar que não aparece a navbar pública;
5. utilizar “Voltar” e “Avançar” entre áreas;
6. recarregar uma área interna;
7. abrir um detalhe e regressar à lista;
8. tentar uma área não autorizada e conservar a sessão.

### 12.2 Navbar pública

1. abrir a página inicial sem sessão;
2. confirmar “Entrar” e “Criar conta”;
3. iniciar sessão e voltar à página inicial;
4. confirmar que os dois botões desapareceram;
5. confirmar avatar e “Minha área” em desktop e telemóvel;
6. confirmar ausência de intermitência visual durante o carregamento.

### 12.3 Logout e histórico

1. visitar várias áreas privadas;
2. criar apreciação, guardado e comentário locais;
3. terminar a sessão;
4. confirmar a remoção de todas as chaves da aplicação;
5. utilizar “Voltar” uma e várias vezes;
6. confirmar que nenhum dashboard ou dado privado é apresentado;
7. tentar abrir directamente o último endereço privado;
8. recarregar a página;
9. confirmar que todos os casos terminam no login.

### 12.4 Listas

1. confirmar a contagem inicial;
2. contar cartões visíveis;
3. pesquisar e filtrar;
4. produzir estado vazio;
5. limpar filtros;
6. regressar à contagem inicial;
7. repetir em projectos, oportunidades e mentores;
8. repetir com movimento reduzido activo.

### 12.5 Comentários e perfis

1. comentar com cada tipo de perfil;
2. confirmar nome, iniciais e função correctos;
3. abrir o perfil através do nome;
4. abrir o perfil através do avatar;
5. confirmar que a vista é somente de leitura;
6. confirmar a ausência de email, credenciais e dados privados;
7. apreciar e retirar a apreciação de outro perfil;
8. impedir a apreciação do próprio perfil;
9. utilizar “Voltar” para regressar ao mesmo ponto do feed.

### 12.6 Dimensões

```text
390 × 844
768 × 1024
1024 × 768
1440 × 900
```

Em todas as dimensões serão verificados painel, sidebar, navbar pública, listas, comentários e perfil público.

## 13. Critérios de aceitação

- A navegação autenticada mantém o utilizador dentro do dashboard do respectivo perfil.
- Projectos, oportunidades, mentoria, feed, detalhes e formulários autorizados abrem no conteúdo central.
- A página inicial nunca mostra “Entrar” ou “Criar conta” quando existe uma sessão válida.
- “Minha área” regressa ao dashboard correcto.
- O logout remove todos os estados de sessão pertencentes à aplicação.
- O botão “Voltar” não recupera conteúdo privado depois do logout.
- Páginas privadas permanecem ocultas até a sessão ser validada.
- Contadores e cartões visíveis apresentam o mesmo número.
- Nenhum cartão dinâmico fica invisível por causa da animação.
- Cada comentário apresenta o autor real da sessão.
- Nome e avatar do comentário abrem o perfil público correcto.
- Todos os perfis públicos são somente de leitura e utilizam uma lista explícita de campos permitidos.
- Utilizadores autenticados podem apreciar o perfil de outros membros.
- Não são expostos emails de login, palavras-passe, contactos privados, dados de sessão ou moderação.
- Não existem erros na consola, ligações quebradas ou rolagem horizontal inesperada.
- O comportamento é aprovado nos quatro tamanhos de ecrã.

## 14. Fora do âmbito

- autenticação real no servidor;
- persistência em MySQL;
- sincronização de sessão entre vários dispositivos;
- seguidores;
- mensagens privadas ou chat;
- notificações em tempo real;
- comentários encadeados;
- apreciações persistentes entre sessões;
- edição do perfil de outro utilizador;
- exposição de dados privados;
- alteração do histórico do navegador fora do controlo permitido pelas APIs web.

## 15. Entregáveis previstos

- painel persistente por perfil;
- controlador de áreas internas e histórico;
- navbar pública consciente da sessão;
- logout com limpeza integral dos dados da aplicação;
- protecção contra restauração de páginas privadas;
- listas de projectos, oportunidades e mentores visíveis;
- comentários identificados;
- perfil público somente de leitura;
- apreciação demonstrativa de perfis;
- documentação e relatório de QA actualizados.

## 16. Aprovação registada e operação Git pendente

O utilizador aprovou explicitamente:

1. o painel persistente por perfil;
2. a navegação interna através do dashboard-base;
3. a limpeza integral dos estados demonstrativos no logout;
4. o perfil público somente de leitura;
5. a apreciação demonstrativa de perfis;
6. a sequência de execução e os critérios de aceitação.

A aprovação autorizou a execução técnica descrita, mas não autorizou automaticamente `commit`, `merge`, criação de ramo, remoto ou `push`. Nenhuma dessas operações foi efectuada nesta fase.
