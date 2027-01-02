/* Files served by the second static Worker, levlprep-more (worker/more), because one Worker holds at most 20,000
   static files on the free plan (docs/premium-vault.md, "File limit"). Opened less often than lessons and notes:
   written problem and free response pages with their data, and the printable chapter and unit sheets.
   Read by the site Worker, scripts/split-deploy.mjs and scripts/build-deploy.mjs. */
export const MORE_FILE = /^[a-z0-9-]+\/(?:frq|assets\/frq|chapter-sheets|unit-sheets)\/[^/]+\.(?:html|json)$/;
