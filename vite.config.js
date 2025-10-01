import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

export default defineConfig(({ mode }) => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const envDir = path.resolve(__dirname);
  const env = loadEnv(mode, envDir, '');
  const AUTH_TARGET = (env.VITE_AUTH_API_URL || '').replace(/\/$/, '');
  console.log('[vite] envDir =', envDir);
  console.log('[vite] VITE_AUTH_API_URL =', env.VITE_AUTH_API_URL || '(empty)');

  return {
    plugins: [react(), tailwindcss()],
    envDir,
    define: {
      'import.meta.env.VITE_AUTH_API_URL': JSON.stringify(env.VITE_AUTH_API_URL || ''),
      'import.meta.env.VITE_MS_PRONTUARIO_URL': JSON.stringify(env.VITE_MS_PRONTUARIO_URL || ''),
      'import.meta.env.VITE_MS_AGENDAMENTO_URL': JSON.stringify(env.VITE_MS_AGENDAMENTO_URL || ''),
      'import.meta.env.VITE_MS_VACINAS_URL': JSON.stringify(env.VITE_MS_VACINAS_URL || ''),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      proxy: AUTH_TARGET
        ? {
            '/auth-api': {
              target: AUTH_TARGET,
              changeOrigin: true,
              secure: false,
              rewrite: (p) => p.replace(/^\/auth-api/, ''),
            },
          }
        : undefined,
    },
  };
})
