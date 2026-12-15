# Regras de Código e Clean Code

## Princípio

O código deve parecer escrito e revisto por uma pessoa que compreende o problema: simples, directo, consistente e sem abstracções decorativas.

## Idioma dos identificadores

Utilizar português, sem acentos, nos conceitos de domínio:

- variáveis;
- funções e métodos;
- classes de domínio;
- constantes;
- mensagens internas controladas pela aplicação.

Exemplos:

```text
utilizador_actual
lista_projectos
obter_oportunidades_activas
validar_candidatura
LIMITE_TENTATIVAS_LOGIN
```

Manter o nome oficial quando for exigido ou reconhecido externamente:

- APIs e bibliotecas;
- métodos e convenções de frameworks;
- cabeçalhos HTTP;
- variáveis de ambiente já aprovadas;
- nomes de ficheiros técnicos definidos pela estrutura;
- contratos externos e formatos de dados.

Não misturar português e inglês no mesmo conceito sem motivo.

## Convenções por linguagem

### PHP (backend futuro)

- `camelCase` para métodos e funções;
- `PascalCase` para classes;
- `UPPER_SNAKE_CASE` para constantes;
- separar rotas, regras de negócio e acesso à persistência;
- não misturar SQL, regras de negócio e construção de HTML na mesma função.

### JavaScript

- `camelCase` para variáveis e funções;
- `PascalCase` para classes ou construtores;
- constantes globais claramente identificadas;
- preferir `const`, usar `let` quando existir reatribuição e evitar `var`;
- não guardar estado global sem necessidade.

### MySQL (base de dados futura)

- utilizar consultas parametrizadas;
- manter nomes de domínio consistentes com o modelo de dados aprovado;
- não alterar o esquema de dados sem autorização específica.

### HTML e CSS

- HTML semântico;
- classes CSS descritivas, sem depender do aspecto momentâneo;
- nomes de domínio em português, sem acentos;
- evitar estilos inline;
- evitar IDs como mecanismo principal de estilização;
- manter tokens visuais centralizados.

## Funções e responsabilidades

- Uma função deve executar uma responsabilidade reconhecível.
- O nome deve explicar a intenção, não a implementação acidental.
- Preferir retornos simples e fluxo legível.
- Reduzir aninhamento com validações antecipadas quando isso melhorar clareza.
- Não usar parâmetros booleanos ambíguos.
- Agrupar dados relacionados quando a lista de parâmetros perder legibilidade.

Não impor um limite artificial de linhas. Dividir quando existirem responsabilidades diferentes, não apenas porque a função cresceu.

## Organização por camadas

- Rotas recebem pedidos e coordenam respostas.
- Validadores verificam dados de entrada.
- Serviços aplicam regras de negócio.
- Persistência executa operações na base de dados.
- Templates apresentam dados preparados.
- Configuração lê variáveis de ambiente e define opções.

Não colocar SQL, regras de negócio e construção de HTML na mesma função.

## Simplicidade

- Resolver primeiro o caso real do MVP.
- Evitar padrões de projecto sem problema concreto.
- Não criar interfaces, fábricas ou classes para uma única operação simples.
- Não generalizar antes de existir repetição estável.
- Preferir estruturas conhecidas pela equipa.
- Remover código morto e alternativas comentadas.

## Comentários e documentação

- Explicar por que existe uma restrição ou decisão pouco evidente.
- Não repetir o que o código já diz.
- Não escrever comentários genéricos como “processar dados”.
- Não inserir cabeçalhos artificiais em todas as funções.
- Manter docstrings em APIs internas relevantes, regras de negócio e pontos de integração.
- Actualizar comentários quando o comportamento mudar.

## Validação e erros

- Validar dados nas fronteiras da aplicação.
- Não usar excepções para fluxo normal previsível.
- Capturar apenas erros que possam ser tratados ou contextualizados.
- Preservar informação técnica nos registos protegidos.
- Mostrar ao utilizador mensagens seguras, específicas e úteis.
- Não ignorar erros silenciosamente.

## Configuração e segredos

- Configuração variável fora do código.
- Segredos apenas em variáveis de ambiente.
- Valores predefinidos apenas para opções não sensíveis.
- Falhar com mensagem clara quando uma configuração obrigatória estiver ausente.

## Testes

- Nomes em português que descrevam o comportamento.
- Um teste deve explicar cenário, acção e resultado.
- Cobrir fluxos válidos, falhas esperadas, permissões e controlos de segurança.
- Evitar testes dependentes da ordem de execução.
- Usar dados pequenos, determinísticos e fictícios.

## Código humano

Evitar sinais de código automático sem revisão:

- comentários excessivos;
- funções genéricas sem ligação ao domínio;
- tratamento de casos impossíveis sem justificação;
- padrões diferentes para problemas iguais;
- nomes vagos como `data`, `item`, `obj` ou `temp` quando existe um termo de domínio;
- blocos longos produzidos de uma vez sem integração incremental;
- documentação que prometa comportamento inexistente.

## Lista de revisão

- Os nomes revelam a intenção e estão em português quando são de domínio?
- Cada camada cumpre a sua responsabilidade?
- Existe duplicação relevante?
- A solução é proporcional ao MVP?
- Os erros são tratados de forma útil e segura?
- Os testes cobrem o comportamento alterado?
- Um colega consegue compreender o fluxo sem explicação adicional?
