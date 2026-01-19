import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    optimizeDeps: {
      include: ["google-protobuf"],
      esbuildOptions: {
        // Needed for google-protobuf
        target: "esnext",
      },
    },
    server: {
      port: parseInt(env.VITE_DEV_SERVER_PORT) || 5173,
      // No proxy needed - Envoy handles gRPC-Web translation on port 8080
    },
  };
});
