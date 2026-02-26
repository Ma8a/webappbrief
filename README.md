# Store and Location Search

Static web app for searching store data and location check digits from CSV files.

## What This Project Does
- Loads `StoreDetailed.csv` and `LocationOnly.csv` in the browser.
- Provides two search tools:
  - Store search (name, number, entertainment, ranked matches).
  - Location search (location/check digit lookup).
- Shows a locally saved "Brief Summary" section (stored in browser `localStorage`).

## Project Structure
- `index.html` - app markup and UI containers.
- `styles.css` - styling and responsive layout.
- `script.js` - CSV loading, search logic, result rendering, summary modal.
- `StoreDetailed.csv` - store dataset.
- `LocationOnly.csv` - location dataset.
- `bj.jpg` - image shown when no results are found.
- `firebase.json`, `.firebaserc` - legacy Firebase Hosting config.

## Run Locally
Requirements:
- Node.js 18+ (recommended)
- npm

Install dependencies:

```bash
npm install
```

Run a local static server from the repo root:

```bash
npx http-server . -p 8080
```

Open:

```text
http://localhost:8080
```

## Move Repo To GitHub
Current branch is `main`. This repo currently has a backup remote (`gitsafe-backup`) but no `origin`.

1. Create an empty GitHub repository (for example: `webappbrief`).
2. Add GitHub as `origin`:

```bash
git remote add origin https://github.com/<your-user>/<your-repo>.git
```

3. Push `main`:

```bash
git push -u origin main
```

If `origin` already exists, update it:

```bash
git remote set-url origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

## Deploy From GitHub To VPS (Nginx)
This app is static, so Nginx is enough (no Node process manager required).

### 1. Prepare VPS

```bash
sudo apt update
sudo apt install -y git nginx certbot python3-certbot-nginx
```

### 2. Pull Code On VPS

```bash
sudo mkdir -p /var/www/webappbrief
sudo chown -R $USER:$USER /var/www/webappbrief
git clone https://github.com/<your-user>/<your-repo>.git /var/www/webappbrief
```

For updates later:

```bash
cd /var/www/webappbrief
git pull origin main
```

### 3. Configure Nginx
Create:

```bash
sudo nano /etc/nginx/sites-available/webappbrief
```

Config:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/webappbrief;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(csv)$ {
        add_header Cache-Control "no-cache";
    }
}
```

Enable site and reload:

```bash
sudo ln -s /etc/nginx/sites-available/webappbrief /etc/nginx/sites-enabled/webappbrief
sudo nginx -t
sudo systemctl reload nginx
```

### 4. Point Domain To VPS
At your domain provider:
- Add `A` record: `@` -> `<VPS_PUBLIC_IP>`
- Add `A` record: `www` -> `<VPS_PUBLIC_IP>` (or `CNAME` to `@`)

DNS can take a few minutes up to 24 hours to fully propagate.

### 5. Enable HTTPS

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Verify auto-renew:

```bash
sudo certbot renew --dry-run
```

## Recommended Post-Deploy Workflow
- Develop locally.
- Commit and push to GitHub (`main` or feature branch + PR).
- On VPS, run `git pull origin main` in `/var/www/webappbrief`.
- Reload Nginx if config changed (`sudo systemctl reload nginx`).

## Important Notes
- `script.js` contains a hardcoded `PASSWORD`. In a static frontend app, this is visible to anyone in browser source/devtools and should not be treated as secure authentication.
- `firebase.json` points to a `public` folder, but current app files are in the repo root. If you are no longer deploying to Firebase, this can be ignored or removed later.
