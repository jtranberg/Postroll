import { viteSingleFile } from "vite-plugin-singlefile";

const lucideClientOnly = {
  name: "postroll-lucide-client-only",
  apply: "build",
  enforce: "pre",

  transform(code, id, options) {
    if (options?.ssr) return null;

    const path = id.replaceAll("\\", "/");

    if (
      !/\/lucide-react\/dist\/esm\/(Icon|context)\.mjs$/.test(path)
    ) {
      return null;
    }

    const updated = code.replace(
      /^((?:["']use strict["'];\s*)?)["']use client["'];/,
      "$1"
    );

    return updated === code
      ? null
      : { code: updated, map: null };
  },
};

export default {
  plugins: [
    lucideClientOnly,
    viteSingleFile()
  ],
  build: {
    target: "es2020"
  }
};