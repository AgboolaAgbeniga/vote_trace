# OVHcloud VPS-2 Bootstrap: Dokploy + Self-Hosted Supabase + VoteTrace DB

> **Target Server:** OVHcloud `VPS-2` (`4 vCores / 8 GB RAM / 75 GB NVMe / Ubuntu 24.04 LTS`)  
> **Goal:** Stand up hardened Ubuntu, Dokploy, Self-Hosted Supabase (`PostgreSQL 16 + PostGIS + GoTrue Auth + Studio`), and apply VoteTrace migrations `0001` to `0003` + Phase 1 INEC seed data with zero ambiguity.

---

## Step 1: Initial SSH Login, Swap & Firewall Hardening (3 mins)

1. From PowerShell on your computer, SSH into your OVHcloud VPS (replace `<VPS_IP>` with your IPv4 address from OVH):

```bash
ssh ubuntu@<VPS_IP>
```

2. Switch to `root`, update Ubuntu, create a `4 GB` NVMe safety swap file, and enable UFW firewall:

> **Important:** Never remove `ufw allow 22/tcp` before enabling UFW, or you will lock yourself out of SSH.

```bash
sudo -i

# 1. Update OS packages
apt update && apt upgrade -y

# 2. Add 4 GB NVMe swap (protects 8 GB RAM during Docker builds / OCR bursts)
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 3. Configure UFW Firewall (SSH, HTTP, HTTPS, and Dokploy UI port 3000)
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3000/tcp
ufw --force enable
```

3. If Ubuntu prints `*** System restart required ***`, reboot cleanly and wait ~30 seconds before reconnecting:

```bash
reboot
```

Reconnect with `ssh ubuntu@<VPS_IP>` and switch back to `sudo -i`.

---

## Step 2: Install Dokploy (2 mins)

Run the official Dokploy installer as `root`:

```bash
curl -sSL https://dokploy.com/install.sh | sh
```

1. Open `http://<VPS_IP>:3000` in your browser and create your Dokploy admin email and password immediately.
2. When the **Get Started** onboarding screen appears, **skip/dismiss it** (or click **Projects** in the left sidebar).
3. **If you do NOT have a custom domain yet:**
   - Leave **Settings -> Server Domain** empty for now.
   - **Keep port `3000` open in UFW** so you can continue opening `http://<VPS_IP>:3000`.
   - Go straight to **Step 4**.
4. *(Production later, once you buy a domain):* Bind `panel.yourdomain.com` in **Dokploy -> Settings -> Server Domain** with **Let's Encrypt HTTPS** ON. Only **after** confirming `https://panel.yourdomain.com` loads should you close port `3000` (`ufw delete allow 3000/tcp`).

---

## Step 3: Custom Domain & DNS (Skip for Dev, Required Before Production / Live Google OAuth)

- **Development today (No domain needed):** Skip Step 3 and use Dokploy's free `*.traefik.me` domain in Step 4.
- **Production later:** Point these `A` records to `<VPS_IP>` (in Cloudflare, keep proxy OFF / gray cloud while Let's Encrypt issues the first certificate):

| Type | Name | Target | Purpose |
| :--- | :--- | :--- | :--- |
| `A` | `panel` | `<VPS_IP>` | Dokploy admin UI (`https://panel.yourdomain.com`) |
| `A` | `supa` | `<VPS_IP>` | Self-Hosted Supabase Kong gateway (`https://supa.yourdomain.com`) |
| `A` | `@` / `votetrace` | `<VPS_IP>` | VoteTrace Nigeria Web App |

*(Traefik routes by hostname, so you can point additional domains for your other websites to `<VPS_IP>` anytime.)*

---

## Step 4: Deploy Self-Hosted Supabase in Dokploy (4 mins)

1. In Dokploy's left sidebar, click **Projects -> Create Project** -> name it `votetrace-infra` -> click **Create**.
2. Open `votetrace-infra` -> click **Create Service -> Template** -> search **`Supabase`** -> click **Create**.
3. Open your new **Supabase** service and click the **Domains** tab:
   - **Security Rule:** Map a domain **ONLY** to **`supabase-kong`** (container port **`8000`**). Do **NOT** create a public domain for `supabase-studio` (port `3000`), because `supabase-kong` already serves Studio safely behind Basic Auth (`DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD`) on the same URL.
   - **If you have no custom domain yet:** Check if Dokploy already generated a `*.traefik.me` domain for `supabase-kong`. If not, click **Add Domain**, select Service **`supabase-kong`**, Container Port **`8000`**, click the **dice (Generate Domain)** icon, leave **HTTPS OFF** (`traefik.me` hits shared Let's Encrypt rate limits), and save.
   - **If you have a custom domain:** Add `supa.yourdomain.com` mapped to `supabase-kong` port `8000` with **HTTPS (Let's Encrypt) ON**.
   - Write down this exact URL (including `http://` or `https://`, with no trailing slash) as your **`<SUPABASE_URL>`**.
4. Click the **Environment** tab on the Supabase service:
   - **Keep** Dokploy's auto-generated `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, and `SERVICE_ROLE_KEY`.
   - Set a strong `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD` (used to log into Studio at `<SUPABASE_URL>`).
   - Update/verify these 4 lines (replacing `<SUPABASE_URL>` with your exact Kong URL from step 3):
     ```env
     SITE_URL=http://localhost:3000
     API_EXTERNAL_URL=<SUPABASE_URL>
     SUPABASE_PUBLIC_URL=<SUPABASE_URL>
     ADDITIONAL_REDIRECT_URLS=http://localhost:3000/api/v1/auth/callback,http://localhost:3000/*
     # For development before connecting Resend/Brevo SMTP (flip to false before public launch):
     ENABLE_EMAIL_AUTOCONFIRM=true
     GOTRUE_MAILER_AUTOCONFIRM=true
     ```
   - *(Optional now, required when you turn on live Google OAuth with an `https://` custom domain):*
     ```env
     GOTRUE_EXTERNAL_GOOGLE_ENABLED=true
     GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID=<your-google-client-id>
     GOTRUE_EXTERNAL_GOOGLE_SECRET=<your-google-client-secret>
     GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI=<SUPABASE_URL>/auth/v1/callback
     ```
   - Click **Save**.
5. Click the **General** tab -> click **Deploy** (first boot pulls all Supabase images and takes ~2 to 3 minutes).
6. **Verify Supabase is alive:** Open `<SUPABASE_URL>` in your browser. It should prompt for `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` and load **Supabase Studio**.

---

## Step 5: Connect Local App & Run Migrations (`0001`-`0003`) + INEC Seed (3 mins)

### 5.1 Check Which Local Port Postgres Uses on the VPS
SSH into your VPS (`ssh ubuntu@<VPS_IP>`) and run:

```bash
sudo docker ps --format "table {{.Names}}\t{{.Ports}}" | grep -E "db|supavisor|kong"
```

- Look at the host port mapped to `5432/tcp` (usually `5432` or `5433` on `supabase-db` or `supabase-pooler`).
- If `5432` is **not** bound to the host at all (internal Docker network only), you can either open a tunnel to the container IP directly from the VPS (`sudo docker inspect -f '{{range.NetworkSettings.Networks}}{{.IPAddress}}{{end}}' <db-container-name>`) or paste the 3 SQL migration files directly into **Supabase Studio -> SQL Editor**.

### 5.2 Open a Secure SSH Tunnel from Windows PowerShell
Keep port `5432` closed on UFW! In a **dedicated PowerShell tab** on your Windows PC, run (replacing `<DB_HOST_OR_127.0.0.1>` and `<DB_PORT>` from step 5.1, usually `127.0.0.1:5432`):

```powershell
ssh -N -L 54322:127.0.0.1:5432 ubuntu@<VPS_IP>
```

*(Leave that PowerShell tab open while running the bootstrap command.)*

### 5.3 Create `apps/web/.env.local`
Copy `POSTGRES_PASSWORD`, `ANON_KEY`, and `SERVICE_ROLE_KEY` from Dokploy -> Supabase -> **Environment** into `apps/web/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=<SUPABASE_URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY_FROM_DOKPLOY>
SUPABASE_SERVICE_ROLE_KEY=<SERVICE_ROLE_KEY_FROM_DOKPLOY>
DATABASE_URL=postgresql://postgres:<POSTGRES_PASSWORD>@127.0.0.1:54322/postgres
```

*(Note: If `POSTGRES_PASSWORD` contains special URL characters like `@`, `#`, `/`, or `?`, URL-encode them in `DATABASE_URL`.)*

### 5.4 Run the Automated Migration & INEC Seed Runner
In a second PowerShell tab at the repository root (`c:\Users\emman\OneDrive\Documents\vote_trace`), run:

```powershell
pnpm.cmd db:bootstrap
```

The script automatically loads `DATABASE_URL` from `apps/web/.env.local` (or root `.env`) and:
1. Executes `0001_votetrace_core.sql`, `0002_hardening.sql`, and `0003_retention_and_holds.sql` inside verified transactions (skipping any already-applied migration safely).
2. Upserts all **36 States + FCT (`37`)**, **18 Political Parties**, constituencies, LGAs, wards, sample polling units, 2027 elections, candidates, and versioned candidacies (`v1 -> v2`).
3. Prints live PostgreSQL row counts confirming every table is populated.

### 5.5 Verify Live Connection in VoteTrace
Restart your local dev server (`pnpm.cmd dev`), open `http://localhost:3000/register`, and create a test account. In `/profile`, the provider badge should switch from `LOCAL_DEV_ADAPTER` to **`SELF_HOSTED_SUPABASE`**.

---

## Step 6: Off-Server Automated Database Backups (Recommended)

In Dokploy -> **S3 Destinations**, connect a free **Cloudflare R2 (10 GB free)** or **AWS S3** bucket and schedule a daily `02:00 UTC` encrypted `pg_dump` backup of your Supabase Postgres database alongside OVHcloud's included 24-hour snapshot.
