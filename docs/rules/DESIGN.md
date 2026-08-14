# Regras de Design e Experiência

## Direcção principal

O ITC Talent Hub deve ser moderno, profissional, tecnológico, intuitivo e visualmente próprio. A interface deve impressionar pela hierarquia, profundidade, interacção e acabamento, não pela quantidade de efeitos.

Regra principal:

> Escuro, limpo, profissional, orientado por azul e centrado no conteúdo.

Quando houver dúvida entre acrescentar um efeito e simplificar, simplificar.

## Referências

- [Guia UI/UX](../references/ITC_Talent_Hub_Guia_Design_UI_UX.md)
- [Imagem de referência](../references/ui-ux-visual-reference.png)

![Referência visual de linguagem e profundidade](../references/ui-ux-visual-reference.png)

A imagem orienta a linguagem visual. Não copiar a marca, os textos, os gráficos, o roxo ou a composição exacta.

## Identidade própria

O produto deve parecer uma plataforma do ITC para estudantes, empresas e mentores. A diferenciação deve surgir de:

- perfis e projectos académicos reais;
- oportunidades e candidaturas;
- mentoria e antigos estudantes;
- linguagem jovem, directa e profissional;
- identidade azul consistente;
- componentes criados para os fluxos do MVP.

Evitar o aspecto de template SaaS genérico, portal escolar antigo, dashboard administrativo pesado ou cópia do LinkedIn.

## Paleta

| Token | Valor | Utilização principal |
|---|---|---|
| Azul-escuro principal | `#061A2F` | fundo, navegação, sidebar e rodapé |
| Azul-escuro secundário | `#0B2545` | cartões, painéis e superfícies elevadas |
| Azul principal | `#146CFF` | acção principal, ligação, selecção e indicador |
| Azul claro | `#4DA3FF` | hover, foco, ícone e brilho |
| Azul muito claro | `#DCEEFF` | badge, informação e superfície clara |
| Branco principal | `#FFFFFF` | título, texto em fundo escuro e superfície clara |
| Branco suave | `#F5F9FF` | fundo claro, input e contraste suave |

Proporção orientadora:

```text
60% azul-escuro
25% branco
15% azul
```

O azul destaca decisões e estados. Não deve competir consigo próprio em todos os elementos.

## Gradientes, sombras e brilho

- Utilizar gradientes apenas como apoio à hierarquia.
- Reservar o arco luminoso e o glow principal para o hero ou um momento focal.
- Manter sombras discretas e coerentes com a elevação.
- Não aplicar brilho a todos os cartões, ícones ou botões.
- Substituir qualquer influência roxa da referência por azul ou azul-claro.

## Tipografia

- Família principal prevista: Inter, com alternativas sans-serif do sistema.
- Títulos fortes, curtos e com entrelinha controlada.
- Corpo entre 14 e 16 px, conforme contexto e dispositivo.
- Não usar peso reduzido em texto pequeno sobre fundo escuro.
- Limitar largura de parágrafos para leitura confortável.

Escala orientadora:

```text
Hero: 48-64 px
Título de página: 32-40 px
Título de secção: 28-36 px
Título de cartão: 18-20 px
Corpo: 14-16 px
```

Em ecrãs pequenos, adaptar a escala sem comprometer hierarquia ou legibilidade.

## Espaçamento e forma

Escala de espaçamento:

```text
4, 8, 12, 16, 24, 32, 48, 64 e 96 px
```

Raios orientadores:

```text
Botões e inputs: 10-12 px
Cartões: 16-20 px
Painéis: 20-24 px
Navbar: 16-20 px
Avatares: circulares
```

Manter espaço negativo suficiente. Não comprimir conteúdo para mostrar tudo no primeiro ecrã.

## Composição da landing page

Ordem prevista:

```text
Navbar
Hero
Pré-visualização da plataforma
Destaques
Projectos
Oportunidades
Mentoria
Acção final
Rodapé
```

O hero deve combinar:

- badge curto ligado ao ITC;
- título de grande impacto;
- descrição directa;
- uma acção principal e uma secundária;
- arco azul luminoso;
- grelha ou linhas técnicas muito discretas;
- pré-visualização convincente do produto.

## Navegação

- Navbar compacta e sofisticada, com transparência controlada.
- Item actual claramente identificado.
- Uma acção principal por contexto.
- Rótulos simples e previsíveis.
- No dashboard, sidebar estável em desktop e menu apropriado em mobile.
- O utilizador deve perceber onde está, o que pode fazer e qual é o próximo passo.

## Componentes

Criar componentes reutilizáveis para navegação, botões, formulários, alertas, badges, cartões, estados vazios, carregamento, pesquisa, filtros, avatar, dropdown e tabs.

Os cartões devem ser específicos:

- **Projecto:** imagem, título, resumo, tecnologias, autor e acção.
- **Oportunidade:** empresa, título, tipo, localização, requisitos, prazo e acção.
- **Mentor:** fotografia, nome, área, experiência, competências, disponibilidade e acção.

Não usar o mesmo cartão genérico para conteúdos com prioridades diferentes.

## Estados e reacção ao internauta

Todo componente interactivo deve possuir, quando aplicável:

| Estado | Resposta esperada |
|---|---|
| Normal | função e hierarquia claras |
| Hover | elevação, cor ou contorno subtil |
| Foco | indicador visível, não dependente apenas de cor |
| Activo | selecção persistente e reconhecível |
| Desactivado | indisponibilidade clara, sem parecer erro |
| Carregamento | feedback imediato sem bloquear toda a página |
| Erro | mensagem específica e orientação de correcção |
| Sucesso | confirmação curta e próxima acção clara |

As transições devem durar, em geral, entre 160 e 240 ms. Respeitar a preferência por movimento reduzido e evitar alterações de layout inesperadas.

## Formulários

- Rótulo persistente para cada campo.
- Instruções apenas quando necessárias.
- Validação próxima do campo e resumo quando existirem vários erros.
- Foco azul visível.
- Mensagens que expliquem como corrigir.
- Nunca usar apenas placeholder como rótulo.
- Não apagar os valores válidos depois de um erro.

## Estados vazios e mensagens

Uma página vazia deve explicar:

1. o que ainda não existe;
2. por que é útil criá-lo;
3. qual é a próxima acção.

O tom deve ser directo, simples, jovem e profissional. Evitar linguagem burocrática ou entusiasmo artificial.

## Responsividade

- Desktop: grelhas completas, navegação persistente e melhor aproveitamento horizontal.
- Tablet: duas colunas quando o conteúdo permitir e sidebar recolhível.
- Mobile: uma coluna, menu compacto e acções acessíveis ao polegar.
- Não reduzir componentes até ficarem ilegíveis.
- Evitar rolagem horizontal, excepto em conteúdos que a exijam e tenham alternativa clara.
- Testar o conteúdo real, não apenas cartões vazios.

## Acessibilidade

- HTML semântico e ordem lógica de títulos.
- Navegação integral por teclado.
- Foco sempre visível.
- Contraste suficiente entre texto, fundo e estados.
- Alvos de toque confortáveis.
- Texto alternativo em imagens informativas.
- Ícones acompanhados por nome acessível quando representam acções.
- Erros associados aos campos correspondentes.
- Informação não transmitida apenas por cor.
- Animações compatíveis com movimento reduzido.

## Elementos proibidos

- roxo, verde ou gradientes arco-íris como estrutura visual;
- neon excessivo;
- glassmorphism em toda a interface;
- grandes sombras em todos os componentes;
- imagens stock genéricas de escritórios;
- estilos de ícones misturados;
- animações decorativas longas;
- demasiados tons de azul no mesmo componente;
- feed ou perfil copiado do LinkedIn;
- textos e gráficos copiados da referência.

## Lista de revisão visual

- A página parece pertencer ao ITC Talent Hub?
- Existe apenas uma acção principal?
- A informação mais importante é imediatamente reconhecível?
- Estados interactivos e feedback estão completos?
- O ecrã funciona com teclado e em mobile?
- O azul está a destacar, em vez de dominar tudo?
- Os efeitos apoiam o conteúdo?
- O resultado evita aparência genérica?
