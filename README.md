# `EDM115/website`
Basically my website, hosted at [edm115.dev](https://edm115.dev), real-time preview of the latest commit at [next.edm115.dev](https://next.edm115.dev)

[![DeepSource - Active issues](https://app.deepsource.com/gh/EDM115/website.svg/?label=active+issues&show_trend=true&token=N0wq5KKIR-8bZ-Jsa88xTbRm)](https://app.deepsource.com/gh/EDM115/website/) [![DeepSource - Resolved issues](https://app.deepsource.com/gh/EDM115/website.svg/?label=resolved+issues&show_trend=true&token=N0wq5KKIR-8bZ-Jsa88xTbRm)](https://app.deepsource.com/gh/EDM115/website/)

---

## Overview
### Technologies used
- Nuxt 4 (Vue 3, Vite 7)
- Typescript
- SCSS
- Markdown-it
- highlight.js
- WASM (assemblyscript)
- Vueuse
- OxLint + EsLint (Stylistic)
- PNPM

### Interesting features
- Static Site Generation (SSG) to ship smaller and faster pages
- Automatic light/dark mode + switch animation
- Automatic EN/FR language detection
- Fully responsive design
- Blog posts written in Markdown, with custom theme, syntax highlighting, multiple plugins (headings anchor links, image lazyload, dynamic table of contents, ...). Posts from my Telegram channel have also been ported here
- Homemade blog posts fuzzy search with tags and date filtering + fast WASM-based keyword & full-text search powered by [docfind](https://github.com/microsoft/docfind) and [pagefind](https://pagefind.app/)
- The projects page actually fetches the repo README at build time and pre-renders it with the above pipeline + some cleanup of GitHub-first Markdown quirks
- Two [pixel art views of Rouen](./artwork/rouen/README.md), with an optional Web Audio loop. You can pan across the skyline in the expanded view and pet the cat
- The polychrome effect on my logo uses a worker and WebAssembly for the lighting. WebGL draws the foil at the display’s pixel density, with a Canvas 2D fallback. There’s also a hidden hologram mode inspired by Balatro :wink:
- Searchable project directory and a mobile menu with the current article’s table of contents
- The odometers have been created using a personal fork of an existing library to make it smaller and faster
- Every single UI component is custom made. No Vuetify, no Tailwind, no shadcn-vue, ...
- Everything has been optimized for performance and will continue to be !
- A job runs every week to update the Open Source contributions list, as well as another one to check the build status on PRs
- Local fonts with Country Flags polyfill for Windows and custom ligature sets
- Image optimization + lazyloading + progressive quality
- Working Open Graph with dynamically generated custom images at build time
- Cloudflare Web Analytics loads after you opt in. You can change your choice in the footer
- Automatic redirection of URLs from the v1 website

---

## Contributing
Start :
```zsh
git clone https://github.com/EDM115/website.git && cd website
pnpm i --frozen-lockfile
pnpm install-docfind:linux # or windows
pnpm prebuild
pnpm dev
```

`pnpm build:projects` uses an authenticated [GitHub CLI](https://cli.github.com/) to fetch public project descriptions in one request. Without it, the script uses the public REST API and keeps previously generated descriptions if requests fail.  
To preview an Open Graph card, run `pnpm cli:generate-og /projects/spendly` while the dev server is running. It saves the actual page card to `.output/og/projects/spendly.png`. For projects without custom artwork, add `--thumbnail` to refresh the project's WebP in `public/img/projects/` with ImageMagick 7.  
Run `pnpm cli:update-oss` to refresh pull request and issue titles and statuses in `app/assets/data/contributions.json`. It uses your signed-in GitHub CLI or a `GH_TOKEN` or `GITHUB_TOKEN` environment variable. The weekly workflow runs the same command.  
Before commits :
```zsh
pnpm format
pnpm lint:fix
```

Test builds :
```zsh
pnpm build
pnpm start:ssr
```

Test the actual rendered builds :
```zsh
pnpm generate
pnpm start:ssg
```

---

<details>
<summary>Considered additions</summary>

- Mermaid support in markdown-it
- Better GFM support (=> https://github.com/npm/marky-markdown#dependencies & https://github.github.com/gfm/ + https://mdxjs.com/guides/gfm/)
- RSS feed

</details>

---

### Status
- **[Main website](https://edm115.dev) status :** [![Better Uptime Badge](https://betteruptime.com/status-badges/v1/monitor/n6oc.svg)](https://up.edm115.dev/)
- **[Latest commit preview](https://edm115.netlify.app) status :** ![Netlify Status](https://api.netlify.com/api/v1/badges/6ffb8504-c2c9-4482-a56c-0efd83a3a4d6/deploy-status)
- **[Main website (mirror)](https://edm115.eu.org) status :** [![Better Uptime Badge](https://betteruptime.com/status-badges/v1/monitor/iker.svg)](https://up.edm115.dev/)
- **[Main website (GitHub Pages mirror)](https://edm115.github.io/website/) status :** [![Better Uptime Badge](https://betteruptime.com/status-badges/v1/monitor/27w6u.svg)](https://up.edm115.dev/)

---

### NGINX setup (on my VPS)
Install NGINX outside of the distro packages (to have the latest version). Ubuntu example : https://nginx.org/en/linux_packages.html#Ubuntu  
Install the needed dynamic module :
```zsh
sudo apt install nginx-module-njs
```
Prepare for Brotli compression (optional but recommended) :
```zsh
sudo apt install brotli build-essential cmake git ca-certificates wget libpcre2-dev zlib1g-dev libssl-dev python3

(
  set -euo pipefail

  NGINX_VERSION="$(nginx -v 2>&1 | sed 's|nginx version: nginx/||')"
  BUILD_DIR="$(mktemp -d /tmp/nginx-brotli-build.XXXXXX)"

  echo "NGINX version: $NGINX_VERSION"
  echo "Build directory: $BUILD_DIR"

  cd "$BUILD_DIR"

  # Download matching NGINX sources
  wget "https://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz"
  tar xf "nginx-${NGINX_VERSION}.tar.gz"

  # Download Brotli module and its dependencies
  git clone --recurse-submodules https://github.com/google/ngx_brotli.git

  # Compile the Brotli library
  cmake \
    -S "$BUILD_DIR/ngx_brotli/deps/brotli" \
    -B "$BUILD_DIR/ngx_brotli/deps/brotli/out" \
    -DCMAKE_BUILD_TYPE=Release \
    -DBUILD_SHARED_LIBS=OFF \
    -DCMAKE_POSITION_INDEPENDENT_CODE=ON

  cmake --build "$BUILD_DIR/ngx_brotli/deps/brotli/out" \
    --config Release \
    --target brotlienc \
    --parallel "$(nproc)"

  # Configure NGINX using the installed binary's exact flags
  cd "$BUILD_DIR/nginx-${NGINX_VERSION}"

  python3 - "$BUILD_DIR/ngx_brotli" <<'PY'
import shlex
import subprocess
import sys

output = subprocess.check_output(
    ["nginx", "-V"],
    stderr=subprocess.STDOUT,
    text=True,
)

flags = shlex.split(
    output.split("configure arguments:", 1)[1].strip()
)

subprocess.run(
    [
        "./configure",
        *flags,
        f"--add-dynamic-module={sys.argv[1]}",
    ],
    check=True,
)
PY

  # Build only the dynamic modules
  make -j"$(nproc)" modules

  # Back up previous Brotli modules
  sudo cp -a /usr/lib/nginx/modules "/root/nginx-modules-backup-$(date +%F-%H%M%S)"

  # Install newly compiled modules
  sudo install -m 644 objs/ngx_http_brotli_filter_module.so objs/ngx_http_brotli_static_module.so /usr/lib/nginx/modules/

  echo "Brotli modules built and installed successfully"
)
```
> [!CAUTION]  
> You will need to redo all that on **each NGINX update** !

Then start NGINX :
```zsh
sudo systemctl start nginx
sudo systemctl enable --now nginx
```

#### `/etc/nginx/nginx.conf`
```nginx
user nginx;
worker_processes auto;
worker_rlimit_nofile 65535;

error_log /var/log/nginx/error.log notice;
pid       /run/nginx.pid;

load_module modules/ngx_http_js_module.so;
# Only if you built Brotli support
load_module modules/ngx_http_brotli_filter_module.so;
load_module modules/ngx_http_brotli_static_module.so;

events {
  worker_connections 2048;
}


http {
  js_engine qjs;

  include      /etc/nginx/mime.types;
  default_type application/octet-stream;

  log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                  '$status $body_bytes_sent "$http_referer" '
                  '"$http_user_agent" "$http_x_forwarded_for"';

  access_log /var/log/nginx/access.log main;

  sendfile        on;
  # tcp_nopush    on;
  tcp_nodelay     on;

  keepalive_timeout 30;

  gzip on;
  gzip_vary on;
  gzip_comp_level 6;
  gzip_types
    text/plain
    text/css
    text/xml
    text/markdown
    application/xml
    application/json
    application/javascript
    application/atom+xml
    application/rss+xml
    image/svg+xml;

  # Only if Brotli is available
  brotli on;
  brotli_static on;
  brotli_comp_level 6;
  brotli_types
    text/plain
    text/css
    text/markdown
    text/xml
    application/xml
    application/json
    application/javascript
    application/atom+xml
    application/rss+xml
    image/svg+xml;

  server_tokens off;

  # pcre_jit on;

  include /etc/nginx/sites-available/*;
}
```

#### `/etc/nginx/snippets/ssl-cloudflare-origin.conf`
```nginx
ssl_certificate     /home/edm115/.secure/cloudflare-origin-server.pem;
ssl_certificate_key /home/edm115/.secure/cloudflare-origin-server.key;
```

#### `/etc/nginx/snippets/proxy-common.conf`
```nginx
proxy_http_version 1.1;

proxy_set_header Host              $host;
proxy_set_header X-Real-IP         $remote_addr;
proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Forwarded-Host  $host;

proxy_connect_timeout 10s;
proxy_send_timeout    60s;
proxy_read_timeout    60s;
```

#### `/etc/nginx/snippets/static-edm115-site.conf`
```nginx
root /home/edm115/website/dist;
index index.html;

location ^~ /_nuxt/ {
  try_files $uri =404;

  expires 1d;
  add_header Cache-Control "public, max-age=86400" always;

  access_log off;
  log_not_found off;
}

location ~* \.(?:js|mjs|css|map|json|atom|xml|webmanifest|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot)$ {
  try_files $uri =404;

  expires 1d;
  add_header Cache-Control "public, max-age=86400" always;

  access_log off;
  log_not_found off;
}

location ~* ^(?<md_base>/.*)\.md$ {
  types { text/markdown md; }
  default_type text/markdown;

  charset utf-8;
  charset_types text/markdown;

  # Support both /about.md and /about/index.md on disk
  try_files $uri $md_base/index.md =404;

  add_header Vary "Accept" always;
  add_header Cache-Control "public, max-age=86400" always;

  access_log off;
  log_not_found off;
}

location ~* \.txt$ {
  try_files $uri =404;

  default_type text/plain;
  charset utf-8;

  expires 1d;
  add_header Cache-Control "public, max-age=86400" always;

  access_log off;
  log_not_found off;
}

location = /index.html {
  try_files $uri =404;

  add_header Vary "Accept" always;
  add_header Cache-Control "no-cache, must-revalidate" always;
}

location ~* \.html$ {
  try_files $uri =404;

  add_header Vary "Accept" always;
  add_header Cache-Control "no-cache, must-revalidate" always;
}

location / {
  if ($markdown_redirect != "") {
    add_header Vary "Accept" always;
    add_header Cache-Control "private, no-store" always;

    return 307 $markdown_redirect$is_args$args;
  }

  try_files $uri $uri/ /404.html;
}
```

#### `/etc/nginx/sites-available/00-http-redirect.conf`
```nginx
server {
  listen 80;
  listen [::]:80;
  server_name edm115.dev *.edm115.dev;

  return 301 https://$host$request_uri;
}
```

#### `/etc/nginx/sites-available/10-edm115-static.conf`
```nginx
js_import blog from /etc/nginx/js/blog.js;
js_set $blog_search_redirect blog.blog_redirect;
js_set $telegram_post_redirect blog.telegram_post_redirect;

js_import markdown from /etc/nginx/js/markdown.js;
js_set $markdown_redirect markdown.redirect;

server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;

  server_name edm115.dev www.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  include /etc/nginx/mime.types;
  default_type application/octet-stream;

  location ~ '^/blog/telegram/go(?:/|$)' {
    if ($telegram_post_redirect = "") {
      return 302 /blog/telegram$is_args$args;
    }

    return 301 $telegram_post_redirect$is_args$args;
  }

  location ~ '^/blog(?:/telegram)?/\d{4}(?:/\d{2}(?:/\d{2})?)?/?$' {
    add_header X-Redirect $blog_search_redirect always;

    if ($blog_search_redirect = "") {
      return 500;
    }

    return 301 $scheme://$host$blog_search_redirect;
  }

  include /etc/nginx/snippets/static-edm115-site.conf;
}
```

#### `/etc/nginx/sites-available/20-proxies.conf`
```nginx
# jm-vps.edm115.dev -> :9898
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name jm-vps.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  location / {
    include /etc/nginx/snippets/proxy-common.conf;
    proxy_pass http://127.0.0.1:9898;
  }
}

# edm115-discord-vps.edm115.dev -> :8888
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name edm115-discord-vps.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  location / {
    include /etc/nginx/snippets/proxy-common.conf;
    proxy_pass http://127.0.0.1:8888;
  }
}

# spendly.edm115.dev -> :60000
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name spendly.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  location / {
    include /etc/nginx/snippets/proxy-common.conf;
    proxy_pass http://127.0.0.1:60000;
  }
}

# next.edm115.dev -> netlify redirect
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name next.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  return 301 https://edm115.netlify.app$request_uri;
}

# unzip.edm115.dev -> no dashboard/webapp yet, redirect to repo
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name unzip.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  return 302 https://github.com/EDM115/unzip-bot$request_uri;
}

# lmgtfy.edm115.dev -> not live yet, redirect to repo
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name lmgtfy.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  return 302 https://github.com/EDM115/lmgtfy$request_uri;
}

# miniproto.edm115.dev -> 6743 (~GRAM)
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name miniproto.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  location / {
    include /etc/nginx/snippets/proxy-common.conf;
    proxy_pass http://127.0.0.1:6743;
  }
}

# mpgram.edm115.dev -> live docs not ready, redirect to repo
server {
  listen 443 ssl;
  listen [::]:443 ssl;
  http2 on;
  server_name mpgram.edm115.dev;
  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  return 302 https://github.com/EDM115/mpgram$request_uri;
}

## defunct services
# cursedchess-vps.edm115.dev -> :6969
# dicewizard-vps.edm115.dev -> :8686
# foudre-vps.edm115.dev -> :8989
# logs-vps.edm115.dev -> :10000
# maps.edm115.dev -> :27400
# trackfit.edm115.dev -> :56000
# trackfit-api.edm115.dev -> :56001
```

#### `/etc/nginx/sites-available/99-catchall-ssl.conf`
```nginx
# Catch-all requests, can be used for unparked subdomains or redirect old URLs
server {
  listen 443 ssl default_server;
  listen [::]:443 ssl default_server;
  http2 on;
  server_name _;

  include /etc/nginx/snippets/ssl-cloudflare-origin.conf;

  return 301 https://edm115.dev;
}
```

#### `/etc/nginx/js/blog.js`
```javascript
import fs from "fs"

let telegramLinks

function blog_redirect(r) {
  // strip trailing slash
  const uri = (r.uri || "").replace(/\/+$/, "")
  const m = uri.match(/^\/blog(\/telegram)?\/(\d{4})(?:\/(\d{2})(?:\/(\d{2}))?)?$/)

  if (!m) {
    r.warn(`blog_redirect : no match for ${uri}`)

    // safe default to avoid empty Location on 3xx
    return "/blog"
  }

  // "" or "/telegram"
  const sub = m[1] || ""
  // "MM" or undefined
  const mmS = m[3]
  // "DD" or undefined
  const ddS = m[4]
  const base = `/blog${sub}`

  if (ddS) {
    // /YYYY/MM/DD -> ?search=at:YYYY-MM-DD
    return `${base}?search=at:${m[2]}-${mmS}-${ddS}`
  }

  if (mmS) {
    // /YYYY/MM -> ?search=at:YYYY-MM
    return `${base}?search=at:${m[2]}-${mmS}`
  }

  // /YYYY -> ?search=at:YYYY
  return `${base}?search=at:${m[2]}`
}

function telegram_post_redirect(r) {
  const match = r.uri.match(/^\/blog\/telegram\/go\/0*([1-9]\d*)(?:\.html|\/)?$/)

  if (!match) {
    return ""
  }

  // Only build the lookup on the first shortcut in each QuickJS context
  if (!telegramLinks) {
    const feed = JSON.parse(fs.readFileSync(`${r.variables.document_root}/feeds/telegram.json`, "utf8"))

    telegramLinks = new Map(feed.items.map((item) => [item.title, item.url]))
  }

  return telegramLinks.get(`#${match[1]}`) || ""
}

export default { blog_redirect, telegram_post_redirect }
```

#### `/etc/nginx/js/markdown.js`
```javascript
function quality(accept, wanted) {
  const group = wanted.split("/")[0]
  let bestSpec = -1
  let bestQuality = 0

  for (const entry of accept.toLowerCase().split(",")) {
    const [media, ...params] = entry.trim().split(";")
    const spec =
      media === wanted
        ? 2
        : media === `${group}/*`
          ? 1
          : media === "*/*"
            ? 0
            : -1

    if (spec < 0) {
      continue
    }

    let weight = 1

    for (const param of params) {
      const match = /^q\s*=\s*(.*)$/.exec(param.trim())

      if (match) {
        weight = Number(match[1])

        break
      }
    }

    if (!Number.isFinite(weight) || weight < 0 || weight > 1) {
      continue
    }

    if (spec > bestSpec || (spec === bestSpec && weight > bestQuality)) {
      bestSpec = spec
      bestQuality = weight
    }
  }

  return bestQuality
}

function redirect(r) {
  const accept = String(r.headersIn.Accept || "")
  const markdown = quality(accept, "text/markdown")
  const html = quality(accept, "text/html")

  // Require Markdown to be explicitly preferred
  if (markdown <= 0 || markdown <= html) {
    return ""
  }

  const uri = r.uri || "/"

  // Don't negotiate files with extensions
  if (/\.[^/]+$/.test(uri)) {
    return ""
  }

  if (uri === "/") {
    return "/index.md"
  }

  return `${uri.replace(/\/+$/, "")}.md`
}

export default { redirect }
```
Finally, set the correct permissions *(assuming that the repo is at `/home/edm115/website` and that it is built)* :
```zsh
sudo find /home/edm115/website/dist -type d -exec chmod 755 {} \;
sudo find /home/edm115/website/dist -type f -exec chmod 644 {} \;
sudo chmod -R 755 /home/edm115/website/dist
sudo chmod -R 755 /home/edm115/website
```
Test and restart :
```zsh
sudo nginx -t
sudo systemctl restart nginx
```
