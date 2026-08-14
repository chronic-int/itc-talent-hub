# Estado do Projecto - ITC Talent Hub

## Ponto de controlo

- **Data:** 14 de Agosto de 2026
- **Ramo activo:** `feature/frontend`
- **Marco estável:** `v0.1` no commit `4e15f1f`
- **Estado:** front-end executado e verificado; aguarda aprovação final
- **Publicação remota:** não autorizada e não efectuada
- **Commit do front-end:** ainda não criado

Este relatório apresenta o trabalho realizado depois da aprovação do marco Git `v0.1` e do plano prioritário do front-end. As alterações encontram-se apenas na árvore de trabalho local para permitir a revisão antes do commit e da futura integração em `develop`.

## 1. Resultado entregue

Foi criada uma demonstração navegável do ITC Talent Hub com identidade própria em branco, azul e azul-escuro, profundidade visual inspirada nas referências aprovadas e conteúdo adaptado ao contexto do ITC.

O fluxo disponível é:

```text
Início -> Registo/Login -> Dashboard -> Perfil -> Projectos
                                      -> Oportunidades -> Candidaturas
                                      -> Mentoria
```

O front-end funciona com HTML, CSS e JavaScript locais, sem dependências externas e sem instalação de pacotes.

## 2. Trabalho concluído

### Fundação e componentes

- quatro folhas de estilo para fundação, componentes, formulários e responsividade;
- variáveis visuais, grelhas, contentores, tipografia de sistema e foco visível;
- navbar pública, sidebar autenticada, rodapé e modelos reutilizáveis de cartões;
- botões, tags, badges, métricas, mensagens breves, filtros, tabs e tabelas responsivas;
- estados normal, hover, foco, activo, desactivado, carregamento, erro, sucesso e vazio;
- movimento reduzido respeitado com `prefers-reduced-motion`;
- componentes e listas carregados a partir do próprio servidor local.

### Páginas implementadas

Foram criadas 16 páginas:

```text
frontend/pages/
  index.html
  login.html
  register.html
  dashboard.html
  profile/
    profile.html
    edit-profile.html
  projects/
    projects.html
    project-details.html
    create-project.html
  opportunities/
    opportunities.html
    opportunity-details.html
    create-opportunity.html
    applications.html
  mentorship/
    mentors.html
    mentor-profile.html
  admin/
    admin-dashboard.html
```

### Dados fictícios

O ficheiro `frontend/assets/js/dados-demo.js` mantém os dados separados da apresentação:

- 6 estudantes;
- 3 empresas;
- 8 projectos;
- 6 oportunidades;
- 4 mentores;
- 4 candidaturas.

### Interacções

- validação visual de login, registo, perfil, projectos e oportunidades;
- mostrar e ocultar palavra-passe;
- submissões simuladas com estado de carregamento e confirmação;
- pesquisa e filtros de projectos, oportunidades e mentores;
- candidatura simulada com prevenção de repetição durante a sessão;
- acompanhamento de candidaturas do estudante;
- vista demonstrativa de candidatos da empresa;
- pedido simples de mentoria, sem chat;
- acções administrativas claramente marcadas como demonstração;
- menus públicos e privados adaptados ao telemóvel.

### Documentação de integração

- `docs/frontend-page-map.md`: inventário de páginas, fluxos, perfis, componentes, estados e rotas futuras;
- `docs/frontend-handoff.md`: contrato dos dados fictícios, acções, permissões, protecções e ordem de integração;
- `README.md`: estado e instruções actualizados para executar o front-end localmente.

## 3. Verificações executadas

### QA no navegador

As 16 páginas foram abertas através de um servidor HTTP local e verificadas em quatro dimensões:

| Contexto | Dimensão | Resultado |
|---|---:|---|
| Telemóvel | 390 × 844 | Aprovado |
| Tablet | 768 × 1024 | Aprovado |
| Portátil | 1024 × 768 | Aprovado |
| Ecrã largo | 1440 × 900 | Aprovado |

Resultados:

- 16 páginas carregadas sem falha dos componentes;
- nenhuma rolagem horizontal inesperada;
- nenhuma mensagem de erro ou aviso na consola;
- títulos e conteúdo principal presentes;
- menus público e autenticado funcionais em mobile;
- formulários de login e projecto testados com erro e sucesso;
- pesquisa vazia e reposição dos projectos verificadas;
- prevenção visual de candidatura repetida verificada após recarregar;
- tabs de candidaturas e vista da empresa verificadas;
- pedido de mentoria e mensagens de confirmação verificados;
- foco visível por teclado confirmado.

Durante o QA foram detectados e corrigidos:

1. transbordo horizontal causado pelos controlos invisíveis do tipo de utilizador no registo;
2. tabelas demasiado largas na página móvel de candidaturas, convertidas em blocos responsivos com rótulos.

O servidor local utilizado no teste foi encerrado depois da verificação.

### Verificações estáticas

| Verificação | Resultado |
|---|---|
| Sintaxe dos 8 ficheiros JavaScript | Válida |
| Ligações e recursos HTML locais | Válidos |
| Ligações Markdown locais | Válidas |
| Identificadores HTML duplicados | Nenhum |
| Labels sem campo correspondente | Nenhum |
| Blocos CSS | Equilibrados |
| Estilos ou scripts inline | Nenhum |
| `eval`, `new Function` ou `document.write` | Nenhum |
| Possíveis segredos ou credenciais | Nenhum |
| Espaços finais e erros do diff | Nenhum |

`innerHTML` é utilizado somente para carregar os fragmentos internos versionados de navegação, rodapé e modelos de cartões. Os dados fictícios são inseridos com `textContent` ou criação explícita de elementos.

## 4. Limites desta fase

O front-end não representa segurança real. Ainda não existem:

- autenticação ou sessão no servidor;
- base de dados MySQL;
- rotas Flask ou API;
- permissões efectivas por perfil ou propriedade;
- protecção CSRF no servidor;
- consultas parametrizadas;
- limites de pedidos;
- upload real de ficheiros;
- persistência de candidaturas ou pedidos de mentoria.

As protecções contra SQL Injection, DoS, CSRF, XSS e Code Injection estão especificadas nas regras e na documentação de integração. A aplicação real só será considerada protegida quando esses controlos forem aplicados e testados no back-end.

## 5. Estado Git

- `main`, `develop` e `feature/frontend` continuam a apontar para o marco aprovado `4e15f1f` enquanto as alterações não forem confirmadas;
- o front-end está no ramo correcto, `feature/frontend`;
- não foi criado commit do front-end;
- não foi feito merge em `develop`;
- não existe remoto configurado;
- não foi efectuado `push` nem qualquer publicação externa.

## 6. Decisões pendentes

Para completar a identidade institucional:

1. confirmar o logótipo oficial e as respectivas permissões;
2. seleccionar fotografias ou imagens finais;
3. confirmar a fonte e o conjunto de ícones locais;
4. substituir conteúdo institucional provisório.

Antes da publicação remota:

1. escolher o serviço e a conta ou organização proprietária;
2. confirmar o nome e a visibilidade do repositório;
3. escolher uma licença;
4. configurar o remoto;
5. rever o histórico antes do primeiro `push`.

## 7. Próximo passo sujeito a aprovação

Rever este front-end e decidir se o ponto de controlo está aprovado. Só depois de autorização explícita deverão ser executados:

1. criação do commit da funcionalidade no ramo `feature/frontend`;
2. integração em `develop` conforme `CONTRIBUTING.md`;
3. preparação do plano de autenticação e back-end;
4. configuração e publicação remota, apenas se for autorizada separadamente.
