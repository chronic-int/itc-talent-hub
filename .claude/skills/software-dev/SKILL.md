---
name: software-dev
description: Usar para backend PHP e MySQL, autenticação, permissões, base de dados, correcção de defeitos, testes e revisão de código no ITC Talent Hub.
---

# Desenvolvimento de Software

Ler `docs/rules/SECURITY.md`, `docs/rules/QUALITY.md` e `docs/database-model.md`.

## Antes de escrever código

- Reproduzir o problema ou descrever o comportamento esperado.
- Definir o critério de aceitação, incluindo um caso que deve ser recusado.
- Não alterar o esquema da base de dados sem autorização.

## PHP e MySQL

- PDO com consultas preparadas.
- `password_hash` e `password_verify`.
- `session_regenerate_id(true)` após o login; cookies `HttpOnly` e `SameSite`.
- Token CSRF em todas as operações autenticadas que alteram dados.
- Verificar no servidor o perfil e a propriedade do recurso.
- Segredos em `.env`, fora do Git. O PHP não lê `.env` sozinho: carregá-lo explicitamente.

## Migração do Python

Usar o ramo Flask para consultar o comportamento esperado, sem copiar o perfil Mentor. Só retirar `servidor_frontend.py` quando o substituto em PHP funcionar e a documentação estiver actualizada.

## Revisão

Classificar achados: P0 perda ou fuga de dados; P1 fluxo essencial ou permissão errada; P2 experiência degradada; P3 refinamento.

## Entrega

Diff, testes executados, o que não foi testado, riscos e como reverter.
