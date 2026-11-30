import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function sisBrowserProxyPlugin() {
  return {
    name: 'sis-browser-proxy',
    configureServer(server) {
      server.middlewares.use('/__proxy', async (req, res) => {
        try {
          const parsed = new URL(req.url, 'http://localhost');
          const targetUrl = parsed.searchParams.get('url');
          if (!targetUrl || (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://'))) {
            res.statusCode = 400;
            res.end('Invalid URL');
            return;
          }

          const upstream = await fetch(targetUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            redirect: 'follow'
          });

          const contentType = upstream.headers.get('content-type') || 'text/html; charset=utf-8';
          res.setHeader('Content-Type', contentType);
          res.setHeader('Access-Control-Allow-Origin', '*');

          if (contentType.includes('text/html')) {
            let html = await upstream.text();
            const finalUrl = upstream.url || targetUrl;
            const baseHref = new URL('.', finalUrl).href;
            const baseTag = `<base href="${baseHref}" target="_self">`;
            if (/<head[^>]*>/i.test(html)) {
              html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${baseTag}`);
            } else {
              html = `${baseTag}\n${html}`;
            }
            res.statusCode = upstream.status;
            res.end(html);
          } else {
            const buf = Buffer.from(await upstream.arrayBuffer());
            res.statusCode = upstream.status;
            res.end(buf);
          }
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(`<html><body style="background:#0f172a;color:#f8fafc;font-family:sans-serif;padding:32px;"><h2>Failed to load page</h2><p>${err.message}</p></body></html>`);
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sisBrowserProxyPlugin()],
  server: {
    port: 5173,
    host: true
  }
})
