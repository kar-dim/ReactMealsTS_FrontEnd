import { loadEnv, Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const requiredEnv = ['VITE_FRONTEND_URL', 'VITE_BACKEND_URL', 'VITE_AUTH0_DOMAIN', 'VITE_AUTH0_CLIENT_ID', 'VITE_AUTH0_AUDIENCE'];

// Without these the app is just a blank page. Better to stop the build here
const checkEnv = (env: Record<string, string>, mode: string) => {
  const missing = requiredEnv.filter(key => !env[key]?.trim());
  if (missing.length > 0)
    throw new Error(`Missing environment variables: ${missing.join(', ')}. Set them in .env.${mode} (see .env.example).`);
};

// Tells the browser what the app can load and who it can talk to. The rest is blocked.
// If a bad script ever gets in, it can't just send our data to any site
const contentSecurityPolicy = (env: Record<string, string>): Plugin => ({
  name: 'content-security-policy',
  transformIndexHtml: (_html, { server }) => {
    const auth0 = `https://${env.VITE_AUTH0_DOMAIN}`;
    const policy = [
      "default-src 'self'",
      // "npm run dev" needs an inline script, the real build doesn't
      server ? "script-src 'self' 'unsafe-inline'" : "script-src 'self'",
      // the toasts and the tooltips add their own styles
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      `connect-src 'self' ${new URL(env.VITE_BACKEND_URL).origin} ${auth0}`,
      // Auth0 uses a worker and a hidden iframe to keep the user logged in
      'worker-src blob:',
      `frame-src ${auth0}`,
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'"
    ];
    return [{
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: policy.join('; ') },
      injectTo: 'head-prepend'
    }];
  }
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  if (mode !== 'test')
    checkEnv(env, mode);

  return {
    plugins: [react(), contentSecurityPolicy(env)],
    server: {
      port: 3000
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/@auth0/') || id.includes('node_modules/jwt-decode/')) {
              return 'vendor-auth0';
            }
          }
        }
      }
    },
    test: {
      environment: 'happy-dom',
      env: {
        VITE_FRONTEND_URL: 'http://localhost:3000',
        VITE_BACKEND_URL: 'http://api.test',
        VITE_AUTH0_DOMAIN: 'tenant.test',
        VITE_AUTH0_CLIENT_ID: 'client',
        VITE_AUTH0_AUDIENCE: 'https://jimmys/api'
      }
    }
  };
});
