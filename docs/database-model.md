# Modelo de Dados Previsto

## Estado

Este documento descreve o modelo conceptual previsto. Ainda não existe um esquema SQL implementado e as decisões indicadas como pendentes deverão ser confirmadas antes da criação de `database/schema.sql`.

## Entidades principais

### `users`

Campos previstos:

- `id`;
- `nome`;
- `email`;
- `password_hash`;
- `role`;
- `created_at`.

Responsabilidade: identidade, autenticação e tipo de acesso comum a todos os utilizadores.

### `student_profiles`

Campos previstos:

- `id`;
- `user_id`;
- `curso`;
- `ano`;
- `bio`;
- `skills`;
- `contacto`;
- `github_url`;
- `portfolio_url`;
- `profile_image`.

### `company_profiles`

Campos previstos:

- `id`;
- `user_id`;
- `nome_empresa`;
- `descricao`;
- `contacto`;
- `website`.

### `mentor_profiles`

Campos previstos:

- `id`;
- `user_id`;
- `area`;
- `experiencia`;
- `skills`;
- `bio`;
- `disponibilidade`;
- `contacto`.

### `projects`

Campos previstos:

- `id`;
- `student_id`;
- `titulo`;
- `descricao`;
- `tecnologias`;
- `repository_url`;
- `demo_url`;
- `imagem`;
- `created_at`.

### `opportunities`

Campos previstos:

- `id`;
- `company_id`;
- `titulo`;
- `descricao`;
- `tipo`;
- `requisitos`;
- `prazo`;
- `created_at`.

### `applications`

Campos previstos:

- `id`;
- `opportunity_id`;
- `student_id`;
- `mensagem`;
- `status`;
- `created_at`.

## Relações previstas

```text
users 1---1 student_profiles 1---N projects
users 1---1 company_profiles 1---N opportunities
users 1---1 mentor_profiles
student_profiles 1---N applications N---1 opportunities
```

## Regras mínimas previstas

- `users.email` deve ser único;
- cada perfil especializado deve pertencer a um único utilizador;
- cada projecto deve pertencer a um estudante;
- cada oportunidade deve pertencer a uma empresa;
- o par `opportunity_id` e `student_id` deve ser único em `applications`;
- as chaves estrangeiras devem impedir referências inválidas;
- palavras-passe nunca devem ser guardadas em texto simples;
- as consultas da aplicação devem ser parametrizadas.

## Decisões pendentes

- formato e valores permitidos para `role`;
- formato e estados permitidos para candidaturas;
- armazenamento de competências como texto ou através de tabelas normalizadas;
- política de remoção para utilizadores e conteúdo relacionado;
- regras de visibilidade de contactos;
- limites e formatos de imagens;
- campos `updated_at` e outros elementos de auditoria;
- convenção final dos nomes em português ou inglês na base de dados.
