# Modelo de Dados Previsto

## Estado

As decisões estruturais do marco B0 foram fechadas em 26 de Agosto de 2026. Este documento continua conceptual: ainda não existe esquema SQL nem migração. A primeira migração será criada no B1 e deverá corresponder a estas decisões, poder avançar e recuar numa base descartável e receber revisão em Pull Request.

## Convenções aprovadas

- tabelas, colunas, restrições e conceitos de domínio em português, sem acentos, no formato `snake_case`;
- identificadores internos numéricos, sem confiar no seu carácter previsível para autorizar acesso;
- datas em UTC, através de `criado_em`, `actualizado_em` e, quando aplicável, `eliminado_em`;
- texto em `utf8mb4`;
- estados guardados como valores curtos validados no serviço e por restrições da base de dados;
- chaves estrangeiras, índices e unicidade definidos na migração, sem cascatas destrutivas implícitas;
- palavras-passe guardadas apenas como `palavra_passe_hash` produzido por uma biblioteca reconhecida.

## Entidades do primeiro núcleo

### `utilizadores`

Campos previstos:

- `id`;
- `nome`;
- `email_normalizado`;
- `palavra_passe_hash`;
- `papel`;
- `estado`;
- `criado_em`;
- `actualizado_em`.

Valores de `papel`: `estudante`, `empresa`, `mentor` e `administrador`.

Valores iniciais de `estado`: `activo`, `suspenso` e `banido`. A interface não poderá eliminar fisicamente um utilizador; uma futura anonimização será uma operação administrativa separada e auditada.

### `perfis_estudante`

- `id`;
- `utilizador_id`;
- `curso`;
- `ano`;
- `biografia`;
- `contacto_profissional`;
- `contacto_publico`;
- `github_url`;
- `portfolio_url`;
- `imagem_perfil`;
- `criado_em`;
- `actualizado_em`.

### `perfis_empresa`

- `id`;
- `utilizador_id`;
- `nome_empresa`;
- `descricao`;
- `contacto_profissional`;
- `contacto_publico`;
- `website_url`;
- `criado_em`;
- `actualizado_em`.

### `perfis_mentor`

- `id`;
- `utilizador_id`;
- `area`;
- `experiencia`;
- `biografia`;
- `disponibilidade`;
- `contacto_profissional`;
- `contacto_publico`;
- `criado_em`;
- `actualizado_em`.

### `competencias` e associações

As competências serão normalizadas em `competencias`. As relações muitos-para-muitos usarão tabelas como `estudantes_competencias`, `mentores_competencias` e `projectos_competencias`, introduzidas apenas quando o respectivo módulo for implementado. Não serão guardadas listas livres ou JSON sem validação nas entidades principais.

### `projectos`

- `id`;
- `estudante_id`;
- `titulo`;
- `descricao`;
- `repositorio_url`;
- `demonstracao_url`;
- `imagem`;
- `estado`;
- `criado_em`;
- `actualizado_em`;
- `eliminado_em`.

Valores iniciais de `estado`: `rascunho`, `publicado` e `arquivado`.

### `oportunidades`

- `id`;
- `empresa_id`;
- `titulo`;
- `descricao`;
- `tipo`;
- `requisitos`;
- `prazo`;
- `estado`;
- `criado_em`;
- `actualizado_em`;
- `eliminado_em`.

Valores iniciais de `estado`: `rascunho`, `publicada`, `encerrada` e `arquivada`.

### `candidaturas`

- `id`;
- `oportunidade_id`;
- `estudante_id`;
- `mensagem`;
- `estado`;
- `criado_em`;
- `actualizado_em`.

Valores de `estado`: `submetida`, `em_analise`, `aceite`, `recusada` e `retirada`. O par `oportunidade_id` e `estudante_id` será único.

### `pedidos_mentoria`

- `id`;
- `mentor_id`;
- `estudante_id`;
- `objectivo`;
- `estado`;
- `criado_em`;
- `actualizado_em`.

Valores de `estado`: `pendente`, `aceite`, `recusado`, `cancelado` e `concluido`. Não poderá existir mais de um pedido activo para o mesmo mentor, estudante e objectivo normalizado.

### `sessoes_utilizador`

A autenticação usará uma sessão persistida no servidor. O navegador receberá apenas um identificador opaco, aleatório e protegido por cookie. A tabela guardará o hash desse identificador, o utilizador, criação, expiração, revogação e os metadados mínimos necessários para segurança. O logout e a suspensão de uma conta deverão invalidar sessões no servidor.

### `registos_auditoria`

Os eventos administrativos e de segurança serão acrescentados, nunca editados pela interface. A retenção mínima será de 180 dias no ambiente de demonstração, sujeita a arquivo ou remoção controlada por uma rotina futura. Não serão registadas palavras-passe, identificadores de sessão, contactos privados ou corpos completos de pedidos.

## Relações previstas

```text
utilizadores 1---1 perfis_estudante 1---N projectos
utilizadores 1---1 perfis_empresa   1---N oportunidades
utilizadores 1---1 perfis_mentor
perfis_estudante 1---N candidaturas N---1 oportunidades
perfis_estudante 1---N pedidos_mentoria N---1 perfis_mentor
utilizadores 1---N sessoes_utilizador
```

## Privacidade, remoção e ficheiros

- contactos profissionais são privados por omissão e apenas aparecem publicamente quando `contacto_publico` estiver activo;
- a API selecciona explicitamente os campos públicos e nunca devolve o modelo persistente completo;
- projectos e oportunidades usam remoção lógica; operações administrativas não apagam conteúdo relacionado em cascata;
- limites, tipos e armazenamento de imagens ficam adiados até existir armazenamento de objectos aprovado; a base de dados guardará apenas referências;
- dados de demonstração serão fictícios, mínimos e criados por uma rotina idempotente separada.

## Decisões que pertencem ao B1

O B1 ainda terá de transformar este modelo em tipos, comprimentos, índices, restrições e transições exactas. Qualquer alteração conceptual exige actualizar primeiro este documento e obter revisão, antes de gerar uma nova migração.
