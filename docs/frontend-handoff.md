# Preparação do Front-end para Integração

## Estado e princípio de integração

O front-end actual é uma demonstração navegável com autenticação, sessão, permissões e moderação simuladas no cliente, sem API ou persistência confiável. A futura integração deve substituir uma fonte de dados de cada vez, mantendo a estrutura visual e os estados já definidos.

Não se deve confiar em identificadores, filtros, permissões ou validações executados no navegador. O servidor Flask deverá validar, autorizar, limitar e escapar todos os dados segundo `docs/rules/SECURITY.md`.

## Contrato dos dados fictícios

O ficheiro `frontend/assets/js/dados-demo.js` contém:

- `estudanteActual`: identidade, formação, biografia, competências e ligações;
- `estudantes`: seis perfis resumidos;
- `empresas`: três organizações resumidas;
- `projectos`: oito projectos com autor, tecnologias e ligações;
- `oportunidades`: seis oportunidades com empresa, requisitos e prazo;
- `mentores`: quatro mentores com experiência e disponibilidade;
- `candidaturas`: quatro candidaturas com oportunidade e estado.
- `contasDemo`: quatro identidades demonstrativas por perfil;
- `empresaActual` e `mentorActual`: resumos dos contextos autenticados;
- `publicacoes`: conteúdo profissional fictício do feed;
- `perfisPublicos`: lista explícita de campos públicos por estudante, empresa, mentor e instituição;
- `contasSinalizadas`: contas fictícias para testar moderação de acesso;
- `logsAuditoria`: histórico inicial sem credenciais ou dados privados.

Os objectos são demonstrativos, não contêm dados privados e devem ser retirados quando as respectivas rotas estiverem integradas.

## Matriz de integração

| Módulo | Entrada futura | Acções do navegador | Sucesso | Erro | Permissão esperada |
|---|---|---|---|---|---|
| Autenticação | Sessão e perfil mínimo | Login, registo e logout | Redireccionar ao dashboard | Mensagem genérica sem revelar contas | Público; sessão criada no servidor |
| Perfil | Utilizador e competências | Consultar e editar | Actualizar perfil e mensagem | Erros por campo | Próprio utilizador; leitura conforme política |
| Projectos | Lista ou projecto por `id` | Pesquisar, consultar e publicar | Abrir projecto criado | Validação e erro de serviço | Publicação pelo estudante; edição pelo proprietário |
| Oportunidades | Lista ou oportunidade por `id` | Filtrar, consultar e publicar | Abrir oportunidade criada | Validação e erro de serviço | Publicação e edição pela empresa responsável |
| Candidaturas | Lista por estudante ou empresa | Candidatar e mudar estado | Confirmar e actualizar lista | Duplicado, prazo ou acesso negado | Estudante candidata; empresa responsável consulta e actualiza |
| Mentoria | Lista ou mentor por `id` | Filtrar e pedir mentoria | Confirmar interesse | Indisponível ou pedido existente | Utilizador autenticado; sem chat |
| Administração | Métricas e fila de moderação | Rever e moderar | Actualizar fila | Conflito ou acesso negado | Apenas administrador |
| Feed | Publicações e ligações relacionadas | Publicar, apreciar, comentar e guardar | Actualizar o fluxo | Conteúdo inválido ou indisponível | Quatro perfis autenticados |
| Perfil público | Perfil e contribuições por `tipo` e `id` | Consultar e apreciar | Actualizar a contagem | Perfil indisponível ou acesso inválido | Leitura pública; apreciação autenticada; sem edição |
| Contas sinalizadas | Estado de acesso e motivo | Suspender, banir e reactivar | Registar decisão | Conflito ou motivo insuficiente | Apenas administrador |
| Auditoria | Histórico cronológico | Consultar e filtrar | Apresentar registos | Acesso negado | Apenas administrador; sem edição |

## Rotas propostas

```text
GET  /api/perfil/<id>
PUT  /api/perfil

GET  /api/projectos
GET  /api/projectos/<id>
POST /api/projectos

GET  /api/oportunidades
GET  /api/oportunidades/<id>
POST /api/oportunidades

GET  /api/candidaturas
POST /api/oportunidades/<id>/candidaturas
PATCH /api/candidaturas/<id>/estado

GET  /api/mentores
GET  /api/mentores/<id>
POST /api/mentores/<id>/pedidos

GET   /api/feed
POST  /api/feed/publicacoes
POST  /api/feed/publicacoes/<id>/apreciacoes
POST  /api/feed/publicacoes/<id>/comentarios

GET    /api/perfis-publicos/<tipo>/<id>
POST   /api/perfis-publicos/<tipo>/<id>/apreciacoes
DELETE /api/perfis-publicos/<tipo>/<id>/apreciacoes

GET   /api/admin/moderacao
PATCH /api/admin/conteudos/<id>/estado
GET   /api/admin/contas-sinalizadas
PATCH /api/admin/contas/<id>/estado-acesso
GET   /api/admin/auditoria
```

Os nomes finais podem ser adaptados às convenções do back-end, mas as respostas devem manter os campos de domínio em português sempre que a equipa assim definir no contrato da API.

## Formulários e protecções futuras

Todos os formulários actuais usam `preventDefault()` e simulam a conclusão. Durante a integração:

1. adicionar token CSRF gerado e validado pelo servidor;
2. validar tipo, tamanho, formato e enumerações no servidor;
3. utilizar consultas parametrizadas para MySQL;
4. devolver erros previsíveis sem detalhes internos;
5. aplicar limites de pedidos nas rotas de autenticação, pesquisa, publicação e candidatura;
6. escapar a saída e manter `textContent` para conteúdo dinâmico;
7. validar protocolos e destinos de ligações externas;
8. aplicar autorização por perfil e por propriedade do recurso.

## Reutilização de componentes

`main.js` carrega apenas fragmentos internos versionados. `area-autenticada.js` reutiliza o `<main>` de páginas internas do próprio repositório e substitui apenas o conteúdo central do painel. O uso de `innerHTML` fica limitado a esta marcação versionada; nomes, comentários, biografias e restantes dados do domínio são inseridos com `textContent` e criação explícita de elementos.

Ao migrar para Flask, existem duas opções seguras:

- servir os fragmentos actuais como ficheiros estáticos; ou
- converter navbar, sidebar, rodapé e cartões em macros ou inclusões Jinja.

Não se deve introduzir conteúdo de utilizadores através de `innerHTML` nem misturar respostas HTML arbitrárias com os modelos dos cartões.

## Ordem recomendada

1. autenticação e sessão;
2. perfil do utilizador actual;
3. listagem e detalhe de projectos;
4. criação de projectos;
5. listagem e detalhe de oportunidades;
6. criação de oportunidades;
7. candidatura e prevenção de duplicados no servidor;
8. vistas de estudante e empresa;
9. directório de mentores e pedidos;
10. feed e interacções simples;
11. moderação de conteúdo e contas sinalizadas;
12. auditoria gerada e protegida no servidor.

Após cada módulo, testar sucesso, erro, vazio, acesso negado e dados fora dos limites antes de remover os respectivos dados fictícios.

## Execução local actual

A partir da pasta `frontend`, iniciar um servidor estático:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Depois, abrir `http://127.0.0.1:8765/pages/index.html`. Não existe instalação de dependências para o front-end actual.
