# OVHcloud VPS-2 Bootstrap: Dokploy + Self-Hosted Supabase + VoteTrace DB

> **Target Server:** OVHcloud `VPS-2` (`4 vCores / 8 GB RAM / 75 GB NVMe / Ubuntu 24.04 LTS`)  
> **Goal:** Stand up hardened Ubuntu, Dokploy (reverse proxy + free SSL + multi-site PaaS), Self-Hosted Supabase (`PostgreSQL 16 + PostGIS + GoTrue Auth + Studio`), Google OAuth, and VoteTrace Nigeria migrations `0001` to `0003` + INEC seed data.

---

## Step 1: Initial SSH Login, Safety Swap & Firewall Hardening (2 mins)

From your local terminal, SSH into your new OVHcloud VPS (replace `<VPS_IP>` with the IPv4 address from your OVH delivery email):

```bash
ssh ubuntu@<VPS_IP>
```

Switch to root and configure a `4 GB` NVMe swap file (protects `8 GB` RAM during heavy Docker builds or future OCR bursts) plus UFW firewall rules required by Dokploy & Traefik:

```bash
sudo -i

# 1. Update packages
apt update && apt upgrade -y

# 2. Add 4 GB NVMe safety swap
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 3. Configure UFW Firewall (SSH, HTTP, HTTPS, and Dokploy initial UI port 3000)
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3000/tcp
ufw --force enable
```

---

## Step 2: Install Dokploy in One Command (2 mins)

Still logged in as `root`, run the official Dokploy installer:

```bash
curl -sSL https://dokploy.com/install.sh | sh
```

1. Once it finishes, open `http://<VPS_IP>:3000` in your browser and create your Dokploy admin account immediately.
2. In **Dokploy -> Settings -> Server Domain**, bind an admin subdomain (e.g. `panel.yourdomain.com` pointed to `<VPS_IP>`) and toggle **Let's Encrypt HTTPS** ON.
3. Once HTTPS works on `https://panel.yourdomain.com`, close port `3000` publicly on the VPS (`ufw delete allow 3000/tcp`) so Dokploy is accessible exclusively over port `443` HTTPS.

---

## Step 3: Point DNS Records (Cloudflare Recommended)

In your domain's DNS dashboard (e.g. Cloudflare, start with DNS-only / gray cloud while Let's Encrypt issues the initial cert, then turn proxy ON for the web app):

| Type | Name | Target | Purpose |
| :--- | :--- | :--- | :--- |
| `A` | `panel` | `<VPS_IP>` | Dokploy dashboard (`https://panel.yourdomain.com`) |
| `A` | `supa` | `<VPS_IP>` | Self-Hosted Supabase API & Auth URL (`https://supa.yourdomain.com`) |
| `A` | `studio` | `<VPS_IP>` | Self-Hosted Supabase Studio (`https://studio.yourdomain.com`) |
| `A` | `@` / `votetrace` | `<VPS_IP>` | VoteTrace Nigeria Web App |

*(Because Traefik routes by hostname, you can point additional domains for your other websites to `<VPS_IP>` anytime!)*

---

## Step 4: Deploy 1-Click Self-Hosted Supabase in Dokploy (3 mins)

1. In Dokploy, click **Create Project** -> name it `votetrace-infra`.
2. Click **Create Service -> Template -> Search `Supabase`** and deploy the official **Supabase** Compose template.
3. Under the Supabase service **Domains** tab:
   - Map `supa.yourdomain.com` (HTTPS / Let's Encrypt) to `supabase-kong` (port `8000`).
   - Map `studio.yourdomain.com` (HTTPS / Let's Encrypt) to `supabase-studio` (port `3000`), and **always set a strong `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD`** in the Supabase Environment tab!
4. In the Supabase **Environment** tab, set:
   ```env
   SITE_URL=http://localhost:3000
   API_EXTERNAL_URL=https://supa.yourdomain.com
   SUPABASE_PUBLIC_URL=https://supa.yourdomain.com
   ADDITIONAL_REDIRECT_URLS=http://localhost:3000/api/v1/auth/callback,https://votetrace.yourdomain.com/api/v1/auth/callback
   ```
5. To Enable **1-Tap Google Sign-Up / Sign-In** in Self-Hosted Supabase (`supabase-auth` / GoTrue), add these 4 lines in the same Environment tab (using credentials from Google Cloud Console where Authorized Redirect URI is `https://supa.yourdomain.com/auth/v1/callback`):
   ```env
   GOTRUE_EXTERNAL_GOOGLE_ENABLED=true
   GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID=<your-google-client-id>
   GOTRUE_EXTERNAL_GOOGLE_SECRET=<your-google-client-secret>
   GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI=https://supa.yourdomain.com/auth/v1/callback
   ```
6. Click **Deploy** (or **Redeploy**) so `supabase-auth` picks up the URLs and Google OAuth config.

---

## Step 5: Apply VoteTrace Migrations (`0001`-`0003`) & Seed INEC Data (2 mins)

Copy your `POSTGRES_PASSWORD`, `ANON_KEY`, and `SERVICE_ROLE_KEY` from the Dokploy Supabase Environment tab into your local `apps/web/.env.local` (or root `.env`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://supa.yourdomain.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY_FROM_DOKPLOY>
SUPABASE_SERVICE_ROLE_KEY=<SERVICE_ROLE_KEY_FROM_DOKPLOY>
DATABASE_URL=postgresql://postgres:<POSTGRES_PASSWORD>@<VPS_IP>:5432/postgres
```

*(Tip: Keep port `5432` closed on UFW in production! To run migrations safely from your Windows laptop without exposing port `5432` to the internet, open an SSH tunnel in one PowerShell tab: `ssh -L 54322:127.0.0.1:5432 ubuntu@<VPS_IP>`, then set `DATABASE_URL=postgresql://postgres:<POSTGRES_PASSWORD>@127.0.0.1:54322/postgres`.)*

Then run our automated VoteTrace migration & INEC seed runner from the repository root:

```powershell
pnpm.cmd db:bootstrap
```

This single command:
1. Executes `0001_votetrace_core.sql`, `0002_hardening.sql`, and `0003_retention_and_holds.sql` inside a verified transaction.
2. Upserts all **36 Nigerian States + FCT (`37`)**, **18 Registered Political Parties**, constituencies, LGAs, wards, sample polling units, 2027 elections, and versioned candidacies.
3. Prints row-count verification confirming PostGIS, immutability triggers, RLS policies, and `trg_on_auth_user_created` are live.

---

## Step 6: Automated Off-Server Database Backups in Dokploy

In Dokploy -> **Supabase Database / Backups** (or Compose Scheduled Task):
- Connect an S3-compatible destination (Cloudflare R2 Free 10 GB tier or AWS S3) and schedule a daily `02:00 UTC` encrypted `pg_dump` backup in addition to OVHcloud's built-in 24-hour snapshot.
