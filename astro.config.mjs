import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  integrations: [react()],
  // los links con data-astro-prefetch se cargan al pasar el mouse: el visor abre sin esperar
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
});
