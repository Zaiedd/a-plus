# System Architecture & NGINX Reverse Proxy — A+ (Phase 2)

## 1. Request-Response Flow
```
Browser (HTML / CSS / JS)
   │  HTTPS / HTTP request (e.g. aplus.local)
   ▼
DNS (resolves domain name to server IP)
   │
   ▼
NGINX (Reverse Proxy on port 80/443)
   │  - Serves static assets or forwards dynamic requests
   │  - Passes request to localhost:3000
   ▼
Node.js + Express (server.js)
   │  - Session middleware (express-session)
   │  - Role guards (requireAuth / requireAdmin)
   │  - Modules: auth, library, quiz, admin
   ▼
SQLite Database (db/aplus.db via node:sqlite)
   │  - Tables: users, subjects, lectures, quizzes, flashcards
   ▼
Express renders EJS template (views/*.ejs) ──► Response back through NGINX ──► Browser
```

## 2. NGINX Reverse Proxy Configuration (Bonus)
Sample `/etc/nginx/sites-available/aplus` configuration for running NGINX in front of the Express server:

```nginx
server {
    listen 80;
    server_name aplus.local localhost;

    # Optional: serve static files directly from public/
    location /css/ {
        alias /path/to/a+2/public/css/;
    }
    location /js/ {
        alias /path/to/a+2/public/js/;
    }

    # Forward all other requests to Node.js / Express on port 3000
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
