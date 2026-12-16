import { viteSingleFile } from "vite-plugin-singlefile";

// Postroll is a client-only SPA. Keep this out of SSR and RSC builds.
const lucideClientOnly = {
  name: "postroll-lucide-client-only",
  apply: "build",
  enforce: "pre",
  transform(code, id, options) {
    if (options?.ssr) return null;
    const path = id.replaceAll("\\", "/");
    if (!/\/lucide-react\/dist\/esm\/(Icon|context)\.mjs$/.test(path)) return null;

    // Leave line numbers, "use strict", and the rest of the module intact.
    const updated = code.replace(
      /^((?:["']use strict["'];\s*)?)["']use client["'];/,
      "$1",
    );
    return updated === code ? null : { code: updated, map: null };
  },
};

export default {
  plugins: [lucideClientOnly, viteSingleFile()],
  build: { target: "es2020" },
};
