import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
  base: "/rbac-helm-til/",
  build: {
    target: "es2022",
    sourcemap: false,
    assetsDir: "assets",
  },
});
