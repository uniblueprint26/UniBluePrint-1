import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import sitemap from "vite-plugin-sitemap";
// @ts-expect-error plain JS data file
import { POSTS } from "./src/data/blogPosts.js";
// @ts-expect-error plain JS data file
import { STATIC_ROUTES } from "./src/config/sitemapRoutes.js";

// The sitemap is built here at build time by vite-plugin-sitemap (dist/sitemap.xml). The page list
// lives in src/config/sitemapRoutes.js and is checked against src/App.jsx by a test. Blog posts are
// added from the post list so a new post is never forgotten. public/robots.txt is hand written and
// generateRobotsTxt is false, so the plugin cannot overwrite it.
const ROUTES = [...STATIC_ROUTES, ...POSTS.map((p: { slug: string }) => `/blog/${p.slug}`)];

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    sitemap({ hostname: "https://uniblueprint.ie", dynamicRoutes: ROUTES.filter((r) => r !== "/"), changefreq: "weekly", priority: 0.7, generateRobotsTxt: false }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "react-native": path.resolve(__dirname, "./src/shims/react-native.js"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
  build: {
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/@supabase")) return "supabase";
          if (id.includes("node_modules/lucide-react")) return "icons";
          if (id.includes("node_modules")) return "vendor";
        },
      },
    },
  },
}));
