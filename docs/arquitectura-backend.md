# Arquitectura do Back-end

## Decisão actual

O navegador consumirá a API através de `/api/v1/*` na mesma origem do front-end. Para a fase de desenvolvimento, a Vercel encaminha esse prefixo para `api/index.py`, uma Function Python que expõe a aplicação Flask WSGI. Esta fronteira mantém o conteúdo estático isolado, evita CORS aberto e permite cookies e CSRF previsíveis.

Esta escolha é limitada à Preview de desenvolvimento e deverá ser reavaliada com dados de latência e consumo antes de Production. A publicação controlada deve cumprir:

- HTTPS permanente entre Vercel, Flask e Aiven;
- variáveis de ambiente e certificados fora do Git;
- execução WSGI compatível com a fábrica `create_app`;
- registos sem dados sensíveis e endpoint de saúde;
- região compatível com a base de dados para reduzir latência;
- capacidade de definir limites de processo, pedidos e ligações;
- encaminhamento restrito a `/api/v1/*` e reversão independente pela Deployment anterior.

Enquanto a Preview e o B2 não forem aprovados, o front-end de Production continua exclusivamente demonstrativo e não comunica com o Aiven.

## Ambientes

- `development`: Flask local e MySQL local; TLS da base é opcional;
- `testing`: instância isolada e base descartável; nenhuma credencial externa;
- `production`: debug desactivado, cookie seguro, certificado CA obrigatório e segredos externos.

## Estado dos marcos

O B0 inicializou a fábrica, SQLAlchemy e Flask-Migrate. O B1 acrescentou os modelos, duas migrações, autenticação, sessão, CSRF, limitação de tentativas e auditoria. O B2 integrará perfis e substituirá gradualmente as sessões demonstrativas do cliente, sem confiar em permissões JavaScript.
