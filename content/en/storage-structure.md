# Storage Structure (`/serveur`)

This page shows the exact layout stored on the remote SFTP server (Docker container or Linux NAS) and explains the Docker volumes.

---

## 1. Directory Tree

```text
/serveur/
├── modpacks/
│   └── <ModpackName>/
│       ├── mods/                  # Client .jar mods
│       ├── saves/
│       │   ├── sauvegarde1/       # Versioned server save #1 (+ checksums.json)
│       │   └── sauvegarde2/       # Versioned server save #2 (+ checksums.json)
│       ├── version.txt            # Minecraft version (e.g. 1.20.1)
│       ├── f_ver.txt              # Forge / NeoForge version (e.g. 47.2.0)
│       ├── m_ver.txt              # Modpack version (e.g. 1.0)
│       ├── type.txt               # Modloader: "forge" or "neoforge"
│       ├── start.txt              # Active session lock (created by the host)
│       ├── p2p.txt                # Active Hyperswarm P2P topic
│       ├── ssh_tunnel.txt         # Active Reverse SSH relay loopback port
│       ├── live_console.log       # Temporary live console log tail (active session only)
│       ├── cmd_remote.txt         # Remote console command queue
│       └── version_manifest.json  # Latest active save ID
├── launcher_update/               # KORE-Setup-X.X.X.exe installers
├── mdp.txt                        # Global Admin Panel password
├── maintenance.txt                # (Optional) Enables global maintenance mode
└── force_ssh_relay.txt            # (Optional) Forces Reverse SSH relay
```

---

## 2. File Reference

### At `/serveur/` root
| File / Folder | Purpose |
|---|---|
| `modpacks/` | One isolated folder per modpack. Empty on a fresh install (no automatic `Default`). |
| `launcher_update/` | Stores `KORE-Setup-X.Y.Z.exe` installers for the auto-updater. |
| `mdp.txt` | Admin Panel password checked across all admins. |
| `maintenance.txt` | When present, shows the global maintenance screen *(optional text = estimated return time)*. |
| `force_ssh_relay.txt` | When present, forces all players onto the Reverse SSH relay instead of direct P2P. |

### Inside `/serveur/modpacks/<ModpackName>/`
| File / Folder | Purpose |
|---|---|
| `mods/` | `.jar` mods synced to the **Client** before launch. |
| `saves/sauvegardeN/` | Versioned server snapshots (world, configs, server mods, `checksums.json`). Unchanged files use **SFTP hardlinks (`hardlink@openssh.com`)**: zero duplicated disk space. |
| `version_manifest.json` | `{"version": N}` pointing to the latest active `sauvegardeN`. |
| `version.txt` | Target Minecraft version. |
| `f_ver.txt` | Exact Forge or NeoForge version. |
| `m_ver.txt` | Modpack version. |
| `type.txt` | Modloader: `forge` or `neoforge` *(defaults to `forge` if missing)*. |
| `start.txt` | **Conflict lock**: exists only while a host is running a session. |
| `p2p.txt` | Active Hyperswarm topic published by the host. |
| `ssh_tunnel.txt` | Loopback port opened on the VPS for the Reverse SSH fallback relay. |
| `live_console.log` | Latest console log lines published by the active host (32 KB max) for the Admin Panel **Console** tab; deleted automatically on shutdown. |
| `cmd_remote.txt` | Command written by an admin and executed by the active host within 5 s. |

---

## 3. Docker Isolation & Named Volumes

Inside the official container (`ghcr.io/kaz-sh/kore-server:latest`):
* User `kore_sftp` is jailed in **Chroot `/srv/kore`** (`root:root`, `755`), so the launcher sees `/serveur` (physically `/srv/kore/serveur`).
* Data lives in **3 named Docker volumes**, completely separate from the container (removing the container does not delete them):
  * **`kore_serveur`** → `/srv/kore/serveur` (modpacks, saves, `mdp.txt`, `launcher_update`).
  * **`kore_keys`** → `/keys` (authorized SSH public key for `kore_sftp`).
  * **`kore_host_keys`** → `/etc/ssh/host_keys` (SSH host keys, preventing fingerprint warnings on restart).

---

← Back to [Administrator Installation](./admin-installation.md) · [Wiki](./README.md) · [Home](../../README.en.md)
