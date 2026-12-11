---
pageName: "Infrastruktur"
description: "Wie ich zwei Debian-Server für meine eigene E-Mail, Dateisynchronisation, einen Passwortmanager und mehrere Websites betreibe: Architektur, Dienste und Grundsätze."
---

# Selbst gehostete Infrastruktur

Ich betreibe zwei Linux-Server für Dateisynchronisation, einen Passwortmanager, meine eigene E-Mail, mehrere Websites und weitere Dienste.
Viele dieser Dienste werden täglich genutzt, deshalb betreibe ich sie mit derselben Sorgfalt wie Produktivsysteme.

Diese Seite beschreibt, wie sie aufgebaut sind.

<h2 id="overview">Überblick</h2>

<div class="label_rows">
  <span class="entry_date">Server</span>
  <span>Zwei, beide mit Debian: ein eigener Rechner in Viterbo (Italien) mit fester IP und ein virtueller privater Server (VPS) bei Akamai Cloud (ehemals Linode).</span>
  <span class="entry_date">Genutzt von</span>
  <span>Mir, meiner Familie, meinen Rollenspielrunden, den Inhabern der Websites, die ich hoste, und der Öffentlichkeit.</span>
  <span class="entry_date">E-Mail</span>
  <span>Mein eigener Mailserver, ohne externes Relay. SPF, DKIM und DMARC sind eingerichtet, mit der DMARC-Policy <code>p=reject</code>.</span>
  <span class="entry_date">Zugang</span>
  <span>SSH nur mit Schlüsseln. Die Anmeldung per Passwort ist deaktiviert, und beide Server haben eine Firewall.</span>
  <span class="entry_date">Backups</span>
  <span>Beide Server werden gesichert. Offsite-Backups stehen auf der Roadmap.</span>
  <span class="entry_date">Konfiguration</span>
  <span>Der Dienste-Server ist als Code konfiguriert: Ein <a href="https://github.com/Najahiri/ansible-infrastructure">Ansible-Playbook, öffentlich auf GitHub</a>, baut ihn aus einer frischen Debian-Installation neu auf. Der VPS wird noch von Hand konfiguriert.</span>
</div>

<h2 id="principles">Grundsätze</h2>

- Ein einziger Weg zur Administration: SSH, nur mit Schlüsseln. Die Anmeldung per Passwort ist deaktiviert.
- Wo möglich, laufen Dienste unter eigenen, unprivilegierten Benutzern.
- Deployments laufen bei jedem Push: Ein Webhook weist den Server an, die Website zu holen, die ich lokal gebaut habe. Auf dem Server wird nichts gebaut.
- Dienste, die ich nicht mehr nutze, entferne ich, statt sie ungewartet weiterlaufen zu lassen.

<h2 id="domains">Domains und DNS</h2>

Ich habe mehrere Domains, darunter dimonte.me und dimonte.ch. Das DNS für alle wird an einem Ort verwaltet, bei Akamai Cloud. Die Registrierungen sind auf Namecheap und Infomaniak verteilt, und ich führe sie bei Infomaniak zusammen.

<h2 id="architecture">Architektur</h2>

Jeder Name wird im DNS bei Akamai Cloud nachgeschlagen, danach verbinden sich die Clients direkt mit dem Server, der ihn hostet. Webverkehr läuft über HTTPS, E-Mail geht nur an den VPS, und ich verwalte beide Server über SSH.

{# The diagram is two drawings, one for wide screens and one for phones; src/style.css shows the one that fits.
   Their labels are in src/_data/infraDiagram.yaml. Keep the lines below together: a blank line inside the figure would end it. #}

<figure class="infra-diagram">
{% drawing %}{% include "infra-diagram-wide.svg" %}{% enddrawing %}
{% drawing %}{% include "infra-diagram-narrow.svg" %}{% enddrawing %}
</figure>

<h2 id="servers">Die zwei Server</h2>

Beide Server laufen mit Debian, mit Apache als Reverse Proxy und TLS-Zertifikaten von Let's Encrypt, verwaltet mit `certbot`. Beide haben eine Firewall, verwaltet mit `ufw`.

**Dienste-Server.** Ein eigener Rechner in Viterbo (Italien) mit fester IP, den ich aus der Ferne verwalte. Jeder Dienst läuft so, wie es zu ihm passt: Nextcloud und die WordPress-Websites als native Installationen hinter Apache, Vaultwarden, SilverBullet und Calibre-web mit `docker compose`, Foundry VTT als `systemd`-Dienst unter einem eigenen Benutzer und der Blog als statische Dateien. Backups gehen regelmässig auf eine zweite Festplatte im Rechner und über das Netzwerk auf einen anderen Rechner. Der Server wird mit Ansible eingerichtet: Das Playbook ist öffentlich auf GitHub als [ansible-infrastructure](https://github.com/Najahiri/ansible-infrastructure); die Produktionseinstellungen sind nicht darin enthalten.

**VPS.** Ein virtueller privater Server bei Akamai Cloud. Er hostet diese Website und meine E-Mail. Die E-Mail läuft mit Postfix und Dovecot aus den Debian-Paketen und wird direkt versendet, ohne externes Relay. SPF, DKIM und DMARC sind eingerichtet. Die DMARC-Policy ist `p=reject`, und ich lese die aggregierten Berichte. Das Webmail ist SnappyMail, ein schlanker Open-Source-Client, installiert aus dem Debian-Repository von SnappyMail und mit `apt` aktualisiert. Es läuft in einem eigenen PHP-FPM-Pool unter einem eigenen, unprivilegierten Benutzer und ist die einzige Website auf dem VPS mit aktiviertem PHP. Dovecot wendet Sieve-Filter bei der Zustellung an; ich bearbeite sie im Webmail über ManageSieve, das nur vom Server selbst aus erreichbar ist. Das Admin-Panel des Webmails ist mit Zwei-Faktor-Authentifizierung (TOTP) geschützt. `fail2ban` sperrt IP-Adressen nach wiederholten fehlgeschlagenen Anmeldungen bei SSH, Postfix, Dovecot und dem Webmail; Sperren wegen fehlgeschlagener Webmail-Anmeldungen blockieren nur die Web-Ports, nie SSH. Der VPS wird über den Backup-Dienst von Akamai Cloud gesichert.

<h2 id="services">Dienste</h2>

<div class="infra-table" role="region" aria-label="Dienste" tabindex="0">

| Dienst | Betrieb | Genutzt von | Seit |
|---|---|---|---|
| **Diese Website** Persönliche Website und Portfolio | 11ty-Build, Deployment per Webhook | Ihnen, gerade jetzt | 2020 |
| **Nextcloud** Dateisynchronisation und -freigabe | Native Installation hinter Apache | Mir und meiner Familie | 2021 |
| **E-Mail** E-Mail für dimonte.me | Postfix und Dovecot aus den Debian-Paketen, ohne externes Relay | Mir | 2022 |
| **Foundry VTT** Virtueller Spieltisch | `systemd`-Dienst unter eigenem Benutzer | Mir und meinen Rollenspielrunden | 2023 |
| **WordPress-Websites** Websites für andere Personen und Organisationen | Native Installation hinter Apache | Ihren Inhabern | 2025 |
| **Statischer Blog** Mein Blog | 11ty-Build, Deployment per Webhook | Der Öffentlichkeit | 2025 |
| **Vaultwarden** Passwortmanager | `docker compose` | Mir und meiner Familie | 2025 |
| **SilverBullet** Persönliche Notizen | `docker compose` | Mir | 2026 |
| **Calibre-web** E-Book-Bibliothek | `docker compose` | Mir | 2026 |
| **SnappyMail** Webmail unter webmail.dimonte.me | PHP-FPM-Pool unter eigenem Benutzer, aus dem Debian-Repository von SnappyMail | Mir | 2026 |

</div>

<h2 id="websites">Websites, die ich hoste</h2>

Neben dieser Website und meinem Blog, [najahiri.blog](https://najahiri.blog/), hoste ich diese Websites. Ich betreibe die Server dahinter; Gestaltung und Inhalte stammen von ihren Inhabern.

- [eagleshome.si](https://eagleshome.si/)
- [elisafumarola.it](https://elisafumarola.it/)
- [associazionemurialdo.it](https://associazionemurialdo.it/)

<h2 id="roadmap">Roadmap</h2>

- Verschlüsselte Offsite-Backups.
- Monitoring und Alarmierung.
- Konfiguration als Code mit Ansible auch für den VPS (E-Mail und diese Website), wie schon für den Dienste-Server.
- Entscheiden, ob einige Dienste hinter einem WireGuard-VPN liegen sollen, ohne den Zugang für die Menschen zu erschweren, die sie nutzen.
- DNS selbst hosten, sobald sich das aktuelle Setup als zuverlässig erwiesen hat.
