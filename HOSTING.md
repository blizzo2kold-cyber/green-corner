# Running Green Corner online (no installs)

You don't need Node.js or MySQL on your computer. Pick one:

| | **Option A: Railway** | **Option B: GitHub Codespaces** |
|---|---|---|
| What you get | A public website link, e.g. `green-corner-production.up.railway.app` | The whole project running in your browser, with a code editor and terminal |
| Best for | The live demo, especially on a classroom computer | Working on the code, running `npm test` |
| Cost | Free 30-day trial ($5 of credit), no credit card | Free: 60 hours a month |
| Time to set up | About 10 minutes | About 5 minutes |

Both start the same way: put the project on GitHub.

---

## Step 0: Put the project on GitHub (both options)

1. Create a free account at <https://github.com> if you don't have one.
2. Click **+** (top right) → **New repository**. Name it `green-corner`. Choose **Private** or **Public** (either works). Click **Create repository**.
3. On the new, empty repository page, click the link **uploading an existing file**.
4. Unzip `green-corner.zip` on your computer. Open the `green-corner` folder, select **everything inside it**, and drag it onto the GitHub page.
   - **Include the `.devcontainer` folder.** It's hidden on Mac: in Finder press **Cmd + Shift + .** to show hidden files. On Windows it shows normally.
   - Don't upload a `node_modules` folder or a `.env` file if you have one.
5. Click **Commit changes** at the bottom.

Check that the repository's front page lists `server.js`, `package.json`, `public`, `db`, `src` and `.devcontainer` at the top level, **not** one `green-corner` folder with everything inside it.

---

## Option A: Railway (public website link)

1. Go to <https://railway.com> and click **Login** → **Login with GitHub**. This starts your free trial.
2. Click **New Project** → **Deploy from GitHub repo** → choose `green-corner`. If Railway asks for access to your repositories, allow it.
   The first deploy will fail or crash because there is no database yet. That's expected.
3. Add the database: in the project, click **+ Create** (or **+ New**) → **Database** → **MySQL**. Wait until it shows as running.
4. Connect the website to the database: click the **green-corner** box → **Variables** tab → add these three variables:

   | Name | Value |
   |---|---|
   | `MYSQL_URL` | `${{MySQL.MYSQL_URL}}` |
   | `AUTO_SETUP_DB` | `true` |
   | `JWT_SECRET` | any long random text, e.g. `plants-are-great-8273645` |

   Type the `MYSQL_URL` value exactly as shown, with the `${{ }}`. Railway fills in the real address. If your database box has a different name than `MySQL`, use that name instead.
5. Railway redeploys by itself. Open the **Deployments** tab → the newest deployment → **View logs**. You should see:
   ```
   Database "railway" is ready: 12 tables created, 28 products loaded.
   Green Corner running at http://localhost:8080
   ```
6. Get your link: **Settings** tab → **Networking** → **Generate Domain**. Open the link. The shop should load with plants.

**Reset the sample data before your demo:** add the variable `RESET_DB_ON_START` = `true`. Wait for the redeploy to finish, then **delete that variable** (otherwise the data resets every time the site restarts).

**After the trial:** Railway stops the services after 30 days or $5 of use. Present before then, or switch to Railway's Free or Hobby plan.

---

## Option B: GitHub Codespaces (runs in your browser)

1. On your repository page, click the green **Code** button → **Codespaces** tab → **Create codespace on main**.
2. Wait 2–4 minutes while it sets up. It installs the packages, starts MySQL and loads the sample data by itself. The terminal at the bottom will end with:
   ```
   Database "green_corner" is ready: 12 tables created, 28 products loaded.
   ```
3. In the terminal, type:
   ```
   npm start
   ```
4. A pop-up offers **Open in Browser**. Click it. Or open the **Ports** tab next to the terminal and click the globe icon next to port 3000.

**Useful commands** (open a second terminal with the **+** button if the server is running):

| Command | What it does |
|---|---|
| `npm start` | Start the website |
| `npm test` | Run the 14 test cases (the website must be running) |
| `npm run setup-db` | Reset the database to the sample data |

**Share the link with someone else:** **Ports** tab → right-click port 3000 → **Port Visibility** → **Public**.

**Save your free hours:** a codespace stops by itself after 30 minutes without use. To stop it sooner, go to <https://github.com/codespaces>, click **…** next to it → **Stop codespace**. Your data is kept. Open it again from the same page.

---

## Sample logins

Every sample account's password is **`password123`**.

- Customer: `ama@mail.com` at `/login.html`
- Admin: `admin` at `/admin/login.html`

## If something goes wrong

| Problem | Fix |
|---|---|
| Railway log says `Access denied` or `ECONNREFUSED` | Check the `MYSQL_URL` variable (step 4), and that the MySQL box is running. |
| Railway log keeps saying `Waiting for MySQL to start…` | The database is still starting. Wait a minute; it retries for up to 2 minutes. |
| Railway shows "Application failed to respond" | Open **Settings → Networking** and check that the domain's port matches the port in the log (usually 8080). |
| Codespace terminal shows `Database setup failed` | Type `npm run setup-db` to try again. |
| The page loads but shows no plants | The database is empty. Railway: set `RESET_DB_ON_START` (above). Codespaces: `npm run setup-db`. |
