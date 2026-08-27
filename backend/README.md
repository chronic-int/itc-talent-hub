# Back-end Flask — fundação, dados e autenticação

Esta pasta contém a API Flask, o modelo relacional e o núcleo de autenticação do ITC Talent Hub. O B1 possui duas migrações aplicadas ao Aiven, 15 tabelas de domínio, sessões opacas, CSRF, limitação persistente de tentativas e criação controlada do primeiro administrador. O front-end demonstrativo ainda não consome estas rotas; essa passagem gradual pertence ao B2.

É necessário Python 3.10 ou mais recente.

## Preparação local

A partir da raiz do repositório, em PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Antes de arrancar, substituir em `.env` a `SECRET_KEY` e os dados MySQL por valores exclusivamente locais. O ficheiro `.env` está excluído do Git.

## Arranque

```powershell
.\.venv\Scripts\python -m flask --app backend.app run --host 127.0.0.1 --port 5000
```

Rotas operacionais:

- `GET http://127.0.0.1:5000/api/v1/saude` confirma apenas o processo Flask;
- `GET http://127.0.0.1:5000/api/v1/pronto` executa `SELECT 1` e devolve `503` se o MySQL estiver indisponível.

Rotas de autenticação:

- `POST /api/v1/auth/registo` cria apenas Estudante, Empresa ou Mentor e exige aceitação dos termos;
- `POST /api/v1/auth/login` cria uma sessão opaca e aplica o limite persistente de tentativas;
- `GET /api/v1/auth/sessao` devolve somente os dados mínimos da sessão actual;
- `PUT /api/v1/auth/palavra-passe` exige sessão e `X-CSRF-Token` e roda a sessão;
- `POST /api/v1/auth/logout` exige sessão e CSRF e revoga a sessão no servidor.

O endpoint de saúde deve continuar activo mesmo quando a base de dados não está pronta. Nenhuma resposta pública inclui a excepção, o endereço, a consulta ou as credenciais da base de dados.

## Testes

Os testes usam uma base SQLite descartável e não precisam de MySQL ou Aiven:

```powershell
.\.venv\Scripts\python -m pytest backend/tests
.\.venv\Scripts\python -m compileall -q backend
git diff --check
```

O teste da migração aplica e reverte o esquema inteiro numa base descartável. Os testes negativos cobrem origem, tipo de conteúdo, CSRF, sessão expirada, conta suspensa, injecção e bloqueio de login.

## Migrações

Com o `.env` preenchido e o certificado CA disponível fora do Git:

```powershell
.\.venv\Scripts\python -m flask --app backend.app db upgrade
.\.venv\Scripts\python -m flask --app backend.app db current
```

Não executar `db downgrade` numa base com dados reais. Cada alteração futura ao esquema deve gerar uma revisão própria e passar pelo Pull Request do ramo correspondente.

## Administrador inicial

Depois de aplicar a migração:

```powershell
.\.venv\Scripts\python -m flask --app backend.app criar-admin-inicial
```

O comando cria `admin@itctalenthub.local`, exige troca no primeiro acesso e guarda a palavra-passe temporária apenas em `secrets/admin-inicial.txt`. A base recebe somente um hash `scrypt`. O comando não imprime a palavra-passe, não aceita segredos como argumento e recusa sobrescrever um ficheiro existente ou duplicar a conta.

## Preview na Vercel

O ficheiro `api/index.py` expõe a aplicação WSGI como Vercel Function e `vercel.json` encaminha somente `/api/v1/*` para essa Function. O restante site continua a ser servido estaticamente a partir de `frontend/`. Durante o desenvolvimento, esta integração deve ser validada primeiro numa Preview do ramo, sem promover para Production.

A configuração `production` exige, no ambiente Preview da Vercel:

- `APP_ENV=production` e uma `SECRET_KEY` aleatória exclusiva;
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` da conta da aplicação;
- `DB_CA_CERT_BASE64` com a CA do Aiven;
- `FRONTEND_ORIGINS` e `TRUSTED_HOSTS` quando existirem domínios adicionais.

Os domínios exactos da Deployment e do projecto são acrescentados a origens e hosts confiáveis através das variáveis de sistema da Vercel. Segredos nunca pertencem ao `vercel.json`, ao JavaScript ou ao Git. O `.vercelignore` exclui também `.env`, `secrets/` e ambientes virtuais de qualquer envio directo.
