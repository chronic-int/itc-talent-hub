# Regras para Agentes - ITC Talent Hub

## Âmbito

Estas regras aplicam-se a todo o repositório. Qualquer agente ou colaborador automatizado deve lê-las antes de propor ou efectuar alterações.

## Ordem de precedência

Quando houver conflito, seguir esta ordem:

1. pedido explícito e actual do utilizador;
2. plano aprovado para a tarefa;
3. `docs/rules/SECURITY.md`;
4. `docs/rules/CODE_STYLE.md`;
5. `docs/rules/DESIGN.md`;
6. `docs/rules/QUALITY.md`;
7. `CONTRIBUTING.md` e restantes documentos do projecto.

Não resolver conflitos silenciosamente. Se a decisão alterar materialmente o âmbito ou o resultado, parar e pedir orientação.

## Fontes activas do estado e âmbito

- `ESTADO_DO_PROJECTO.md` é a fonte oficial do estado actual do produto.
- `docs/features.md`, `docs/frontend-page-map.md`, `docs/rules/DESIGN.md` e `docs/frontend-handoff.md` definem, respectivamente, o âmbito funcional, as páginas/permissões, a identidade visual e os limites da integração futura.
- Os ficheiros em `docs/planos/` e `docs/references/` são históricos, excepto quando o utilizador aprovar explicitamente um plano para uma tarefa concreta. Um plano histórico não reabre funcionalidades nem decisões que tenham sido substituídas.
- Os perfis autenticados actuais são TALENTO, EMPRESA e ADMINISTRADOR. Visitante designa apenas uma pessoa sem autenticação.

## Antes de alterar

- Ler os documentos relevantes em `docs/rules/`.
- Rever o estado do Git e preservar alterações existentes.
- Confirmar o âmbito autorizado e os critérios de aceitação.
- Inspeccionar primeiro os ficheiros que serão alterados.
- Evitar reorganizações não solicitadas.

## Autorização e Git

- Não criar commits, etiquetas, ramos, remotos ou publicações sem autorização explícita.
- Não modificar configuração Git global.
- Não reescrever histórico nem eliminar alterações do utilizador.
- Não acrescentar funcionalidades fora do MVP apenas por parecerem úteis.
- Manter `main` estável e usar a estratégia de ramos aprovada quando esta estiver activa.

## Código

- Aplicar Clean Code com soluções simples, legíveis e proporcionais ao MVP.
- Usar nomes de variáveis, funções e conceitos de domínio em português, sem acentos.
- Preservar nomes oficiais de APIs, bibliotecas, protocolos e elementos exigidos por frameworks.
- Separar apresentação, validação, regras de negócio, persistência e configuração.
- Evitar duplicação, abstracções prematuras, comentários artificiais e código genérico sem necessidade.
- Escrever comentários para explicar razões ou restrições, nunca para repetir o código.
- Não criar ficheiros vazios ou camadas sem responsabilidade real.

## Design e experiência

- Seguir `docs/rules/DESIGN.md`.
- Criar uma identidade própria do ITC Talent Hub, sem copiar a referência visual.
- Usar o azul e o preto institucionais amostrados do logótipo, com superfícies claras e tons derivados conforme `docs/rules/DESIGN.md`.
- Garantir estados interactivos, responsividade, acessibilidade e feedback imediato.
- Evitar interfaces genéricas, efeitos excessivos e componentes sem função clara.

## Segurança

- Cumprir `docs/rules/SECURITY.md` em todas as funcionalidades aplicáveis.
- Nunca incluir segredos, credenciais ou dados privados no repositório.
- Utilizar consultas parametrizadas e validação no servidor.
- Proteger contra SQL Injection, DoS, CSRF, XSS e Code Injection.
- Não usar `eval`, `exec` ou construção insegura de comandos.
- Tratar autorização por perfil no servidor, não apenas na interface.

## Verificação

- Executar verificações proporcionais ao risco da alteração.
- Confirmar formatação, testes, segurança, responsividade e ligações documentais quando aplicável.
- Não declarar uma funcionalidade concluída sem cumprir `docs/rules/QUALITY.md`.
- Registar limitações e verificações que não possam ser executadas.

## Comunicação e documentação

- Explicar decisões não evidentes de forma breve e concreta.
- Actualizar documentação quando uma decisão funcional, visual ou técnica mudar.
- Manter `ESTADO_DO_PROJECTO.md` coerente nos pontos de controlo aprovados.
- Usar Português de Portugal na documentação destinada à equipa, preservando identificadores técnicos.

## Condições de paragem

Parar e pedir orientação quando:

- faltar autorização para uma acção externa ou destrutiva;
- existir uma decisão de produto com impacto significativo;
- as regras entrarem em conflito sem resolução clara;
- uma credencial ou dado sensível tiver sido exposto;
- os testes revelarem risco de perda de dados ou quebra do fluxo principal.
