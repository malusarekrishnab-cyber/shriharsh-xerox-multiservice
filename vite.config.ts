import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  const mapsApiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  const adminEmail1 =
    process.env.VITE_ADMIN_EMAIL_1 || process.env.ADMIN_EMAIL_1 || '';
  const adminEmail2 =
    process.env.VITE_ADMIN_EMAIL_2 || process.env.ADMIN_EMAIL_2 || '';

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [],
        manifest: {
          id: '/',
          name: 'श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस',
          short_name: 'श्रीहर्ष सेवा',
          description:
            'आपल्या गावातील सर्व डिजिटल सेवा, झेरॉक्स, प्रिंटिंग, ऑनलाइन फॉर्म व कृषी सेवा एकाच ठिकाणी.',
          theme_color: '#12304A',
          background_color: '#F5F8FC',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/offline\.html$/],
          runtimeCaching: [
            {
              urlPattern: ({url}) =>
                url.pathname.startsWith('/api/') ||
                url.searchParams.has('connectivity-check'),
              handler: 'NetworkOnly',
            },
            {
              urlPattern: ({url, request}) =>
                url.origin === self.location.origin &&
                !url.pathname.startsWith('/api/') &&
                (request.destination === 'image' ||
                  url.pathname.startsWith('/assets/')),
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'shriharsh-static-assets',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
          navigateFallback: 'index.html',
        },
      }),
    ],
    define: {
      ...(mapsApiKey && !process.env.VITE_GOOGLE_MAPS_API_KEY
        ? {'import.meta.env.VITE_GOOGLE_MAPS_API_KEY': JSON.stringify(mapsApiKey)}
        : {}),
      ...(adminEmail1 && !process.env.VITE_ADMIN_EMAIL_1
        ? {'import.meta.env.VITE_ADMIN_EMAIL_1': JSON.stringify(adminEmail1)}
        : {}),
      ...(adminEmail2 && !process.env.VITE_ADMIN_EMAIL_2
        ? {'import.meta.env.VITE_ADMIN_EMAIL_2': JSON.stringify(adminEmail2)}
        : {}),
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
