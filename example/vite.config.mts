import { defineConfig, mergeConfig, type UserConfig } from "vite";
import { solidConfig } from "@nativescript/vite/solid";

export default defineConfig(({ mode }): UserConfig => {
  return mergeConfig(solidConfig({ mode }), {
    optimizeDeps: {
      exclude: ["solid-navigation"],
    },
  });
});
