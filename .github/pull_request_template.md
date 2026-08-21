## Âmbito

Descrever a alteração, o problema resolvido e o que ficou explicitamente fora do Pull Request.

## Riscos e impacto

Indicar riscos funcionais, visuais, de segurança, privacidade, dados e publicação. Escrever «Não aplicável» apenas depois de confirmar que a categoria foi revista.

## Verificações executadas

Listar os comandos, ensaios manuais e respectivos resultados.

## Evidências

Adicionar a ligação da Deployment Preview e, quando houver alteração visual, capturas ou instruções curtas para reprodução.

## Lista obrigatória

- [ ] O trabalho foi feito num ramo temporário diferente de `main`.
- [ ] O âmbito corresponde ao pedido e não inclui alterações não autorizadas.
- [ ] Os testes e verificações relevantes passaram.
- [ ] `git diff --check` passou.
- [ ] O diff não contém segredos, credenciais, dados pessoais nem ficheiros locais.
- [ ] Segurança, privacidade, acessibilidade e responsividade foram revistas quando aplicáveis.
- [ ] A documentação e `ESTADO_DO_PROJECTO.md` foram actualizados quando necessário.
- [ ] A Deployment Preview foi verificada ou a sua ausência foi justificada.
- [ ] Todas as conversas de revisão foram resolvidas.
- [ ] Pelo menos um colaborador diferente do autor aprovou o Pull Request.
- [ ] Existe autorização explícita para o merge.

> Não efectuar merge directo, não aprovar o próprio Pull Request e não contornar verificações ou protecções de `main`.
