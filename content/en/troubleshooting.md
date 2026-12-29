# Troubleshooting — KORE Launcher

Quick fixes for the most common issues players and admins hit.

**Legend:** ![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square) restricted to administrators · ![All](https://img.shields.io/badge/All_players-2563eb?style=flat-square) applies to every player

---

## 1. Session Stuck on « Session en cours »

![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square)

**Symptom**: nobody is hosting anymore, but **Héberger la session** stays disabled.
**Cause**: the last host crashed or closed abruptly before removing the remote lock (`start.txt`).

**Fix** *(make sure nobody is actually playing first)*:
1. Open **Profil → Administration…** and go to the **Modpack** tab.
2. Select the stuck modpack in the top dropdown.
3. Click **Supprimer `start.txt`** and confirm.

The status returns to **Libre** within 5 seconds.

---

## 2. Game Crashes on Launch (Forge vs NeoForge or Wrong Version)

![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square)

**Symptom**: files finish downloading, then Minecraft closes immediately.
**Common causes**:
* The modpack was created with **`Forge`** selected instead of **`NeoForge`** (or vice versa).
* The Minecraft version (`version.txt`) or Forge/NeoForge version (`f_ver.txt`) doesn't match the mods.

**Fix**:
1. Open **Administration → Modpack**.
2. Pick the right **Loader** (**`Forge`** or **`NeoForge`**) and check **Minecraft** and **Version Forge / NeoForge**.
3. Click **Enregistrer les versions**.

---

## 3. Java Version Error

![All](https://img.shields.io/badge/All_players-2563eb?style=flat-square)

* **Minecraft 1.20.5 / 1.21+ (and modern servers)** → install **Java 21 LTS** from [adoptium.net](https://adoptium.net/).
* **Modpacks 1.18 – 1.20.4** → install **Java 17 LTS**.
* KORE auto-detects the newest JDK in `C:\Program Files\Java` or `JAVA_HOME`. Remove conflicting old versions (like Java 8) if needed.

---

## 4. Red SSH Connection Error Screen

![All](https://img.shields.io/badge/All_players-2563eb?style=flat-square)

| Message | Cause | Fix |
|---|---|---|
| **Aucune configuration** | First launch or missing config | Ask your admin for **`kore-config.kore`** and import it. |
| **Mise à jour de sécurité requise** | Old password config automatically wiped | Import the new SSH-key **`.kore`** file. |
| **Accès au serveur refusé** | SSH key revoked or regenerated | Ask your admin for the latest **`.kore`** file. |
| **Timeout / Connexion refusée** | Server down or port `2222` closed | Admin side: make sure the container is running (`sudo docker ps`), TCP port `2222` is open in the **Oracle Security List**, then click **Réessayer**. |

---

## 5. « Aucun modpack encore créé » (Disabled Buttons)

![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square)

**Cause**: normal on a fresh server — Docker no longer creates an empty `Default` modpack.
**Fix**: an admin opens **Administration**, clicks the **`+`** button next to the modpack dropdown at the top, enters a name, picks `Forge` or `NeoForge`, and clicks **Créer**.

---

## 6. Can't Join the Host (Strict NAT / Blocked P2P)

![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square)

**Symptom**: the session shows as active, but connecting fails (strict router/firewall, campus Wi-Fi, mobile hotspot).
**Fix**: open **Administration → Sécurité** and enable **Forcer le relais SSH**. Everyone will route cleanly through your SFTP server's encrypted tunnel.

---

## 7. Common Docker / SSH Issues on the Oracle VM

![Admin](https://img.shields.io/badge/Admin_only-dc2626?style=flat-square)

* **`UNPROTECTED PRIVATE KEY FILE!` (PowerShell)**: run the mandatory `icacls` command from [Step 4.1](./admin-installation.md#1-connect-to-the-vm-via-ssh).
* **`Permission denied` deleting `kore-config.kore`**: the file belongs to `root` — run **`sudo rm -f ~/kore-output/kore-config.kore`**.
* **Old folders/variables persist after `docker rm -f kore`**: deleting a container does not remove its volumes or cached image — follow the reset block in [Step 4.3](./admin-installation.md#3-pull-and-run-the-kore-container).
* **Oracle VM stopped after 7 idle days**: restart it in one click in the Oracle console (data is safe), upgrade to PAYG with a €1 budget alert (recommended), or enable the optional `KORE_KEEPALIVE=true` container flag ([Step 5](./admin-installation.md#step-5--set-up--forget-3-years-hands-free)).

---

← Back to the [Wiki](./README.md) · [Home](../../README.en.md)
