/* The second static Worker (docs/premium-vault.md, "File limit"): only the site Worker calls it, through its MORE binding. */
export default { fetch: (request, env) => env.ASSETS.fetch(request) };
