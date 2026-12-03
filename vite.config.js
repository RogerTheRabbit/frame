import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
const host = process.env.TAURI_DEV_HOST;
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const upstream = {
        target: env.VITE_IMMICH_SERVER_URL || "http://immich-server:2283/",
        secure: true,
        changeOrigin: true,
        logLevel: "info",
        ws: true,
    };
    const proxy = {
        "/api": upstream,
    };
    return {
        // prevent vite from obscuring rust errors
        clearScreen: false,
        server: {
            // make sure this port matches the devUrl port in tauri.conf.json file
            port: 5173,
            // Tauri expects a fixed port, fail if that port is not available
            strictPort: true,
            // if the host Tauri is expecting is set, use it
            host: host || false,
            hmr: host
                ? {
                    protocol: "ws",
                    host,
                    port: 1421,
                }
                : undefined,
            watch: {
                // tell vite to ignore watching `src-tauri`
                ignored: ["**/src-tauri/**"],
            },
            proxy,
            allowedHosts: true,
        },
        // Env variables starting with the item of `envPrefix` will be exposed in tauri's source code through `import.meta.env`.
        envPrefix: ["VITE_", "TAURI_ENV_*"],
        build: {
            // Tauri uses Chromium on Windows and WebKit on macOS and Linux
            target: process.env.TAURI_ENV_PLATFORM == "windows" ? "chrome105" : "safari13",
            // don't minify for debug builds
            minify: !process.env.TAURI_ENV_DEBUG,
            // produce sourcemaps for debug builds
            sourcemap: !!process.env.TAURI_ENV_DEBUG,
        },
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
            },
        },
    };
});
