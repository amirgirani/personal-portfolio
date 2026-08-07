import { defineConfig } from 'vite';
import { resolve } from 'path';

// MPA (Multi-Page Application) — هر صفحه یک HTML مستقل است
export default defineConfig({
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        signup: resolve(__dirname, 'signup.html'),
        blog: resolve(__dirname, 'blog.html'),
        'blog-post': resolve(__dirname, 'blog-post.html'),
        contact: resolve(__dirname, 'contact.html'),
      },
    },
  },
  // در dev mode، مسیرهای عمیق بلاگ را به صفحه مقاله هدایت کن
  plugins: [
    {
      name: 'mpa-blog-routes',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const path = req.url.split('?')[0];
          // /blog/<slug> → blog-post.html (فقط مسیرهای عمیق)
          if (/^\/blog\/[^/]+$/.test(path)) {
            req.url = '/blog-post.html';
          }
          next();
        });
      },
    },
  ],
});
