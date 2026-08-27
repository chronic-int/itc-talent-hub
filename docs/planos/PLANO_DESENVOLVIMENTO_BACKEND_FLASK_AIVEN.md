# Plano de Desenvolvimento do Back-end Flask e Integração com Aiven MySQL

## Estado

**Plano aprovado e marco B0 implementado localmente em 26 de Agosto de 2026 no ramo `codex/backend-foundation`. Aguarda commit e Pull Request.**

Este plano inicia o back-end do ITC Talent Hub sem interromper a demonstração estática actualmente publicada. O objectivo é substituir gradualmente os dados e permissões simulados no navegador por uma API Flask, autenticação real e persistência MySQL, mantendo o front-end funcional durante toda a transição.

A execução do B0 criou apenas a fundação Flask, os testes e a documentação. Não foram criados serviços externos, credenciais, tabelas, esquemas SQL, migrações ou integração com a Vercel.

---

## 1. Resultado pretendido

No final do desenvolvimento do back-end, o sistema deverá possuir:

- API Flask organizada por módulos do domínio;
- autenticação real com palavra-passe protegida e sessão por cookie seguro;
- autorização no servidor por perfil e propriedade do recurso;
- base de dados MySQL com migrações versionadas;
- ligação TLS à Aiven através de variáveis de ambiente;
- validação consistente de entradas e respostas de erro seguras;
- protecção contra SQL Injection, CSRF, XSS, abuso de recursos e acesso indevido;
- testes automáticos de fluxo válido, erros, permissões e segurança;
- substituição gradual dos dados demonstrativos sem refazer a interface;
- ambientes separados para desenvolvimento, testes e demonstração.

O back-end será considerado profissional pela previsibilidade, segurança e facilidade de manutenção, não pela quantidade de bibliotecas ou camadas.

---

## 2. Situação actual

### Base disponível

- front-end estático em HTML, CSS e JavaScript;
- quatro perfis demonstrativos: Estudante, Empresa, Mentor e Administrador;
- contratos visuais para carregamento, vazio, erro e sucesso;
- páginas e fluxos de perfis, projectos, oportunidades, candidaturas, mentoria e administração;
- directórios `backend/` e `database/` preparados, mas ainda sem implementação;
- `.env.example` sem credenciais reais;
- regras de código, segurança, qualidade, design e Pull Request já documentadas.

### Limites actuais

- sessão e permissões existem apenas no navegador;
- dados demonstrativos podem ser alterados localmente, mas não são persistentes;
- não existe API, validação no servidor ou propriedade real dos recursos;
- a moderação e a auditoria não são fontes de confiança;
- o front-end publicado na Vercel não executa actualmente Flask;
- não existe ainda serviço Aiven criado ou credencial autorizada.

---

## 3. Arquitectura proposta

```text
Utilizador
   |
   v
Front-end estático na Vercel
   |
   | HTTPS /api/v1/*
   v
Serviço Flask
   |
   | SQL parametrizado + pool pequeno + TLS
   v
Aiven for MySQL
```

### Decisão recomendada para o navegador

Em demonstração publicada, preferir que o navegador contacte `/api/v1/*` no mesmo domínio do front-end e que a plataforma encaminhe esses pedidos para o serviço Flask. Isto simplifica cookies, CSRF e CORS.

Se o encaminhamento pelo mesmo domínio não for viável, usar um domínio próprio para a API e aplicar:

- lista CORS explícita, nunca `*` com credenciais;
- cookies `Secure`, `HttpOnly` e `SameSite` compatíveis com a arquitectura escolhida;
- origem do front-end configurada por ambiente;
- protecção CSRF em todas as operações autenticadas que alterem estado.

A escolha do alojamento do Flask é uma decisão separada. Este plano não autoriza contratar um serviço nem alterar a publicação Vercel.

---

## 4. Estrutura inicial do back-end

```text
backend/
  app.py                    # entrada local, sem regras de negócio
  aplicacao/
    __init__.py             # fábrica create_app
    configuracao.py         # ambientes e variáveis obrigatórias
    extensoes.py            # base de dados, migrações, CSRF e sessão
    erros.py                # respostas públicas normalizadas
    auth/
      rotas.py
      servico.py
      validadores.py
    perfis/
      rotas.py
      servico.py
      repositorio.py
      validadores.py
    projectos/
    oportunidades/
    candidaturas/
    mentoria/
    administracao/
    modelos/
    seguranca/
  migrations/
  tests/
database/
  seeds/
    demonstracao.sql        # apenas dados fictícios e idempotentes
```

Não criar todos os módulos vazios antecipadamente. Cada directório deverá surgir quando possuir uma responsabilidade real e testes associados.

### Responsabilidades

- **rotas:** recebem pedidos, aplicam autenticação e devolvem respostas;
- **validadores:** verificam tipo, formato, tamanho e campos permitidos;
- **serviços:** executam regras de negócio e autorização contextual;
- **repositórios:** isolam consultas e persistência;
- **modelos:** representam entidades e restrições persistentes;
- **configuração:** lê o ambiente e falha claramente quando falta uma variável obrigatória.

---

## 5. Tecnologias propostas

Confirmar versões compatíveis no momento da implementação e fixá-las num ficheiro reproduzível.

- Python numa versão suportada pelo alojamento escolhido;
- Flask com padrão de fábrica de aplicação;
- SQLAlchemy para consultas parametrizadas e transacções;
- Alembic ou Flask-Migrate para migrações;
- PyMySQL como controlador MySQL, compatível com a orientação oficial da Aiven;
- Werkzeug para hash e verificação de palavras-passe;
- protecção CSRF compatível com Flask;
- pytest para testes;
- ferramenta de análise estática e formatação escolhida pela equipa, sem duplicar responsabilidades.

Não introduzir JWT, Redis, filas, microsserviços ou contentores obrigatórios antes de existir uma necessidade do MVP.

---

## 6. Contrato da API

Usar o prefixo versionado:

```text
/api/v1
```

### Resposta com sucesso

```json
{
  "dados": {},
  "meta": {}
}
```

### Resposta com erro

```json
{
  "erro": {
    "codigo": "DADOS_INVALIDOS",
    "mensagem": "Revê os campos indicados.",
    "campos": {}
  }
}
```

### Regras

- códigos HTTP correctos e consistentes;
- datas em ISO 8601 com zona temporal definida;
- paginação com limite máximo;
- ordenação apenas através de campos permitidos;
- mensagens públicas sem SQL, stack trace, caminhos ou configuração;
- `id`, `perfil` e propriedade nunca aceites como autoridade apenas porque vieram do cliente;
- conteúdo do utilizador devolvido como dados, nunca como HTML confiável.

---

## 7. Rotas prioritárias

### Fundação e sessão

```text
GET    /api/v1/saude
GET    /api/v1/pronto
POST   /api/v1/auth/registo
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/sessao
```

### Perfis

```text
GET    /api/v1/perfis/me
PATCH  /api/v1/perfis/me
GET    /api/v1/perfis-publicos/<tipo>/<id>
```

### Projectos

```text
GET    /api/v1/projectos
GET    /api/v1/projectos/<id>
POST   /api/v1/projectos
PATCH  /api/v1/projectos/<id>
DELETE /api/v1/projectos/<id>
```

### Oportunidades e candidaturas

```text
GET    /api/v1/oportunidades
GET    /api/v1/oportunidades/<id>
POST   /api/v1/oportunidades
PATCH  /api/v1/oportunidades/<id>
DELETE /api/v1/oportunidades/<id>
POST   /api/v1/oportunidades/<id>/candidaturas
GET    /api/v1/candidaturas
PATCH  /api/v1/candidaturas/<id>/estado
```

### Mentoria

```text
GET    /api/v1/mentores
GET    /api/v1/mentores/<id>
POST   /api/v1/mentores/<id>/pedidos
GET    /api/v1/pedidos-mentoria
PATCH  /api/v1/pedidos-mentoria/<id>/estado
```

Administração, feed, apreciações e comentários só avançam depois de autenticação, perfis, projectos, oportunidades e candidaturas estarem integrados e estáveis.

---

## 8. Modelo de dados a fechar antes das migrações

### Entidades P0 do back-end

- `utilizadores`;
- `perfis_estudante`;
- `perfis_empresa`;
- `perfis_mentor`;
- `projectos`;
- `oportunidades`;
- `candidaturas`;
- `pedidos_mentoria`;
- `sessoes_utilizador`, se a sessão for persistida no servidor;
- `migracoes` geridas pela ferramenta escolhida.

### Restrições obrigatórias

- email normalizado e único;
- um perfil especializado por utilizador;
- papel limitado a valores aprovados;
- projecto pertencente a um Estudante;
- oportunidade pertencente a uma Empresa;
- par `oportunidade_id` e `estudante_id` único em candidaturas;
- pedido de mentoria sem duplicação activa para a mesma relação e objectivo;
- estados de candidatura e mentoria limitados;
- chaves estrangeiras e índices nas pesquisas reais;
- `created_at` e `updated_at` nas entidades mutáveis;
- política explícita de remoção, sem cascatas destrutivas acidentais.

### Decisões antes do primeiro esquema

1. nomes finais das tabelas em português ou inglês;
2. sessão assinada curta ou sessão persistida no servidor;
3. competências em tabelas normalizadas ou JSON controlado;
4. contactos públicos e privados por perfil;
5. remoção lógica ou física de projectos e oportunidades;
6. estados e transições permitidos;
7. retenção mínima de auditoria.

Estas decisões devem ser registadas em `docs/database-model.md` antes de criar a primeira migração.

---

## 9. Autenticação e autorização

### Autenticação

- hash de palavra-passe através de biblioteca reconhecida;
- nunca guardar ou registar a palavra-passe original;
- mensagem de login genérica;
- renovação da sessão depois do login;
- expiração configurável;
- logout que invalida a sessão activa;
- cookie `HttpOnly`, `Secure` em produção e `SameSite` adequado;
- limite de tentativas por origem e identidade normalizada;
- recuperação de palavra-passe fora do primeiro marco, salvo decisão contrária.

### Matriz de autorização

| Operação | Estudante | Empresa | Mentor | Administrador |
|---|---:|---:|---:|---:|
| Editar o próprio perfil | Sim | Sim | Sim | Sim |
| Criar projecto | Sim | Não | Não | Não |
| Editar projecto | Proprietário | Não | Não | Moderação futura |
| Criar oportunidade | Não | Sim | Não | Não |
| Editar oportunidade | Não | Empresa proprietária | Não | Moderação futura |
| Candidatar-se | Sim | Não | Não | Não |
| Ver candidatos | Não | Empresa da oportunidade | Não | Futuro, se aprovado |
| Alterar candidatura | Não | Empresa da oportunidade | Não | Não |
| Responder a pedido de mentoria | Não | Não | Mentor destinatário | Não |
| Moderar e consultar auditoria | Não | Não | Não | Sim |

Cada rota deverá testar perfil, propriedade e estado actual. A interface não será usada como barreira de segurança.

---

## 10. Aiven MySQL para desenvolvimento e demonstração

Em 26 de Agosto de 2026, a documentação oficial apresenta um plano MySQL gratuito sem limite temporal, destinado a aprendizagem, protótipos e pequenas demonstrações. O plano inclui um nó, 1 CPU, 1 GB de RAM e 1 GB de armazenamento.

### Limites a considerar

- nó único e sem alta disponibilidade;
- sem SLA de 99,99%;
- limite indicado de 76 ligações;
- sem escolha garantida de região ou fornecedor no plano gratuito;
- sem integrações ou *connection pooling* gerido;
- apenas um serviço gratuito MySQL por organização;
- possibilidade de suspensão por inactividade, com aviso;
- inadequado para tráfego de produção elevado.

### Regras para o projecto

- usar o plano gratuito apenas para desenvolvimento, testes e demonstração controlada;
- manter um pool pequeno na aplicação, começando com 3 a 5 ligações e pouca expansão;
- configurar `pool_pre_ping`, reciclagem e timeouts;
- exigir TLS e validar o certificado CA quando o cliente escolhido o permitir;
- criar um utilizador próprio da aplicação com permissões mínimas;
- não usar `avnadmin` como identidade permanente da aplicação;
- guardar host, porta, base, utilizador, palavra-passe e caminho do CA apenas no ambiente;
- nunca colocar a URI de ligação em logs, documentação, testes ou front-end;
- manter *seeds* fictícios separados das migrações;
- possuir exportação recuperável antes de qualquer demonstração importante;
- definir um critério de migração para plano pago ou outro serviço se os limites forem atingidos.

### Fontes oficiais consultadas

- [Aiven for MySQL — plano gratuito](https://aiven.io/docs/products/mysql/concepts/mysql-free-tier)
- [Preços e capacidades de Aiven for MySQL](https://aiven.io/pricing/mysql)
- [Ligação Python a Aiven for MySQL](https://aiven.io/docs/products/mysql/howto/connect-with-python)
- [Ligação com certificado CA no MySQL Workbench](https://aiven.io/docs/products/mysql/howto/connect-from-mysql-workbench)

As condições devem ser reconfirmadas antes de criar o serviço, porque podem mudar.

---

## 11. Configuração prevista

Actualizar `.env.example` apenas quando a fundação for implementada, sem valores reais:

```dotenv
APP_ENV=development
SECRET_KEY=replace-with-random-value
FRONTEND_ORIGIN=http://127.0.0.1:8765

DB_HOST=replace-with-host
DB_PORT=3306
DB_NAME=itc_talent_hub
DB_USER=itc_app
DB_PASSWORD=replace-with-password
DB_CA_CERT_PATH=replace-with-absolute-path
DB_POOL_SIZE=5
DB_POOL_MAX_OVERFLOW=2

SESSION_COOKIE_SECURE=0
SESSION_LIFETIME_MINUTES=120
MAX_CONTENT_LENGTH_MB=5
```

Produção deverá falhar no arranque se faltar um segredo ou configuração obrigatória. Não usar valores inseguros como alternativa silenciosa.

---

## 12. Fases de implementação

### B0 — Decisões e fundação

- [x] fechar decisões do modelo de dados;
- [x] aprovar o modelo de mesma origem e os requisitos do alojamento Flask; a escolha do fornecedor continua sujeita a autorização externa;
- [x] criar fábrica Flask, configuração por ambiente e tratamento de erros;
- [x] configurar testes, qualidade e endpoint `/saude`;
- [x] preparar a ligação MySQL local sem Aiven obrigatória;
- [x] inicializar Flask-Migrate sem gerar migrações antes do B1.

**Saída:** aplicação arranca localmente, testes passam e nenhuma credencial é necessária no repositório.

**Resultado:** concluído localmente. `/api/v1/saude` responde independentemente da base de dados e `/api/v1/pronto` devolve um estado seguro quando a dependência está indisponível.

### B1 — Base de dados e autenticação

- criar tabelas de utilizadores, perfis mínimos e sessão escolhida;
- implementar registo, login, sessão actual e logout;
- aplicar hash, CSRF, cookies e limites de tentativas;
- testar login inválido, sessão expirada e perfil indevido;
- integrar inicialmente uma base local de testes descartável.

**Saída:** sessão real e autorização mínima no servidor.

**Resultado em 27 de Agosto de 2026:** concluído no ramo `codex/backend-database`. As revisões `fbcb20d67bdd` e `95f677cb87f3` estão aplicadas ao Aiven; registo, login, sessão actual, troca de palavra-passe e logout possuem testes positivos e negativos. O commit, o Pull Request e a Preview continuam pendentes de autorização e configuração externa.

### B2 — Perfis

- consultar e editar o perfil autenticado;
- expor apenas campos públicos aprovados;
- validar ligações e tamanhos de texto;
- integrar um perfil de cada tipo no front-end;
- manter alternativa demonstrativa atrás de configuração temporária.

**Saída:** quatro perfis lidos da API, sem confiar no navegador.

### B3 — Projectos

- migração, modelo, listagem e detalhe;
- criação, edição e remoção pelo proprietário;
- paginação, pesquisa permitida e validação de URLs;
- testes de propriedade e XSS;
- troca gradual de `dados-demo.js` pela API.

**Saída:** fluxo completo do Estudante para projectos.

### B4 — Oportunidades e candidaturas

- CRUD de oportunidades pela Empresa proprietária;
- candidatura por Estudante;
- restrição única contra duplicação;
- listas próprias de Estudante e Empresa;
- transições de estado permitidas;
- testes concorrentes e de acesso indevido.

**Saída:** principal fluxo profissional do MVP integrado.

### B5 — Mentoria

- directório e perfil de Mentor;
- pedido simples, sem chat;
- aceitação e recusa pelo Mentor destinatário;
- disponibilidade e duplicação controladas;
- integração das vistas existentes.

**Saída:** fluxo principal do MVP concluído no servidor.

### B6 — Administração, auditoria e estabilização

- administração apenas depois dos fluxos principais;
- registos de auditoria imutáveis pela interface;
- moderação com motivo obrigatório;
- limites e métricas operacionais;
- testes de segurança completos;
- integração Aiven e ensaio de recuperação;
- revisão da pré-visualização antes do merge.

**Saída:** marco de back-end demonstrável e preparado para publicação controlada.

---

## 13. Estratégia de integração com o front-end

Para cada módulo:

1. criar o contrato e testes da API;
2. implementar o endpoint e a autorização;
3. criar um serviço JavaScript pequeno para consumir a API;
4. manter carregamento, vazio, erro e nova tentativa já existentes;
5. trocar apenas a fonte do módulo integrado;
6. remover os dados fictícios desse módulo depois dos testes;
7. manter uma demonstração separada ou *seed* para apresentações;
8. não misturar numa única alteração autenticação, todos os módulos e publicação.

O navegador nunca deverá receber credenciais da base de dados ou comunicar directamente com a Aiven.

---

## 14. Testes mínimos

### Unitários

- validações de email, papéis, estados e tamanhos;
- regras de propriedade;
- transições de candidaturas e mentoria;
- normalização e respostas de erro.

### Integração

- migrações numa base descartável;
- consultas parametrizadas;
- transacções e restrições únicas;
- registo, login, logout e expiração;
- CRUD autorizado por perfil;
- paginação e filtros permitidos.

### Segurança

- SQL Injection em login, pesquisa, filtros e IDs;
- XSS armazenado e reflectido;
- pedido sem CSRF e com token inválido;
- acesso a recurso de outro utilizador;
- candidatura e pedido de mentoria duplicados;
- excesso de tentativas no login;
- carga demasiado grande;
- erro interno sem detalhes públicos;
- CORS recusado para origem não autorizada.

### Fluxo completo

```text
Registo -> Login -> Perfil -> Projecto -> Oportunidade
        -> Candidatura -> Consulta pela Empresa -> Mentoria -> Logout
```

---

## 15. Critérios de aceitação do primeiro marco

- [ ] decisões do modelo de dados aprovadas;
- [ ] aplicação Flask arranca através da fábrica;
- [ ] configuração separa desenvolvimento, testes e produção;
- [ ] `/api/v1/saude` responde sem depender da base de dados;
- [ ] `/api/v1/pronto` confirma dependências sem expor detalhes;
- [ ] primeira migração pode avançar e recuar numa base descartável;
- [ ] registo, login, sessão actual e logout funcionam;
- [ ] palavra-passe nunca é guardada ou registada em texto simples;
- [ ] cookies e CSRF estão configurados;
- [ ] perfil e propriedade são validados no servidor;
- [ ] testes negativos de segurança passam;
- [ ] não existem segredos no Git;
- [ ] `git diff --check` e verificações de Python passam;
- [ ] documentação e `.env.example` estão actualizados;
- [ ] Pull Request e pré-visualização são revistos antes do merge.

---

## 16. Estratégia Git e Pull Requests

- nunca desenvolver directamente em `main`;
- usar um ramo por marco, por exemplo `codex/backend-foundation`, `codex/backend-auth` e `codex/backend-projects` para trabalho automatizado;
- colaboradores podem usar a convenção `feature/*` definida em `CONTRIBUTING.md`;
- abrir Pull Request pequeno e verificável por módulo;
- exigir revisão de segurança em autenticação, autorização, migrações e uploads;
- não misturar credenciais, criação do serviço Aiven e código funcional no mesmo commit;
- integrar apenas com testes aprovados e documentação coerente;
- manter o P1 do front-end num ramo e Pull Request independentes.

---

## 17. Pontos de decisão antes de implementar

1. aprovar Flask + SQLAlchemy + MySQL como arquitectura;
2. aprovar nomes das tabelas e enumerações;
3. escolher sessão assinada ou persistida no servidor;
4. decidir como `/api` será encaminhado da Vercel para Flask;
5. escolher o alojamento do serviço Flask;
6. confirmar se a Aiven gratuita será apenas desenvolvimento/demonstração;
7. definir quem pode ver contactos profissionais;
8. decidir se uploads entram no primeiro marco ou ficam adiados;
9. aprovar B0 antes de criar dependências, migrações ou serviços externos.

O início recomendado é **B0 — Decisões e fundação**. A criação da Aiven só deverá ocorrer depois de a aplicação funcionar com uma base local de testes e de existir autorização específica para criar o serviço e guardar as credenciais no ambiente correcto.
