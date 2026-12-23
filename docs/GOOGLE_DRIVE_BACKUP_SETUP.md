# Your own Google client ID for Drive backups

The Palio cloud server copies its daily backup to Google Drive with **rclone** (see [DOCUMENTATION.md, section 11](DOCUMENTATION.md#11-backups)). Until now rclone has logged in to Drive with its own shared Google login (the "shared client_id"). rclone has said that this shared login will stop working during 2026, and when it does, the backups stop reaching Drive.

This guide makes a Google login of your own. It's free, and takes about 20 minutes. You need:
- the Google account that owns the `Palio_Backups` folder
- this Windows laptop, with rclone installed (`winget install Rclone.Rclone`)
- SSH access to the cloud server

Keep the **client secret** private, the same as a password. Don't put it in chat, email or git. It only goes into `secrets/rclone.conf`, and the repository's `.gitignore` keeps that folder out of git.

---

## Part 1 — Google Cloud Console

Log in at https://console.cloud.google.com with the Google account that owns `Palio_Backups`.

### 1. Create a project
1. At the top left, click the project list, then **New project**.
2. Name: `palio-backup`. Leave Organization as it is.
3. Click **Create**. When it's ready, make sure `palio-backup` is selected at the top.

### 2. Turn on the Google Drive API
1. Menu ☰ → **APIs & Services** → **Library**.
2. Search for **Google Drive API**, open it, and click **Enable**.

### 3. Set up the consent screen
Google may call this **Google Auth Platform**, or **OAuth consent screen**; the names changed over time.

1. Menu ☰ → **APIs & Services** → **OAuth consent screen**. Click **Get started** if you see it.
2. **App information:**
   - App name: `Palio Backup`
   - User support email: your email
3. **Audience:** choose **External**.
4. **Contact information:** your email.
5. Agree to the policy, then click **Create**.

### 4. Add the Drive permission
1. Open **Data access** (older screens: **Scopes**) → **Add or remove scopes**.
2. Tick `https://www.googleapis.com/auth/drive` (Google Drive API, "See, edit, create and delete all of your Google Drive files"). If it isn't listed, paste it into **Manually add scopes**.
3. Click **Update**, then **Save**.

### 5. Publish the app (important)
1. Open **Audience** (older screens: the consent screen summary).
2. Under **Publishing status**, click **Publish app**, then **Confirm**. The status changes to **In production**.

If you skip this, the app stays in **Testing**. In Testing, Google's login expires after **7 days** and the backups stop with `invalid_grant`.

You don't need Google's verification. Google only asks for it when an app is used by many people. Because the app isn't verified, Google will show a warning screen once, when you log in (Part 2, step 5).

### 6. Create the client ID
1. Open **Clients** (older screens: **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**).
2. Click **Create client**.
3. Application type: **Desktop app**. Name: `rclone`.
4. Click **Create**.
5. Copy the **Client ID** (ends in `.apps.googleusercontent.com`) and the **Client secret** (starts with `GOCSPX-`). Keep them somewhere private until Part 2 is done. You can also download the JSON file. You can always open the client again later to see the ID, but newer consoles may only show the secret once.

---

## Part 2 — Put the new login into rclone (laptop)

rclone needs port 53682 on the laptop for the browser login, and Windows sometimes reserves it. So first:

1. Press the Windows key, type `powershell`, and choose **Run as administrator**.
2. Free the reserved ports:
   ```powershell
   net stop winnat
   net start winnat
   ```
   If Docker stops responding afterwards, restart Docker Desktop.

In the same Administrator window:

3. Start editing the existing remote:
   ```powershell
   rclone config --config "E:\Palio github\secrets\rclone.conf"
   ```
4. Answer like this:

   | rclone asks | Type |
   |---|---|
   | `e/n/d/r/c/s/q>` | `e` (edit existing remote) |
   | Which remote | the number of `gdrive` |
   | `client_id` | paste your **Client ID** |
   | `client_secret` | paste your **Client secret** |
   | `scope` | `1` (full access, `drive`) |
   | `service_account_file` | press Enter (empty) |
   | Edit advanced config? | `n` |
   | Refresh / replace token? | `y` |
   | Use web browser to authenticate? | `y` |

5. A browser opens. Choose your Google account.
   - **"Google hasn't verified this app"**: click **Advanced**, then **Go to Palio Backup (unsafe)**. It's your own app, so this is expected.
   - Tick the Drive permission and click **Continue**.
   - The browser shows **Success**.
6. Back in rclone:

   | rclone asks | Type |
   |---|---|
   | Configure this as a Shared Drive? | `n` |
   | Keep this remote? | `y` |
   | `e/n/d/r/c/s/q>` | `q` (quit) |

7. Check that it works:
   ```powershell
   rclone ls gdrive:Palio_Backups --config "E:\Palio github\secrets\rclone.conf"
   ```
   It should list your `palio_cloud_….zip` files, with **no** warning about the shared client_id.

---

## Part 3 — Copy the new login to the server

1. From the laptop (normal PowerShell):
   ```powershell
   scp -i <your-key.pem> "E:\Palio github\secrets\rclone.conf" ubuntu@3.109.209.201:~/palio/secrets/rclone.conf
   ```
2. On the server (SSH):
   ```bash
   cd ~/palio
   docker restart palio-backend
   docker exec palio-backend rclone --config /etc/secrets/rclone.conf ls gdrive:Palio_Backups
   ```
   Your zips should be listed. A line saying "Failed to save config … read-only file system" is harmless.
3. Restart the laptop backend too, if it uses the same file: `docker restart palio-backend`.

---

## Part 4 — Test one backup on the server

Run the `triggerCloudBackup` command (as in the setup chat; it's also described in [DOCUMENTATION.md](DOCUMENTATION.md#11-backups)), or wait for the next 2 AM UTC run. Then check that a new `palio_cloud_….zip` appears in the `Palio_Backups` folder in Drive.

---

## Troubleshooting

| Message | Cause | Fix |
|---|---|---|
| `invalid_grant` after about a week | App still in **Testing** | Part 1, step 5: publish the app, then do Part 2 again |
| `invalid_grant` straight away | Old file, or access removed in your Google account | Do Part 2 again, then Part 3 |
| `bind: An attempt was made to access a socket…` | Windows reserved port 53682 | Run `net stop winnat` / `net start winnat` as Administrator |
| `access_denied` or `redirect_uri_mismatch` in the browser | Client type isn't **Desktop app** | Create a new client of type Desktop app (Part 1, step 6) |
| `Google Drive API has not been used in project…` | Drive API not turned on | Part 1, step 2 |
| `didn't find section in config file` | Remote name isn't `gdrive` | Check `rclone listremotes --config …`; the name must match `RCLONE_REMOTE` in `lms-backend/.env` |

**If the secret leaks:** in Google Cloud → Clients → `rclone`, reset the secret (or delete the client and create a new one), then do Parts 2 and 3 again.
