# Plano de Conclusão dos Dashboards Funcionais e Preparação para Aiven

## Estado

**P0 aprovado, implementado e validado localmente em 25 de Agosto de 2026 no ramo `codex/dashboard-p0`. Testes automáticos, HTTP e interactivos aprovados. A pré-visualização Vercel pertence ao fluxo posterior de Pull Request.**

Este plano define um acabamento simples e profissional para os dashboards de Estudante, Empresa, Mentor e Administrador. A prioridade é concluir o front-end demonstrativo, estabilizar os fluxos e preparar uma fronteira segura para o futuro back-end Flask e para a base de dados gerida na Aiven.

Assume-se que a última frase do pedido significa: **finalizar primeiro os dashboards e passar depois para o back-end e a base de dados**. A implementação da base de dados não faz parte desta fase.

---

## 1. Resultado pretendido

No final desta fase, cada dashboard deverá:

- mostrar informação útil para o respectivo perfil;
- possuir uma acção principal clara;
- permitir chegar aos fluxos essenciais sem procurar em vários menus;
- usar métricas derivadas dos dados demonstrativos, em vez de números dispersos no HTML;
- apresentar estados de carregamento, vazio, erro e sucesso;
- funcionar correctamente em computador, tablet e smartphone;
- manter navegação, sessão e permissões demonstrativas coerentes;
- estar preparado para trocar a fonte `demo` por uma futura API sem redesenhar a interface;
- declarar com clareza que a protecção actual no navegador não substitui segurança no servidor.

O objectivo não é acrescentar muitas funcionalidades. É tornar previsível, útil e sólido aquilo que já pertence ao MVP.

---

## 2. Situação actual

### Base que deve ser preservada

- quatro dashboards-base com sidebar e área central persistentes;
- identidade «Mapa de Trajectos» e espaço de trabalho claro;
- navegação inferior móvel por perfil;
- rotas internas sem recarga integral da aplicação;
- sessão demonstrativa em `sessionStorage`;
- perfis e destinos separados para Estudante, Empresa, Mentor e Administrador;
- dados fictícios locais e ausência de segredos no navegador;
- moderação e auditoria demonstrativas para o Administrador.

### Lacunas a fechar

- parte das métricas e datas está escrita directamente no HTML;
- algumas pesquisas parecem disponíveis, mas não executam uma pesquisa real;
- nem todos os painéis possuem estados vazio, erro, carregamento e repetição;
- certas acções são apenas ligações e não confirmam o resultado ao utilizador;
- os quatro dashboards não usam ainda um contrato comum para resumo, prioridades e actividade;
- a sessão do cliente protege apenas a demonstração e não pode garantir autorização real;
- ainda não existe uma fronteira única entre dados demonstrativos e futura API.

---

## 3. Prioridades do MVP

### P0 — Obrigatório antes do back-end

1. tornar métricas, prioridades e actividade dependentes da fonte de dados demonstrativa;
2. concluir uma acção principal e os atalhos essenciais de cada perfil;
3. implementar estados de carregamento, vazio, erro, sucesso e nova tentativa;
4. corrigir, activar ou identificar como indisponíveis as pesquisas existentes;
5. manter bloqueio demonstrativo de rotas e permissões por perfil;
6. preparar um serviço simples de resumo do dashboard;
7. testar navegação, responsividade, teclado e casos sem dados;
8. documentar a futura fronteira de segurança do servidor.

### P1 — Acabamento profissional, se não comprometer o prazo

- indicador «Actualizado agora» calculado pela aplicação;
- lista curta de tarefas pendentes por perfil;
- botão para repor os dados demonstrativos;
- persistência, na mesma aba, de filtro ou secção recentemente utilizada;
- mensagens mais específicas para estados vazios.

### Não implementar nesta fase

- notificações em tempo real;
- chat;
- gráficos analíticos avançados;
- recomendações automáticas;
- calendário completo;
- PWA ou funcionamento offline;
- permissões apresentadas como segurança real;
- ligação directa do navegador à Aiven.

---

## 4. Conteúdo mínimo por perfil

| Perfil | Primeira informação | Métricas essenciais | Painel principal | Acção principal |
|---|---|---|---|---|
| Estudante | estado do perfil e próximo passo | perfil, projectos, candidaturas activas e mentoria | actividade recente | publicar projecto |
| Empresa | estado das oportunidades e candidaturas | oportunidades activas, novas candidaturas, candidatos guardados e perfil | candidaturas recentes | publicar oportunidade |
| Mentor | pedidos e agenda próxima | pedidos pendentes, sessões, projectos acompanhados e disponibilidade | próximas sessões | rever pedidos |
| Administrador | trabalho que exige decisão | itens para rever, contas sinalizadas, acções recentes e estado da fila | fila de moderação | abrir moderação |

### 4.1 Estudante

- calcular a conclusão do perfil a partir dos campos demonstrativos;
- contar projectos e candidaturas a partir da mesma fonte usada nas listagens;
- transformar «Próximos passos» em ligações accionáveis;
- apresentar actividade ordenada e limitada às entradas recentes;
- mostrar estados vazios quando não existirem projectos, candidaturas ou mentores;
- manter «Novo projecto» como acção dominante.

### 4.2 Empresa

- calcular oportunidades activas e candidaturas recebidas;
- apresentar candidatos recentes com estado e ligação ao perfil;
- indicar quando o perfil da empresa precisa de informação;
- permitir chegar directamente à publicação de oportunidade e à lista de candidatos;
- mostrar estado vazio orientado à primeira publicação.

### 4.3 Mentor

- derivar pedidos pendentes e sessões a partir dos dados demonstrativos;
- mostrar disponibilidade de forma clara e não apenas decorativa;
- permitir aceitar ou rejeitar pedidos no fluxo já previsto;
- apresentar o foco semanal sem fingir integração com calendário;
- orientar o estado vazio para descobrir projectos ou actualizar disponibilidade.

### 4.4 Administrador

- manter o dashboard focado em moderação, contas sinalizadas e auditoria;
- ligar cada métrica à lista já filtrada correspondente;
- apresentar prioridade, motivo e estado sem expor dados privados desnecessários;
- manter justificações obrigatórias nas decisões críticas;
- preservar logs somente de leitura e limites explícitos da função administrativa;
- não criar controlos de infra-estrutura fictícios sem existir back-end.

---

## 5. Componentes funcionais comuns

Não é necessário criar uma biblioteca complexa. Os quatro dashboards deverão reutilizar apenas estes contratos:

### `resumo-dashboard`

Responsável por:

- título e saudação;
- data ou instante da última actualização;
- acção principal;
- quatro métricas, no máximo.

### `painel-prioridades`

Responsável por:

- mostrar até três próximos passos;
- explicar por que a tarefa importa;
- ligar directamente ao fluxo correspondente;
- desaparecer ou apresentar conclusão quando não existirem tarefas.

### `lista-actividade`

Responsável por:

- ordenar entradas da mais recente para a mais antiga;
- limitar a quantidade na primeira vista;
- apresentar estado, data e destino;
- usar estado vazio quando não existirem entradas.

### `estado-conteudo`

Variantes obrigatórias:

- carregamento;
- vazio inicial;
- vazio depois de filtro;
- erro recuperável com «Tentar novamente»;
- sucesso breve através de toast;
- controlo desactivado com explicação.

---

## 6. Funcionalidade sem complexidade desnecessária

### Pesquisa

- cada campo de pesquisa visível deverá funcionar no contexto actual;
- uma pesquisa global só deverá existir quando houver um índice ou API que a suporte;
- enquanto isso, pesquisar apenas a lista actualmente apresentada;
- se não houver pesquisa possível, remover o campo ou apresentá-lo desactivado com explicação;
- não deixar controlos que pareçam funcionais sem responder.

### Métricas

- obter valores de uma função ou serviço comum;
- permitir abrir a lista relacionada quando a métrica representar itens consultáveis;
- não animar contadores sem benefício;
- não usar dados de outros perfis;
- distinguir zero real de falha no carregamento.

### Acções

- manter uma única acção primária por cabeçalho;
- confirmar criação, alteração e decisão com feedback imediato;
- impedir duplo envio no mesmo formulário;
- pedir confirmação apenas em acções destrutivas ou administrativas;
- manter rótulos explícitos em mobile.

---

## 7. Protecção nesta fase e segurança futura

### 7.1 Protecção demonstrativa no front-end

Nesta fase deverá ser garantido:

- acesso às páginas privadas apenas depois da sessão demonstrativa;
- redireccionamento para o dashboard correcto quando o perfil não possui acesso;
- limpeza completa da sessão no logout;
- validação da sessão ao regressar através do histórico do navegador;
- ocultação de acções não pertencentes ao perfil;
- construção segura do DOM com `textContent` para dados variáveis;
- ausência de credenciais, tokens ou ligações de base de dados no cliente;
- aviso visível de que os dados e a sessão são demonstrativos.

Estas medidas melhoram a demonstração, mas qualquer pessoa com controlo do navegador poderá alterar o estado local. Não devem ser descritas como segurança real.

### 7.2 Segurança obrigatória quando existir o back-end

O servidor Flask deverá assumir toda a confiança:

- autenticação com palavras-passe protegidas por biblioteca reconhecida;
- sessão em cookie `HttpOnly`, `Secure` e `SameSite` apropriado;
- renovação da sessão no login e invalidação no logout;
- token CSRF em operações que alteram estado;
- autorização por perfil, propriedade do recurso e estado da operação;
- validação de todos os campos no servidor;
- consultas parametrizadas;
- paginação e limites máximos;
- limites de tentativas em login e operações sensíveis;
- erros públicos sem stack trace, SQL ou configuração;
- logs sem palavras-passe, tokens ou dados privados desnecessários.

Esconder uma acção no dashboard nunca substituirá estas verificações no servidor.

---

## 8. Fronteira de dados antes da Aiven

### 8.1 Contrato simples

O dashboard deverá receber um objecto previsível, independentemente da origem:

```text
resumoDashboard
  perfil
  actualizadoEm
  metricas[]
  prioridades[]
  actividade[]
  destaques[]
```

Cada entrada deverá possuir apenas os dados de apresentação necessários, uma ligação interna permitida e identificadores técnicos fictícios nesta fase.

### 8.2 Serviço previsto

Introduzir apenas quando a implementação começar:

```text
frontend/assets/js/servicos/dashboard.js
  obterResumoDashboard(perfil)
```

Primeira origem:

- `dados-demo.js` e estado demonstrativo da sessão.

Origem futura:

- `GET /api/v1/dashboard/resumo`.

Não criar agora um cliente genérico para toda a aplicação. O serviço deverá resolver somente o resumo dos dashboards e crescer quando surgirem APIs reais.

### 8.3 Regras do contrato futuro

- datas em ISO 8601;
- formatação PT-PT apenas na interface;
- identificadores estáveis;
- listas limitadas;
- erros normalizados;
- timeout e cancelamento no cliente;
- nenhuma regra de autorização recebida do navegador como fonte de verdade.

---

## 9. Preparação para a base de dados Aiven

A Aiven deverá ser usada apenas pelo back-end. O navegador nunca receberá a ligação à base de dados.

Antes da integração:

1. confirmar se o plano gratuito disponível nessa data suporta o motor pretendido;
2. manter MySQL como decisão actual do projecto, salvo decisão explícita em contrário;
3. se o plano gratuito não disponibilizar MySQL, parar e escolher conscientemente entre outro plano, outro fornecedor ou mudança de motor;
4. não migrar silenciosamente para PostgreSQL ou outro motor;
5. escolher uma região próxima do serviço Flask;
6. exigir TLS na ligação;
7. guardar a ligação e credenciais apenas em variáveis de ambiente do servidor;
8. criar um utilizador da aplicação com permissões mínimas;
9. usar um conjunto pequeno e controlado de ligações;
10. executar alterações de esquema através de migrações versionadas;
11. manter dados demonstrativos separados de dados reais;
12. confirmar cópias de segurança, limites e política de suspensão do plano antes da publicação.

Para preservar o plano gratuito, as pré-visualizações da Vercel deverão continuar com dados demonstrativos e não escrever na base de dados de produção.

---

## 10. Fases de implementação

### Fase 0 — Inventário e critérios

- confirmar o conteúdo útil de cada dashboard;
- identificar números estáticos e controlos sem comportamento;
- congelar funcionalidades fora do MVP;
- registar os casos de aceitação.

**Saída:** lista fechada de tarefas P0.

### Fase 1 — Piloto do Estudante

- criar o contrato `resumoDashboard`;
- obter métricas e actividade dos dados demonstrativos;
- tornar próximos passos accionáveis;
- implementar estados de conteúdo;
- validar desktop e mobile.

**Saída:** padrão aprovado para os restantes perfis.

### Fase 2 — Empresa e Mentor

- reutilizar o contrato aprovado;
- ligar candidaturas, oportunidades, pedidos e sessões;
- corrigir pesquisas e acções aparentes;
- garantir estados vazios específicos.

**Saída:** três dashboards funcionais e coerentes.

### Fase 3 — Administrador e protecção demonstrativa

- ligar métricas a filas filtradas;
- rever moderação, contas e auditoria;
- validar permissões e retorno de sessão;
- confirmar que não são apresentados dados privados ou poderes inexistentes.

**Saída:** quatro dashboards concluídos no front-end.

### Fase 4 — Regressão e documentação

- executar testes automáticos e matriz visual;
- ensaiar os quatro logins e fluxos principais;
- validar erros, listas vazias e logout;
- actualizar README, mapa de páginas e estado do projecto;
- abrir Pull Request e rever a pré-visualização da Vercel.

**Saída:** marco «Dashboard concluído», pronto para integração.

### Fase 5 — Back-end e Aiven, em plano separado

- confirmar motor e disponibilidade do plano Aiven;
- implementar API, autenticação e autorização no servidor;
- criar esquema e migrações;
- trocar gradualmente a origem `demo` pela origem `api`;
- repetir testes funcionais e de segurança.

Esta fase só começa depois da aprovação do marco do front-end.

---

## 11. Testes mínimos

### Funcionais

- os quatro perfis entram no dashboard correcto;
- cada acção principal abre o fluxo autorizado;
- métricas correspondem aos dados demonstrativos;
- pesquisa e filtros actualizam a lista correcta;
- estados vazio, erro e nova tentativa são apresentados;
- logout remove a sessão e impede regressar à área privada;
- acesso de outro perfil é recusado sem terminar a sessão válida.

### Visuais e acessibilidade

- `320 × 568`;
- `390 × 844`;
- `768 × 1024`;
- `1024 × 768`;
- `1440 × 900`;
- navegação por teclado;
- foco visível;
- zoom a `200%`;
- movimento reduzido;
- ausência de rolagem horizontal, corte ou sobreposição.

### Segurança futura

Quando existir servidor, acrescentar testes para:

- acesso a recurso de outro utilizador;
- pedido sem CSRF ou com token inválido;
- SQL Injection em pesquisa e filtros;
- XSS armazenado e reflectido;
- candidatura duplicada;
- excesso de tentativas;
- erro interno sem exposição de detalhes.

---

## 12. Critérios de aceitação do marco «Dashboard concluído»

- [x] os quatro dashboards usam dados demonstrativos através de contratos claros;
- [x] não existem métricas contraditórias ou datas fixas desactualizadas;
- [x] cada dashboard possui uma acção principal inequívoca;
- [x] os atalhos essenciais possuem destinos locais válidos;
- [x] pesquisas visíveis funcionam ou estão claramente indisponíveis;
- [x] estados de carregamento, vazio, erro e sucesso estão cobertos;
- [x] os quatro perfis conservam destinos e limites próprios;
- [x] a interface não promete segurança real no cliente;
- [x] nenhum segredo ou endereço de Aiven está no front-end;
- [x] mobile, teclado e foco foram verificados nesta entrega;
- [x] os testes automáticos passam;
- [ ] a pré-visualização Vercel foi revista por perfil;
- [x] a documentação identifica o que continua demonstrativo;
- [ ] existe aprovação antes de iniciar back-end e base de dados.

### Registo de execução do P0

- serviço comum `frontend/assets/js/dashboard.js` com resumos derivados para os quatro perfis;
- métricas, actividade, prioridades, datas, estados vazios, erro recuperável e nova tentativa ligados à fonte demonstrativa;
- candidatos da Empresa e pedidos do Mentor centralizados em `dados-demo.js`;
- pesquisas específicas funcionais e pesquisa global explicitamente indisponível enquanto não existir API;
- sessão demonstrativa com expiração de duas horas e matriz de acesso por perfil preservada;
- testes de HTML/CSS, componentes, navegação móvel, identidade global, dashboards, sintaxe JavaScript e respostas HTTP aprovados;
- navegação interactiva concluída nos quatro perfis, incluindo pesquisas, estados vazios, restrição entre perfis, consola e larguras de `320px`, `421px` e `1440px`;
- durante o ensaio, as pesquisas de candidatos e pedidos foram movidas para o conteúdo principal para permanecerem funcionais dentro do painel persistente;
- nenhum Pull Request, merge ou Deployment foi efectuado nesta execução.

O P0 está aceite localmente. A revisão da pré-visualização Vercel deverá ocorrer no Pull Request antes da integração em `main`.

---

## 13. Ficheiros prováveis da futura implementação

```text
frontend/pages/dashboard.html
frontend/pages/company/company-dashboard.html
frontend/pages/mentorship/mentor-dashboard.html
frontend/pages/admin/admin-dashboard.html
frontend/assets/js/main.js
frontend/assets/js/dados-demo.js
frontend/assets/js/session-demo.js
frontend/assets/js/area-autenticada.js
frontend/assets/js/servicos/dashboard.js    # apenas quando necessário
frontend/assets/css/components.css
frontend/assets/css/responsive.css
tests/
docs/frontend-page-map.md
ESTADO_DO_PROJECTO.md
```

Não criar novos módulos se o contrato puder ser implementado com responsabilidade clara num ficheiro existente. Não misturar nesta entrega migrações, credenciais ou configuração real da Aiven.

---

## 14. Estratégia Git e ponto de paragem

- implementar num ramo temporário, nunca directamente em `main`;
- usar o dashboard de Estudante como primeiro Pull Request ou primeiro ponto de revisão;
- integrar os restantes perfis apenas depois de o contrato comum ser aprovado;
- exigir testes e pré-visualização Vercel antes do merge;
- não iniciar a integração Aiven no mesmo Pull Request do acabamento visual e funcional;
- parar e pedir decisão se a Aiven gratuita não suportar o motor escolhido, se surgir necessidade de dados reais ou se uma alteração ampliar o MVP.

O resultado desta proposta é um dashboard profissional por ser claro, funcional, consistente, acessível e preparado para segurança real — não por possuir mais efeitos ou mais funcionalidades.
