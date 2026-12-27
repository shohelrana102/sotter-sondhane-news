// Production is selected only on the canonical production hostname.
// Every preview/unknown hostname defaults to the isolated Test Supabase project.
(function () {
  const productionHost = "sotter-sondhane-news.pages.dev";
  const isProduction = window.location.hostname === productionHost;
  window.PORTAL_CONFIG = isProduction
    ? {
        SUPABASE_URL: "https://juitlxjvqzmuzumlphos.supabase.co",
        SUPABASE_ANON_KEY: "sb_publishable_V95wixrMfMw7FN-PHDBWOw_m9ZuuGvU"
      }
    : {
        SUPABASE_URL: "https://hycxeszjdaavtnoetinv.supabase.co",
        SUPABASE_ANON_KEY: "sb_publishable_usuB-D51zjBe1_RsbQKMvQ_uZBHB3eC"
      };
  window.PORTAL_ENVIRONMENT = isProduction ? "production" : "test";
})();
