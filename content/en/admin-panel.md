# Admin Panel — KORE Launcher

This page covers every feature inside the built-in **Administration** panel (**Profil → Administration…**).

> **Password**: checked against **`mdp.txt`** on the server (`admin` by default on a fresh Docker install — change it immediately).
>
> **Top Bar & VM Disk Space**: the modpack selector stays visible across every tab, next to the **`+`** button to create a new modpack. At the bottom of the sidebar, **Stockage VM** shows free and used disk space on the VM via native SFTP (`statvfs@openssh.com`).

---

## 1. "Mods" Tab

* Switch between **Client** (`/mods/`) and **Serveur** (active save's server mods).
* **Filtrer un mod…**: instant search filter over `.jar` files.
* Upload or delete `.jar` files; server checksums (`checksums.json`) update automatically.

![Admin Panel Mods tab](../images/admin-mods.png)

---

## 2. "Sauvegardes" Tab

* Lists every versioned save (**`sauvegarde1`, `sauvegarde2`, …**) with size, file count, date, and the **Active** badge.
* **Activer (Rollback)**: switches `version_manifest.json` back to an older save *(blocked during an active session)*.
* **Supprimer**: removes unused old saves to free disk space *(the active save cannot be deleted)*.
* **Importer un dossier de monde**: uploads a local world folder as **`sauvegardeN+1`**.

![Admin Panel Saves tab](../images/admin-sauvegardes.png)

---

## 3. "Config serveur" Tab (`server.properties`)

Edit **`server.properties`** on the active save **without WinSCP**, using two live-synced views:

* **Réglages rapides**: difficulty, gamemode, max players, view distance, MOTD, PvP, flight, and online mode.
* **Fichier brut**: full-height raw monospace editor for every property.
* **Enregistrer** uploads directly to SFTP and updates **`checksums.json`** automatically *(blocked during an active session)*.

![Admin Panel Server Config tab](../images/admin-config.png)

---

## 4. "Modpack" Tab

* **Versions & loader**: set **Minecraft** (`version.txt`), **Loader** (`Forge` or `NeoForge`, editable anytime), **Forge / NeoForge version** (`f_ver.txt`), and **Pack version** (`m_ver.txt`), then click **Enregistrer les versions**.
* **Débloquer la session (`Supprimer start.txt`)**: clears the lock and temporary session files (`start.txt`, `p2p.txt`, `ssh_tunnel.txt`, `live_console.log`) if the server stays stuck on « Session en cours » after a crash.
* **Supprimer**: permanently deletes the selected modpack, its mods, and all its saves *(double confirmation, blocked during an active session)*.

*(On a fresh server, no empty `Default` modpack is created: click **`+`** in the top bar to create the first one.)*

---

## 5. "Sécurité" Tab

* **Mot de passe admin**: updates the admin password locally and on the remote server (`mdp.txt`) for all admins.
* **Partager l'accès (`.kore`)**: exports the active AES-256-GCM sealed config (see Section 8 below).
* **Mode maintenance**: locks player access with an optional estimated duration.
* **Relais Reverse SSH**: forces all players through your SFTP server's encrypted tunnel instead of direct P2P (handy behind strict NATs).

![Admin Panel Security tab](../images/admin-securite.png)

---

## 6. "Mises à jour" Tab (`launcher_update/`)

Manage launcher installers directly from the Admin Panel, with no WinSCP needed:

* **List installers**: shows every file in `/serveur/launcher_update/` with its size and highlights the **Active** version.
* **Envoyer**: upload a **`KORE-Setup-X.Y.Z.exe`** file with a live progress bar.
* **Delete**: remove older installers with the **trash** icon.

---

## 7. "Console" Tab (Live Logs)

* **When you host the selected modpack**: logs stream locally in real time and commands write directly to `stdin`.
* **When a friend hosts it**: the host publishes the latest 300 lines to `live_console.log` every 3 s (32 KB max); the Admin Console refreshes every 2.5 s with highlighting (`ERROR`, `WARN`, commands) and forwards commands via `cmd_remote.txt`.

![Admin Panel Live Console tab](../images/admin-console.png)

---

## 8. Export a `.kore` File from the Admin Panel

Inside **Administration → Sécurité → Partager l'accès (`.kore`)**:

1. Enter a password in **Code (optionnel)** *(or leave blank for no activation code)*.
2. Click **Exporter** and choose where to save the file to share.

*(If you move to a new server, simply start the Docker container on the new machine — a fresh `.kore` file is generated automatically.)*

---

← Back to [Administrator Installation](./admin-installation.md) · [Wiki](./README.md) · [Home](../../README.en.md)
