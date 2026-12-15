# Plano de Estrutura e Preparação Git - ITC Talent Hub

> **Registo histórico — não é especificação vigente.** Este plano preserva as decisões iniciais de estrutura e Git. As referências a Python/Flask ou a um estado anterior do produto não definem a arquitectura actual. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md) e [a preparação de integração PHP/MySQL](../frontend-handoff.md). A nota não apaga o histórico nem autoriza a reactivação do plano.

> **Nota de estado — Fase 1:** este plano é histórico. As referências a Python ou Flask abaixo descrevem a proposta anterior e estão ultrapassadas; a decisão actual para o backend futuro é PHP + MySQL. Nenhuma integração é implementada nesta fase.

## Estado

**Aprovado e executado.** A estrutura documental e a preparação Git foram concluídas, e o marco `v0.1` foi autorizado em 14 de Agosto de 2026.

## 1. Objectivo deste passo

Criar a estrutura organizacional do projecto, preparar a documentação inicial e configurar correctamente o repositório Git para futura publicação.

Este passo **não começa pela execução ou implementação de código**. Não serão criadas rotas Flask, páginas funcionais, modelos, consultas SQL ou testes da aplicação.

## 2. Situação actual

- O repositório Git local já está inicializado.
- O ramo actual é `main`.
- Ainda não existem commits.
- O PDF `ITC_Talent_Hub_Plano_MVP_Equipa.pdf` encontra-se na raiz e ainda não está sob controlo de versão.
- O plano `PLANO_DE_EXECUCAO_INICIAL.md` encontra-se na raiz e ainda não está sob controlo de versão.
- Não existe repositório remoto configurado.

## 3. Princípios de execução

1. Criar primeiro a estrutura, a documentação e as regras do repositório.
2. Não criar ficheiros de código vazios apenas para preencher a árvore do projecto.
3. Utilizar marcadores mínimos, como `.gitkeep`, somente nas pastas vazias que devam ser acompanhadas pelo Git.
4. Não guardar credenciais, palavras-passe, chaves ou dados privados.
5. Não publicar nem enviar conteúdo para um serviço remoto sem autorização específica.
6. Apresentar um relatório Markdown do trabalho concluído e do trabalho seguinte antes de avançar para código.

## 4. Etapas a executar depois da primeira aprovação

### Etapa 1 - Confirmar o conteúdo e os limites do repositório

- Rever o estado actual do Git.
- Confirmar os ficheiros que serão incluídos na estrutura inicial.
- Verificar que não existem credenciais ou outros dados sensíveis.
- Preservar o PDF original sem alterações.

### Etapa 2 - Criar a estrutura de pastas, sem código funcional

Criar a estrutura prevista no plano do MVP:

```text
frontend/
  pages/
    profile/
    projects/
    opportunities/
    mentorship/
    admin/
  assets/
    css/
    js/
    images/
  components/

backend/
  routes/
  models/
  services/
  utils/

database/
uploads/
  profiles/
  projects/
tests/
docs/
```

Nesta etapa não serão criados `app.py`, `config.py`, módulos Python, páginas HTML, folhas CSS, JavaScript, scripts SQL ou testes funcionais.

### Etapa 3 - Criar a documentação principal

Criar `README.md` com:

- visão e objectivo do ITC Talent Hub;
- perfis abrangidos;
- âmbito obrigatório do MVP;
- funcionalidades secundárias e elementos fora do MVP;
- tecnologias previstas;
- fluxo principal da demonstração;
- estrutura do repositório;
- estratégia de ramos;
- instruções de contribuição;
- indicação clara de que a aplicação ainda não foi implementada.

Criar em `docs/`:

- `features.md`, com o âmbito funcional organizado por prioridade;
- `database-model.md`, com o modelo de dados previsto, sem criar ainda o esquema SQL;
- `presentation.md`, com o fluxo previsto para a demonstração na feira.

### Etapa 4 - Preparar o Git para futura publicação

Criar e configurar:

- `.gitignore`, cobrindo Python, Flask, ambientes virtuais, `.env`, caches, editores, sistema operativo, bases locais e uploads privados;
- `.gitattributes`, para normalizar finais de linha, identificar ficheiros de texto e tratar o PDF como binário;
- `.editorconfig`, para manter codificação, indentação e finais de linha consistentes na equipa;
- `.env.example`, apenas com nomes de variáveis e valores de exemplo, sem segredos;
- `CONTRIBUTING.md`, com regras para ramos, commits, revisões e integração;
- documentação da estratégia `main`, `develop` e `feature/*`.

Também serão efectuadas as seguintes verificações de configuração:

- confirmar que o ramo principal se chama `main`;
- verificar `user.name` e `user.email` do Git antes de criar qualquer commit;
- não alterar configurações globais do utilizador sem autorização;
- confirmar que ficheiros sensíveis são realmente ignorados;
- confirmar que não existe um remoto incorrecto ou inesperado;
- preparar o repositório para receber posteriormente um remoto GitHub ou equivalente.

Se a identidade Git estiver ausente, será solicitada ao utilizador antes do primeiro commit. A licença do projecto também não será escolhida automaticamente; será indicada como decisão pendente caso o repositório venha a ser público.

### Etapa 5 - Verificar a preparação para publicação

Antes de declarar a estrutura concluída:

- validar a árvore de pastas;
- verificar a codificação e os finais de linha;
- executar `git diff --check` quando aplicável;
- confirmar o comportamento de `.gitignore` e `.gitattributes`;
- procurar credenciais ou segredos introduzidos por engano;
- confirmar que o PDF continua intacto;
- rever todos os ficheiros que ficariam incluídos no primeiro commit;
- confirmar que o repositório pode ser publicado sem expor ficheiros locais ou privados.

### Etapa 6 - Criar o relatório de estado

Depois de criar a estrutura e preparar o Git, criar `ESTADO_DO_PROJECTO.md` com duas secções principais:

#### Trabalho concluído

- estrutura criada;
- documentação criada;
- ficheiros de configuração Git criados;
- verificações executadas e respectivos resultados;
- decisões já confirmadas;
- estado actual dos ramos, commits e remoto.

#### Trabalho seguinte

- decisões ainda pendentes, incluindo licença e destino remoto;
- criação do primeiro commit e da etiqueta `v0.1`;
- criação do ramo `develop`;
- eventual publicação no GitHub;
- planeamento do front-end;
- implementação posterior da aplicação.

O ficheiro `ESTADO_DO_PROJECTO.md` será apresentado ao utilizador. Nesse momento, a execução será novamente suspensa para revisão.

## 5. Segundo ponto de aprovação

Depois da apresentação de `ESTADO_DO_PROJECTO.md`, será necessária nova confirmação antes de:

- criar o primeiro commit;
- criar a etiqueta `v0.1`;
- criar ou mudar para o ramo `develop`;
- configurar um remoto;
- publicar o repositório;
- iniciar qualquer código funcional.

## 6. Preparação final do Git após a segunda aprovação

Se o relatório for aprovado e a identidade Git estiver correctamente definida:

1. adicionar ao controlo de versão apenas os ficheiros aprovados;
2. criar um primeiro commit claro e verificável;
3. marcar a estrutura inicial como `v0.1`;
4. criar o ramo `develop` a partir de `main`;
5. manter `main` estável;
6. deixar o repositório pronto para receber um remoto e ser publicado.

A criação do repositório remoto e o envio para GitHub ou outro serviço só acontecerão mediante autorização específica e disponibilidade do endereço ou da conta de destino.

## 7. Fora do âmbito desta execução

Até ao relatório e à segunda aprovação, não serão efectuados:

- código Python ou Flask;
- páginas HTML, CSS ou JavaScript;
- esquema ou consultas MySQL;
- instalação de dependências;
- testes funcionais da aplicação;
- commits, etiquetas ou publicação remota;
- alterações ao PDF original.

## 8. Resultado esperado

O resultado desta primeira execução será uma estrutura documental organizada e um repositório Git correctamente preparado para publicação, acompanhado por `ESTADO_DO_PROJECTO.md`, que mostrará claramente o que foi concluído e o que deverá ser feito a seguir.

## 9. Primeiro ponto de aprovação

A criação da estrutura e a preparação Git começarão apenas depois da aprovação explícita deste plano revisto.
