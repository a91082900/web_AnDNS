import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import csp from 'vite-plugin-csp-guard'
import { sentryVitePlugin } from "@sentry/vite-plugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    csp({
      dev: {
        run: true,
      },
      policy: {
        "default-src": ["'self'"],
        "object-src": ["'none'"],
        "base-uri": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'"],
        "style-src-elem": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "https://*"]
      },
      build:{
        sri: true
      }
    }),
    sentryVitePlugin({
      org: "goda-tech",
      project: "javascript-react",
      authToken: loadEnv('', process.cwd()).SENTRY_AUTH_TOKEN,
    }),
  ],
  server: {
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: loadEnv('', process.cwd()).VITE_API_URL,
        // target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            proxyReq.setHeader('cookie', req.headers.cookie || '');
          });
        }
      },
      '/tunnel': {
        target: loadEnv('', process.cwd()).VITE_SENTRY_TUNNEL_URL,
        // target: 'https://web-andns-tunnel.vercel.app',
        changeOrigin: true,
        secure: false,
        // rewrite: (path) => path.replace(/^\/tunnel/, ''),
      }
    }
  }
})
