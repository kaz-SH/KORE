# Architecture & Arborescence du stockage (`/serveur`)

Cette page décrit l'organisation exacte des fichiers stockés sur le serveur SFTP distant (conteneur Docker ou NAS Linux) ainsi que les volumes Docker associés.

---

## 1. Arborescence complète

```text
/serveur/
├── modpacks/
│   └── <NomDuModpack>/
│       ├── mods/                  # Fichiers .jar téléchargés par les clients
│       ├── saves/
│       │   ├── sauvegarde1/       # Sauvegarde serveur n°1 (+ checksums.json)
│       │   └── sauvegarde2/       # Sauvegarde serveur n°2 (+ checksums.json)
│       ├── version.txt            # Version Minecraft (ex: 1.20.1)
│       ├── f_ver.txt              # Version Forge / NeoForge (ex: 47.2.0)
│       ├── m_ver.txt              # Version du modpack (ex: 1.0)
│       ├── type.txt               # Modloader : "forge" ou "neoforge"
│       ├── start.txt              # Verrou de session active (créé par l'hôte)
│       ├── p2p.txt                # Topic P2P Hyperswarm de la session active
│       ├── ssh_tunnel.txt         # Port loopback du relais Reverse SSH actif
│       ├── live_console.log       # Flux temporaire des 300 dernières lignes console (session active)
│       ├── cmd_remote.txt         # File de commandes console distantes
│       └── version_manifest.json  # Numéro de la dernière sauvegarde active
├── launcher_update/               # Installateurs KORE-Setup-X.X.X.exe
├── mdp.txt                        # Mot de passe global du Panel Admin
├── maintenance.txt                # (Optionnel) Active le mode maintenance global
└── force_ssh_relay.txt            # (Optionnel) Force le relais Reverse SSH
```

---

## 2. Rôle de chaque fichier

### À la racine `/serveur/`
| Fichier / Dossier | Rôle |
|---|---|
| `modpacks/` | Contient un sous-dossier isolé par modpack. Vide sur une installation fraîche (aucun `Default` automatique). |
| `launcher_update/` | Contient les installateurs `KORE-Setup-X.Y.Z.exe` utilisés par l'auto-updater. |
| `mdp.txt` | Mot de passe en texte lu par le Panel Admin pour authentifier les administrateurs. |
| `maintenance.txt` | S'il existe, active l'écran de maintenance global chez tous les joueurs *(son contenu optionnel affiche la durée estimée)*. |
| `force_ssh_relay.txt` | S'il existe, force tous les joueurs à utiliser le relais Reverse SSH au lieu du P2P direct. |

### Dans chaque modpack `/serveur/modpacks/<Nom>/`
| Fichier / Dossier | Rôle |
|---|---|
| `mods/` | Mods `.jar` synchronisés côté **Client** avant chaque lancement. |
| `saves/sauvegardeN/` | Sauvegardes versionnées du serveur Minecraft (monde, config, mods serveur, `checksums.json`). Les fichiers inchangés sont liés via **hardlinks SFTP (`hardlink@openssh.com`)** : zéro espace disque dupliqué. |
| `version_manifest.json` | Contient `{"version": N}` indiquant quelle `sauvegardeN` est la dernière active. |
| `version.txt` | Version de Minecraft cible (ex. `1.20.1`). |
| `f_ver.txt` | Version exacte de Forge ou NeoForge. |
| `m_ver.txt` | Version du modpack (ex. `1.0`). |
| `type.txt` | Type de modloader : `forge` ou `neoforge` *(absence = `forge` par défaut)*. |
| `start.txt` | **Verrou anti-conflit** : présent uniquement tant qu'un hôte fait tourner la session. |
| `p2p.txt` | Topic Hyperswarm publié par l'hôte pendant la session. |
| `ssh_tunnel.txt` | Port local loopback ouvert sur le VPS pour le relais Reverse SSH de secours. |
| `live_console.log` | Flux des dernières lignes console publié par l'hôte actif (32 Ko max) et lu par l'onglet **Console** du Panel Admin ; supprimé automatiquement à l'arrêt. |
| `cmd_remote.txt` | Commande console écrite par l'admin et consommée par l'hôte toutes les 5 s. |

---

## 3. Isolation & volumes Docker

Dans le conteneur officiel (`ghcr.io/kaz-sh/kore-server:latest`) :
* L'utilisateur `kore_sftp` est enfermé dans un **Chroot `/srv/kore`** (`root:root`, `755`) : côté SFTP/launcher, sa racine apparaît donc comme `/serveur` (qui correspond physiquement à `/srv/kore/serveur` dans le conteneur).
* Les données sont stockées dans **3 volumes Docker nommés**, totalement indépendants du conteneur (supprimer le conteneur ne les efface pas) :
  * **`kore_serveur`** → `/srv/kore/serveur` (modpacks, sauvegardes, `mdp.txt`, `launcher_update`).
  * **`kore_keys`** → `/keys` (clé publique SSH autorisée pour `kore_sftp`).
  * **`kore_host_keys`** → `/etc/ssh/host_keys` (empreintes SSH du serveur, pour éviter les alertes de changement d'hôte).

---

← Retour à l'[Installation Administrateur](./installation-administrateur.md) · [Wiki](./README.md) · [Accueil](../README.md)
