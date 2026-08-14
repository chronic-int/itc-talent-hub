# Regras de Qualidade

## Objectivo

Definir quando uma alteração está pronta para revisão, integração e demonstração. Uma interface existente ou uma rota que responda não bastam para declarar uma funcionalidade concluída.

## Critérios bloqueadores

Uma funcionalidade não pode ser considerada concluída se:

- o fluxo principal não funcionar;
- as permissões estiverem incorrectas;
- existir risco conhecido de SQL Injection, XSS, CSRF ou Code Injection;
- dados puderem ser alterados por outro utilizador indevidamente;
- a interface não funcionar em mobile;
- o utilizador não receber feedback de erro ou sucesso;
- os testes relevantes falharem;
- existirem segredos ou ficheiros locais preparados para commit.

## Definition of Done

### Produto

- Corresponde ao âmbito aprovado.
- Resolve um fluxo real do MVP.
- Não acrescenta complexidade sem benefício demonstrável.
- Possui critérios de aceitação verificáveis.

### Design e experiência

- Segue `DESIGN.md`.
- Hierarquia e acção principal são claras.
- Estados normal, hover, foco, activo, desactivado, carregamento, erro e sucesso foram considerados quando aplicáveis.
- Estados vazios indicam a próxima acção.
- Conteúdo realista não quebra o layout.
- Responsividade verificada em computador, tablet e smartphone.
- Navegação por teclado e foco visível verificados.
- Contraste, rótulos e mensagens são legíveis.

### Código

- Segue `CODE_STYLE.md`.
- Identificadores de domínio estão em português.
- Responsabilidades estão separadas.
- Não existe duplicação relevante ou abstracção prematura.
- Erros são tratados no nível apropriado.
- Configuração e segredos estão fora da lógica.
- O código foi revisto como um fluxo completo, não apenas ficheiro a ficheiro.

### Segurança

- Segue `SECURITY.md`.
- Entradas são validadas no servidor.
- Consultas são parametrizadas.
- Autorização verifica perfil e propriedade.
- Operações autenticadas que alteram estado possuem protecção CSRF.
- Conteúdo do utilizador é apresentado com escape adequado.
- Recursos possuem limites proporcionais.
- Casos negativos relevantes foram testados.

### Testes

- Fluxo válido coberto.
- Erros previsíveis cobertos.
- Permissões e propriedade cobertas.
- Regressões relevantes cobertas.
- Testes independentes e determinísticos.
- Resultado registado na entrega.

### Documentação

- README ou documentação técnica actualizados quando necessário.
- Decisões importantes registadas.
- `.env.example` actualizado sem segredos quando surgir nova configuração.
- Estado do projecto actualizado nos pontos de controlo aprovados.

### Git

- Alterações revistas antes de preparar o commit.
- `git diff --check` sem erros.
- Nenhum ficheiro ignorado ou sensível incluído.
- Mensagem de commit específica e coerente.
- Alteração feita no ramo correcto quando a estratégia estiver activa.

## Revisão visual

Verificar pelo menos:

- largura pequena de smartphone;
- smartphone comum;
- tablet;
- computador portátil;
- ecrã largo.

Confirmar ausência de:

- rolagem horizontal inesperada;
- texto cortado;
- sobreposição;
- contraste insuficiente;
- foco invisível;
- animação excessiva;
- estados vazios sem orientação.

## Evidência de conclusão

Ao apresentar uma funcionalidade concluída, indicar:

- ficheiros principais alterados;
- fluxo implementado;
- testes e verificações executados;
- limitações conhecidas;
- trabalho posterior, se existir.

Não afirmar que uma verificação passou quando não foi executada.
