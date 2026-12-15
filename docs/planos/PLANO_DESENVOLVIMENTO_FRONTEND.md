# Plano de Execução do Front-end - ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Este plano preserva o âmbito e as decisões da altura; referências a perfis, funcionalidades ou tecnologia que divirjam do estado actual estão suplantadas. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md), [o âmbito funcional](../features.md) e [a preparação de integração PHP/MySQL](../frontend-handoff.md). O estado de aprovação abaixo é também um registo histórico; este plano não autoriza novo trabalho.

> **Nota de estado — Fase 1:** este plano é histórico. As referências a Flask abaixo descrevem a proposta anterior e estão ultrapassadas; a decisão actual para o backend futuro é PHP + MySQL. Nenhuma integração é implementada nesta fase.

## Estado

**Executado e a aguardar aprovação do ponto de controlo final.** O desenvolvimento prioritário do front-end foi autorizado e executado em 14 de Agosto de 2026 no ramo `feature/frontend`. O código permanece sem commit próprio até à revisão do resultado.

Condições aprovadas para o início:

1. o marco Git inicial ser aprovado e criado;
2. existir o ramo `develop`;
3. ser autorizado o ramo `feature/frontend`;
4. este plano ser aprovado.

## 1. Objectivo

Construir primeiro uma experiência completa, navegável, responsiva e visualmente convincente com dados fictícios, antes do desenvolvimento da base de dados e do back-end.

O front-end deverá demonstrar o fluxo:

```text
Início -> Login -> Dashboard -> Perfil -> Projectos
       -> Oportunidades -> Candidaturas -> Mentoria
```

A conclusão desta fase exige navegação coerente, conteúdo realista, estados completos e apresentação adequada à feira, mesmo sem persistência real.

## 2. Fontes obrigatórias

Antes de alterar o front-end, consultar:

- `AGENTS.md`;
- `docs/rules/DESIGN.md`;
- `docs/rules/CODE_STYLE.md`;
- `docs/rules/SECURITY.md`;
- `docs/rules/QUALITY.md`;
- `docs/features.md`;
- `ITC_Talent_Hub_Plano_MVP_Equipa.pdf`;
- `docs/references/ITC_Talent_Hub_Guia_Design_UI_UX.md`;
- `docs/references/ui-ux-visual-reference.png`.

## 3. Limites da fase

### Incluído

- arquitectura visual e de navegação;
- páginas HTML do MVP;
- estilos CSS e sistema visual;
- JavaScript apenas para comportamento da interface;
- dados fictícios locais;
- componentes reutilizáveis;
- validação visual dos formulários;
- estados normal, hover, foco, activo, desactivado, carregamento, erro, sucesso e vazio;
- responsividade e acessibilidade;
- documentação para integração futura.

### Não incluído

- autenticação real;
- sessões reais;
- acesso ao MySQL;
- persistência definitiva;
- permissões aplicadas apenas no cliente como se fossem segurança real;
- API extensa;
- upload real de ficheiros;
- chat, notificações em tempo real, Inteligência Artificial ou funcionalidades fora do MVP.

Os dados fictícios e as simulações deverão estar claramente identificados no código e na documentação.

## 4. Estratégia de execução

### Fase 0 - Preparação do trabalho

Antes de escrever código:

- criar o ramo `feature/frontend` a partir de `develop`, quando autorizado;
- confirmar o mapa de páginas;
- confirmar campos de formulários;
- confirmar conteúdos necessários por página;
- escolher uma única estratégia para componentes HTML reutilizáveis;
- confirmar recursos locais de tipografia, ícones e imagens;
- evitar dependência da Internet para a demonstração principal.

Entregáveis:

- mapa de navegação;
- inventário de páginas;
- inventário de componentes;
- matriz de estados;
- contrato inicial dos dados fictícios.

### Fase 1 - Arquitectura de informação e UX

Definir, sem começar pela decoração:

- objectivo de cada página;
- acção principal;
- acções secundárias;
- informação obrigatória;
- estados vazio, carregamento, erro e sucesso;
- transições entre páginas;
- diferenças por perfil de utilizador;
- comportamento em mobile.

Questões que cada ecrã deve responder:

```text
Onde estou?
O que posso fazer?
Qual é a informação principal?
Qual é a próxima acção?
```

### Fase 2 - Fundação visual

Criar a base comum:

- variáveis CSS para cores, tipografia, espaçamento, raios, sombras e movimento;
- normalização e estilos globais;
- contentores e grelhas;
- utilitários mínimos realmente necessários;
- foco visível;
- política de movimento reduzido;
- fundos, arco luminoso e efeitos controlados;
- tipografia local ou alternativa segura do sistema.

Ficheiros previstos:

```text
frontend/assets/css/main.css
frontend/assets/css/components.css
frontend/assets/css/forms.css
frontend/assets/css/responsive.css
```

O azul-escuro e o branco deverão dominar. O azul principal servirá para acções, selecção e feedback.

### Fase 3 - Componentes globais

Construir e verificar primeiro:

- navbar pública;
- sidebar autenticada;
- rodapé;
- botões;
- inputs, selects e textareas;
- badges e tags;
- alertas e mensagens;
- avatar;
- pesquisa e filtros;
- tabs e dropdown;
- estado vazio;
- estado de carregamento;
- cartões de projecto, oportunidade, mentor e perfil;
- modal apenas onde for realmente necessário.

Cada componente deverá ter estados completos, navegação por teclado e comportamento responsivo.

### Fase 4 - Landing page e descoberta pública

Implementar:

- navbar compacta;
- hero com identidade própria do ITC;
- arco azul luminoso;
- título, descrição e acções;
- pré-visualização realista do dashboard;
- projectos em destaque;
- oportunidades recentes;
- mentores em destaque;
- chamada final para registo;
- rodapé.

A página deve inspirar-se na profundidade da referência, mas não copiar o roxo, a marca, os gráficos ou o conteúdo empresarial genérico.

### Fase 5 - Autenticação visual

Páginas:

```text
frontend/pages/login.html
frontend/pages/register.html
```

Comportamentos:

- mostrar e ocultar palavra-passe;
- validação visual;
- mensagens de erro e sucesso simuladas;
- escolha do tipo de utilizador no registo;
- estados de envio e indisponibilidade;
- navegação clara entre login e registo.

Não simular segurança que ainda não existe. A documentação deverá indicar que a autenticação é apenas visual nesta fase.

### Fase 6 - Dashboard e perfil

Páginas:

```text
frontend/pages/dashboard.html
frontend/pages/profile/profile.html
frontend/pages/profile/edit-profile.html
```

Conteúdo:

- saudação e resumo do utilizador;
- atalhos principais;
- projectos recentes;
- oportunidades relevantes;
- candidaturas recentes;
- mentores em destaque;
- fotografia, curso, ano, biografia e competências;
- ligações profissionais;
- formulário de edição organizado.

O perfil deve combinar portfólio, identidade profissional e percurso académico.

### Fase 7 - Projectos

Páginas:

```text
frontend/pages/projects/projects.html
frontend/pages/projects/project-details.html
frontend/pages/projects/create-project.html
```

Incluir:

- grelha de cartões;
- pesquisa e filtros visuais apenas se não atrasarem o núcleo;
- página individual;
- tecnologias e autor;
- ligações para repositório e demonstração;
- formulário de publicação;
- estados sem projectos, carregamento e erro;
- acções de edição e remoção apenas quando o contexto visual indicar propriedade.

### Fase 8 - Oportunidades e candidaturas

Páginas:

```text
frontend/pages/opportunities/opportunities.html
frontend/pages/opportunities/opportunity-details.html
frontend/pages/opportunities/create-opportunity.html
frontend/pages/opportunities/applications.html
```

Incluir:

- empresa, título, tipo, localização, requisitos e prazo;
- candidatura simulada;
- confirmação e prevenção visual de repetição;
- área “Minhas Candidaturas”;
- área de candidatos para empresa;
- estados da candidatura;
- formulário de publicação para empresa.

Os dois contextos, estudante e empresa, devem ser claramente distinguíveis.

### Fase 9 - Mentoria

Páginas:

```text
frontend/pages/mentorship/mentors.html
frontend/pages/mentorship/mentor-profile.html
```

Incluir:

- fotografia e identidade da pessoa;
- área profissional;
- experiência;
- competências;
- disponibilidade;
- contacto ou pedido simples;
- estado vazio e filtros básicos apenas se houver tempo.

Não criar chat no MVP.

### Fase 10 - Administração mínima

Página:

```text
frontend/pages/admin/admin-dashboard.html
```

Incluir apenas uma visão básica de utilizadores, projectos e oportunidades, com moderação representada de forma simples. Esta página tem prioridade inferior ao fluxo principal.

### Fase 11 - Dados fictícios e interacções

Preparar dados locais coerentes com a demonstração:

- 6 estudantes;
- 8 projectos;
- 3 empresas;
- 6 oportunidades;
- 4 mentores.

JavaScript previsto:

```text
frontend/assets/js/main.js
frontend/assets/js/auth.js
frontend/assets/js/projects.js
frontend/assets/js/opportunities.js
frontend/assets/js/profile.js
frontend/assets/js/mentorship.js
frontend/assets/js/dados-demo.js
```

Regras:

- identificadores de domínio em português;
- `textContent` ou criação segura do DOM em vez de `innerHTML` com dados;
- nenhuma credencial ou segredo;
- sem pedidos remotos desnecessários;
- comportamento previsível e documentado;
- dados fictícios separados da lógica de apresentação.

### Fase 12 - Responsividade e acessibilidade

Verificar:

- smartphone pequeno;
- smartphone comum;
- tablet;
- computador portátil;
- ecrã largo.

Critérios:

- nenhuma rolagem horizontal inesperada;
- menu utilizável em mobile;
- cartões em uma, duas ou três colunas conforme espaço;
- formulários sem campos comprimidos;
- foco visível;
- navegação por teclado;
- rótulos associados;
- contraste adequado;
- ícones com nome acessível;
- movimento reduzido respeitado;
- texto e acções legíveis em zoom.

### Fase 13 - QA visual e funcional

Executar:

- navegação por todas as páginas;
- verificação de ligações quebradas;
- validação da estrutura HTML;
- revisão da consola JavaScript;
- teste de formulários e mensagens;
- teste de todos os estados interactivos;
- comparação visual entre páginas;
- revisão de conteúdo fictício;
- verificação sem Internet;
- revisão contra `docs/rules/QUALITY.md`.

O marco do front-end só é atingido quando o fluxo principal pode ser demonstrado de ponta a ponta com dados fictícios.

### Fase 14 - Preparação para integração

Documentar para cada página:

- dados de entrada;
- acções enviadas;
- estados de sucesso e erro;
- permissões esperadas;
- rota Flask futura;
- dados fictícios a substituir;
- componente reutilizado.

Entregáveis previstos:

```text
docs/frontend-page-map.md
docs/frontend-handoff.md
```

Esta documentação permitirá integrar um módulo de cada vez sem reorganizar repetidamente o front-end.

## 5. Ordem de prioridade

### Prioridade 1 - Fluxo da demonstração

1. fundação visual e componentes;
2. landing page;
3. login e registo;
4. dashboard;
5. perfil;
6. projectos;
7. oportunidades;
8. candidaturas;
9. mentoria.

### Prioridade 2 - Qualidade transversal

- responsividade;
- acessibilidade;
- estados completos;
- conteúdo realista;
- consistência visual;
- funcionamento sem Internet.

### Prioridade 3 - Elementos adiáveis

- pesquisa avançada;
- filtros avançados;
- favoritos;
- uploads visuais complexos;
- administração completa;
- animações decorativas adicionais.

## 6. Distribuição sugerida da equipa

### Membro 1 - Liderança visual

- fundação CSS;
- componentes;
- landing page;
- consistência e responsividade.

### Membro 2 - Fluxos e formulários

- autenticação visual;
- dashboard e perfil;
- projectos e oportunidades;
- definição dos dados necessários ao futuro back-end.

### Membro 3 - Dados fictícios e QA

- conteúdo de demonstração;
- candidaturas e mentoria;
- acessibilidade;
- testes de navegação e registo de defeitos.

A divisão indica liderança, não isolamento. Todos devem rever o fluxo principal.

## 7. Cronograma sugerido do front-end

| Dia | Resultado principal |
|---|---|
| 1 | mapa de páginas, conteúdo, estados e fundação visual |
| 2 | componentes globais e landing page |
| 3 | autenticação visual, dashboard e perfil |
| 4 | projectos e respectivos formulários |
| 5 | oportunidades e candidaturas |
| 6 | mentoria, administração mínima e dados fictícios |
| 7 | responsividade, acessibilidade, QA e preparação para integração |

O cronograma pode ser ajustado pela equipa, mas o fluxo principal deve permanecer prioritário.

## 8. Critérios de aceitação

- Todas as páginas obrigatórias existem e estão ligadas.
- O fluxo principal funciona com dados fictícios.
- O design é próprio, moderno, intuitivo e não genérico.
- Branco, azul e azul-escuro formam a identidade estrutural.
- A interface reage ao internauta com feedback e estados completos.
- O resultado funciona em computador, tablet e smartphone.
- Navegação por teclado, foco e rótulos foram verificados.
- Não existem erros na consola durante o fluxo principal.
- Não existe dependência obrigatória da Internet.
- Não existem segredos nem segurança falsa no cliente.
- O código segue Clean Code e identificadores de domínio em português.
- A integração futura está documentada.

## 9. Pontos de controlo

Apresentar para revisão:

1. mapa de páginas e fundação visual;
2. landing page e componentes globais;
3. fluxo até perfil e projectos;
4. oportunidades, candidaturas e mentoria;
5. versão responsiva completa;
6. front-end final preparado para integração.

Não esperar pelo fim para validar a direcção visual.

## 10. Riscos e decisões pendentes

- logótipo oficial e permissões de utilização;
- fotografias e imagens de demonstração;
- fonte e ícones armazenados localmente;
- estratégia exacta para reutilizar componentes HTML sem introduzir ferramenta de build desnecessária;
- conteúdos institucionais finais;
- navegadores e dispositivos disponíveis para testes.

Estas decisões deverão ser confirmadas antes ou durante a Fase 0, sem bloquear a documentação actual.

## 11. Ponto de aprovação

O desenvolvimento do front-end não começará antes da aprovação explícita deste plano e da preparação do ramo correcto após o marco Git `v0.1`.
