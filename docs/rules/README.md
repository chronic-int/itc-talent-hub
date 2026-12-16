# Regras do Projecto

## Objectivo

Estes documentos transformam as decisões do ITC Talent Hub em critérios aplicáveis ao design, ao código, à segurança e à qualidade. Devem ser consultados antes do início de cada módulo.

## Documentos

- [Design e experiência](DESIGN.md): identidade visual, componentes, interacção, responsividade e acessibilidade.
- [Estilo de código](CODE_STYLE.md): Clean Code, identificadores em português e organização técnica.
- [Segurança](SECURITY.md): controlos proporcionais contra as ameaças relevantes para o MVP.
- [Qualidade](QUALITY.md): critérios de conclusão e revisão.
- [Regras para agentes](../../AGENTS.md): comportamento obrigatório de agentes e colaboradores automatizados.
- [Instruções do Claude Code](../../CLAUDE.md): resumo destas regras em `.claude/rules/` e `.claude/skills/`. Em caso de diferença, prevalecem os documentos desta pasta.

## Referências

- [Plano original do MVP](../../ITC_Talent_Hub_Plano_MVP_Equipa.pdf) — referência histórica;
- [Guia UI/UX fornecido](../references/ITC_Talent_Hub_Guia_Design_UI_UX.md) — referência histórica;
- [Imagem de referência visual](../references/ui-ux-visual-reference.png);
- [Âmbito funcional](../features.md) — documento activo.

O plano do MVP, o guia UI/UX e o PDF original preservam o contexto de trabalho anterior, mas não substituem o [estado oficial actual](../../ESTADO_DO_PROJECTO.md), o âmbito funcional activo nem as decisões registadas nos documentos desta pasta. Quando houver divergência, prevalecem as decisões actuais. As referências visuais orientam a linguagem e a qualidade, não autorizam cópia literal nem a reabertura de perfis ou funcionalidades removidas.

## Obrigatório e orientador

São obrigatórios:

- os controlos de segurança aplicáveis;
- os critérios de qualidade definidos como bloqueadores;
- as convenções de nomes de domínio em português;
- os estados essenciais dos componentes;
- a acessibilidade e responsividade mínimas;
- a preservação do âmbito do MVP.

São orientadores:

- dimensões visuais que precisem de adaptação ao conteúdo;
- composição exacta de grelhas em páginas específicas;
- utilização de efeitos decorativos opcionais.

Uma orientação nunca pode contrariar uma regra obrigatória.

## Precedência

Quando duas regras parecerem incompatíveis:

1. cumprir primeiro o pedido actual e aprovado;
2. proteger segurança, dados e permissões;
3. preservar funcionalidade e acessibilidade;
4. aplicar estilo de código e design;
5. documentar a decisão tomada.

Se o conflito mudar materialmente o resultado, deve ser apresentado ao utilizador.

## Alteração das regras

Uma regra só deve ser alterada quando existir uma razão concreta. A proposta deve indicar:

- problema observado;
- regra afectada;
- alteração proposta;
- impacto esperado;
- verificações necessárias.

Alterações materiais às regras exigem aprovação antes de serem aplicadas ao código ou ao design.
