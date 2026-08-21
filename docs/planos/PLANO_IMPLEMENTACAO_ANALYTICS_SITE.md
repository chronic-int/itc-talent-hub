# Plano de Implementação de Analytics no Site

## Estado

**Aprovado em 21 de Agosto de 2026 — implementação em curso no ramo `feature/analytics-site`.**

Este documento orienta a implementação de analytics na demonstração pública do ITC Talent Hub. A integração em `main` depende de Pull Request, verificações concluídas e aprovação de pelo menos um colaborador diferente do autor.

---

## 1. Decisão recomendada

Adoptar **Vercel Web Analytics** na primeira fase, apenas para visualizações de páginas em Production.

Razões:

- o site já está publicado na Vercel;
- Web Analytics está disponível no plano Hobby;
- a integração suporta HTML estático;
- os dados apresentados no painel são agregados;
- o serviço não usa cookies de terceiros para identificar visitantes;
- não é necessário introduzir Google Analytics, Tag Manager ou outro fornecedor no MVP;
- no plano Hobby, a recolha é interrompida quando a franquia aplicável é excedida, em vez de gerar cobrança adicional automática.

Eventos personalizados não fazem parte da primeira fase. Segundo a documentação actual da Vercel, essa funcionalidade está disponível nos planos Pro e Enterprise, não no plano Hobby utilizado pelo projecto.

As condições, limites e preços devem ser confirmados novamente no momento da implementação.

---

## 2. Objectivo

Responder, de forma agregada e sem identificar pessoas, às seguintes perguntas:

- quantas visitas recebe a demonstração;
- quais são as páginas públicas e demonstrativas mais consultadas;
- quais são as páginas de entrada;
- de que origens chegam as visitas, quando a política de referência o permitir;
- que proporção de acessos ocorre em computador, tablet e smartphone;
- que navegadores e sistemas operativos precisam de maior atenção no QA;
- se os convidados chegam à página de login e aos painéis demonstrativos.

Analytics deve apoiar decisões sobre navegação, conteúdo, compatibilidade e preparação da apresentação. Não deve ser usado para vigiar utilizadores individuais, reconstruir sessões, avaliar estudantes ou criar perfis comportamentais.

---

## 3. Estado técnico actual

O projecto possui:

- front-end estático em `frontend/`;
- 27 páginas navegáveis e quatro fragmentos HTML;
- `main.js` carregado nas 27 páginas navegáveis;
- navegação interna de painéis com `pushState` e o parâmetro `?area=`;
- parâmetros demonstrativos como `?id=` e `?tipo=`;
- sessões e permissões simuladas em `sessionStorage`;
- Production em `https://itc-talent-hub.vercel.app`;
- plano Vercel Hobby;
- nenhum back-end, API ou sistema de identidade real activo.

Esta arquitectura permite centralizar a activação num módulo pequeno, sem repetir manualmente o código de analytics em todas as páginas. Os parâmetros da URL exigem redacção antes da recolha, porque no futuro poderão transportar identificadores ou valores sensíveis.

---

## 4. Âmbito

### Incluído na primeira fase

- activação de Vercel Web Analytics no projecto correcto;
- visualizações de páginas em Production;
- módulo isolado de carregamento do script;
- desactivação em `localhost`, `127.0.0.1` e Preview Deployments;
- remoção de pesquisa e fragmento da URL antes do envio;
- aviso de privacidade adequado à demonstração;
- verificação de rede, consola, navegação e impacto visual;
- documentação de acesso, métricas, limites e reversão.

### Excluído da primeira fase

- Google Analytics, Google Tag Manager, Meta Pixel ou pixels publicitários;
- cookies próprios para identificação de visitantes;
- eventos personalizados;
- gravação de sessões, mapas de calor ou captura de ecrã;
- recolha de emails, nomes, palavras-passe, termos de pesquisa ou texto introduzido;
- envio de IDs de estudantes, projectos, oportunidades, candidaturas ou contas;
- cruzamento com dados académicos, profissionais ou de recrutamento;
- painel de analytics dentro da aplicação;
- Web Analytics API, tokens Vercel ou exportação automática;
- Speed Insights, que deve ter plano e aprovação próprios;
- alterações de DNS ou domínio.

---

## 5. Regras de privacidade e minimização

### 5.1 Dados proibidos

Nunca enviar para analytics:

- nome, email, telefone ou contacto;
- palavra-passe, token, código de sessão ou credencial;
- texto de comentários, biografias, pesquisas ou formulários;
- identificadores de utilizador, candidatura, conta ou auditoria;
- nome de ficheiro ou conteúdo de upload;
- estado disciplinar, académico, profissional ou de moderação;
- endereço completo ou localização precisa;
- dados provenientes de `sessionStorage`, `localStorage` ou futura base de dados.

### 5.2 Tratamento da URL

Na primeira fase, `beforeSend` deve:

1. aceitar apenas o hostname de Production aprovado;
2. remover todos os parâmetros de pesquisa;
3. remover o fragmento da URL;
4. manter apenas o `pathname` necessário à contagem agregada;
5. devolver `null` quando o endereço não puder ser normalizado com segurança.

Assim, URLs como:

```text
/pages/dashboard.html?area=perfil-publico&tipo=estudante&id=1
```

devem ser enviadas apenas como:

```text
/pages/dashboard.html
```

Esta opção reduz detalhe, mas impede que identificadores ou novos parâmetros sejam recolhidos por acidente. Como consequência, a primeira fase não distinguirá de forma fiável as áreas internas que partilham o mesmo ficheiro HTML.

### 5.3 Consentimento e informação

A ausência de cookies de terceiros não elimina a obrigação de transparência. Antes da activação deve existir uma nota de privacidade que identifique:

- a finalidade da medição;
- o fornecedor Vercel;
- as categorias agregadas recolhidas;
- o período de análise adoptado pela equipa;
- quem pode consultar os relatórios;
- o contacto responsável pelo projecto;
- o procedimento para desactivar a recolha.

A equipa deve validar as obrigações legais aplicáveis ao público e ao território antes de decidir se é necessário consentimento explícito. Este plano não substitui aconselhamento jurídico.

---

## 6. Desenho técnico proposto

### 6.1 Activação na Vercel

1. Abrir o projecto `itc-talent-hub` no painel Vercel.
2. Confirmar a equipa e o plano antes de activar a funcionalidade.
3. Abrir **Analytics** e seleccionar **Enable**.
4. Utilizar a rota first-party `/_vercel/insights/script.js`, criada pela Vercel depois da Deployment seguinte à activação.
5. Não activar Speed Insights, Web Analytics Plus, integrações pagas ou cartão de crédito como parte desta tarefa.
6. Publicar primeiro uma Preview a partir de um ramo temporário.

A Vercel cria as rotas de recolha depois da activação e da Deployment seguinte. O código não deve ser publicado antes de a funcionalidade estar activada, porque o script poderá responder com `404`.

### 6.2 Módulo do cliente

Criar:

```text
frontend/assets/js/analytics.js
```

Responsabilidades únicas do módulo:

- confirmar que o hostname é o domínio de Production aprovado;
- inicializar `window.va` segundo o exemplo oficial para HTML estático;
- configurar `beforeSend` antes de carregar o script remoto;
- normalizar a URL para `origin + pathname`;
- carregar uma única vez o caminho de script fornecido pela Vercel;
- falhar silenciosamente quando analytics estiver indisponível, sem afectar a interface.

O módulo não deve:

- ler a sessão demonstrativa;
- identificar o perfil seleccionado;
- observar campos de formulário;
- interceptar `fetch` da aplicação;
- alterar a navegação;
- mostrar mensagens de erro ao visitante;
- conter tokens ou segredos.

### 6.3 Carregamento nas páginas

Como `main.js` já é utilizado pelas 27 páginas navegáveis, a solução recomendada é carregar `analytics.js` uma única vez a partir desse ponto transversal. Os quatro ficheiros de `frontend/components/` não devem executar analytics isoladamente.

A implementação deve evitar:

- copiar o mesmo bloco para 27 páginas;
- instalar um gestor de pacotes apenas para esta funcionalidade;
- converter o projecto para uma framework;
- usar o script de depuração em Production;
- fixar um caminho de recolha diferente do fornecido pelo painel Vercel.

### 6.4 Ambientes

| Ambiente | Recolha | Regra |
|---|---|---|
| Local | Desactivada | `localhost` e `127.0.0.1` nunca enviam dados |
| Preview | Desactivada na primeira fase | QA sem contaminar os relatórios |
| Production | Activa | Apenas no hostname aprovado |

Se for necessário validar o pedido real numa Preview, utilizar temporariamente modo de depuração ou uma Preview controlada, sem misturar os resultados com Production.

---

## 7. Métricas da primeira fase

| Métrica | Finalidade | Decisão permitida |
|---|---|---|
| Visualizações | Perceber procura global | Priorizar páginas e conteúdo |
| Visitantes agregados | Estimar alcance | Preparar capacidade e demonstrações |
| Páginas | Identificar secções consultadas | Melhorar navegação e hierarquia |
| Referências | Conhecer canais de entrada | Melhorar convites e partilha |
| País ou região agregada | Compreender alcance geral | Rever idioma e disponibilidade |
| Dispositivo | Priorizar QA responsivo | Ajustar smartphone, tablet e computador |
| Navegador e sistema operativo | Detectar compatibilidade relevante | Priorizar testes técnicos |

Não criar objectivos baseados em número de utilizadores individuais nem interpretar visitas como candidaturas, contas válidas ou resultados académicos.

---

## 8. Eventos personalizados futuros

Esta fase só pode avançar depois de uma decisão de plano e de nova revisão de privacidade.

Catálogo máximo proposto:

| Evento | Propriedades permitidas | Proibido |
|---|---|---|
| `acesso_rapido_perfil` | `perfil`: enumeração fechada | Nome, email, ID ou sessão |
| `cta_publico` | `origem`: enumeração fechada | Texto livre ou URL externa completa |
| `area_demo_aberta` | `area`: enumeração fechada | IDs e parâmetros livres |

Regras:

- nomes e propriedades em português sem acentos;
- no máximo duas propriedades simples enquanto esse for o limite do plano;
- nenhuma propriedade obtida de texto introduzido pelo utilizador;
- lista permitida de valores no cliente e no futuro servidor;
- revisão de cada evento antes da publicação;
- não usar eventos para reproduzir uma sessão individual.

---

## 9. Custos, limites e governação

Na documentação consultada em 21 de Agosto de 2026, o plano Hobby inclui 50 000 eventos por ciclo mensal e uma janela de relatório de um mês. Cada visualização de página conta como evento. Ao ultrapassar a franquia Hobby, a recolha é interrompida depois do período de tolerância indicado pela Vercel.

Antes da activação:

- confirmar novamente limites e preços oficiais;
- manter o plano Hobby, salvo aprovação separada;
- não adicionar cartão de crédito;
- restringir o painel de analytics aos membros aprovados da equipa Vercel;
- nomear uma pessoa responsável pela revisão mensal;
- definir revisão inicial depois de 7 dias e revisão de valor depois de 30 dias;
- desactivar analytics se não gerar decisões úteis.

Relatórios exportados não devem ser adicionados ao Git quando contiverem dados operacionais. Qualquer exportação deve ter destino, acesso e retenção aprovados.

---

## 10. Plano de implementação

### Fase 0 — Aprovação

1. Aprovar Vercel Web Analytics como fornecedor.
2. Aprovar recolha apenas em Production.
3. Aprovar a nota de privacidade.
4. Confirmar limites do plano Hobby.
5. Criar ramo temporário a partir de `main`.

### Fase 1 — Preparação na Vercel

1. Activar Web Analytics no projecto correcto.
2. Registar o caminho de script fornecido.
3. Confirmar que não foi activado nenhum produto pago.

### Fase 2 — Implementação

1. Criar `frontend/assets/js/analytics.js`.
2. Implementar a restrição de hostname.
3. Implementar `beforeSend` com remoção de pesquisa e fragmento.
4. Ligar o módulo ao ponto transversal usado pelas 27 páginas.
5. Adicionar ou actualizar o aviso de privacidade.
6. Actualizar os testes estáticos e a documentação.

### Fase 3 — Preview e QA

1. Confirmar que Local e Preview não enviam pedidos.
2. Confirmar que a interface funciona quando o script é bloqueado.
3. Executar os testes actuais de HTML, CSS e JavaScript.
4. Verificar consola, rede, navegação e responsividade.
5. Rever o diff e obter aprovação.

### Fase 4 — Production

1. Integrar o ramo aprovado em `main`.
2. Aguardar a Deployment ficar `Ready`.
3. Confirmar pedido para o endpoint de visualização da Vercel.
4. Inspeccionar o pedido e garantir ausência de dados proibidos.
5. Confirmar a primeira visualização no painel.
6. Registar commit, Deployment, data e responsável.

### Fase 5 — Operação

1. Rever dados depois de 7 dias.
2. Excluir tráfego interno dos relatórios por processo, quando possível.
3. Rever utilidade, acesso e retenção depois de 30 dias.
4. Decidir se a recolha deve continuar, ser ajustada ou desactivada.

---

## 11. Verificações obrigatórias

### Local

- nenhuma chamada para `/_vercel/insights/` ou para o caminho único de analytics;
- site funcional quando o script não existe ou é bloqueado;
- 31 ficheiros HTML e cinco ficheiros CSS aprovados pelo teste actual;
- sintaxe de todos os ficheiros JavaScript aprovada;
- `git diff --check` sem erros;
- nenhuma chave, token ou segredo no diff.

### Preview

- analytics desactivado por defeito;
- sem erros de consola;
- navegação pública e os quatro acessos demonstrativos funcionais;
- nenhum parâmetro, ID ou conteúdo de formulário transmitido.

### Production

- script carregado uma única vez por página;
- pedido de visualização responde sem `404`;
- URL enviada sem pesquisa nem fragmento;
- nenhuma chamada de evento personalizado;
- nenhum dado da sessão demonstrativa transmitido;
- cabeçalhos de segurança existentes preservados;
- ausência de regressão visual e funcional;
- primeira visita visível no painel depois do tempo de processamento aplicável.

---

## 12. Critérios de aceitação

- [x] Vercel Web Analytics aprovado e activado no projecto correcto.
- [x] Nenhum produto pago activado sem autorização separada.
- [x] Módulo isolado e carregado uma única vez.
- [x] Recolha limitada a Production.
- [x] Local e Preview não enviam dados.
- [x] Pesquisa e fragmento removidos da URL.
- [x] Nenhum dado pessoal, credencial, ID ou texto livre transmitido.
- [ ] Nota de privacidade publicada antes da recolha.
- [x] Site funciona quando analytics é bloqueado.
- [x] Testes estáticos e funcionais aprovados.
- [ ] Pedido de visualização confirmado em Production.
- [ ] Primeiro dado agregado confirmado no painel.
- [x] Commit, Deployment Preview e responsável registados.
- [x] Procedimento de reversão validado.

### Registo de execução

- **Responsável:** `chronic-int`;
- **Ramo:** `feature/analytics-site`;
- **Commit inicial:** `356215f`;
- **Pull Request:** [#1 — analytics, privacidade e regra obrigatória de PR](https://github.com/chronic-int/itc-talent-hub/pull/1);
- **Preview:** [Deployment do ramo de implementação](https://itc-talent-hub-git-feature-analytics-site-chronic-ints-projects.vercel.app);
- **Revisor solicitado:** `keke705`;
- **Checks remotos:** dois de dois aprovados;
- **Produção:** inalterada, aguardando aprovação do Pull Request e autorização explícita para o merge.

Os itens de Production permanecem por concluir até a integração cumprir a regra de Pull Request.

---

## 13. Reversão

Se houver recolha indevida, erro, custo inesperado ou regressão:

1. desactivar Web Analytics no painel Vercel;
2. remover o carregamento de `analytics.js` através de um ramo de correcção;
3. publicar a correcção depois de aprovação;
4. confirmar que já não existem pedidos de recolha;
5. avaliar a eliminação ou retenção dos dados junto da Vercel;
6. invalidar imediatamente qualquer token que tenha sido exposto;
7. registar a causa e a acção correctiva.

O site deve continuar funcional durante toda a reversão.

---

## 14. Condições de paragem

Parar e pedir orientação quando:

- o painel pedir cartão de crédito, upgrade ou compra;
- o caminho de script não corresponder à documentação actual;
- for necessário recolher dados pessoais ou identificadores;
- a equipa pretender distinguir utilizadores ou reconstruir sessões;
- faltar uma decisão sobre privacidade e transparência;
- analytics aparecer activo em Local ou Preview;
- o script provocar erro, atraso relevante ou quebra do fluxo principal;
- houver conflito entre o fornecedor, o público do projecto e as obrigações legais aplicáveis.

---

## 15. Fontes oficiais consultadas

- [Vercel Web Analytics](https://vercel.com/docs/analytics)
- [Getting started with Vercel Web Analytics](https://vercel.com/docs/analytics/quickstart)
- [Privacy and Compliance](https://vercel.com/docs/analytics/privacy-policy)
- [Advanced Web Analytics Config](https://vercel.com/docs/analytics/package)
- [Pricing for Web Analytics](https://vercel.com/docs/analytics/limits-and-pricing)
- [Using Web Analytics](https://vercel.com/docs/analytics/using-web-analytics)
- [Tracking custom events](https://vercel.com/docs/analytics/custom-events)
- [Web Analytics troubleshooting](https://vercel.com/docs/analytics/troubleshooting)

As fontes devem ser revistas novamente no momento da implementação, porque disponibilidade, limites, preços, caminhos de recolha e funcionalidades por plano podem mudar.
