// sw.js - Virtual File System with Header Correction
const REPO_BASE = "https://raw.githubusercontent.com/bubbls/fnf-mods/main/";

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Helper to determine the correct Content-Type based on file extension
function getContentType(url) {
    const ext = url.split('.').pop().toLowerCase();
    const map = {
        'html': 'text/html',
        'js':   'application/javascript',
        'css':  'text/css',
        'png':  'image/png',
        'jpg':  'image/jpeg',
        'jpeg': 'image/jpeg',
        'gif':  'image/gif',
        'svg':  'image/svg+xml',
        'mp3':  'audio/mpeg',
        'ogg':  'audio/ogg',
        'wav':  'audio/wav',
        'json': 'application/json',
        'xml':  'application/xml',
        'wasm': 'application/wasm'
    };
    return map[ext] || 'application/octet-stream';
}

self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);
    
    if (url.pathname.includes('/_vfs/')) {
        const parts = url.pathname.split('/_vfs/');
        const relativePath = parts[parts.length - 1];
        const githubUrl = REPO_BASE + relativePath;
        
        e.respondWith(
            fetch(githubUrl).then(async (response) => {
                if (!response.ok) return response;

                // Create a new set of headers based on the original
                const newHeaders = new Headers(response.headers);
                
                // FORCE the correct Content-Type so the browser executes the file
                const contentType = getContentType(githubUrl);
                newHeaders.set('Content-Type', contentType);

                // Return a new response with the corrected headers
                const blob = await response.blob();
                return new Response(blob, {
                    status: response.status,
                    statusText: response.statusText,
                    headers: newHeaders
                });
            }).catch(err => {
                return new Response("VFS Error: " + err.message, { status: 500 });
            })
        );
    }
});
