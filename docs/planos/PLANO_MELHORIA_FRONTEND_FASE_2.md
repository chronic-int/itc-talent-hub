# Plano de Melhoria do Front-end - Fase 2

> **Registo histórico — não é especificação vigente.** Este plano preserva o âmbito e as decisões da Fase 2 histórica. As referências a quatro perfis, Mentor, feed, mentoria e Flask estão suplantadas pelas decisões actuais. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [a preparação de integração PHP/MySQL](../frontend-handoff.md). A sua “Fase 2” não define a Fase 2B actual.

> **Nota de estado — Fase 1:** este plano é histórico. As referências a Flask abaixo descrevem a proposta anterior e estão ultrapassadas; a decisão actual para o backend futuro é PHP + MySQL. Nenhuma integração é implementada nesta fase.

## Estado

**Aprovado e executado em 14 de Agosto de 2026.** A regularização Git foi autorizada e concluída: o front-end inicial foi registado em `feature/frontend`, integrado em `develop` e a Fase 2 foi desenvolvida em `feature/frontend-perfis-feed`. A implementação desta fase permanece sem commit para revisão do ponto de controlo.

## 1. Objectivo

Evoluir o ITC Talent Hub de uma demonstração funcional genérica para uma comunidade profissional orientada ao ITC, com:

- experiência diferente para estudante, empresa, mentor e administrador;
- navegação organizada por função e contexto;
- sessão demonstrativa estável entre páginas;
- protecção visual coerente das rotas privadas;
- dashboard com maior legibilidade;
- feed profissional centrado em projectos, oportunidades, conquistas e mentoria;
- contas demonstrativas testáveis para todos os perfis.

O produto deverá transmitir a ideia de uma rede profissional do ITC, não apenas de um conjunto de páginas administrativas.

## 2. Diagnóstico do estado actual

A imagem analisada e a navegação existente revelam:

1. **Funções misturadas:** o estudante visualiza “Administração”, apesar de essa função não lhe pertencer.
2. **Sidebar sem hierarquia funcional suficiente:** perfil, projectos, carreira, mentoria e administração aparecem quase como um único grupo.
3. **Sessão demonstrativa frágil:** certas navegações podem devolver o utilizador à página inicial e aparentar perda de autenticação.
4. **Ausência de perfis demonstrativos completos:** o login conduz essencialmente ao contexto de estudante.
5. **Área principal demasiado escura:** sidebar, cabeçalho, fundo e cartões possuem luminosidade muito semelhante, reduzindo a separação visual.
6. **Descoberta pouco social:** existem listagens de projectos, oportunidades e mentores, mas falta um fluxo diário onde o utilizador acompanhe a actividade da comunidade.
7. **Contextos de estudante e empresa misturados:** candidaturas do estudante e candidatos da empresa aparecem na mesma página demonstrativa.

## 3. Princípios da melhoria

- Mostrar apenas as funções pertinentes ao perfil autenticado.
- Não terminar a sessão apenas porque o utilizador tentou abrir uma rota sem permissão.
- Manter a sidebar mais escura e tornar a área principal ligeiramente mais clara.
- Fazer do feed o centro de descoberta da comunidade.
- Criar uma experiência inspirada em redes profissionais, mas visual e funcionalmente própria do ITC Talent Hub.
- Não copiar a composição, marca, reacções ou linguagem exacta do LinkedIn.
- Manter a fase inteiramente local e demonstrativa, sem prometer segurança real no cliente.
- Preservar o âmbito do MVP: sem chat, notificações em tempo real, algoritmo de recomendação ou rede complexa de seguidores.

## 4. Pré-condições Git

Antes da execução do novo código:

1. rever e aprovar o ponto de controlo da primeira fase;
2. autorizar o commit do front-end actualmente existente no ramo `feature/frontend`;
3. integrar esse marco em `develop`, mediante autorização;
4. criar o ramo `feature/frontend-perfis-feed` a partir do `develop` actualizado;
5. confirmar que não existe remoto ou publicação não autorizada.

O plano actual pode ser guardado localmente, mas a sua aprovação não autoriza automaticamente commit, merge, remoto ou `push`.

## 5. Perfis demonstrativos

### 5.1 Estudante

Objectivo principal: construir presença profissional, mostrar projectos, descobrir oportunidades e acompanhar candidaturas.

Funções:

- consultar o feed;
- consultar o dashboard pessoal;
- ver e editar o próprio perfil;
- publicar e gerir os próprios projectos;
- explorar oportunidades;
- apresentar e acompanhar candidaturas;
- encontrar mentores e acompanhar pedidos de mentoria;
- terminar sessão.

Não deverá visualizar:

- administração;
- publicação e gestão de oportunidades empresariais;
- lista de candidatos de empresas;
- gestão de pedidos recebidos por mentores.

### 5.2 Empresa

Objectivo principal: apresentar a organização, publicar oportunidades e descobrir talento.

Funções:

- consultar o feed;
- consultar o dashboard da empresa;
- ver e editar o perfil da empresa;
- publicar e gerir oportunidades próprias;
- consultar candidatos das próprias oportunidades;
- explorar projectos e perfis de estudantes;
- guardar talento de interesse em modo demonstrativo;
- terminar sessão.

Não deverá visualizar:

- candidaturas pessoais de estudante;
- publicação de projectos como estudante;
- administração global;
- pedidos privados de outros mentores ou empresas.

### 5.3 Mentor ou antigo estudante

Objectivo principal: partilhar experiência, manter presença profissional e orientar estudantes.

Funções:

- consultar o feed;
- consultar o dashboard de mentoria;
- ver e editar o próprio perfil profissional;
- apresentar áreas de experiência e disponibilidade;
- consultar projectos de estudantes;
- acompanhar pedidos de mentoria recebidos;
- publicar uma actualização profissional curta em modo demonstrativo;
- terminar sessão.

Não deverá visualizar:

- candidaturas privadas de estudantes;
- gestão de oportunidades de empresas;
- administração.

### 5.4 Administrador

Objectivo principal: acompanhar toda a plataforma, proteger a comunidade e efectuar moderação demonstrativa, sem controlar os dados privados ou as credenciais das contas.

Funções:

- consultar todo o conteúdo público da plataforma;
- consultar o dashboard administrativo;
- acompanhar o número e o estado geral dos utilizadores por perfil;
- rever, ocultar, remover ou restaurar projectos, oportunidades e publicações sinalizadas;
- ocultar imediatamente conteúdo sensível no feed, exigindo motivo;
- suspender temporariamente ou banir contas suspeitas;
- retirar uma suspensão ou banimento quando existir justificação;
- consultar métricas globais;
- abrir a fila de moderação;
- consultar a página de logs e auditoria;
- terminar sessão.

Limites obrigatórios:

- não consultar ou alterar palavras-passe;
- não alterar email, telefone, contactos privados ou outros dados pessoais da conta;
- não editar o perfil ou o conteúdo do utilizador como se fosse o autor;
- não iniciar sessão em nome de outro utilizador;
- não eliminar definitivamente uma conta;
- não editar ou apagar registos de auditoria;
- não utilizar a navegação operacional de estudante, empresa ou mentor como se fosse proprietário desses recursos.

O banimento altera apenas o estado de acesso. Não atribui ao administrador propriedade sobre a conta nem sobre os dados privados do utilizador.

#### 5.4.1 Moderação de conteúdo sensível

O administrador poderá agir sobre publicações do feed, projectos, oportunidades e comentários quando existir:

- exposição de dados pessoais;
- assédio, ameaça ou linguagem discriminatória;
- fraude, falsa representação ou oportunidade enganosa;
- spam ou publicidade inadequada;
- conteúdo sexual, violento ou ilegal;
- ficheiro ou ligação potencialmente maliciosa;
- violação clara das regras da comunidade.

Acções previstas:

1. sinalizar para revisão;
2. ocultar preventivamente;
3. remover da visualização pública;
4. restaurar conteúdo removido por engano;
5. registar motivo, data, alvo e administrador responsável.

O administrador remove ou oculta o conteúdo; não reescreve o texto original do autor.

#### 5.4.2 Suspensão e banimento

Qualquer suspensão ou banimento deverá exigir:

- confirmação explícita;
- motivo seleccionado;
- nota curta de justificação;
- duração temporária ou estado permanente;
- identificação técnica da conta afectada;
- registo automático na auditoria.

Estados previstos:

```text
Activa
Em observação
Suspensa temporariamente
Banida
Reactivada
```

Uma conta suspensa ou banida não deverá conseguir iniciar uma nova sessão demonstrativa. A mensagem apresentada deverá ser genérica e indicar que o acesso está indisponível, sem expor detalhes internos da moderação.

#### 5.4.3 Logs e auditoria

Criar uma página administrativa de consulta, sem edição ou eliminação, contendo:

- data e hora;
- administrador responsável;
- tipo de acção;
- tipo e identificador do alvo;
- resultado;
- motivo resumido;
- estado anterior e novo estado, quando aplicável.

Filtros previstos:

- intervalo de datas;
- tipo de acção;
- resultado;
- conteúdo, conta ou módulo afectado.

Os logs demonstrativos não deverão conter palavras-passe, tokens, dados de sessão, conteúdo privado desnecessário ou contactos pessoais. Na futura integração, os registos deverão ser gerados no servidor, protegidos contra alteração e conservados segundo uma política definida.

## 6. Arquitectura da sidebar

A sidebar será construída a partir de uma matriz de permissões e não de uma lista fixa igual para todos.

### 6.1 Estudante

```text
Comunidade
  Feed

Meu espaço
  Dashboard
  Perfil
  Meus projectos

Carreira
  Oportunidades
  Candidaturas
  Mentoria

Conta
  Terminar sessão
```

### 6.2 Empresa

```text
Comunidade
  Feed
  Descobrir talento

Empresa
  Dashboard
  Perfil da empresa

Recrutamento
  Minhas oportunidades
  Candidatos

Conta
  Terminar sessão
```

### 6.3 Mentor

```text
Comunidade
  Feed
  Projectos

Mentoria
  Dashboard
  Perfil profissional
  Pedidos recebidos

Conta
  Terminar sessão
```

### 6.4 Administrador

```text
Administração
  Visão geral
  Moderação
  Contas sinalizadas
  Logs e auditoria

Conteúdo
  Projectos
  Oportunidades
  Publicações do feed

Conta
  Terminar sessão
```

### 6.5 Regras de apresentação

- O item activo deve permanecer visível e correctamente identificado.
- Os títulos de grupo deverão descrever tarefas, não estrutura técnica.
- A informação do utilizador no rodapé da sidebar deverá mostrar nome, perfil e acção de logout explícita.
- Administração nunca será inserida no menu de estudante, empresa ou mentor.
- A sidebar móvel deverá respeitar a mesma matriz e fechar depois de uma navegação válida.

## 7. Sessão e controlo de rotas demonstrativas

### 7.1 Autenticação local

Criar uma sessão demonstrativa em `sessionStorage`, contendo apenas:

```text
id do utilizador
nome apresentado
tipo de perfil
rota inicial
estado da sessão demonstrativa
```

A autenticação continuará a ser uma simulação do front-end e deverá estar claramente identificada como tal.

### 7.2 Comportamento esperado

- Login válido cria a sessão demonstrativa e abre a rota inicial do perfil.
- Recarregar ou mudar de página na mesma aba mantém a sessão.
- Utilizador sem sessão que abre página privada vai para o login.
- Depois do login, poderá regressar à página privada originalmente pedida quando tiver permissão.
- Utilizador autenticado que tenta uma rota sem permissão mantém a sessão.
- Acesso indevido apresenta mensagem clara e redirecciona para o feed ou dashboard correspondente.
- A sessão só é removida por “Terminar sessão”, expiração demonstrativa ou corrupção do estado local.
- O logout redirecciona para a página de login, não para uma página ambígua.

### 7.3 Matriz de rotas

| Grupo de rotas | Estudante | Empresa | Mentor | Administrador |
|---|---:|---:|---:|---:|
| Feed | Sim | Sim | Sim | Sim |
| Dashboard de estudante | Sim | Não | Não | Não |
| Perfil e projectos próprios | Sim | Não | Não | Não |
| Oportunidades públicas | Sim | Sim | Sim | Sim |
| Candidaturas do estudante | Sim | Não | Não | Não |
| Dashboard e gestão da empresa | Não | Sim | Não | Não |
| Dashboard e pedidos de mentoria | Não | Não | Sim | Não |
| Administração e moderação | Não | Não | Não | Sim |
| Suspensão ou banimento de acesso | Não | Não | Não | Sim |
| Logs e auditoria | Não | Não | Não | Sim |
| Alteração de credenciais ou dados privados de outra conta | Não | Não | Não | Não |

Esconder ligações na sidebar melhora a experiência, mas não será apresentado como segurança real. A autorização definitiva continuará reservada ao futuro servidor Flask.

## 8. Contas e credenciais demonstrativas

Preparar quatro contas totalmente fictícias:

1. estudante;
2. empresa;
3. mentor;
4. administrador.

Regras:

- utilizar domínios e identidades inequivocamente demonstrativos;
- não reutilizar qualquer palavra-passe real;
- não guardar credenciais reais, tokens ou dados privados;
- exigir correspondência com uma conta demonstrativa, deixando de aceitar qualquer email arbitrário;
- apresentar a mesma mensagem genérica quando os dados forem inválidos;
- identificar no ecrã que o login não representa autenticação de produção.

Depois da implementação e dos testes, as quatro credenciais demonstrativas serão entregues ao utilizador directamente na conversa, acompanhadas da rota inicial e do que deve ser testado em cada perfil.

## 9. Melhoria visual do dashboard

### 9.1 Direcção

Preservar a sidebar em azul-noite e elevar a luminosidade da área de conteúdo para criar separação clara.

Paleta proposta para teste visual:

```text
Sidebar:              #061A2F
Fundo da aplicação:   #081E35
Superfície principal: #0D2948
Cartão elevado:       #12355D
Linha:                rgba(220, 238, 255, 0.12)
Texto principal:      #FFFFFF
Texto secundário:     #B7C9DC
Acção:                #146CFF
```

Os valores poderão ser ajustados durante o QA de contraste. O lado direito deve ficar mais claro sem se transformar numa área branca desligada da identidade actual.

### 9.2 Alterações previstas

- separar visualmente sidebar, cabeçalho e conteúdo;
- clarear o fundo da área principal e os painéis;
- aumentar contraste do texto secundário;
- reduzir grandes áreas quase pretas sem informação;
- usar uma faixa de boas-vindas mais compacta;
- reorganizar métricas de acordo com o perfil;
- destacar uma única acção principal por dashboard;
- aproximar actividade recente e próximos passos do contexto do utilizador;
- evitar que o perfil completo ocupe o papel de dashboard geral.

### 9.3 Dashboard por perfil

**Estudante:** progresso do perfil, projectos, candidaturas, oportunidades e próximos passos.

**Empresa:** oportunidades activas, novos candidatos, perfis guardados e prazos.

**Mentor:** disponibilidade, pedidos recebidos, sessões planeadas e projectos acompanhados.

**Administrador:** estado geral da plataforma, conteúdo pendente, contas sinalizadas, actividade de moderação e acesso rápido aos logs de auditoria.

## 10. Feed profissional do ITC

### 10.1 Objectivo

Criar uma página onde a comunidade acompanha trabalho, oportunidades e evolução profissional. O feed deverá ser o ponto de encontro entre estudantes, empresas e mentores.

Ficheiro principal previsto:

```text
frontend/pages/feed.html
```

### 10.2 Tipos de publicação

- projecto publicado por estudante;
- actualização de progresso de um projecto;
- conquista académica ou certificação;
- oportunidade publicada por empresa;
- destaque de estudante ou equipa;
- disponibilidade ou conselho curto de mentor;
- anúncio institucional moderado.

### 10.3 Estrutura visual

```text
Sidebar do perfil
  Área central
    Criar publicação ou partilhar projecto
    Filtros do feed
    Cartões de publicações
  Coluna contextual
    Perfis sugeridos
    Oportunidades em destaque
    Mentores disponíveis
```

Em telemóvel, a coluna contextual passa para depois do feed e o conteúdo fica numa única coluna.

### 10.4 Cartão de publicação

Cada publicação deverá apresentar, conforme o tipo:

- avatar, nome, perfil e data;
- tipo de conteúdo claramente identificado;
- texto curto;
- pré-visualização própria do projecto, oportunidade ou conquista;
- tecnologias, área ou competências relevantes;
- ligação para o detalhe;
- contagem demonstrativa de apreciações e comentários;
- acções “Apreciar”, “Comentar”, “Guardar” e “Partilhar ligação”.

### 10.5 Interacções da fase

Incluído:

- apreciar e retirar apreciação;
- guardar e retirar dos guardados;
- comentário curto, local e sem respostas encadeadas;
- copiar ligação demonstrativa;
- filtrar por projectos, oportunidades, conquistas e mentoria;
- publicar uma actualização demonstrativa com texto limitado;
- estados vazio, carregamento, erro e sucesso.

Não incluído:

- seguidores;
- mensagens privadas;
- chat;
- notificações em tempo real;
- algoritmo inteligente de ordenação;
- conteúdos multimédia carregados por utilizadores;
- comentários aninhados;
- moderação automática.

Os dados serão locais e reiniciáveis. A futura persistência será documentada para integração no servidor.

## 11. Páginas e ficheiros previstos

### Novas páginas

```text
frontend/pages/feed.html

frontend/pages/company/
  company-dashboard.html
  company-profile.html
  candidates.html

frontend/pages/mentorship/
  mentor-dashboard.html
  mentorship-requests.html

frontend/pages/admin/
  moderation.html
  suspicious-accounts.html
  audit-logs.html
```

### Páginas a rever

```text
frontend/pages/login.html
frontend/pages/dashboard.html
frontend/pages/profile/profile.html
frontend/pages/projects/projects.html
frontend/pages/opportunities/opportunities.html
frontend/pages/opportunities/applications.html
frontend/pages/admin/admin-dashboard.html
```

### JavaScript previsto

```text
frontend/assets/js/auth.js
frontend/assets/js/main.js
frontend/assets/js/dados-demo.js
frontend/assets/js/session-demo.js
frontend/assets/js/navigation.js
frontend/assets/js/feed.js
frontend/assets/js/company.js
frontend/assets/js/mentorship.js
frontend/assets/js/admin.js
```

Responsabilidades:

- `session-demo.js`: sessão local, perfil actual, permissões e redireccionamento;
- `navigation.js`: sidebar e navegação por perfil;
- `feed.js`: publicações, filtros e interacções sociais locais;
- `admin.js`: moderação de conteúdo, estado demonstrativo de acesso e consulta de auditoria;
- ficheiros de domínio: dados e acções específicas de empresa e mentoria.

## 12. Fases de execução

### Fase 0 - Regularização do marco anterior

- obter aprovação do front-end actual;
- criar o commit autorizado;
- integrar em `develop`, se autorizado;
- criar o ramo específico da nova fase;
- registar o estado antes das alterações.

### Fase 1 - Matriz funcional e contas demo

- formalizar permissões por perfil;
- criar quatro contas demonstrativas;
- definir a rota inicial de cada perfil;
- substituir o login que aceita qualquer email;
- preparar sessão local estável.

### Fase 2 - Navegação e rotas

- separar as secções da sidebar;
- gerar menu conforme o perfil;
- implementar protecção visual das rotas;
- preservar sessão em redireccionamentos;
- tornar logout explícito e previsível;
- separar candidaturas do estudante e candidatos da empresa.

### Fase 3 - Melhoria visual transversal

- criar tokens de superfícies mais claras;
- rever fundo, cabeçalho, painéis, texto secundário e divisórias;
- testar contraste e hierarquia;
- manter coerência em desktop, tablet e telemóvel.

### Fase 4 - Dashboards por perfil

- reorganizar o dashboard do estudante;
- criar dashboard e perfil da empresa;
- criar dashboard do mentor;
- melhorar dashboard administrativo;
- preencher métricas e actividade com dados próprios de cada perfil.

### Fase 5 - Feed da comunidade

- criar estrutura, dados e cartões de publicação;
- implementar filtros;
- implementar apreciação, comentário simples, guardar e copiar ligação;
- criar coluna contextual;
- ligar publicações aos projectos, oportunidades e mentores existentes.

### Fase 6 - Moderação, banimentos e auditoria

- criar fila de moderação de conteúdo;
- permitir ocultar, remover e restaurar conteúdo com motivo obrigatório;
- criar área de contas sinalizadas;
- implementar suspensão, banimento e reactivação demonstrativos;
- impedir login demonstrativo de conta suspensa ou banida;
- criar confirmação antes de cada acção sensível;
- registar todas as acções administrativas;
- criar página de logs e auditoria somente para consulta;
- confirmar que o administrador não altera credenciais, dados privados ou conteúdo como autor.

### Fase 7 - Estados, responsividade e acessibilidade

- completar estados de carregamento, vazio, sucesso e erro;
- validar navegação por teclado;
- verificar foco, nomes acessíveis e contraste;
- testar sidebar e feed nos breakpoints aprovados;
- respeitar movimento reduzido.

### Fase 8 - QA e entrega das credenciais

- testar as quatro contas;
- testar todas as rotas autorizadas e negadas;
- confirmar que uma tentativa sem permissão não termina a sessão;
- testar logout e recarregamento;
- verificar interacções do feed;
- testar remoção e restauração de conteúdo sensível;
- testar suspensão, banimento, reactivação e recusa de login;
- confirmar motivo obrigatório e registo de auditoria;
- confirmar que logs não podem ser editados ou apagados;
- confirmar que dados privados e credenciais de contas não são expostos ao administrador;
- verificar consola, ligações e sintaxe;
- actualizar documentação e estado do projecto;
- entregar ao utilizador as quatro credenciais e o guião de testes.

## 13. Matriz mínima de testes

Para cada perfil:

1. login válido;
2. login inválido;
3. rota inicial correcta;
4. sidebar correcta;
5. item activo correcto;
6. acesso às rotas permitidas;
7. tentativa de acesso directo a rota proibida;
8. preservação da sessão depois da recusa;
9. recarregamento da página;
10. logout explícito;
11. comportamento em mobile;
12. ausência de erros na consola.

Para o feed:

1. renderização de todos os tipos de publicação;
2. filtros;
3. apreciar e retirar apreciação;
4. guardar e retirar dos guardados;
5. comentário curto;
6. copiar ligação;
7. criar publicação demonstrativa;
8. estado vazio;
9. limite de texto;
10. navegação para os detalhes relacionados.

Para a administração:

1. abrir e filtrar a fila de moderação;
2. ocultar conteúdo sensível com justificação;
3. remover e restaurar conteúdo;
4. tentar moderar sem motivo e confirmar o bloqueio;
5. suspender temporariamente uma conta;
6. banir uma conta suspeita;
7. confirmar recusa de login da conta suspensa ou banida;
8. reactivar o acesso;
9. confirmar cada acção nos logs;
10. confirmar que os logs são apenas de leitura;
11. confirmar ausência de credenciais e dados privados;
12. tentar aceder à administração com os outros três perfis.

Breakpoints mínimos:

```text
390 × 844
768 × 1024
1024 × 768
1440 × 900
```

## 14. Critérios de aceitação

- Existem quatro perfis demonstrativos com login distinto.
- Cada perfil abre o dashboard correcto.
- A sidebar mostra apenas funções autorizadas para esse perfil.
- Administração nunca aparece para estudante, empresa ou mentor.
- O administrador pode moderar todo o conteúdo público da plataforma.
- Conteúdo sensível pode ser ocultado, removido e restaurado com motivo obrigatório.
- O administrador pode suspender, banir e reactivar o acesso de contas suspeitas.
- O administrador não pode alterar palavras-passe, emails, contactos ou outros dados privados das contas.
- O administrador não pode eliminar definitivamente uma conta nem agir como outro utilizador.
- Todas as acções administrativas relevantes aparecem nos logs de auditoria.
- Os logs são apenas de leitura e não expõem segredos ou dados privados desnecessários.
- A sessão não se perde durante navegação válida ou recusa de acesso.
- Logout só ocorre por acção explícita ou estado demonstrativo inválido.
- A área principal possui melhor luminosidade e contraste do que a versão actual.
- O dashboard apresenta informação e acções pertinentes ao perfil.
- O feed permite descobrir e apreciar o trabalho da comunidade.
- O feed parece pertencer ao ITC Talent Hub e não é uma cópia do LinkedIn.
- Estudante e empresa possuem áreas de candidaturas claramente separadas.
- Todas as páginas funcionam nos quatro breakpoints definidos.
- Não existem erros na consola, ligações quebradas ou rolagem horizontal inesperada.
- Foco, rótulos e navegação por teclado foram verificados.
- Os dados e acessos continuam claramente identificados como demonstração.
- Não são incluídos segredos, credenciais reais ou dados privados.
- A integração futura com Flask permanece documentada.

## 15. Entregáveis

- navegação por perfil;
- sessão demonstrativa estável;
- quatro dashboards coerentes;
- páginas próprias de empresa e mentor;
- administração isolada;
- moderação de conteúdo sensível;
- suspensão e banimento demonstrativos de contas suspeitas;
- página de contas sinalizadas;
- página de logs e auditoria somente para leitura;
- feed profissional da comunidade;
- dados sociais fictícios;
- documentação actualizada de páginas, permissões e integração;
- relatório de QA;
- credenciais demonstrativas entregues na conversa depois dos testes;
- estado do projecto actualizado antes de qualquer novo commit.

## 16. Pontos de controlo

Apresentar para revisão:

1. matriz de perfis, rotas e sidebar;
2. autenticação e sessão demonstrativas;
3. dashboard do estudante com área principal mais clara;
4. dashboards de empresa, mentor e administrador;
5. feed completo em desktop;
6. moderação, banimentos e auditoria;
7. feed e navegação responsivos;
8. QA final e credenciais demonstrativas.

Nenhum commit, merge, remoto ou publicação deverá ser executado automaticamente nestes pontos.

## 17. Riscos e limites

- A sessão no navegador é apenas uma simulação e pode ser inspeccionada ou alterada pelo utilizador.
- As contas demonstrativas não devem ser confundidas com autenticação segura.
- A futura autorização deverá ser repetida e validada no servidor Flask.
- A suspensão e o banimento no navegador são apenas simulações até existir validação no servidor.
- Logs mantidos apenas no cliente não são uma auditoria confiável; a versão real deverá ser criada e protegida no servidor.
- A auditoria deve minimizar dados pessoais e nunca guardar credenciais, tokens ou palavras-passe.
- O feed aumenta o âmbito do MVP; por isso, as interacções sociais serão simples e locais.
- Comentários, apreciações e guardados não terão persistência nesta fase.
- Fotografias reais continuam dependentes de autorização e recursos fornecidos.
- O conteúdo deverá ser suficiente para dar vida ao feed sem introduzir excesso de dados ou componentes genéricos.

## 18. Aprovação e estado da execução

Foram aprovados:

1. este plano de melhoria;
2. a matriz de quatro perfis;
3. o feed social no âmbito simplificado aqui descrito;
4. o modelo administrativo de moderação, banimento e auditoria;
5. as três operações Git de regularização da primeira fase.

A implementação e o QA foram concluídos no ramo `feature/frontend-perfis-feed`. Qualquer commit, integração adicional, remoto ou publicação exige nova autorização explícita.
