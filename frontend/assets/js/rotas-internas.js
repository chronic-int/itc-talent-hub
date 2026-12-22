"use strict";

(function configurarRotasInternas() {
  const rotasPartilhadas = {
    projectos: { pagina: "projectos", caminho: "pages/projects/projects.html", titulo: "Projectos" },
    projecto: { pagina: "projectos", caminho: "pages/projects/project-details.html", titulo: "Detalhe do projecto" },
    oportunidades: { pagina: "oportunidades", caminho: "pages/opportunities/opportunities.html", titulo: "Oportunidades" },
    oportunidade: { pagina: "oportunidades", caminho: "pages/opportunities/opportunity-details.html", titulo: "Detalhe da oportunidade" },
    "perfil-publico": { pagina: "perfil-publico", caminho: "pages/community/public-profile.html", titulo: "Perfil público" }
  };

  const rotasPorPerfil = {
    talento: {
      dashboard: { pagina: "dashboard", caminho: "pages/dashboard.html", titulo: "Feed" },
      // Dentro da área do talento, projectos e vagas abrem as vistas pessoais (galeria e compatibilidade).
      projectos: { pagina: "projectos", caminho: "pages/projects/portfolio.html", titulo: "Os teus projectos" },
      oportunidades: { pagina: "oportunidades", caminho: "pages/opportunities/vacancies.html", titulo: "Vagas" },
      "ver-perfil": { pagina: "perfil", caminho: "pages/community/member.html", titulo: "Perfil" },
      perfil: { pagina: "perfil", caminho: "pages/profile/profile.html", titulo: "Perfil" },
      "editar-perfil": { pagina: "perfil", caminho: "pages/profile/edit-profile.html", titulo: "Editar perfil" },
      "criar-projecto": { pagina: "projectos", caminho: "pages/projects/create-project.html", titulo: "Publicar projecto" },
      candidaturas: { pagina: "candidaturas", caminho: "pages/opportunities/applications.html", titulo: "Candidaturas" }
    },
    empresa: {
      "empresa-dashboard": { pagina: "empresa-dashboard", caminho: "pages/company/company-dashboard.html", titulo: "Feed" },
      "empresa-perfil": { pagina: "empresa-perfil", caminho: "pages/company/company-profile.html", titulo: "Perfil da empresa" },
      "publicar-oportunidade": { pagina: "empresa-oportunidades", caminho: "pages/opportunities/create-opportunity.html", titulo: "Vagas da empresa" },
      candidatos: { pagina: "empresa-candidatos", caminho: "pages/company/candidates.html", titulo: "Candidatos" },
      talentos: { pagina: "empresa-talentos", caminho: "pages/company/talents.html", titulo: "Talentos" },
      "ver-perfil": { pagina: "empresa-perfil", caminho: "pages/community/member.html", titulo: "Perfil" }
    },
    administrador: {
      administracao: { pagina: "administracao", caminho: "pages/admin/admin-dashboard.html", titulo: "Visão geral" },
      moderacao: { pagina: "moderacao", caminho: "pages/admin/moderation.html", titulo: "Conteúdo" },
      "contas-sinalizadas": { pagina: "contas-sinalizadas", caminho: "pages/admin/suspicious-accounts.html", titulo: "Utilizadores" },
      auditoria: { pagina: "auditoria", caminho: "pages/admin/audit-logs.html", titulo: "Auditoria" },
      empresas: { pagina: "empresas", caminho: "pages/admin/companies.html", titulo: "Empresas" },
      denuncias: { pagina: "denuncias", caminho: "pages/admin/reports.html", titulo: "Denúncias" },
      acessos: { pagina: "acessos", caminho: "pages/admin/access.html", titulo: "Acessos e segurança" },
      feed: { pagina: "feed", caminho: "pages/community/feed.html", titulo: "Feed" },
      "ver-perfil": { pagina: "feed", caminho: "pages/community/member.html", titulo: "Perfil" }
    }
  };

  const areasPorCaminho = [
    { teste: /\/pages\/dashboard\.html$/, area: "dashboard" },
    { teste: /\/pages\/company\/company-dashboard\.html$/, area: "empresa-dashboard" },
    { teste: /\/pages\/admin\/admin-dashboard\.html$/, area: "administracao" },
    { teste: /\/pages\/projects\/projects\.html$/, area: "projectos" },
    { teste: /\/pages\/projects\/project-details\.html$/, area: "projecto" },
    { teste: /\/pages\/projects\/create-project\.html$/, area: "criar-projecto" },
    { teste: /\/pages\/opportunities\/opportunities\.html$/, area: "oportunidades" },
    { teste: /\/pages\/opportunities\/opportunity-details\.html$/, area: "oportunidade" },
    { teste: /\/pages\/opportunities\/create-opportunity\.html$/, area: "publicar-oportunidade" },
    { teste: /\/pages\/opportunities\/applications\.html$/, area: "candidaturas" },
    { teste: /\/pages\/profile\/profile\.html$/, area: "perfil" },
    { teste: /\/pages\/profile\/edit-profile\.html$/, area: "editar-perfil" },
    { teste: /\/pages\/company\/company-profile\.html$/, area: "empresa-perfil" },
    { teste: /\/pages\/company\/candidates\.html$/, area: "candidatos" },
    { teste: /\/pages\/admin\/moderation\.html$/, area: "moderacao" },
    { teste: /\/pages\/admin\/suspicious-accounts\.html$/, area: "contas-sinalizadas" },
    { teste: /\/pages\/admin\/audit-logs\.html$/, area: "auditoria" },
    { teste: /\/pages\/company\/talents\.html$/, area: "talentos" },
    { teste: /\/pages\/admin\/companies\.html$/, area: "empresas" },
    { teste: /\/pages\/admin\/reports\.html$/, area: "denuncias" },
    { teste: /\/pages\/admin\/access\.html$/, area: "acessos" },
    { teste: /\/pages\/community\/feed\.html$/, area: "feed" },
    { teste: /\/pages\/community\/member\.html$/, area: "ver-perfil" },
    { teste: /\/pages\/projects\/portfolio\.html$/, area: "projectos" },
    { teste: /\/pages\/opportunities\/vacancies\.html$/, area: "oportunidades" },
    { teste: /\/pages\/community\/public-profile\.html$/, area: "perfil-publico" }
  ];

  function obterRota(tipo, area) {
    return rotasPorPerfil[tipo]?.[area] || rotasPartilhadas[area] || null;
  }

  function obterParametros(url) {
    const parametros = Object.fromEntries(url.searchParams.entries());
    delete parametros.area;
    return parametros;
  }

  function resolverLigacao(valor, sessao) {
    const url = new URL(valor, window.location.href);
    if (url.origin !== window.location.origin) return null;

    let area = url.searchParams.get("area");
    if (!area) area = areasPorCaminho.find((item) => item.teste.test(url.pathname))?.area;
    if (!area || !obterRota(sessao.tipo, area)) return null;

    return { area, parametros: obterParametros(url) };
  }

  window.ITCRotasInternas = { obterRota, resolverLigacao };
})();
