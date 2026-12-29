# Installation Utilisateur — KORE Launcher

Ce guide explique comment installer **KORE Launcher** sur un PC Windows et rejoindre (ou héberger) une partie en quelques minutes, **sans aucune ligne de commande**.

---

## Étape 1 — Installer Java

Minecraft (et le serveur local si vous hébergez) nécessite **Java**.

* **Version recommandée** : téléchargez et installez **Java 21 LTS** sur [adoptium.net](https://adoptium.net/) (Eclipse Temurin) — indispensable pour les serveurs Minecraft **1.20.5 / 1.21+** et largement utilisé pour faire tourner les serveurs **1.20.1 / 1.21.1** récents.
* **Anciens modpacks (1.18 – 1.20.4)** : si votre administrateur vous l'indique, installez **Java 17 LTS** depuis [adoptium.net](https://adoptium.net/).
* **Détection automatique** : KORE détecte tout seul le JDK le plus récent installé dans `C:\Program Files\Java` ou via la variable `JAVA_HOME`. *(Il est aussi possible de définir un chemin personnalisé dans la configuration.)*

---

## Étape 2 — Installer KORE Launcher

1. Téléchargez le dernier installateur **`KORE-Setup-X.X.X.exe`** fourni par votre administrateur *(ou depuis l'onglet Releases de GitHub)*.
2. Lancez l'installateur et suivez les instructions.
3. Démarrez **KORE Launcher**.

---

## Étape 3 — Importer le fichier de configuration (`.kore`)

Au **tout premier démarrage**, un écran rouge vous demande de **charger une configuration** : **c'est tout à fait normal**.

1. Demandez à votre administrateur le fichier scellé **`kore-config.kore`** *(ainsi que le **code d'activation**, s'il en a configuré un)*.
2. Cliquez sur **Charger une configuration** *(ou plus tard depuis **Réglages → Importer une configuration (.kore / .json)…**)* et sélectionnez ce fichier.
3. Le launcher vérifie la connexion SSH par clé, protège la configuration dans le **coffre Windows DPAPI** (`safeStorage`) et **supprime automatiquement** le fichier importé par sécurité.
4. Dans **Réglages**, le badge doit afficher **`Clé SSH • Coffre DPAPI`**.

> Les mises à jour du launcher sont ensuite proposées automatiquement dans une bannière en haut de l'écran d'accueil.

---

## Étape 4 — Se connecter, jouer et héberger

### Se connecter à Minecraft
1. Cliquez sur **Se connecter** en bas à gauche de la barre latérale.
2. Connectez-vous avec votre **Compte Microsoft**.
   * Tant que vous n'êtes pas connecté *(ou tant qu'aucun modpack n'est créé côté serveur)*, les boutons **Lancer le jeu** et **Héberger la session** restent désactivés.

### Jouer (Client)
1. Sélectionnez votre modpack en bas à gauche.
2. Si une session est en cours, cliquez sur **Rejoindre la Session** : le launcher établit le tunnel (**P2P direct** ou **Relais Reverse SSH**) et ajoute automatiquement **Serveur KORE** dans votre menu Multijoueur.
3. Cliquez sur **Lancer le jeu** : les mods, le modloader et Java sont vérifiés automatiquement.
   * **💡 Téléchargements différentiels** : c'est tout à fait **normal si le tout premier téléchargement est long** (récupération complète du modpack ou du serveur). Ne vous inquiétez pas : les suivants ne téléchargent que les fichiers modifiés et sont beaucoup plus rapides.
   * Les deux icônes à côté du modpack permettent d'**ouvrir son dossier local** ou de le **désinstaller localement**.

![Écran principal KORE Launcher](./images/accueil-launcher.png)

### Héberger la partie (Hôte)
1. Ouvrez l'onglet **Serveur hôte**.
2. Cliquez sur **Héberger la session (Host)** : le serveur verrouille le modpack, télécharge la dernière sauvegarde avec progression en temps réel, ouvre le tunnel réseau et démarre le serveur local.
3. Quand vous avez fini de jouer, cliquez sur **Arrêter & sauvegarder** : l'envoi est **différentiel** (cache MD5 local + liens physiques SFTP côté serveur), donc seuls les fichiers modifiés sont renvoyés avant la libération du verrou.

![Onglet Serveur hôte](./images/hebergement-serveur.png)

---

En cas de souci : consultez le **[Dépannage / Troubleshooting](./troubleshooting.md)**.

← Retour au [Wiki](./README.md) · [Accueil](../README.md)
