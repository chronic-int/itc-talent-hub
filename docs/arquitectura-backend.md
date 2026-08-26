# Arquitectura do Back-end

## Decisão B0

O navegador consumirá a API através de `/api/v1/*` na mesma origem pública do front-end. A Vercel deverá encaminhar esse prefixo para um serviço Flask WSGI separado. Esta fronteira evita CORS aberto, simplifica cookies e permite aplicar CSRF de forma previsível no B1.

O fornecedor do serviço Flask não é seleccionado neste marco. A escolha envolve disponibilidade, região, preço e autorização para criar um serviço externo; não é necessária para executar nem testar a fundação local. Antes da publicação do back-end, o fornecedor deverá cumprir:

- HTTPS permanente entre Vercel, Flask e Aiven;
- variáveis de ambiente e certificados fora do Git;
- execução WSGI compatível com a fábrica `create_app`;
- registos sem dados sensíveis e endpoint de saúde;
- região compatível com a base de dados para reduzir latência;
- capacidade de definir limites de processo, pedidos e ligações;
- URL estável para o encaminhamento de `/api/v1/*`.

Enquanto esta decisão externa estiver pendente, o front-end publicado continua exclusivamente demonstrativo e não recebe qualquer alteração de encaminhamento.

## Ambientes

- `development`: Flask local e MySQL local; TLS da base é opcional;
- `testing`: instância isolada e base descartável; nenhuma credencial externa;
- `production`: debug desactivado, cookie seguro, certificado CA obrigatório e segredos externos.

## Limites do marco

O B0 inicializa SQLAlchemy e Flask-Migrate, mas não cria modelos nem migrações vazias. A primeira migração pertence ao B1, depois da revisão do modelo conceptual em `docs/database-model.md`.
