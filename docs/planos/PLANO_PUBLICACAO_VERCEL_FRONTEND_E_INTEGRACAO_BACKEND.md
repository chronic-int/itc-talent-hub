# Plano de Publicação do Front-end na Vercel e Preparação da Integração do Back-end

> **Registo histórico — não é especificação vigente.** O registo de publicação continua a documentar o que foi feito; a proposta futura de backend e as referências a perfis que divirjam das decisões actuais estão suplantadas. O backend futuro é PHP/MySQL e não está integrado. Consultar [o estado oficial](../../ESTADO_DO_PROJECTO.md) e [a preparação de integração actual](../frontend-handoff.md).

> **Nota de estado — Fase 1:** este plano é histórico. As referências a Flask abaixo descrevem a proposta anterior e estão ultrapassadas; a decisão actual para o backend futuro é PHP + MySQL. Nenhuma integração é implementada nesta fase.

## Estado

**Primeira publicação de produção concluída em 21 de Agosto de 2026.**

O utilizador autorizou a criação do projecto Vercel e a publicação pública do front-end como demonstração. Continuam fora do âmbito alterações de DNS, instalação da Vercel CLI, criação de variáveis secretas, implementação do back-end, ligação à base de dados e uploads reais.

### Registo da execução

- **URL pública:** [https://itc-talent-hub.vercel.app](https://itc-talent-hub.vercel.app)
- **Projecto Vercel:** `itc-talent-hub`, na equipa `chronic-int's projects`, plano Hobby
- **Repositório:** `chronic-int/itc-talent-hub`, privado no GitHub
- **Ramo de produção:** `main`
- **Commit da configuração publicada:** `7aab5b3`
- **Conteúdo publicado:** apenas `frontend/`
- **Variáveis de ambiente:** nenhuma; os dez valores exemplificativos detectados em `.env.example` foram removidos antes da Deployment
- **Acesso:** público, por decisão explícita, com dados fictícios, aviso de demonstração e bloqueio de indexação

---

## 1. Objectivo

Publicar o front-end demonstrativo do ITC Talent Hub na Vercel, mantendo-o funcional durante a continuação do desenvolvimento visual e de experiência, sem activar ainda o back-end Flask, a base de dados MySQL, uploads reais ou autenticação de produção.

Ao mesmo tempo, a preparação deve evitar que o front-end fique acoplado aos dados demonstrativos. A futura API deverá poder substituir gradualmente os dados locais sem obrigar a redesenhar as páginas ou a alterar todas as rotas de uma só vez.

---

## 2. Resultado pretendido

No fim da primeira publicação:

- o conteúdo servido pela Vercel será exclusivamente o directório `frontend/`;
- a entrada `/` encaminhará temporariamente para `/pages/index.html`;
- HTML, CSS, JavaScript e componentes carregados por `fetch` funcionarão sob HTTPS;
- os dados continuarão fictícios e guardados apenas no navegador;
- não existirão endpoints reais em `/api`, ligações MySQL, uploads ou segredos no cliente;
- a Deployment de desenvolvimento ficará protegida ou assumidamente pública, conforme decisão explícita anterior à publicação;
- `main` continuará a ser o ramo de produção, sem ramos permanentes adicionais;
- as alterações futuras poderão ser validadas numa Preview Deployment antes de chegarem à produção;
- a arquitectura do cliente ficará preparada para consumir `/api/v1` numa fase posterior.

---

## 3. Diagnóstico do estado actual

### 3.1 Arquitectura existente

O projecto possui actualmente:

- front-end estático em `frontend/`, sem processo de compilação;
- 30 páginas e componentes HTML;
- CSS e JavaScript sem dependências externas;
- componentes partilhados carregados por `fetch`;
- caminhos relativos controlados por `data-raiz`;
- dados fictícios definidos em JavaScript;
- sessão, moderação e auditoria demonstrativas em `sessionStorage`;
- back-end, base de dados e uploads reais ainda não implementados.

### 3.2 Implicações para a publicação

1. A página inicial não se encontra na raiz de `frontend/`, mas em `frontend/pages/index.html`.
2. Um simples *rewrite* de `/` manteria o endereço do navegador na raiz e poderia alterar a resolução dos links relativos das páginas. Na primeira versão deve usar-se um redireccionamento temporário para `/pages/index.html`.
3. Não se devem activar `cleanUrls` nem rotas amigáveis antes de rever todos os links, redireccionamentos e cálculos de URL do JavaScript.
4. Os ficheiros não possuem nomes com hash. Não se deve aplicar cache longa e imutável aos recursos durante esta fase de desenvolvimento.
5. A autenticação demonstrativa no cliente não protege páginas, perfis ou acções administrativas.
6. Um repositório GitHub privado não torna automaticamente uma Deployment da Vercel privada.

---

## 4. Âmbito da primeira fase

### Incluído

- configuração estática da Vercel;
- validação automática antes de cada Deployment;
- redireccionamento da raiz;
- cabeçalhos de segurança compatíveis com o front-end actual;
- Preview Deployment para revisão;
- verificação visual, funcional e responsiva;
- documentação do endereço, ambiente e procedimento de reversão;
- preparação conceptual da fronteira entre dados demonstrativos e API.

### Excluído

- implementação ou publicação de Flask;
- criação ou migração de MySQL;
- autenticação real;
- processamento de formulários no servidor;
- envio de emails;
- uploads persistentes;
- domínio personalizado e alterações de DNS;
- analytics com recolha de dados pessoais;
- conversão do front-end para uma framework;
- alteração global das rotas `.html`;
- instalação de dependências sem necessidade aprovada.

---

## 5. Estratégia de ambientes e Git

### 5.1 Ambientes

| Ambiente | Finalidade | Dados | Acesso recomendado |
|---|---|---|---|
| Local | Desenvolvimento diário | Fictícios | `127.0.0.1` |
| Preview | QA, revisão visual e demonstração interna | Fictícios | Vercel Authentication |
| Production | Marco aprovado e endereço estável | Fictícios até à integração da API | Decisão explícita antes da promoção |

### 5.2 Ramos

- `main` permanece como ramo de produção.
- Ramos curtos `feature/*` podem ser criados apenas durante uma alteração aprovada para gerar uma Preview Deployment.
- Cada ramo temporário deve ser integrado e eliminado após aprovação, voltando a existir apenas `main` como ramo permanente.
- Se a equipa decidir não utilizar ramos temporários, a alternativa é criar previews manuais através da Vercel CLI ou do painel a partir de um commit seleccionado. Essa opção exige aprovação separada para instalar ou utilizar a CLI.
- Um `push` para `main` produzirá uma Deployment de produção quando a integração Git estiver activa; por isso, `main` não deve receber alterações ainda não revistas.

---

## 6. Configuração estática proposta

### 6.1 Ficheiro `vercel.json`

Criar `vercel.json` na raiz do repositório, sujeito a validação no momento da execução:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "node tests/verificar_html_css.js",
  "outputDirectory": "frontend",
  "redirects": [
    {
      "source": "/",
      "destination": "/pages/index.html",
      "permanent": false
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    }
  ]
}
```

Razões:

- `outputDirectory` impede que `backend/`, `database/`, `docs/` e outros ficheiros do repositório sejam servidos como site;
- o teste existente funciona como barreira mínima de publicação;
- o redireccionamento `307` evita cache permanente enquanto as rotas estão em evolução;
- o endereço `/pages/index.html` mantém a base esperada pelos links relativos;
- os cabeçalhos propostos reduzem riscos básicos sem prometer segurança de aplicação.

### 6.2 Decisões adiadas

- **Content-Security-Policy:** adicionar primeiro em modo de relatório depois de inventariar scripts, estilos, imagens e compatibilidade com a Vercel Toolbar.
- **HSTS:** avaliar apenas quando o domínio e todos os subdomínios estiverem definitivamente sob HTTPS.
- **Cache imutável:** activar apenas depois de introduzir nomes de ficheiro versionados ou com hash.
- **`cleanUrls`:** não activar até remover dependências das extensões `.html` e validar todos os caminhos.
- **Domínio personalizado:** deixar fora da fase inicial para evitar alterações de DNS antes da aprovação do front-end.

---

## 7. Configuração do projecto na Vercel

### Passo 1 — Preparar o repositório

1. Confirmar árvore Git limpa.
2. Executar os testes da secção 11.
3. Criar e rever `vercel.json`.
4. Confirmar que `.env`, bases de dados locais, uploads e credenciais não estão acompanhados pelo Git.
5. Rever a lista exacta de ficheiros incluídos na Deployment.

### Passo 2 — Importar o repositório

1. Entrar na conta Vercel aprovada.
2. Importar `chronic-int/itc-talent-hub` a partir do GitHub.
3. Confirmar o proprietário e a equipa correctos antes de criar o projecto.
4. Seleccionar o *Framework Preset* `Other`.
5. Manter a raiz do projecto na raiz do repositório.
6. Confirmar `node tests/verificar_html_css.js` como Build Command.
7. Confirmar `frontend` como Output Directory.
8. Não criar variáveis de ambiente na fase estática.
9. Confirmar `main` como Production Branch.

### Passo 3 — Decidir a exposição antes do primeiro envio

Escolher explicitamente uma destas opções:

1. **Preview protegida — recomendada durante o desenvolvimento:** activar Vercel Authentication com Standard Protection e partilhar apenas com membros autorizados.
2. **Demonstração pública:** aceitar que todo o conteúdo demonstrativo, incluindo áreas administrativas simuladas, pode ser visto e manipulado no navegador; mostrar aviso visível de ambiente demonstrativo e não utilizar dados reais.
3. **Produção privada:** confirmar previamente um plano e um método da Vercel que protejam também o domínio de produção. No plano Hobby, Standard Protection não protege o domínio de produção actual.

Não avançar se a equipa esperar privacidade de produção sem existir uma opção de protecção adequada.

### Passo 4 — Criar a primeira Preview Deployment

1. Publicar primeiro como Preview, nunca directamente como marco final.
2. Registar URL, commit, data e ambiente.
3. Inspeccionar os registos de construção.
4. Confirmar que apenas ficheiros estáticos foram publicados.
5. Executar todos os ensaios remotos da secção 11.

### Passo 5 — Promover um marco aprovado

1. Obter aprovação visual e funcional.
2. Confirmar novamente a política de acesso.
3. Integrar o commit aprovado em `main`.
4. Verificar a Deployment de produção criada a partir do mesmo commit.
5. Guardar a URL anterior para reversão.

---

## 8. Continuação do desenvolvimento do front-end

Cada alteração deve seguir este ciclo:

```text
Alteração local
  -> testes estáticos
  -> Preview Deployment
  -> revisão em mobile, tablet e computador
  -> aprovação
  -> integração em main
  -> Deployment de produção
```

Regras durante esta fase:

- manter apenas dados fictícios;
- não recolher palavras-passe reais;
- não apresentar a sessão do cliente como autenticação segura;
- não adicionar segredos a ficheiros JavaScript ou HTML;
- manter os estados demonstrativos isolados de futuros serviços de API;
- não alterar rotas e estrutura de pastas apenas para obter URLs mais curtos;
- registar limitações conhecidas em `ESTADO_DO_PROJECTO.md` nos pontos de controlo aprovados.

---

## 9. Preparação para a futura API

### 9.1 Fronteira no cliente

Antes de ligar o back-end, introduzir gradualmente:

```text
frontend/assets/js/
  config.js             configuração pública do cliente
  api-client.js         pedidos HTTP, timeout e erros normalizados
  dados-demo.js         fonte de dados fictícios existente
  servicos/
    perfis.js
    projectos.js
    oportunidades.js
    candidaturas.js
    mentoria.js
```

Cada serviço deverá poder obter dados de uma de duas fontes:

- `demo`: dados locais e `sessionStorage`;
- `api`: pedidos HTTP ao servidor.

Não criar uma camada genérica sem responsabilidade. A separação deve ser feita fluxo a fluxo quando a respectiva API existir.

### 9.2 Contrato de API recomendado

- prefixo relativo: `/api/v1`;
- JSON com estrutura consistente;
- códigos HTTP adequados;
- timeout e cancelamento no cliente;
- mensagens públicas sem detalhes internos;
- paginação nas listagens;
- identificadores técnicos estáveis;
- datas em ISO 8601 no contrato e formatação PT-PT apenas na apresentação.

Usar caminhos relativos quando front-end e API partilharem o domínio. Isto evita fixar URLs de Preview e reduz configuração CORS. Se o back-end usar outro domínio, definir apenas a URL pública da API no cliente e configurar no servidor uma lista CORS explícita por ambiente.

### 9.3 Variáveis e segredos

Pode existir no navegador:

- URL pública da API;
- nome do ambiente;
- sinalizador `demo` ou `api`.

Nunca pode existir no navegador:

- `SECRET_KEY` do Flask;
- credenciais MySQL;
- tokens administrativos;
- chaves privadas;
- segredos de email ou armazenamento;
- ligações de base de dados.

Qualquer variável incorporada no JavaScript entregue ao navegador deve ser considerada pública, mesmo quando tiver sido definida no painel da Vercel.

---

## 10. Decisão futura sobre o back-end e a base de dados

Esta decisão fica fora da primeira publicação e deve ter um ponto de controlo próprio.

### Opção A — Flask em Vercel Functions

Vantagens:

- domínio único e API relativa;
- integração simples com as Deployments;
- menor configuração CORS;
- deploy coordenado do cliente e da API.

Pontos a validar:

- o Python Runtime da Vercel encontra-se actualmente em Beta;
- limites de execução, tamanho e ligações concorrentes;
- gestão do *pool* MySQL num ambiente de funções;
- região da função próxima da base de dados;
- ausência de persistência no sistema de ficheiros local;
- uploads num armazenamento de objectos, não em `uploads/` da aplicação.

### Opção B — Flask num serviço separado

Vantagens:

- ciclo de publicação independente;
- maior controlo sobre processo, ligações MySQL e tarefas duradouras;
- migração mais directa de uma aplicação Flask tradicional.

Pontos a validar:

- CORS restrito aos domínios Vercel aprovados;
- URLs diferentes para Preview e Production;
- HTTPS obrigatório;
- observabilidade e reversão independentes;
- custo e manutenção do serviço.

### Base de dados

Antes de escolher o fornecedor MySQL:

1. confirmar localização, custo, cópias de segurança e recuperação;
2. exigir TLS e credenciais diferentes por ambiente;
3. usar uma conta da aplicação com permissões mínimas;
4. testar o comportamento de ligações em funções ou contentores;
5. executar migrações controladas, nunca durante pedidos normais;
6. manter dados de Preview separados dos dados de Production;
7. nunca expor a base de dados directamente ao navegador.

---

## 11. Verificações obrigatórias

### 11.1 Antes da Deployment

```powershell
node --check frontend/assets/js/admin.js
node --check frontend/assets/js/area-autenticada.js
node tests/verificar_html_css.js
git diff --check
git status --short --branch
```

Complementar com:

- verificação de sintaxe de todos os ficheiros JavaScript;
- pesquisa de segredos e ficheiros `.env`;
- validação de ligações e recursos locais;
- confirmação de que `vercel.json` produz JSON válido;
- confirmação de que não existem recursos superiores aos limites da plataforma.

### 11.2 Na Preview Deployment

Validar pelo menos:

- `/` responde com redireccionamento temporário para `/pages/index.html`;
- a página inicial responde com `200`;
- CSS, JavaScript, componentes e imagens respondem sem `404`;
- não existem erros relevantes na consola;
- login demonstrativo e mudança entre os quatro perfis continuam funcionais;
- navegação interna e parâmetros `?id=` funcionam;
- `sessionStorage` continua isolado ao domínio da Deployment;
- recarregar uma página interna não causa `404`;
- os cabeçalhos de segurança estão presentes;
- nenhum pedido é enviado para `/api` antes da implementação do servidor.

### 11.3 Dimensões mínimas

- `390 × 844`;
- `768 × 1024`;
- `1024 × 768`;
- `1440 × 900`.

Confirmar ausência de rolagem horizontal inesperada, texto cortado, sobreposição, foco invisível e quebra de contraste.

---

## 12. Critérios de aceitação da primeira publicação

- [x] Projecto Vercel ligado ao repositório correcto.
- [x] `main` confirmado como Production Branch.
- [x] `frontend/` é o único conteúdo estático servido.
- [x] Build falha quando o teste HTML/CSS falha.
- [x] Raiz encaminha para a página inicial sem quebrar caminhos relativos.
- [x] Nenhum ficheiro confidencial ou dado real foi publicado.
- [x] A política de acesso foi escolhida conscientemente.
- [x] Todas as páginas críticas respondem sem `404`.
- [x] Não existem erros relevantes na consola.
- [x] Fluxos demonstrativos continuam funcionais.
- [ ] Responsividade e teclado foram verificados.
- [x] URL, commit e ambiente foram registados.
- [x] Procedimento de reversão foi ensaiado ou documentado.

Foi confirmada remotamente a ausência de rolagem horizontal inesperada em `390 × 844`. A revisão manual completa por teclado e nas restantes dimensões continua como ponto de controlo de qualidade antes da apresentação formal.

---

## 13. Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Deployment pública de uma aplicação inacabada | Exposição e interpretação errada do estado do produto | Preview protegida e aviso de demonstração |
| Confundir `sessionStorage` com autenticação | Acesso directo a páginas e acções simuladas | Não usar dados reais e repetir autorização no servidor futuro |
| Quebra de caminhos relativos | CSS, componentes ou navegação em `404` | Redireccionar para `/pages/index.html` e testar todas as rotas |
| Cache de ficheiros sem hash | Utilizadores recebem versões antigas | Manter cache normal durante o desenvolvimento |
| Segredo incluído no JavaScript | Compromisso imediato da credencial | Considerar todo o código do cliente público |
| Mistura de dados Preview e Production | Perda ou exposição de dados | Bases e credenciais separadas por ambiente |
| Ligações MySQL excessivas em funções | Indisponibilidade e custo | Pool compatível, limites e ensaios de carga |
| Uploads no sistema de ficheiros da função | Perda de ficheiros | Armazenamento de objectos externo |
| `main` publicado sem revisão | Regressão imediata em produção | Preview obrigatória e ponto de controlo antes do merge |

---

## 14. Reversão

Se uma Deployment falhar:

1. não corrigir directamente no painel sem registo no Git;
2. voltar a atribuir o domínio à última Deployment aprovada ou reverter o commit em `main`;
3. confirmar novamente as páginas críticas;
4. registar a causa e a correcção;
5. nunca restaurar uma versão que contenha credenciais expostas.

Uma credencial exposta deve ser invalidada antes de qualquer nova publicação. Reverter apenas o ficheiro não elimina o segredo do histórico.

---

## 15. Ordem de execução recomendada

1. Aprovar este plano.
2. Criar `vercel.json` e os testes adicionais necessários.
3. Rever o diff e executar verificações locais.
4. Criar um ramo temporário para a configuração, caso o fluxo de Preview por Git seja aprovado.
5. Importar o repositório na Vercel.
6. Configurar a protecção de acesso.
7. Criar e validar uma Preview Deployment.
8. Corrigir caminhos ou cabeçalhos apenas através do Git.
9. Aprovar o marco visual.
10. Integrar em `main` e verificar Production.
11. Actualizar README e `ESTADO_DO_PROJECTO.md` com URLs e limitações reais.
12. Abrir um plano separado para Flask, MySQL, autenticação e uploads.

---

## 16. Condições de paragem

Parar e pedir orientação quando:

- a conta ou equipa Vercel de destino não for inequívoca;
- a publicação exigir tornar público um conteúdo que a equipa espera manter privado;
- surgir uma credencial, dado pessoal ou upload real;
- for necessário alterar DNS;
- a configuração exigir um plano pago não aprovado;
- os caminhos relativos não puderem ser preservados sem alterar materialmente a arquitectura;
- houver divergência entre o back-end Flask previsto e as limitações da plataforma;
- os testes da secção 11 falharem.

---

## 17. Fontes oficiais consultadas

- [Deploying Git Repositories with Vercel](https://vercel.com/docs/git)
- [Static Configuration with vercel.json](https://vercel.com/docs/project-configuration/vercel-json)
- [Configuring a Build](https://vercel.com/docs/builds/configure-a-build)
- [Deployment Protection on Vercel](https://vercel.com/docs/deployment-protection)
- [Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication)
- [Using the Python Runtime with Vercel Functions](https://vercel.com/docs/functions/runtimes/python)
- [Storage on Vercel Marketplace](https://vercel.com/docs/marketplace-storage)
- [Production checklist for launch](https://vercel.com/docs/production-checklist)

As opções, limites, disponibilidade por plano e estado Beta devem ser confirmados novamente no momento da execução, porque podem mudar.
