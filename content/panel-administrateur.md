# Panel Administrateur — KORE Launcher

Cette page décrit toutes les fonctionnalités du panneau d'administration intégré (**Administration**, accessible depuis **Profil → Administration…**).

> **Mot de passe** : vérifié auprès du fichier distant **`mdp.txt`** (`admin` par défaut sur une installation Docker neuve — à changer immédiatement).
>
> **Barre supérieure & Stockage VM** : le sélecteur de modpack en haut reste visible depuis tous les onglets, accompagné du bouton **`+`** pour créer un nouveau modpack. En bas de la barre latérale, la carte **Stockage VM** affiche l'espace disque libre et occupé sur la VM via SFTP (`statvfs@openssh.com`).

---

## 1. Onglet « Mods »

* Basculez entre **Client** (`/mods/`) et **Serveur** (mods de la sauvegarde active).
* **Filtrer un mod…** : recherche instantanée dans la liste des `.jar`.
* Ajoutez ou supprimez des fichiers `.jar` ; les empreintes (`checksums.json`) côté serveur sont mises à jour automatiquement.

![Onglet Mods du Panel Administrateur](./images/admin-mods.png)

---

## 2. Onglet « Sauvegardes »

* Liste toutes les versions **`sauvegarde1`, `sauvegarde2`, …** avec leur taille, leur nombre de fichiers, leur date et le badge **Active**.
* **Activer (Rollback)** : restaure une ancienne sauvegarde en mettant à jour `version_manifest.json` *(bloqué pendant une session active)*.
* **Supprimer** : purge une ancienne sauvegarde pour libérer de l'espace disque *(impossible de supprimer la sauvegarde active)*.
* **Importer un dossier de monde** : envoie un dossier local en tant que nouvelle version **`sauvegardeN+1`**.

![Onglet Sauvegardes du Panel Administrateur](./images/admin-sauvegardes.png)

---

## 3. Onglet « Config serveur » (`server.properties`)

Modifiez directement le **`server.properties`** de la sauvegarde active **sans WinSCP**, avec deux vues synchronisées :

* **Réglages rapides** : difficulté, mode de jeu, joueurs max, distance d'affichage, MOTD, PvP, vol autorisé et vérification comptes officiels.
* **Fichier brut** : éditeur texte plein-hauteur pour toutes les autres options.
* **Enregistrer** met à jour le fichier sur SFTP et recalcule automatiquement son empreinte dans **`checksums.json`** *(bloqué si une session est en cours)*.

![Onglet Config serveur du Panel Administrateur](./images/admin-config.png)

---

## 4. Onglet « Modpack »

* **Versions & loader** : configurez **Minecraft** (`version.txt`), **Loader** (`Forge` ou `NeoForge`, modifiable à tout moment), **Version Forge / NeoForge** (`f_ver.txt`) et **Version pack** (`m_ver.txt`), puis cliquez sur **Enregistrer les versions**.
* **Débloquer la session (`Supprimer start.txt`)** : efface le verrou et les fichiers temporaires de session (`start.txt`, `p2p.txt`, `ssh_tunnel.txt`, `live_console.log`) si le serveur reste bloqué sur « Session en cours » après un crash.
* **Supprimer** : supprime définitivement le modpack sélectionné, ses mods et toutes ses sauvegardes *(double confirmation, bloqué pendant une session active)*.

*(Sur un serveur vierge, aucun modpack `Default` vide n'est créé automatiquement : cliquez sur le bouton **`+`** dans la barre supérieure pour créer le premier.)*

---

## 5. Onglet « Sécurité »

* **Mot de passe admin** : met à jour le mot de passe localement et sur le serveur distant (`mdp.txt`) pour tous les administrateurs.
* **Partager l'accès (`.kore`)** : exporte la configuration active chiffrée en AES-256-GCM (voir la section 8 ci-dessous).
* **Mode maintenance** : verrouille le launcher pour les joueurs non-admins avec une durée estimée optionnelle.
* **Relais Reverse SSH** : force tous les joueurs à passer par le tunnel chiffré du serveur SFTP plutôt que par le P2P direct (utile derrière des box/NAT stricts).

![Onglet Sécurité du Panel Administrateur](./images/admin-securite.png)

---

## 6. Onglet « Mises à jour » (`launcher_update/`)

Gérez les installateurs du launcher directement depuis l'interface, sans WinSCP :

* **Liste des exécutables présents** : affiche chaque fichier dans `/serveur/launcher_update/` avec sa taille et met en évidence la version **Active**.
* **Envoyer** : sélectionnez un fichier **`KORE-Setup-X.Y.Z.exe`** pour l'envoyer avec barre de progression en temps réel.
* **Supprimer** : retirez les anciennes versions via l'icône **corbeille**.

---

## 7. Onglet « Console » (logs temps réel)

* **Si vous hébergez le modpack sélectionné** : les logs s'affichent en direct et vos commandes partent directement sur la console locale.
* **Si un ami héberge le modpack** : l'hôte publie les 300 dernières lignes dans `live_console.log` toutes les 3 s (32 Ko max) ; la console se rafraîchit automatiquement toutes les 2,5 s avec coloration (`ERROR`, `WARN`, commandes) et transmet vos commandes via `cmd_remote.txt`.

![Onglet Console temps réel du Panel Administrateur](./images/admin-console.png)

---

## 8. Exporter un fichier `.kore` depuis le Panel Admin

Dans **Administration → Sécurité → Partager l'accès (`.kore`)** :

1. Entrez un mot de passe dans **Code (optionnel)** *(ou laissez vide pour ne pas en demander aux joueurs)*.
2. Cliquez sur **Exporter** et choisissez où enregistrer le fichier à partager.

*(Si vous changez de serveur, relancez simplement le conteneur Docker sur la nouvelle machine : un nouveau fichier `.kore` y est généré automatiquement.)*

---

← Retour à l'[Installation Administrateur](./installation-administrateur.md) · [Wiki](./README.md) · [Accueil](../README.md)
