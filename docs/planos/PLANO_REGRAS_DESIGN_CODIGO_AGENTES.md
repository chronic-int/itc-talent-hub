# Plano para Regras de Design, Código, Segurança e Agentes

> **Registo histórico de criação das regras.** As regras activas são os ficheiros em `AGENTS.md` e `docs/rules/`; referências neste plano a tecnologias, perfis ou funcionalidades antigas não as substituem. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md). O conteúdo abaixo é preservado como historial de aprovação e criação.

## Estado

**Aprovado e executado.** As regras, referências internas e actualizações documentais foram concluídas e incluídas no marco inicial autorizado em 14 de Agosto de 2026.

## 1. Objectivo

Criar um conjunto de ficheiros Markdown que funcione como contrato de qualidade do ITC Talent Hub para:

- identidade visual e experiência do utilizador;
- interacção, responsividade e acessibilidade;
- Clean Code e convenções de nomes em português;
- segurança proporcional ao MVP;
- comportamento de agentes e colaboradores;
- critérios de revisão antes de uma funcionalidade ser considerada concluída.

Estas regras deverão orientar o trabalho futuro sem iniciar ainda a implementação da aplicação.

## 2. Referências analisadas

### Guia UI/UX

Foi lido integralmente o ficheiro:

```text
C:\Users\Chronus\Downloads\ITC_Talent_Hub_Guia_Design_UI_UX.md
```

O guia define uma plataforma profissional, tecnológica, escura e centrada no conteúdo, com branco, azul e azul-escuro, cartões com profundidade, brilho controlado, navegação simples e estados completos dos componentes.

### Referência visual

Foi inspeccionada a imagem:

```text
C:\Users\Chronus\AppData\Local\Temp\codex-clipboard-ae1cab11-49d3-4b5c-9bea-f9796dd10831.png
```

Elementos a adoptar como linguagem visual:

- fundo escuro e imersivo;
- grande arco luminoso no hero;
- navegação compacta e translúcida;
- hierarquia tipográfica forte;
- pré-visualização realista da plataforma;
- cartões com profundidade e brilho discreto;
- espaço negativo generoso;
- microinteracções curtas e perceptíveis.

Elementos a adaptar ou rejeitar:

- substituir o roxo da referência pela identidade azul do ITC Talent Hub;
- substituir o conteúdo empresarial genérico por estudantes, projectos, oportunidades e mentoria;
- não copiar literalmente a composição, os textos, os gráficos ou a marca da referência;
- evitar que o resultado pareça um template SaaS genérico.

## 3. Estrutura documental proposta

Depois da aprovação, criar:

```text
AGENTS.md

docs/
  rules/
    README.md
    DESIGN.md
    CODE_STYLE.md
    SECURITY.md
    QUALITY.md
  references/
    ITC_Talent_Hub_Guia_Design_UI_UX.md
    ui-ux-visual-reference.png
```

Também serão actualizados:

```text
README.md
CONTRIBUTING.md
ESTADO_DO_PROJECTO.md
```

## 4. Conteúdo de cada ficheiro

### `AGENTS.md` - Regras operacionais para agentes

Este ficheiro ficará na raiz para orientar agentes de desenvolvimento e colaboradores automatizados.

Deverá estabelecer:

- leitura obrigatória dos documentos em `docs/rules/` antes de alterar código ou design;
- respeito pelo âmbito do MVP e pelos planos aprovados;
- proibição de commits, etiquetas, remotos ou publicação sem autorização;
- preservação das alterações existentes do utilizador;
- alterações pequenas, compreensíveis e verificáveis;
- obrigação de explicar decisões não evidentes;
- uso de nomes de variáveis de domínio em português;
- cumprimento obrigatório das regras de segurança;
- execução de verificações proporcionais ao risco;
- actualização de documentação e estado quando houver mudanças materiais;
- interrupção do trabalho quando faltar uma decisão que altere significativamente o resultado;
- proibição de acrescentar funcionalidades fora do âmbito apenas para “melhorar” o projecto.

O ficheiro indicará uma ordem de precedência clara entre requisitos do utilizador, planos aprovados, segurança, estilo de código, design e contribuição.

### `docs/rules/README.md` - Índice e aplicação das regras

Deverá:

- apresentar todos os documentos de regras;
- indicar quando cada regra se aplica;
- explicar a ordem de precedência;
- distinguir regras obrigatórias de recomendações;
- ligar às referências visuais e ao plano do MVP;
- explicar como propor e aprovar uma alteração às regras.

### `docs/rules/DESIGN.md` - Sistema visual e experiência

Deverá transformar o guia fornecido num conjunto executável de decisões, incluindo:

#### Identidade

- moderna, profissional, tecnológica e própria do ITC;
- intuitiva, bonita e centrada no conteúdo;
- distintiva, sem aparência de template genérico;
- escura por defeito, com contraste claro e utilização controlada de brilho.

#### Paleta

- azul-escuro principal `#061A2F`;
- azul-escuro secundário `#0B2545`;
- azul principal `#146CFF`;
- azul claro `#4DA3FF`;
- azul muito claro `#DCEEFF`;
- branco principal `#FFFFFF`;
- branco suave `#F5F9FF`.

A proporção orientadora será 60% azul-escuro, 25% branco e 15% azul, sem usar azul em todos os elementos.

#### Composição

- hero marcante com arco azul luminoso e pré-visualização da plataforma;
- uma acção principal por ecrã;
- grelhas consistentes e responsivas;
- cartões específicos para projectos, oportunidades e mentores;
- dashboard com hierarquia clara e densidade equilibrada;
- áreas vazias sempre acompanhadas por orientação e próxima acção.

#### Resposta ao internauta

Todos os componentes interactivos deverão prever:

- estado normal;
- hover;
- foco visível;
- activo ou seleccionado;
- desactivado;
- carregamento;
- erro;
- sucesso.

As transições deverão ser curtas, discretas e respeitar preferências de movimento reduzido. A interface deverá oferecer feedback imediato sem deslocações bruscas, brilho excessivo ou animações que atrasem tarefas.

#### Intuição e acessibilidade

- navegação por teclado;
- contraste legível;
- foco perceptível;
- rótulos associados aos campos;
- mensagens de erro específicas;
- alvos de toque confortáveis;
- hierarquia semântica;
- texto claro, directo, jovem e profissional;
- responsividade real em computador, tablet e smartphone.

#### Elementos proibidos

- roxo como cor estrutural;
- gradientes multicoloridos;
- neon excessivo;
- glassmorphism em todos os cartões;
- imagens stock genéricas;
- ícones de estilos incompatíveis;
- animações decorativas longas;
- interfaces que copiem LinkedIn ou a referência fornecida.

### `docs/rules/CODE_STYLE.md` - Clean Code humano

Deverá definir:

#### Idioma dos identificadores

- variáveis de domínio em português, sem acentos;
- funções e métodos de domínio com nomes claros em português;
- classes de domínio em português;
- constantes descritivas;
- manutenção dos nomes oficiais de APIs, bibliotecas, protocolos e elementos exigidos por frameworks;
- manutenção dos nomes técnicos de ficheiros já aprovados quando a tradução causar incompatibilidade ou confusão.

Exemplos orientadores:

```text
utilizador_actual
lista_projectos
obter_oportunidades_activas
validar_candidatura
LIMITE_TENTATIVAS_LOGIN
```

#### Regras de Clean Code

- funções pequenas e com uma responsabilidade;
- nomes que expliquem a intenção;
- fluxo explícito, sem atalhos difíceis de compreender;
- separação entre rotas, serviços, persistência, validação e apresentação;
- evitar duplicação, abstracções prematuras e classes sem necessidade;
- comentários apenas para explicar decisões e razões, não para repetir o código;
- erros tratados no nível adequado;
- validação junto à fronteira de entrada;
- configuração fora da lógica de domínio;
- testes legíveis e orientados ao comportamento;
- código com aspecto humano, consistente e revisto, sem blocos genéricos ou comentários artificiais.

Serão definidas convenções específicas para Python e JavaScript sem contrariar as práticas naturais de cada linguagem.

### `docs/rules/SECURITY.md` - Segurança proporcional e bem aplicada

O objectivo será proteger os fluxos reais do MVP sem introduzir uma arquitectura excessivamente complexa.

#### SQL Injection

- utilizar consultas parametrizadas ou uma camada de persistência segura;
- nunca montar SQL com concatenação, interpolação ou entrada directa do utilizador;
- validar paginação, ordenação e campos seleccionáveis através de listas permitidas;
- usar uma conta MySQL com apenas as permissões necessárias.

#### DoS e abuso de recursos

- limitar tamanho de pedidos, formulários e uploads;
- paginar listagens;
- limitar tentativas em autenticação e acções sensíveis;
- evitar consultas sem limites e processamento síncrono desnecessariamente pesado;
- definir timeouts adequados nas integrações futuras;
- devolver erros controlados sem revelar informação interna.

#### CSRF

- utilizar tokens CSRF em operações que alterem estado;
- não alterar dados através de pedidos `GET`;
- configurar cookies de sessão com política adequada;
- validar origem e sessão nos fluxos sensíveis.

#### XSS

- manter escape automático nos templates;
- codificar conteúdo de acordo com o contexto de saída;
- evitar inserção de HTML através de entradas do utilizador;
- não usar APIs inseguras do DOM quando existir alternativa segura;
- adoptar uma política de conteúdo coerente quando a aplicação estiver integrada.

#### Code Injection

- proibir `eval`, `exec` e execução dinâmica de código fornecido pelo utilizador;
- não construir comandos do sistema com entradas não validadas;
- validar caminhos, extensões e nomes de ficheiros;
- usar listas permitidas para operações dinâmicas;
- não importar módulos nem executar templates com base em entradas arbitrárias.

#### Protecções complementares

- hashing adequado de palavras-passe;
- controlo de sessão e permissões por perfil;
- segredos apenas em variáveis de ambiente;
- uploads validados e renomeados com segurança;
- registos sem palavras-passe, tokens ou dados sensíveis;
- mensagens públicas genéricas e detalhes técnicos apenas nos registos protegidos;
- dependências mínimas e revistas;
- testes negativos para os controlos principais.

### `docs/rules/QUALITY.md` - Critérios de conclusão

Deverá reunir verificações antes de uma funcionalidade ser aceite:

- âmbito e permissões correctos;
- interface coerente com o sistema visual;
- todos os estados interactivos presentes;
- comportamento responsivo;
- acessibilidade básica verificada;
- validação no cliente e obrigatoriamente no servidor;
- protecções de segurança aplicáveis;
- erros e estados vazios tratados;
- testes relevantes aprovados;
- documentação actualizada;
- ausência de segredos e ficheiros locais;
- revisão humana do fluxo completo.

## 5. Preservação das referências no repositório

Depois da aprovação:

1. copiar o guia Markdown fornecido para `docs/references/` sem alterar o conteúdo original;
2. copiar a imagem para `docs/references/ui-ux-visual-reference.png`;
3. registar os respectivos SHA-256 no relatório de estado;
4. indicar claramente que a imagem serve apenas de inspiração e não deve ser copiada;
5. manter as referências ligadas a partir de `docs/rules/DESIGN.md`.

Esta medida evita que futuras decisões dependam de ficheiros temporários ou da pasta de transferências.

## 6. Actualizações aos documentos existentes

### `README.md`

- adicionar ligações para `AGENTS.md` e `docs/rules/README.md`;
- indicar que design, código e segurança seguem regras aprovadas;
- manter explícito que ainda não existe código funcional.

### `CONTRIBUTING.md`

- tornar obrigatória a consulta das regras;
- adicionar a política de nomes de variáveis em português;
- adicionar verificações de design e segurança à revisão.

### `ESTADO_DO_PROJECTO.md`

- registar os novos documentos;
- registar as referências preservadas e os respectivos hashes;
- apresentar o que ficou concluído;
- actualizar a lista de decisões e trabalhos seguintes.

## 7. Verificações previstas

Depois da criação dos documentos:

- confirmar que todas as ligações Markdown locais existem;
- confirmar UTF-8 e finais de linha LF;
- confirmar ausência de espaços finais inesperados;
- confirmar que as referências copiadas são idênticas às originais através de SHA-256;
- verificar que não foram introduzidos segredos;
- verificar que não foi criado código funcional;
- rever possíveis conflitos entre `AGENTS.md`, `CONTRIBUTING.md` e `docs/rules/`;
- confirmar que as regras de segurança cobrem SQL Injection, DoS, CSRF, XSS e Code Injection;
- confirmar que as regras visuais cobrem estados, responsividade, acessibilidade e diferenciação da referência;
- apresentar o `ESTADO_DO_PROJECTO.md` actualizado.

## 8. Limites desta execução

Mesmo depois da aprovação deste plano, não serão efectuados:

- implementação de HTML, CSS, JavaScript, Python ou SQL;
- instalação de dependências;
- criação de componentes visuais;
- alteração do PDF original;
- commit, etiqueta ou ramo `develop`;
- criação ou configuração de remoto;
- publicação do repositório.

## 9. Resultado esperado

O repositório ficará com regras versionáveis, claras e aplicáveis antes do início do código. O design terá uma identidade azul própria, moderna e interactiva; o código futuro seguirá Clean Code com identificadores de domínio em português; e a segurança ficará definida de forma proporcional, concreta e verificável.

No final, `ESTADO_DO_PROJECTO.md` será actualizado e o trabalho será novamente suspenso para revisão antes do marco Git `v0.1`.

## 10. Ponto de aprovação

A criação de `AGENTS.md`, dos documentos em `docs/rules/`, das referências internas e das actualizações documentais começará apenas depois da aprovação explícita deste plano.
