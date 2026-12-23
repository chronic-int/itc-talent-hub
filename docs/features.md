# Âmbito Funcional do MVP

## Objectivo

Manter o projecto concentrado no fluxo de empregabilidade e portfólios digitais do ITC, alinhado aos perfis TALENTO, EMPRESA e ADMINISTRADOR. Os visitantes continuam a poder consultar páginas públicas sem autenticação.

## Núcleo obrigatório

### Autenticação e acesso

- registo de utilizador;
- login e logout;
- sessão autenticada;
- controlo demonstrativo de acesso por perfil;
- protecção das páginas privadas.

### Perfis

- visualização e edição do perfil;
- informação específica para TALENTO e EMPRESA;
- competências, biografia e ligações profissionais;
- competências escolhidas num diálogo (lista, «Outra competência», até 12), com a compatibilidade com cada vaga aberta enquanto se escolhe; o passo «Competências» de «Completar o perfil» fica feito com 5 ou mais;
- foto e banner do perfil (PNG, JPEG ou WebP até 5 MB, reduzidos no navegador);
- perfil de outro membro, com «Guardar talento» para EMPRESA.

### Feed da comunidade

- publicações dos três perfis: Projecto, Conquista, Pergunta, Evento e, para EMPRESA, Vaga;
- imagens, sondagem, evento com participação e projecto anexado;
- gostar, comentar, guardar, apagar a própria publicação e denunciar; apagar não pede confirmação: a publicação some logo e pode anular-se durante 5 segundos, e só então é apagada;
- filtros Tudo, Projectos, Vagas, Eventos e Guardados.

### Projectos

- publicação por TALENTO, num diálogo dentro da galeria (a antiga página `create-project.html` foi retirada);
- listagem e página individual;
- edição e remoção pelo proprietário; apagar pede confirmação e mantém as publicações do feed;
- nome (3 ou mais caracteres, sem repetir outro do próprio), resumo, descrição, área, tecnologias (uma no mínimo), repositório `https://` e capa opcional;
- galeria com filtros pelas tecnologias dos projectos do talento, «Ver projecto» e «Editar»;
- detalhe com «Abrir repositório», «Editar» e «Partilhar no feed» para o dono.

### Oportunidades

- publicação por empresas;
- listagem e página individual;
- edição e remoção pela empresa responsável;
- tipo, requisitos, prazo e informação da empresa;
- documentos pedidos (o CV é sempre pedido);
- fechar e reabrir uma vaga;
- compatibilidade calculada a partir das competências do talento;
- as vagas de uma empresa com a conta suspensa ou banida deixam de aparecer e de aceitar candidaturas.

### Candidaturas

- candidatura de TALENTO a uma oportunidade;
- área de candidaturas de TALENTO;
- área de candidatos da empresa;
- actualização do estado da candidatura;
- documentos anexados (só se guardam nome, tipo e data, nunca o conteúdo), mensagem e projecto a destacar;
- percurso Enviada, Análise, Entrevista, Resposta;
- o talento pode retirar a candidatura antes da Resposta: pede confirmação, avisa a empresa, fica na auditoria e apaga os documentos e a nota; depois pode voltar a candidatar-se;
- quadro da empresa com arrastar ou setas; mover um cartão limpa a decisão anterior;
- análise com requisitos, pré-visualização simulada dos documentos e nota privada que o candidato não vê.

### Administração

- visão geral com números e actividade recente;
- utilizadores, aprovação de empresas, moderação de conteúdo e denúncias;
- auditoria por categoria (Administração, Segurança, Conteúdo, Recrutamento, Acesso);
- sessões activas, com «Terminar sessão»;
- todas as decisões pedem justificação, guardada na auditoria;
- o administrador não vê palavras-passe, documentos de candidatura nem notas privadas.

### Experiência de utilização

- navegação responsiva;
- mensagens de sucesso e erro;
- estados vazios;
- formulários validados;
- apresentação responsiva em computador, tablet e smartphone.

## Limites desta fase

- sessão, dados e acções são simulados no navegador;
- não existe integração PHP, MySQL ou API;
- não existe persistência definitiva;
- as permissões do cliente não substituem autorização no servidor;
- não está incluída alteração à estrutura da base de dados.

Mentoria, chat, notificações em tempo real, recomendações automáticas, videoconferência, aplicação móvel nativa e integração com sistemas académicos do ITC ficam fora do âmbito actual.

## Fluxo de aceitação principal

O MVP deve permitir demonstrar, sem interrupções:

1. Consultar projectos e oportunidades públicas.
2. Registar ou iniciar sessão como TALENTO.
3. Completar o perfil e publicar um projecto.
4. Consultar uma oportunidade e apresentar candidatura.
5. Iniciar sessão como EMPRESA e acompanhar candidatos.
6. Iniciar sessão como ADMINISTRADOR e rever conteúdo ou consultar auditoria.
