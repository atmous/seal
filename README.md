# seal

Burn-after-reading encrypted notes. The note is encrypted in the browser
(AES-256-GCM); the key travels in the URL fragment, which browsers never
send to the server. The server stores ciphertext in KV with a TTL and
deletes it on first read when burn is on. There is nothing to leak.

Live: https://seal-adc.pages.dev

Deploy: Cloudflare Pages (advanced mode `_worker.js`), bind a KV namespace
as `NOTES`. `src/worker.js` is the API; `public/index.html` is the client.
