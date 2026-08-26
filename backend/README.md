# Back-end Flask — marco B0

Esta pasta contém a fundação executável da futura API do ITC Talent Hub. O marco B0 não cria tabelas, contas reais, autenticação, serviço Aiven nem integração com o front-end publicado.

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

O endpoint de saúde deve continuar activo mesmo quando a base de dados não está pronta. Nenhuma resposta pública inclui a excepção, o endereço, a consulta ou as credenciais da base de dados.

## Testes

Os testes usam uma base SQLite descartável e não precisam de MySQL ou Aiven:

```powershell
.\.venv\Scripts\python -m pytest backend/tests
.\.venv\Scripts\python -m compileall -q backend
git diff --check
```

## Produção futura

O contrato aprovado mantém o front-end e a API sob a mesma origem pública: a Vercel encaminhará `/api/v1/*` para um serviço WSGI Flask separado. A escolha e criação desse alojamento exigem autorização própria. A configuração `production` exige um certificado CA em `DB_CA_CERT_PATH`, cookies seguros e uma `SECRET_KEY` externa.
