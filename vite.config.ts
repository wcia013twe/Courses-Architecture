import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFileSync } from "fs";
import { componentTagger } from "lovable-tagger";

// Read version from package.json
const packageJson = JSON.parse(
  readFileSync(path.resolve(__dirname, "package.json"), "utf-8")
);

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Ensure Vite inlines required public env vars at build time.
  // This prevents a blank-screen crash when VITE_SUPABASE_URL isn't being injected.
  const env = loadEnv(mode, process.cwd(), "");
  const runtimeEnv = process.env;

  const projectId =
    runtimeEnv.VITE_SUPABASE_PROJECT_ID ||
    env.VITE_SUPABASE_PROJECT_ID ||
    runtimeEnv.SUPABASE_PROJECT_ID ||
    env.SUPABASE_PROJECT_ID ||
    runtimeEnv.VITE_SUPABASE_PROJECT_REF ||
    env.VITE_SUPABASE_PROJECT_REF ||
    "";

  const supabaseUrl =
    runtimeEnv.VITE_SUPABASE_URL ||
    env.VITE_SUPABASE_URL ||
    (projectId ? `https://${projectId}.supabase.co` : "");

  const publishableKey =
    runtimeEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    runtimeEnv.VITE_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    runtimeEnv.SUPABASE_ANON_KEY ||
    env.SUPABASE_ANON_KEY ||
    runtimeEnv.SUPABASE_PUBLISHABLE_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY ||
    "";

  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    define: {
      // Override only the specific keys we need; leave the rest of import.meta.env intact.
      "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify(projectId),
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(publishableKey),
      "import.meta.env.VITE_APP_VERSION": JSON.stringify(packageJson.version),
    },
  };
});
