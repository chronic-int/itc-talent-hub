"use strict";

(function configurarRotasInternas() {
  const rotasPartilhadas = {
    feed: { pagina: "feed", caminho: "pages/feed.html", titulo: "Feed da comunidade" },
    projectos: { pagina: "projectos", caminho: "pages/projects/projects.html", titulo: "Projectos" },
    projecto: { pagina: "projectos", caminho: "pages/projects/project-details.html", titulo: "Detalhe do projecto" },
    oportunidades: { pagina: "oportunidades", caminho: "pages/opportunities/opportunities.html", titulo: "Oportunidades" },
    oportunidade: { pagina: "oportunidades", caminho: "pages/opportunities/opportunity-details.html", titulo: "Detalhe da oportunidade" },
    mentoria: { pagina: "mentoria", caminho: "pages/mentorship/mentors.html", titulo: "Mentoria" },
    "mentor-profile": { pagina: "mentoria", caminho: "pages/mentorship/mentor-profile.html", titulo: "Perfil de mentor" },
    "perfil-publico": { pagina: "perfil-publico", caminho: "pages/community/public-profile.html", titulo: "Perfil público" }
  };

  const rotasPorPerfil = {
    estudante: {
      dashboard: { pagina: "dashboard", caminho: "pages/dashboard.html", titulo: "Dashboard" },
      perfil: { pagina: "perfil", caminho: "pages/profile/profile.html", titulo: "Perfil" },
      "editar-perfil": { pagina: "perfil", caminho: "pages/profile/edit-profile.html", titulo: "Editar perfil" },
      "criar-projecto": { pagina: "projectos", caminho: "pages/projects/create-project.html", titulo: "Publicar projecto" },
      candidaturas: { pagina: "candidaturas", caminho: "pages/opportunities/applications.html", titulo: "Candidaturas" }
    },
    empresa: {
      "empresa-dashboard": { pagina: "empresa-dashboard", caminho: "pages/company/company-dashboard.html", titulo: "Dashboard da empresa" },
      "empresa-perfil": { pagina: "empresa-perfil", caminho: "pages/company/company-profile.html", titulo: "Perfil da empresa" },
      "publicar-oportunidade": { pagina: "empresa-oportunidades", caminho: "pages/opportunities/create-opportunity.html", titulo: "Publicar oportunidade" },
      candidatos: { pagina: "empresa-candidatos", caminho: "pages/company/candidates.html", titulo: "Candidatos" }
    },
    mentor: {
      "mentor-dashboard": { pagina: "mentor-dashboard", caminho: "pages/mentorship/mentor-dashboard.html", titulo: "Dashboard de mentoria" },
      "mentor-pedidos": { pagina: "mentor-pedidos", caminho: "pages/mentorship/mentorship-requests.html", titulo: "Pedidos de mentoria" }
    },
    administrador: {
      administracao: { pagina: "administracao", caminho: "pages/admin/admin-dashboard.html", titulo: "Administração" },
      moderacao: { pagina: "moderacao", caminho: "pages/admin/moderation.html", titulo: "Moderação" },
      "contas-sinalizadas": { pagina: "contas-sinalizadas", caminho: "pages/admin/suspicious-accounts.html", titulo: "Contas sinalizadas" },
      auditoria: { pagina: "auditoria", caminho: "pages/admin/audit-logs.html", titulo: "Logs e auditoria" }
    }
  };

  const areasPorCaminho = [
    { teste: /\/pages\/dashboard\.html$/, area: "dashboard" },
    { teste: /\/pages\/company\/company-dashboard\.html$/, area: "empresa-dashboard" },
    { teste: /\/pages\/mentorship\/mentor-dashboard\.html$/, area: "mentor-dashboard" },
    { teste: /\/pages\/admin\/admin-dashboard\.html$/, area: "administracao" },
    { teste: /\/pages\/feed\.html$/, area: "feed" },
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
    { teste: /\/pages\/mentorship\/mentors\.html$/, area: "mentoria" },
    { teste: /\/pages\/mentorship\/mentor-profile\.html$/, area: "mentor-profile" },
    { teste: /\/pages\/mentorship\/mentorship-requests\.html$/, area: "mentor-pedidos" },
    { teste: /\/pages\/admin\/moderation\.html$/, area: "moderacao" },
    { teste: /\/pages\/admin\/suspicious-accounts\.html$/, area: "contas-sinalizadas" },
    { teste: /\/pages\/admin\/audit-logs\.html$/, area: "auditoria" },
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
