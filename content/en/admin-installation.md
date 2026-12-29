# Administrator Installation Guide — Oracle Cloud (Always Free) + Docker

This step-by-step guide deploys a **100% free (€0/month)** KORE storage server on an Oracle Cloud VM, set up once to run for years (*setup & forget*).

> **No GitHub clone is needed on the VM**: the official image `ghcr.io/kaz-sh/kore-server:latest` (multi-arch `amd64` + `arm64`) already contains the SSH config, restricted user, and KORE folder layout.

---

## Always Free Quotas to Respect (€0/month)

| Resource | Oracle Always Free limit | Recommended for KORE |
|---|---|---|
| **Ampere VM (ARM64)** | Up to **4 OCPU / 24 GB RAM** total | `VM.Standard.A1.Flex` — **1 OCPU / 6 GB RAM** |
| **AMD VM (x86_64)** | Up to **2** `VM.Standard.E2.1.Micro` (1/8 OCPU / 1 GB RAM) | **Enough** for KORE (SFTP + SSH relay) |
| **Storage (Boot + Block)** | **200 GB max** total per account | Boot volume at **150 GB** (VPU = **`10`** default) |
| **Outbound bandwidth** | **10 TB / month** free | Far above a friend group's needs |
| **Public IPv4** | 1 per Always Free VM | Included |

**Golden rules to avoid charges:**
* Check the **`Always Free-eligible`** badge at every choice in the Oracle console.
* **Never exceed 200 GB** of combined storage.
* Do **not** enable paid *Boot volume backup policies* or paid *Load Balancers*.
* After the 30-day free trial credits expire, **Oracle does not charge you** unless you manually upgrade to a paid account.

---

## Step 1 — Create a Free Oracle Cloud Account

1. Go to [cloud.oracle.com/free](https://www.oracle.com/cloud/free/) and create an **Always Free** account.
2. Pick your **Home Region** (**permanent**, cannot be changed later) — choose the region closest to your players (e.g. `France Central (Paris)` or `France South (Marseille)`).
3. A credit card is required only for identity verification (temporary ~€1 hold, immediately released).
4. Confirm your email and sign in to the Oracle Cloud console.

---

## Step 2 — Create the VM (Click by Click)

In the Oracle console: **☰ (top left) → Compute → Instances** (or click **Instances** under **Pinned** on the home screen), then **Create instance**:

![Quick shortcut to Instances from the Oracle Cloud home screen](../images/oracle/oracle-10-open-instances.png)

1. **Basic information — Name & Placement**: enter `kore-server` and leave the default Availability Domain.
2. **Image**: click **Change image** → select **`Canonical Ubuntu`** → **`24.04`** (or `22.04`) → check **Free** / **`Always Free-eligible`** → **Select image**.

   ![Default Image and Shape step](../images/oracle/oracle-01-image-shape.png)
   ![Selecting Canonical Ubuntu 24.04](../images/oracle/oracle-02-select-ubuntu.png)

3. **Shape**: click **Change shape**:
   * **Option A (recommended)**: **Ampere** → `VM.Standard.A1.Flex` → **1 OCPU**, **6 GB RAM** (`Always Free-eligible`).
   * **Option B (if *Out of host capacity* on Ampere)**: **Specialty and previous generation** → **`VM.Standard.E2.1.Micro`** (AMD x86_64, `Always Free-eligible`). KORE SFTP uses ~10 MB RAM.

   ![AMD VM.Standard.E2.1.Micro Always Free shape](../images/oracle/oracle-03-shape-micro.png)
   ![Selecting Ampere VM.Standard.A1.Flex 1 OCPU / 6 GB RAM](../images/oracle/oracle-04-shape-ampere.png)

4. **Security**: keep **Shielded instance** and defaults, then continue.

   ![Security step kept at defaults](../images/oracle/oracle-05-security.png)

5. **Networking**: keep **Create new virtual cloud network** and **Create new public subnet**; make sure **Assign a public IPv4 address** is checked.

   ![Networking step — Primary VNIC and new VCN/Subnet](../images/oracle/oracle-06-networking.png)

6. **Add SSH keys**: keep **Generate a key pair for me** and click **Download private key** (`ssh-key-xxxx.key`). This is your **VM admin key** (port `22`). You can optionally download the public key too.

   ![Generating and downloading SSH keys](../images/oracle/oracle-07-ssh-keys.png)

7. **Storage — Boot volume**:
   * Enable **Specify a custom boot volume size and performance setting** and enter **`150`** GB.
   * Keep **Boot volume performance (VPU)** at **`10`** (*Balanced*, free).
   * **💡 About "View estimated cost"**: Oracle often displays a monthly estimate (e.g. €5–€10/month) for the boot volume even at 150 GB. **That is normal** — the estimator ignores the Always Free quota. As long as total storage stays **≤ 200 GB** with VPU = **`10`** and **`Always Free-eligible`**, the real bill is **€0.00/month**.

   ![Setting Boot volume size to 150 GB and VPU 10](../images/oracle/oracle-08-boot-volume.png)

8. **Review → Create**: double-check **`Always Free-eligible`** everywhere, then click **Create**.

   ![Review step and Create button](../images/oracle/oracle-09-review-create.png)

9. Wait ~1 minute until status turns green (**Running**), then copy the **Public IP** from the instances list (or the **Networking** tab).

   ![Instances list showing kore-server in Running state](../images/oracle/oracle-11-instances-list.png)

---

## Step 3 — Open TCP Port `2222` in the Oracle Console

The KORE container listens on port **`2222`** (separate from VM admin SSH on port `22`). **Missing this rule causes a *Timeout* in the launcher.** *(With Docker `-p 2222:22`, no manual `iptables` rule is needed on the VM: Docker handles `PREROUTING`/`FORWARD` routing automatically.)*

1. Click **`kore-server`**, open the **Networking** tab *(where you can also find your **Public IPv4 address**)*, then scroll down to **Attached VNICs**.

   ![Instance Networking tab and public IPv4 address](../images/oracle/oracle-12-networking-tab.png)

2. In the **Subnet/VLAN link** column, click the **Subnet** name (e.g. `subnet-xxxxxxxx`).

   ![Attached VNICs section — link to the Subnet](../images/oracle/oracle-13-attached-vnics.png)

3. Open the **Security** tab, then click **Default Security List for vcn-xxxxxxxx**.

   ![Subnet Security tab and Default Security List](../images/oracle/oracle-14-security-list.png)

4. Open the **Security rules** tab, then click **Add Ingress Rules**.

   ![Security rules tab and Add Ingress Rules button](../images/oracle/oracle-15-security-rules.png)

5. Fill in the form exactly:
   * **Source Type**: `CIDR`
   * **Source CIDR**: `0.0.0.0/0`
   * **IP Protocol**: `TCP`
   * **Source Port Range**: *(leave empty = All)*
   * **Destination Port Range**: **`2222`**
   * **Description**: `KORE-SFTP`

   ![TCP 2222 ingress rule form (KORE-SFTP)](../images/oracle/oracle-16-ingress-rule-form.png)

6. Click **Add Ingress Rules** *(or **Save changes** when editing)* to confirm.

---

## Step 4 — Install Docker and Start KORE (No GitHub Clone)

### 1. Connect to the VM via SSH
On Windows, downloaded `.key` files have overly open permissions (`UNPROTECTED PRIVATE KEY FILE!`). In **PowerShell**, **lock permissions first** before connecting:
```powershell
# 1. Mandatory on Windows: restrict key access to your user only
icacls "C:\path\to\ssh-key.key" /inheritance:r /grant:r "$($env:USERNAME):(R)"

# 2. Connect via SSH to the Ubuntu VM
ssh -i "C:\path\to\ssh-key.key" ubuntu@<ORACLE_PUBLIC_IP>
```
*(Type `yes` at the first connection prompt.)*

### 2. Install Docker
```bash
curl -fsSL https://get.docker.com | sudo sh
```

### 3. Pull and Run the KORE Container
This command sets two temporary defaults: Admin Panel password **`admin`** (`KORE_ADMIN_PASSWORD`) and initial `.kore` activation code **`0000`** (`KORE_ACTIVATION_CODE`). **Change both right after setup** (see [Step 6](#step-6--change-default-credentials-in-the-launcher) below):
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

> **Note on `KORE_KEEPALIVE`** *(optional, off by default if you remove these two lines)*: keeps ~30% CPU activity while no launcher is connected and automatically pauses to **0%** as soon as any KORE Launcher connects over SFTP.

On first start, the container automatically creates:
* the restricted user `kore_sftp` (**Chroot `/srv/kore`**, `ForceCommand internal-sftp`, **SSH key only**, Reverse SSH relay restricted to `127.0.0.1:*`),
* `/srv/kore/serveur/{modpacks,launcher_update,mdp.txt}` *(no empty `Default` modpack is created)*,
* an **Ed25519** keypair, auto-detected public IP, and the sealed **`~/kore-output/kore-config.kore`** *(the plaintext temporary private key is wiped immediately)*.

**If something went wrong: reset the container and start over**

A simple `docker restart` does not re-read `-e` flags, and deleting only the container does **not** remove its Docker volumes or cached image. Run one of these on the VM, then **re-run `sudo docker run` above**:

* **Regenerate only SSH keys and `kore-config.kore` *(keeps modpacks & saves)***:
  ```bash
  sudo docker rm -f kore
  sudo docker volume rm kore_keys
  sudo rm -f ~/kore-output/kore-config.kore
  ```
* **Full clean reset *(⚠️ also deletes `kore_serveur`: all modpacks, saves, and `mdp.txt`, and refreshes the image)***:
  ```bash
  sudo docker rm -f kore
  sudo docker volume rm kore_serveur kore_keys kore_host_keys
  sudo rm -f ~/kore-output/kore-config.kore
  sudo docker pull ghcr.io/kaz-sh/kore-server:latest
  ```
  *(Optional check: `sudo docker ps -a` and `sudo docker volume ls` should both be empty.)*

### 4. Check the Logs
```bash
sudo docker logs kore
```
You should see `[KORE] Fichier scellé prêt : ./output/kore-config.kore` followed by `Démarrage du serveur OpenSSH`.

### 5. Download `kore-config.kore` and Clean Up the VM
No need to open a second terminal: `kore` runs in the background (`-d`). **`scp` must run on your Windows PC, not inside the VM.**

In the **same PowerShell window**:
1. **Exit the SSH session** with `logout` (until you see `PS C:\...>`):
   ```bash
   logout
   ```
2. **Download the sealed file** into **Downloads**:
   ```powershell
   scp -i "C:\path\to\ssh-key.key" ubuntu@<ORACLE_PUBLIC_IP>:~/kore-output/kore-config.kore "$HOME\Downloads\kore-config.kore"
   ```
3. **Delete the leftover copy** on the VM:
   ```powershell
   ssh -i "C:\path\to\ssh-key.key" ubuntu@<ORACLE_PUBLIC_IP> "sudo rm -f ~/kore-output/kore-config.kore"
   ```

Import `kore-config.kore` into KORE Launcher (**Réglages → Importer une configuration (.kore / .json)…**) using activation code **`0000`**.

*(Alternative: [`docker/docker-compose.yml`](../../docker/docker-compose.yml) is provided if you prefer `docker compose`.)*

---

## Step 5 — Set Up & Forget (3 Years Hands-Free)

1. **Auto-restart**: `--restart unless-stopped` brings the container back after any VM reboot. Data stays in named volumes (`kore_serveur`, `kore_keys`, `kore_host_keys`).
2. **Auto security updates**: on Ubuntu 24.04, verify `unattended-upgrades`:
   ```bash
   sudo systemctl enable --now unattended-upgrades
   ```
3. **⚠️ Avoid Oracle Idle Instance Reclamation**: on non-PAYG Always Free accounts, Oracle may stop idle VMs (CPU/network/RAM < 20% for 7 days).
   * **Option 1 (recommended)**: upgrade to **Pay-As-You-Go (PAYG)**. Staying inside Always Free quotas keeps the bill at **€0.00/month** while preventing reclamation. Add a **€1 budget alert** in *Billing & Cost Management → Budgets*.
   * **Option 2 (stay non-PAYG)**: use **`VM.Standard.E2.1.Micro`** (if paused, restart it in one click with zero data loss).
   * **Built-in option (`KORE_KEEPALIVE=true`)**: included in the Step 4.3 `docker run` command, it keeps ~`KORE_KEEPALIVE_LOAD`% (default 30%) CPU usage while idle to avoid CPU inactivity reclamation on non-PAYG accounts *(and immediately pauses to 0% whenever a launcher connects)*. Upgrading to **PAYG** (€0/month inside Always Free quotas) remains Oracle's official recommended method.
4. **Optional maintenance**: check disk with `df -h /`, or update the image without losing data:
   ```bash
   sudo docker pull ghcr.io/kaz-sh/kore-server:latest
   sudo docker rm -f kore
   # Then re-run the exact "sudo docker run ..." command from Step 4.3
   ```

---

## Step 6 — Change Default Credentials in the Launcher

> **⚠️ Mandatory before sharing with friends**: `admin` (Admin Panel password) and `0000` (initial `.kore` activation code) are temporary defaults only.

1. **Change the Admin Panel password (`admin`)**: open **Administration** (password `admin`) → **Sécurité** → **Mot de passe admin**, set a strong password and click **Enregistrer** *(synced to `mdp.txt` on the server)*.
2. **Change (or remove) the `.kore` activation code (`0000`)**: still in **Sécurité** → **Partager l'accès (.kore)** → enter a new **Code (optionnel)** (or leave blank) → click **Exporter**. Share only this new file *(and new code)* with your group.

---

## Migrating Data from an Old VPS (WinSCP)

Because `kore_serveur` is owned by `root` / `kore_sftp` inside the container, use a temporary `~/transfert` folder on the Oracle VM:

1. **From the old server**: download `modpacks/` *(delete any `start.txt`, `p2p.txt`, `ssh_tunnel.txt`, `live_console.log`)*, `launcher_update/`, and optionally `mdp.txt` with WinSCP.
2. **To the Oracle VM (WinSCP)**: SFTP, host `<ORACLE_PUBLIC_IP>`, port `22`, user `ubuntu`. Under **Advanced → SSH → Authentication → Private key file**, switch the filter to **`All files (*.*)`**, pick `ssh-key.key`, and accept conversion to `.ppk`. Upload into `/home/ubuntu/transfert`.
3. **Import into Docker** (via SSH on the Oracle VM):
   ```bash
   sudo docker cp ~/transfert/. kore:/srv/kore/serveur/
   sudo docker exec kore chown -R kore_sftp:kore_sftp /srv/kore/serveur
   sudo docker exec kore chmod -R u+rwX,go-rwx /srv/kore/serveur
   rm -rf ~/transfert
   ```
4. **Verify**:
   ```bash
   sudo docker exec kore ls -la /srv/kore/serveur /srv/kore/serveur/modpacks
   ```

---

## Alternative Without Docker (Linux NAS / Existing Server)

Create a dedicated `kore_sftp` user (`--disabled-password --shell /usr/sbin/nologin`), install your Ed25519 public key in `/home/kore_sftp/.ssh/authorized_keys` (`700`/`600`), keep `/srv/kore` as `root:root 755` with `/srv/kore/serveur` owned by `kore_sftp:kore_sftp`, and add to `/etc/ssh/sshd_config`:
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

---

## Next Steps

1. **[Admin Panel](./admin-panel.md)** — create your first modpack, set versions, upload mods, and manage the server.
2. **[Storage Structure](./storage-structure.md)** — see how `/serveur` and the Docker volumes are laid out.
3. **[Troubleshooting](./troubleshooting.md)** — quick fixes for common issues.

← Back to the [Wiki](./README.md) · [Home](../../README.en.md)
