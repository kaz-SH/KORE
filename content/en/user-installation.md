# Player Installation Guide — KORE Launcher

This guide shows how to install **KORE Launcher** on Windows and join (or host) a modded Minecraft game in minutes, **with zero command lines**.

---

## Step 1 — Install Java

Minecraft (and the local server when you host) requires **Java**.

* **Recommended version**: download and install **Java 21 LTS** from [adoptium.net](https://adoptium.net/) (Eclipse Temurin) — required for Minecraft **1.20.5 / 1.21+** and widely used for recent **1.20.1 / 1.21.1** servers.
* **Older modpacks (1.18 – 1.20.4)**: if your administrator asks for it, install **Java 17 LTS** from [adoptium.net](https://adoptium.net/).
* **Auto-detection**: KORE automatically finds the newest JDK in `C:\Program Files\Java` or `JAVA_HOME`.

---

## Step 2 — Install KORE Launcher

1. Download the latest **`KORE-Setup-X.X.X.exe`** installer from your administrator *(or from GitHub Releases)*.
2. Run the installer and follow the steps.
3. Open **KORE Launcher**.

---

## Step 3 — Import the Configuration File (`.kore`)

On the **very first launch**, a red screen asks you to load a configuration file: **this is completely normal**.

1. Ask your administrator for the sealed **`kore-config.kore`** file *(and the **activation code**, if one was set)*.
2. Click **Charger une configuration** *(or later in **Réglages → Importer une configuration (.kore / .json)…**)* and select the file.
3. The launcher checks the SSH key connection, stores the settings securely in the **Windows DPAPI vault** (`safeStorage`), and **automatically deletes** the imported file.
4. In **Réglages**, the badge shows **`Clé SSH • Coffre DPAPI`**.

> Launcher updates are later offered automatically via a banner at the top of the home screen.

---

## Step 4 — Sign In, Play, and Host

*(Note: KORE Launcher's interface is in French.)*

### Sign in to Minecraft
1. Click **Se connecter** at the bottom-left of the sidebar.
2. Sign in with your **Microsoft account**.
   * **Lancer le jeu** and **Héberger la session** stay disabled until you sign in *(and until an admin creates the first modpack)*.

### Play (Client)
1. Pick your modpack at the bottom-left.
2. If a session is running, click **Rejoindre la Session**: the launcher sets up the tunnel (**direct P2P** or **Reverse SSH relay**) and automatically adds **Serveur KORE** to your Multiplayer menu.
3. Click **Lancer le jeu**: mods, modloader, and Java are checked automatically.
   * **💡 Differential downloads**: it is **completely normal if the very first download takes a long time** (full modpack or server download). Do not worry — subsequent downloads only fetch modified files and are much faster.
   * The two icons next to the modpack let you **open its local folder** or **uninstall it locally**.

![KORE Launcher main screen](../images/accueil-launcher.png)

### Host a Session (Host)
1. Open the **Serveur hôte** tab.
2. Click **Héberger la session (Host)**: the launcher locks the modpack, downloads the latest save with real-time progress, opens the network tunnel, and starts the local server.
3. When you finish playing, click **Arrêter & sauvegarder**: uploads are also **differential** (local MD5 cache + server-side SFTP hardlinks), so only modified files are sent before releasing the lock.

![Host Server tab](../images/hebergement-serveur.png)

---

Need help? Check **[Troubleshooting](./troubleshooting.md)**.

← Back to the [Wiki](./README.md) · [Home](../../README.en.md)
