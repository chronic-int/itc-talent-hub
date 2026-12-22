# Modelo de Dados Conceptual Futuro

## Estado e limites

Este documento descreve um modelo conceptual para a futura integração com PHP e MySQL. Não existe esquema SQL nem persistência definitiva implementados. A presente actualização documental não cria nem altera uma base de dados.

O modelo deve apoiar os perfis e funcionalidades actuais do ITC Talent Hub. Os nomes de tabelas e campos abaixo são propostas conceptuais; a aprovação de um esquema SQL requer uma decisão e uma etapa próprias.

## Perfis e acesso

Os únicos papéis autenticados previstos são:

- `TALENTO`;
- `EMPRESA`;
- `ADMINISTRADOR`.

Visitante é uma pessoa sem sessão autenticada, não uma conta ou valor de `role`. Não existem papéis `MENTOR`, `AUDITOR`, `SUPER_ADMIN` ou `ADMIN_OPERACIONAL`.

## Entidades conceptuais

### `users`

Identidade e autenticação comuns:

- `id`;
- `nome`;
- `email`;
- `password_hash`;
- `role` — um dos três papéis oficiais;
- `created_at`.

### `talent_profiles`

Perfil e portfólio de uma pessoa TALENTO, incluindo estudantes finalistas e antigos alunos:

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

Perfil de uma EMPRESA:

- `id`;
- `user_id`;
- `nome_empresa`;
- `descricao`;
- `contacto`;
- `website`.

### `projects`

Projectos publicados por TALENTO:

- `id`;
- `talent_id`;
- `titulo` (único por talento);
- `resumo`;
- `descricao`;
- `area`;
- `tecnologias`;
- `repository_url` (só `https://`);
- `demo_url`;
- `capa` (imagem opcional; na demonstração fica reduzida no navegador e guardada como data URL);
- `created_at`.

### `opportunities`

Oportunidades publicadas por EMPRESA:

- `id`;
- `company_id`;
- `titulo`;
- `descricao`;
- `tipo`;
- `requisitos`;
- `prazo`;
- `created_at`.

### `applications`

Candidaturas de TALENTO a oportunidades:

- `id`;
- `opportunity_id`;
- `talent_id`;
- `mensagem`;
- `status`;
- `created_at`.

### Entidades que a demonstração já usa

A demonstração do front-end guarda estas colecções no navegador. Ficam aqui como proposta para o esquema:

- `posts` (publicações): `id`, `author_type`, `author_id`, `tipo` (Projecto, Conquista, Pergunta, Evento, Vaga), `texto`, `project_id`, `opportunity_id`, dados de sondagem e de evento, `estado_moderacao`, `created_at`;
- `post_likes`, `post_saves`, `poll_votes`, `event_participants`: ligação N–N entre utilizador e publicação;
- `comments`: `id`, `post_id`, `author_id`, `texto`, `created_at`;
- `opportunity_documents`: documentos pedidos por uma vaga (o CV é sempre pedido);
- `application_documents`: `application_id`, `nome`, `ficheiro`, `tipo`, `anexado_em`. O ficheiro vai para armazenamento privado no servidor, com tipo e tamanho limitados;
- `applications` ganha `projecto_id` (projecto destacado) e `nota_privada`, visível só à empresa dona da vaga;
- retirar uma candidatura (só o talento, antes da Resposta) apaga a linha de `applications` e os `application_documents` ligados; a retirada fica em `audit_logs` e a empresa recebe uma notificação;
- `saved_talents`: `company_id`, `talent_id`;
- `reports` (denúncias): `id`, `post_id` ou alvo, `reporter_id`, `motivo`, `estado`;
- `sessions`: `id`, `user_id`, `origem`, `iniciada_em`, `suspeita`;
- `audit_logs`: `id`, `actor`, `categoria`, `accao`, `alvo`, `motivo`, `estado_anterior`, `estado_novo`, `created_at`. Só se acrescentam linhas; nunca se alteram nem apagam.

O papel ADMINISTRADOR dá acesso às funções administrativas do âmbito actual. Não está decidido se o modelo futuro precisará de uma entidade de perfil administrativo própria. A representação persistente da auditoria também fica pendente do desenho do esquema.

## Relações conceptuais

```text
users 1---1 talent_profiles 1---N projects
users 1---1 company_profiles 1---N opportunities
talent_profiles 1---N applications N---1 opportunities
```

## Regras a validar no desenho futuro

- `users.email` deve ser único;
- cada perfil especializado deve pertencer a um único utilizador com o papel correspondente;
- cada projecto deve pertencer a TALENTO;
- cada oportunidade deve pertencer a EMPRESA;
- o par `opportunity_id` e `talent_id` deve ser único em `applications`;
- as chaves estrangeiras devem impedir referências inválidas;
- palavras-passe nunca devem ser guardadas em texto simples;
- as consultas da aplicação devem ser parametrizadas;
- a autorização deve ser aplicada no servidor PHP, não apenas na interface.

## Decisões pendentes antes de criar o esquema

- nomes físicos finais das tabelas e campos;
- formato e estados permitidos para candidaturas;
- armazenamento de competências;
- política de remoção de utilizadores e conteúdo;
- regras de visibilidade de contactos;
- limites e formatos de imagens;
- campos de actualização e auditoria persistente.

## Nota histórica

A proposta anterior usava `student_profiles`, `student_id` e `mentor_profiles`. A terminologia conceptual de estudante foi alinhada com TALENTO; a entidade de mentor foi excluída por não pertencer ao âmbito actual. Nenhuma tabela existente foi alterada ou removida por esta documentação.
