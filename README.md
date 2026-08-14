# ITC Talent Hub

Plataforma profissional interna para a comunidade do Instituto de Transporte e Comunicação (ITC). O projecto pretende reunir perfis de estudantes, projectos, oportunidades profissionais, candidaturas e mentoria num único ambiente.

## Estado do projecto

O marco estrutural `v0.1` está concluído. Existe agora um front-end navegável no ramo `feature/frontend`, com dados fictícios locais, componentes partilhados e os fluxos principais do MVP. A autenticação, persistência, base de dados e permissões reais ainda não foram implementadas.

Consulte:

- [Plano de execução inicial](PLANO_DE_EXECUCAO_INICIAL.md)
- [Plano das regras do projecto](PLANO_REGRAS_DESIGN_CODIGO_AGENTES.md)
- [Plano prioritário do front-end](PLANO_DESENVOLVIMENTO_FRONTEND.md)
- [Estado actual do projecto](ESTADO_DO_PROJECTO.md)
- [Regras para agentes](AGENTS.md)
- [Regras de design, código, segurança e qualidade](docs/rules/README.md)
- [Âmbito funcional](docs/features.md)
- [Modelo de dados previsto](docs/database-model.md)
- [Plano da demonstração](docs/presentation.md)
- [Plano original do MVP](ITC_Talent_Hub_Plano_MVP_Equipa.pdf)
- [Mapa de páginas do front-end](docs/frontend-page-map.md)
- [Preparação para integração](docs/frontend-handoff.md)

## Objectivo

Entregar um MVP pequeno, integrado, estável e visualmente profissional para a feira do ITC, prevista para Setembro de 2026. O prazo indicado no plano é de três semanas para uma equipa de três membros.

## Perfis previstos

- **Estudante:** cria e edita o perfil, publica projectos, consulta oportunidades, apresenta candidaturas e encontra mentores.
- **Empresa:** cria o perfil, publica oportunidades e acompanha candidatos e candidaturas.
- **Mentor ou antigo estudante:** apresenta experiência, competências, disponibilidade e contacto profissional.
- **Administrador:** acompanha utilizadores e conteúdos e realiza moderação básica.

## Núcleo obrigatório do MVP

- registo, login e logout;
- controlo de sessão e permissões por perfil;
- visualização e edição de perfis;
- publicação e consulta de projectos;
- publicação e consulta de oportunidades;
- candidaturas de estudantes a oportunidades;
- áreas de acompanhamento para estudante e empresa;
- directório e perfil de mentores;
- interface responsiva.

O fluxo principal previsto é:

```text
Perfil -> Projectos -> Oportunidades -> Candidaturas -> Mentoria
```

## Tecnologias previstas

- **Front-end:** HTML5, CSS3 e JavaScript;
- **Back-end:** Python com Flask;
- **Base de dados:** MySQL Server;
- **Administração da base de dados:** MySQL Workbench.

O front-end utiliza actualmente apenas HTML, CSS e JavaScript, sem dependências externas. Flask e MySQL continuam planeados para a fase de integração.

## Regras do projecto

O trabalho futuro deve seguir os documentos em [`docs/rules/`](docs/rules/README.md). Estes definem a identidade visual, Clean Code com identificadores de domínio em português, segurança proporcional ao MVP e critérios de conclusão.

Agentes e colaboradores automatizados devem também cumprir [`AGENTS.md`](AGENTS.md). O front-end será a primeira fase de desenvolvimento, depois de o respectivo plano e o marco Git inicial serem aprovados.

## Estrutura do repositório

```text
frontend/       Páginas, recursos visuais e componentes do front-end
backend/        Rotas, modelos, serviços e utilitários do back-end
database/       Esquema, dados de demonstração e consultas SQL
uploads/        Conteúdo local carregado durante o desenvolvimento
tests/          Testes automatizados
docs/           Documentação funcional e técnica
```

As pastas vazias contêm `.gitkeep` apenas para poderem ser acompanhadas pelo Git. Esses marcadores serão removidos quando cada pasta receber conteúdo real.

## Estratégia Git

- `main`: versão estável e publicável;
- `develop`: integração do trabalho da equipa;
- `feature/*`: desenvolvimento isolado de cada funcionalidade.

Não se deve desenvolver directamente em `main`. As regras completas encontram-se em [CONTRIBUTING.md](CONTRIBUTING.md).

## Execução local do front-end

A partir da pasta `frontend`, iniciar um servidor HTTP local:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Depois, abrir `http://127.0.0.1:8765/pages/index.html`. O servidor local é necessário porque os componentes HTML partilhados são carregados por `fetch`.

## Configuração local futura

O ficheiro `.env.example` documenta variáveis previstas, sem conter credenciais reais. Quando a aplicação for criada, cada membro deverá copiar esse modelo para `.env` e preencher apenas valores locais. O ficheiro `.env` está excluído do Git.

Não é necessária instalação para o front-end. A futura aplicação Flask utilizará as variáveis documentadas em `.env.example`.

## Segurança e privacidade

- nunca adicionar `.env`, chaves, palavras-passe ou dados privados;
- utilizar apenas valores fictícios nos dados de demonstração;
- manter uploads locais fora do controlo de versão;
- validar sempre os ficheiros antes de cada commit.

## Publicação

O repositório está a ser preparado para futura publicação, mas ainda não possui remoto nem licença seleccionada. A escolha da licença e do destino remoto deverá ser aprovada antes da publicação.
