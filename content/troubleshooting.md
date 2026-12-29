# Dépannage / Troubleshooting — KORE Launcher

Solutions aux problèmes les plus fréquents rencontrés par les joueurs et les administrateurs.

**Légende :** ![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square) réservé aux administrateurs · ![Tous](https://img.shields.io/badge/Tous_les_joueurs-2563eb?style=flat-square) visible et réglable par tout le monde

---

## 1. La session reste bloquée sur « Session en cours »

![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square)

**Symptôme** : plus personne n'héberge, mais le bouton **Héberger la session** reste désactivé.
**Cause** : le PC du dernier hôte a crashé ou s'est éteint avant de supprimer le verrou distant (`start.txt`).

**Solution** *(vérifiez d'abord que personne ne joue)* :
1. Ouvrez **Profil → Administration…** puis l'onglet **Modpack**.
2. Sélectionnez le modpack bloqué dans le menu déroulant en haut.
3. Cliquez sur **Supprimer `start.txt`** et confirmez.

Le statut repasse sur **Libre** sous 5 secondes.

---

## 2. Le jeu crash au lancement (mauvais modloader Forge / NeoForge ou mauvaise version)

![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square)

**Symptôme** : le téléchargement se termine mais Minecraft se ferme aussitôt au démarrage.
**Causes fréquentes** :
* Le modpack a été créé en laissant **`Forge`** sélectionné alors que vos mods sont pour **`NeoForge`** (ou inversement).
* La version Minecraft (`version.txt`) ou la version Forge/NeoForge (`f_ver.txt`) ne correspond pas à celle des mods.

**Solution** :
1. Ouvrez **Administration → Modpack**.
2. Sélectionnez le bon **Loader** (**`Forge`** ou **`NeoForge`**) et vérifiez les champs **Minecraft** et **Version Forge / NeoForge**.
3. Cliquez sur **Enregistrer les versions**.

---

## 3. Erreur Java au lancement du jeu ou du serveur

![Tous](https://img.shields.io/badge/Tous_les_joueurs-2563eb?style=flat-square)

* **Minecraft 1.20.5 / 1.21+ (et serveurs récents)** → installez **Java 21 LTS**.
* **Modpacks 1.18 – 1.20.4** → installez **Java 17 LTS**.
* KORE détecte automatiquement le JDK le plus récent dans `C:\Program Files\Java` ou `JAVA_HOME`. Si une ancienne version traîne (ex. Java 8), désinstallez-la ou assurez-vous que la bonne version est définie dans `JAVA_HOME`.

---

## 4. Écran rouge d'erreur de connexion SSH

![Tous](https://img.shields.io/badge/Tous_les_joueurs-2563eb?style=flat-square)

| Message affiché | Cause | Solution |
|---|---|---|
| **Aucune configuration** | Premier démarrage ou config supprimée | Demandez le fichier **`kore-config.kore`** à votre admin et importez-le. |
| **Mise à jour de sécurité requise** | Ancienne config par mot de passe purgée | Importez le nouveau fichier **`.kore`** (clé SSH). |
| **Accès au serveur refusé** | Clé SSH révoquée ou régénérée côté serveur | Demandez le dernier **`.kore`** généré par votre admin. |
| **Timeout / Connexion refusée** | Serveur éteint ou port `2222` bloqué | Côté admin : vérifiez que le conteneur tourne (`sudo docker ps`), que le port TCP `2222` est ouvert dans la **Security List Oracle**, puis cliquez sur **Réessayer**. |

---

## 5. « Aucun modpack encore créé » et boutons grisés

![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square)

**Cause** : comportement normal sur une installation fraîche — le serveur Docker ne crée plus de modpack `Default` vide.
**Solution** : un administrateur doit ouvrir **Administration**, cliquer sur le bouton **`+`** à côté du sélecteur de modpack en haut, saisir un nom, choisir `Forge` ou `NeoForge` et cliquer sur **Créer**.

---

## 6. Impossible de rejoindre la session (P2P bloqué)

![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square)

**Symptôme** : le joueur voit la session en cours mais la connexion échoue (box/NAT strict, réseau universitaire, 4G/5G).
**Solution** :
* Ouvrez **Administration → Sécurité** et activez **Forcer le relais SSH**.
* Tous les joueurs passeront automatiquement par le tunnel chiffré de votre serveur SFTP.

---

## 7. Erreurs courantes Docker / SSH sur la VM Oracle

![Admin](https://img.shields.io/badge/Admin_uniquement-dc2626?style=flat-square)

* **`UNPROTECTED PRIVATE KEY FILE!` (PowerShell)** : exécutez obligatoirement la commande `icacls` de l'[Étape 4.1](./installation-administrateur.md#1-se-connecter-en-ssh-à-la-vm).
* **`Permission denied` en supprimant `kore-config.kore`** : le fichier appartient à `root`, utilisez **`sudo rm -f ~/kore-output/kore-config.kore`**.
* **Un ancien dossier ou une ancienne variable reste après `docker rm -f kore`** : supprimer un conteneur ne supprime pas ses volumes ni l'image en cache — consultez la section **En cas d'erreur** dans l'[Étape 4.3](./installation-administrateur.md#3-télécharger-et-lancer-le-conteneur-kore).
* **VM Oracle arrêtée après 7 jours d'inactivité** : sur un compte Always Free non-PAYG, relancez-la en un clic dans la console Oracle (vos volumes/sauvegardes sont intacts). Vous pouvez passer en PAYG avec une alerte budget à 1 € (recommandé) ou activer l'option `KORE_KEEPALIVE=true` du conteneur Docker (voir [Étape 5](./installation-administrateur.md#étape-5--ne-plus-y-toucher-pendant-3-ans-setup--forget)).

---

← Retour au [Wiki](./README.md) · [Accueil](../README.md)
