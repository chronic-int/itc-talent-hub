# Modelo de Dados Previsto

## Estado

As decisões estruturais do marco B0 foram fechadas em 26 de Agosto de 2026. O marco B1 transformou esse modelo conceptual no primeiro esquema relacional através da revisão `fbcb20d67bdd`. O endurecimento da autenticação acrescentou a revisão incremental `95f677cb87f3`. As duas revisões foram validadas em avanço e recuo numa base descartável e encontram-se aplicadas ao Aiven de desenvolvimento. O código continua sujeito a commit e Pull Request antes de integrar `main`.

## Convenções aprovadas

- tabelas, colunas, restrições e conceitos de domínio em português, sem acentos, no formato `snake_case`;
- identificadores internos numéricos, sem confiar no seu carácter previsível para autorizar acesso;
- datas em UTC, através de `criado_em`, `actualizado_em` e, quando aplicável, `eliminado_em`;
- texto em `utf8mb4`;
- estados guardados como valores curtos validados no serviço e por restrições da base de dados;
- chaves estrangeiras, índices e unicidade definidos na migração, sem cascatas destrutivas implícitas;
- palavras-passe guardadas apenas como `palavra_passe_hash` produzido por uma biblioteca reconhecida.

## Tipos e limites do B1

- identificadores: `BIGINT` positivos com incremento automático;
- nomes, títulos e áreas: até 160 caracteres;
- correio electrónico normalizado: até 254 caracteres e único;
- URL: até 500 caracteres;
- referências de imagem: até 500 caracteres;
- contactos profissionais: até 160 caracteres;
- descrições, biografias, requisitos, mensagens e objectivos: `TEXT`;
- datas: instantes UTC, com valores de criação e actualização também definidos no servidor;
- valores monetários e ficheiros binários não pertencem à primeira migração;
- todas as chaves estrangeiras recebem índice explícito e usam `RESTRICT`, sem remoções destrutivas implícitas;
- enumerações são representadas por texto limitado e por restrições `CHECK`, para manter os valores independentes da implementação Python.

## Entidades do primeiro núcleo

### `utilizadores`

Campos previstos:

- `id`;
- `nome`;
- `email_normalizado`;
- `palavra_passe_hash`;
- `papel`;
- `estado`;
- `exigir_troca_palavra_passe`;
- `termos_aceites_em`;
- `criado_em`;
- `actualizado_em`.

Valores de `papel`: `estudante`, `empresa`, `mentor` e `administrador`.

Valores iniciais de `estado`: `activo`, `suspenso` e `banido`. A interface não poderá eliminar fisicamente um utilizador; uma futura anonimização será uma operação administrativa separada e auditada.

O administrador inicial recebe `exigir_troca_palavra_passe = true`; a autenticação impede operações normais até a palavra-passe temporária ser substituída. As contas criadas pelo registo público guardam o instante UTC de aceitação dos termos aplicáveis ao ambiente de desenvolvimento.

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

Valores de `tipo`: `estagio`, `primeiro_emprego`, `projecto` e `programa`, alinhados com os quatro tipos já apresentados no protótipo.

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
- `objectivo_normalizado`;
- `estado`;
- `criado_em`;
- `actualizado_em`.

Valores de `estado`: `pendente`, `aceite`, `recusado`, `cancelado` e `concluido`. O campo `objectivo_normalizado` é calculado no serviço, não é apresentado publicamente e participa numa restrição única com mentor e estudante. No B1, esta regra impede pedidos históricos duplicados; a flexibilização para permitir repetição depois de concluído exigirá uma migração própria.

### `sessoes_utilizador`

A autenticação usará uma sessão persistida no servidor. O navegador receberá apenas um identificador opaco, aleatório e protegido por cookie. A tabela guardará o hash desse identificador, o utilizador, criação, expiração, revogação e os metadados mínimos necessários para segurança. O logout e a suspensão de uma conta deverão invalidar sessões no servidor.

Cada sessão guarda também `csrf_hash`. O token CSRF correspondente é aleatório, roda com a sessão e é validado através do cabeçalho `X-CSRF-Token` e do cookie de dupla submissão nas operações autenticadas que alteram estado.

### `limites_autenticacao`

O limite de tentativas não depende da memória do processo, porque o back-end poderá executar em Functions sem afinidade. A tabela guarda apenas uma chave HMAC não reversível, contagem, início da janela, bloqueio e actualização. Não guarda email nem endereço IP em texto simples. O registo é removido depois de um login válido ou depois de a janela expirar.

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

## Decisões fechadas no B1

- a associação entre cada utilizador e o perfil correspondente é única;
- o nome normalizado de uma competência é único;
- uma candidatura é única por oportunidade e estudante;
- referências apagadas logicamente continuam a preservar relações e histórico;
- o hash da sessão é único e o identificador opaco nunca é persistido;
- os registos de auditoria não possuem actualização nem remoção através dos modelos da aplicação;
- a sessão expira ao fim de 120 minutos e o login bloqueia durante 15 minutos depois de cinco falhas na janela de 15 minutos;
- qualquer alteração conceptual posterior deverá actualizar este documento antes de gerar uma nova migração.
