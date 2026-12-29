# Installation Administrateur — Oracle Cloud (Always Free) + Docker

Ce tutoriel détaille pas à pas comment déployer un serveur de stockage KORE **100 % gratuit (0 €/mois)** sur une VM Oracle Cloud **sans ambiguïté** et configuré pour tourner des années sans y toucher (*setup & forget*).

> **Aucun clone GitHub n'est nécessaire sur la VM** : l'image officielle `ghcr.io/kaz-sh/kore-server:latest` (multi-architecture `amd64` + `arm64`) contient déjà toute la configuration SSH, l'utilisateur restreint et l'arborescence KORE.

---

## Quotas Always Free à respecter (0 €/mois garanti)

| Ressource | Limite Always Free Oracle | Réglage recommandé pour KORE |
|---|---|---|
| **VM Ampere (ARM64)** | Jusqu'à **4 OCPU / 24 Go RAM** au total | `VM.Standard.A1.Flex` — **1 OCPU / 6 Go RAM** |
| **VM AMD (x86_64)** | Jusqu'à **2 VM** `VM.Standard.E2.1.Micro` (1/8 OCPU / 1 Go RAM) | **Suffisant** pour KORE (SFTP + relais SSH) |
| **Stockage (Boot + Block)** | **200 Go max** au total sur le compte | Boot volume à **150 Go** (VPU = **`10`** par défaut) |
| **Bande passante sortante** | **10 To / mois** gratuits | Largement au-dessus des besoins d'un groupe |
| **IP publique IPv4** | 1 IPv4 publique éphémère/réservée par VM Always Free | Incluse |

**Règles d'or anti-facturation :**
* Vérifiez **à chaque choix** dans la console Oracle la présence du badge **`Always Free-eligible`**.
* **Ne dépassez jamais 200 Go** de stockage cumulé (ne créez pas de volume additionnel sans compter le boot volume).
* N'activez **pas** de *Boot volume backup policy* payante ni de *Load Balancer* payant.
* À la fin des 30 jours d'essai (crédits offerts), **Oracle ne vous facture rien** tant que vous ne passez pas volontairement en compte payant : les ressources non gratuites sont simplement arrêtées, les ressources *Always Free* continuent à vie.

---

## Étape 1 — Créer le compte gratuit Oracle Cloud

1. Rendez-vous sur [cloud.oracle.com/free](https://www.oracle.com/cloud/free/) et créez un compte **Always Free**.
2. Choisissez votre **Home Region** (**définitive**, elle ne peut plus être changée ensuite) : pour un groupe en France, sélectionnez **`France Central (Paris)`** ou **`France South (Marseille)`** afin de minimiser la latence du relais Reverse SSH.
3. Une carte bancaire est demandée uniquement pour vérifier votre identité (empreinte temporaire d'environ 1 € immédiatement annulée). **Aucun prélèvement** n'est effectué sur les ressources *Always Free*.
4. Validez l'e-mail de confirmation et connectez-vous à la console Oracle Cloud.

---

## Étape 2 — Créer la VM pas à pas (clic par clic)

Dans la console Oracle, ouvrez le menu **☰ (haut gauche) → Compute → Instances** (ou cliquez directement sur **Instances** dans **Pinned** sur l'écran d'accueil), puis sur **Create instance** :

![Accès rapide vers Instances depuis l'accueil Oracle Cloud](./images/oracle/oracle-10-open-instances.png)

1. **Basic information — Name & Placement** : entrez `kore-server` et laissez l'Availability Domain par défaut.
2. **Image** : cliquez sur **Change image** → sélectionnez **`Canonical Ubuntu`** → version **`24.04`** (ou `22.04`) → vérifiez **Free** / **`Always Free-eligible`** → **Select image**.

   ![Étape Image et Shape par défaut](./images/oracle/oracle-01-image-shape.png)
   ![Sélection de Canonical Ubuntu 24.04](./images/oracle/oracle-02-select-ubuntu.png)

3. **Shape** : cliquez sur **Change shape** :
   * **Choix A (recommandé si disponible)** : **Ampere** → `VM.Standard.A1.Flex` → réglez **Number of OCPUs** = **`1`**, **Amount of memory (GB)** = **`6`** (`Always Free-eligible`).
   * **Choix B (si Oracle affiche *Out of host capacity* sur Ampere, ou pour éviter la pause d'inactivité Free Tier)** : **Specialty and previous generation** → **`VM.Standard.E2.1.Micro`** (AMD x86_64, `Always Free-eligible`). KORE SFTP consomme ~10 Mo de RAM : ça tourne sans problème.

   ![Shape AMD VM.Standard.E2.1.Micro Always Free](./images/oracle/oracle-03-shape-micro.png)
   ![Sélection de Ampere VM.Standard.A1.Flex 1 OCPU / 6 Go RAM](./images/oracle/oracle-04-shape-ampere.png)

4. **Security** : laissez **Shielded instance** et les options par défaut, puis passez à l'étape suivante.

   ![Onglet Security laissé par défaut](./images/oracle/oracle-05-security.png)

5. **Networking** :
   * Laissez **Create new virtual cloud network** et **Create new public subnet**.
   * Vérifiez que **Assign a public IPv4 address** est bien **coché**.

   ![Onglet Networking — Primary VNIC et création du VCN/Subnet](./images/oracle/oracle-06-networking.png)

6. **Add SSH keys** :
   * Laissez **Generate a key pair for me**.
   * Cliquez impérativement sur **Download private key** (télécharge un fichier `ssh-key-xxxx.key`) — c'est votre **clé d'administration de la VM** (port `22`). Vous pouvez aussi télécharger la clé publique en secours. Rangez la clé privée en lieu sûr.

   ![Génération et téléchargement des clés SSH](./images/oracle/oracle-07-ssh-keys.png)

7. **Storage — Boot volume** :
   * Activez **Specify a custom boot volume size and performance setting**.
   * Entrez **`150`** (GB) — vous gardez 50 Go de marge sous la limite gratuite de 200 Go.
   * Laissez **Boot volume performance (VPU)** à **`10`** (*Balanced*, gratuit). Ne montez **pas** le curseur.
   * **💡 Ne vous inquiétez pas du bouton « View estimated cost »** : Oracle affiche presque toujours un tarif mensuel estimé (ex. ~5 à 10 €/mois) pour le *boot volume*, même avec la taille par défaut ou à 150 Go. **C'est normal** — cet estimateur ignore le quota gratuit *Always Free*. Tant que votre stockage cumulé reste **≤ 200 Go** avec VPU = **`10`** (et l'instance badgée **`Always Free-eligible`**), la facture réelle est bien de **0,00 €/mois**.

   ![Réglage du Boot volume à 150 Go et VPU 10](./images/oracle/oracle-08-boot-volume.png)

8. **Review → Create** : vérifiez une dernière fois que chaque élément affiche **`Always Free-eligible`**, puis cliquez sur **Create**.

   ![Récapitulatif et bouton Create](./images/oracle/oracle-09-review-create.png)

9. Attendez ~1 minute que le badge passe au vert (**Running**), puis copiez la **Public IP** affichée dans la liste des instances (ou dans l'onglet **Networking**).

   ![Liste des instances avec kore-server à l'état Running](./images/oracle/oracle-11-instances-list.png)

---

## Étape 3 — Ouvrir le port TCP `2222` dans la console Oracle

Le conteneur KORE écoute sur le port **`2222`** (afin de ne jamais entrer en conflit avec le port `22` d'administration de la VM). **Si vous oubliez cette règle, le launcher affichera un *Timeout*.** *(Avec Docker `-p 2222:22`, aucune règle `iptables` manuelle n'est nécessaire sur la VM : Docker gère automatiquement le routage `PREROUTING`/`FORWARD`.)*

1. Cliquez sur **`kore-server`**, ouvrez l'onglet **Networking** *(vous y retrouvez aussi votre **Public IPv4 address**)*, puis descendez tout en bas jusqu'à la section **Attached VNICs**.

   ![Onglet Networking de l'instance et adresse IPv4 publique](./images/oracle/oracle-12-networking-tab.png)

2. Dans la colonne **Subnet/VLAN link**, cliquez sur le nom du **Subnet** (ex. `subnet-xxxxxxxx`).

   ![Section Attached VNICs — lien vers le Subnet](./images/oracle/oracle-13-attached-vnics.png)

3. Ouvrez l'onglet **Security**, puis cliquez sur **Default Security List for vcn-xxxxxxxx**.

   ![Onglet Security du Subnet et Default Security List](./images/oracle/oracle-14-security-list.png)

4. Ouvrez l'onglet **Security rules**, puis cliquez sur **Add Ingress Rules**.

   ![Onglet Security rules et bouton Add Ingress Rules](./images/oracle/oracle-15-security-rules.png)

5. Remplissez exactement le formulaire :
   * **Source Type** : `CIDR`
   * **Source CIDR** : `0.0.0.0/0`
   * **IP Protocol** : `TCP`
   * **Source Port Range** : *(laisser vide = All)*
   * **Destination Port Range** : **`2222`**
   * **Description** : `KORE-SFTP`

   ![Formulaire de règle entrante TCP 2222 (KORE-SFTP)](./images/oracle/oracle-16-ingress-rule-form.png)

6. Cliquez sur **Add Ingress Rules** *(ou **Save changes** en édition)* pour valider.

---

## Étape 4 — Installer Docker et démarrer KORE (sans clone GitHub)

### 1. Se connecter en SSH à la VM
Sous Windows, les fichiers `.key` téléchargés ont par défaut des droits trop ouverts (`BUILTIN\Utilisateurs`), ce qui fait refuser la clé par OpenSSH (`UNPROTECTED PRIVATE KEY FILE!`). Depuis **PowerShell**, exécutez **obligatoirement** la protection de la clé avant de vous connecter :
```powershell
# 1. Obligatoire sous Windows : verrouiller les droits de la clé privée sur votre compte uniquement
icacls "C:\chemin\vers\ssh-key.key" /inheritance:r /grant:r "$($env:USERNAME):(R)"

# 2. Se connecter en SSH à la VM Ubuntu
ssh -i "C:\chemin\vers\ssh-key.key" ubuntu@<IP_PUBLIQUE_ORACLE>
```
*(À la première question `Are you sure you want to continue connecting`, tapez `yes`.)*

### 2. Installer Docker
```bash
curl -fsSL https://get.docker.com | sudo sh
```

### 3. Télécharger et lancer le conteneur KORE
Cette commande initialise deux valeurs temporaires par défaut : le mot de passe du **Panel Admin** à **`admin`** (`KORE_ADMIN_PASSWORD`) et le code d'activation du fichier `kore-config.kore` initial à **`0000`** (`KORE_ACTIVATION_CODE`). **Pensez impérativement à les changer ensuite depuis le launcher** (voir l'[Étape 6](#étape-6--changer-les-identifiants-par-défaut-depuis-le-launcher) ci-dessous) :
```bash
sudo docker run -d --name kore --restart unless-stopped \
  -p 2222:22 \
  -e KORE_ADMIN_PASSWORD="admin" \
  -e KORE_ACTIVATION_CODE="0000" \
  -e KORE_KEEPALIVE=true \
  -e KORE_KEEPALIVE_LOAD=30 \
  -v kore_serveur:/srv/kore/serveur \
  -v kore_keys:/keys \
  -v kore_host_keys:/etc/ssh/host_keys \
  -v ~/kore-output:/output \
  ghcr.io/kaz-sh/kore-server:latest
```

> **Note sur `KORE_KEEPALIVE`** *(optionnel, désactivé par défaut si ces deux lignes sont retirées)* : maintient ~30 % de CPU quand aucun launcher n'est connecté et se met automatiquement en pause à **0 %** dès qu'un KORE Launcher se connecte en SFTP.

Au premier démarrage, le conteneur crée automatiquement :
* l'utilisateur restreint `kore_sftp` (prison **Chroot `/srv/kore`**, `ForceCommand internal-sftp`, **clé SSH uniquement**, relais Reverse SSH limité à `127.0.0.1:*`),
* l'arborescence `/srv/kore/serveur/{modpacks,launcher_update,mdp.txt}` *(aucun modpack `Default` vide n'est créé automatiquement)*,
* une paire de clés **Ed25519**, l'IP publique détectée automatiquement, et le fichier scellé **`~/kore-output/kore-config.kore`** *(la clé privée temporaire en clair est immédiatement écrasée et supprimée)*.

**En cas d'erreur : réinitialiser le conteneur et recommencer**

Si vous vous êtes trompé dans une variable (ex. `KORE_ACTIVATION_CODE`, `KORE_ADMIN_PASSWORD`) ou que la configuration a échoué, un simple `docker restart` ne relit pas les variables `-e`, et supprimer uniquement le conteneur ne supprime **pas** ses volumes Docker ni l'image en cache. Utilisez l'une des deux options ci-dessous sur la VM, puis **recommencez la commande `sudo docker run` ci-dessus** :

* **Régénérer uniquement les clés SSH et `kore-config.kore` *(conserve vos modpacks et sauvegardes)*** :
  ```bash
  sudo docker rm -f kore
  sudo docker volume rm kore_keys
  sudo rm -f ~/kore-output/kore-config.kore
  ```
* **Tout supprimer et repartir d'une installation propre de zéro *(⚠️ efface aussi `kore_serveur`, donc tous les modpacks, sauvegardes et `mdp.txt`, et met à jour l'image en cache)*** :
  ```bash
  sudo docker rm -f kore
  sudo docker volume rm kore_serveur kore_keys kore_host_keys
  sudo rm -f ~/kore-output/kore-config.kore
  sudo docker pull ghcr.io/kaz-sh/kore-server:latest
  ```
  *(Vérification optionnelle : `sudo docker ps -a` et `sudo docker volume ls` doivent afficher des listes vides avant de relancer `sudo docker run ...`.)*

### 4. Vérifier le démarrage dans les logs
```bash
sudo docker logs kore
```
Vous devez voir `[KORE] Fichier scellé prêt : ./output/kore-config.kore` suivi de `Démarrage du serveur OpenSSH`.

### 5. Récupérer `kore-config.kore` sur votre PC et nettoyer la VM
Inutile d'ouvrir un second terminal : le conteneur tourne en arrière-plan (`-d`) et reste actif même après avoir quitté SSH. **Important :** la commande `scp` s'exécute **depuis votre PC Windows** (et non à l'intérieur de la VM).

Dans le **même terminal PowerShell** :

1. **Déconnectez-vous d'abord de la VM** avec `logout` (ou `exit`) jusqu'à revoir l'invite Windows `PS C:\...>` :
   ```bash
   logout
   ```
2. **Téléchargez le fichier scellé** directement dans votre dossier **Téléchargements** :
   ```powershell
   scp -i "C:\chemin\vers\ssh-key.key" ubuntu@<IP_PUBLIQUE_ORACLE>:~/kore-output/kore-config.kore "$HOME\Downloads\kore-config.kore"
   ```
3. **Supprimez la copie restante** sur la VM par hygiène de sécurité :
   ```powershell
   ssh -i "C:\chemin\vers\ssh-key.key" ubuntu@<IP_PUBLIQUE_ORACLE> "sudo rm -f ~/kore-output/kore-config.kore"
   ```

Importez `kore-config.kore` dans KORE Launcher (**Réglages → Importer une configuration (.kore / .json)…**) avec le code d'activation initial **`0000`** *(le launcher supprime automatiquement le fichier importé)*.

*(Alternative : un fichier [`docker/docker-compose.yml`](../docker/docker-compose.yml) est également fourni dans ce dépôt si vous préférez gérer le serveur avec `docker compose`.)*

---

## Étape 5 — Ne plus y toucher pendant 3 ans (*Setup & Forget*)

1. **Redémarrage automatique du serveur KORE** : l'option `--restart unless-stopped` relance automatiquement le conteneur si la VM redémarre (maintenance Oracle ou mise à jour noyau). Vos données, mondes et clés sont conservés dans les **volumes Docker nommés** (`kore_serveur`, `kore_keys`, `kore_host_keys`).
2. **Mises à jour de sécurité Ubuntu automatiques** : sur Ubuntu 24.04, `unattended-upgrades` est activé par défaut. Vérifiez-le une fois :
   ```bash
   sudo systemctl enable --now unattended-upgrades
   ```
3. **⚠️ Éviter la mise en pause d'inactivité Oracle (*Idle Instance Reclamation*)** :
   Sur un compte *Always Free* standard (non-PAYG), Oracle se réserve le droit d'**arrêter les VM inactives** (CPU, réseau et mémoire < 20 % pendant 7 jours d'affilée — ce qui arrive facilement sur un petit serveur SFTP entre amis). Deux solutions propres :
   * **Solution 1 (recommandée pour 3 ans tranquilles)** : passez votre compte en **Pay-As-You-Go (PAYG)** dans *Billing & Cost Management → Upgrade*. Tant que vous restez dans les quotas *Always Free* ci-dessus, **la facture reste à 0,00 €/mois**, **et** Oracle ne réclame plus vos VM inactives. Par sécurité absolue, ajoutez une alerte budget à **1 €** (**Billing & Cost Management → Budgets → Create budget**, alerte e-mail dès 1 €).
   * **Solution 2 (sans passer en PAYG)** : privilégiez une VM **`VM.Standard.E2.1.Micro`** (et pensez que si Oracle la met en pause après une longue période sans jeu, il suffit de la relancer en un clic dans la console — aucune donnée n'est perdue).
   * **Option intégrée (`KORE_KEEPALIVE=true`)** : incluse dans la commande `docker run` de l'étape 4.3, elle maintient ~`KORE_KEEPALIVE_LOAD` % (30 % par défaut) de CPU lorsque personne n'est connecté afin d'éviter la détection d'inactivité CPU sur un compte non-PAYG *(et libère immédiatement le CPU dès qu'un launcher se connecte)*. Le passage en **PAYG** (0 €/mois dans les quotas *Always Free*) reste toutefois la méthode 100 % officielle recommandée par Oracle.
4. **Maintenance optionnelle (espace disque & mise à jour de l'image)** :
   * Vérifier l'espace libre : `df -h /`
   * Mettre à jour l'image Docker **sans perdre aucune sauvegarde ni clé** :
     ```bash
     sudo docker pull ghcr.io/kaz-sh/kore-server:latest
     sudo docker rm -f kore
     # Puis relancez exactement la commande "sudo docker run ..." de l'étape 4.3
     ```

---

## Étape 6 — Changer les identifiants par défaut depuis le launcher

> **⚠️ Obligatoire avant d'ouvrir le serveur à vos amis** : `admin` (mot de passe du Panel Admin) et `0000` (code d'activation initial du `.kore`) sont uniquement prévus pour faciliter la première mise en route. Remplacez-les directement depuis **KORE Launcher** :

1. **Changer le mot de passe administrateur (`admin`)** :
   * Ouvrez **Administration** et connectez-vous avec le mot de passe initial **`admin`**.
   * Allez dans l'onglet **Sécurité** → ligne **Mot de passe admin**.
   * Définissez un nouveau mot de passe solide et cliquez sur **Enregistrer** *(mis à jour automatiquement sur le serveur dans `mdp.txt`)*.
2. **Changer (ou retirer) le code d'activation du fichier `.kore` (`0000`)** :
   * Toujours dans **Sécurité**, ligne **Partager l'accès (.kore)**.
   * Entrez un nouveau code dans **Code (optionnel)** *(ou laissez vide pour ne pas en demander)*.
   * Cliquez sur **Exporter** et partagez uniquement ce nouveau fichier *(et son code)* avec votre groupe.

---

## Migrer des données depuis un ancien VPS (WinSCP)

Le volume `kore_serveur` appartenant à `root` / `kore_sftp` dans le conteneur, passez par un dossier temporaire `~/transfert` sur la VM Oracle :

1. **Depuis l'ancien serveur** : récupérez avec WinSCP les dossiers `modpacks/` *(supprimez d'éventuels fichiers `start.txt`, `p2p.txt`, `ssh_tunnel.txt`, `live_console.log`)*, `launcher_update/`, et optionnellement `mdp.txt`.
2. **Vers la VM Oracle (WinSCP)** :
   * Protocole **`SFTP`**, Hôte **`<IP_PUBLIQUE_ORACLE>`**, Port **`22`**, Utilisateur **`ubuntu`**.
   * **Avancé… → SSH → Authentification → Fichier de clé privée** : passez le filtre en **`Tous les fichiers (*.*)`**, sélectionnez votre `ssh-key.key` et acceptez la conversion en `.ppk`.
   * Déposez vos dossiers dans `/home/ubuntu/transfert`.
3. **Injecter dans le conteneur Docker** (en SSH sur la VM Oracle) :
   ```bash
   sudo docker cp ~/transfert/. kore:/srv/kore/serveur/
   sudo docker exec kore chown -R kore_sftp:kore_sftp /srv/kore/serveur
   sudo docker exec kore chmod -R u+rwX,go-rwx /srv/kore/serveur
   rm -rf ~/transfert
   ```
4. **Vérifier** :
   ```bash
   sudo docker exec kore ls -la /srv/kore/serveur /srv/kore/serveur/modpacks
   ```

---

## Alternative sans Docker (NAS Linux / serveur existant)

Si vous préférez configurer directement un NAS Linux (Debian/Ubuntu) sans Docker :
1. Générez une paire Ed25519 + le fichier scellé depuis le dossier du projet :
   ```powershell
   npm run seal-config -- --host <IP> --port 22 --username kore_sftp --remote-root /serveur --generate-key --out kore-config.kore
   ```
2. Créez un utilisateur dédié `kore_sftp` (`--disabled-password --shell /usr/sbin/nologin`), installez la clé publique dans `/home/kore_sftp/.ssh/authorized_keys` (permissions `700`/`600`) et ajoutez dans `/etc/ssh/sshd_config` :
   ```sshdconfig
   Match User kore_sftp
       PubkeyAuthentication yes
       PasswordAuthentication no
       KbdInteractiveAuthentication no
       ChrootDirectory /srv/kore
       ForceCommand internal-sftp
       PermitTTY no
       X11Forwarding no
       AllowAgentForwarding no
       AllowTcpForwarding yes
       PermitListen 127.0.0.1:*
       PermitOpen 127.0.0.1:*
   ```
   *(Avec `/srv/kore` en `root:root` `755` et `/srv/kore/serveur` appartenant à `kore_sftp:kore_sftp`.)*

---

## Suite de la configuration

Une fois votre serveur en ligne et importé dans le launcher, poursuivez avec :

1. **[Panel Administrateur](./panel-administrateur.md)** — créer votre premier modpack, régler les versions, uploader vos mods et gérer le serveur.
2. **[Architecture & Arborescence du stockage](./arborescence-stockage.md)** — comprendre comment `/serveur` et les volumes Docker sont organisés.
3. **[Dépannage / Troubleshooting](./troubleshooting.md)** — résoudre les problèmes courants (session bloquée, crash Forge/NeoForge, Java, erreurs SSH).

---

← Retour au [Wiki](./README.md) · [Accueil](../README.md)
