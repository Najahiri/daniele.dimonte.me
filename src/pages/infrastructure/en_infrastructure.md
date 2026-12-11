---
pageName: "Infrastructure"
description: "How I run two Debian servers for my own mail, file sync, a password manager and several websites: architecture, services and principles."
---

# Self-hosted infrastructure

I run two Linux servers that host file sync, a password manager, my own mail, several websites and other services.
Many of these services are used daily, so I run them with the same care as production systems.

This page describes how they are built.

<h2 id="overview">Overview</h2>

<div class="label_rows">
  <span class="entry_date">Servers</span>
  <span>Two, both on Debian: my own machine in Viterbo (Italy) with a fixed IP, and a virtual private server (VPS) at Akamai Cloud (formerly Linode).</span>
  <span class="entry_date">Used by</span>
  <span>Me, my family, my RPG players, the owners of the websites I host, and the public.</span>
  <span class="entry_date">Mail</span>
  <span>My own mail server, with no external relay. SPF, DKIM and DMARC are set up, with a DMARC policy of <code>p=reject</code>.</span>
  <span class="entry_date">Access</span>
  <span>SSH with keys only. Password login is off, and both servers have a firewall.</span>
  <span class="entry_date">Backups</span>
  <span>Both servers are backed up. Off-site backups are on the roadmap.</span>
  <span class="entry_date">Configuration</span>
  <span>The services server is configured as code: an <a href="https://github.com/Najahiri/ansible-infrastructure">Ansible playbook, public on GitHub</a>, rebuilds it from a fresh Debian install. The VPS is still configured by hand.</span>
</div>

<h2 id="principles">Principles</h2>

- One way in for administration: SSH, with keys only. Password login is off.
- Where possible, services run under dedicated unprivileged users.
- Deploys run on push: a webhook tells the server to pull the site I built locally. Nothing is built on the server.
- I remove services I no longer use instead of leaving them running unmaintained.

<h2 id="domains">Domains and DNS</h2>

I have several domains, among them dimonte.me and dimonte.ch. DNS for all of them is managed in one place, at Akamai Cloud. The registrations are split between Namecheap and Infomaniak, and I am consolidating them at Infomaniak.

<h2 id="architecture">Architecture</h2>

Every name is looked up in DNS at Akamai Cloud, then clients connect straight to the server that hosts it. Web traffic uses HTTPS, mail goes only to the VPS, and I administer both servers over SSH.

{# The diagram is two drawings, one for wide screens and one for phones; src/style.css shows the one that fits.
   Their labels are in src/_data/infraDiagram.yaml. Keep the lines below together: a blank line inside the figure would end it. #}

<figure class="infra-diagram">
{% drawing %}{% include "infra-diagram-wide.svg" %}{% enddrawing %}
{% drawing %}{% include "infra-diagram-narrow.svg" %}{% enddrawing %}
</figure>

<h2 id="servers">The two servers</h2>

Both servers run Debian, with Apache as the reverse proxy and TLS certificates from Let's Encrypt, managed by `certbot`. Both have a firewall, managed with `ufw`.

**Services server.** My own machine, in Viterbo (Italy), with a fixed IP; I administer it remotely. Each service runs in the way that suits it: Nextcloud and the WordPress sites as native installs behind Apache, Vaultwarden, SilverBullet and Calibre-web with `docker compose`, Foundry VTT as a `systemd` service under its own user, and the blog as static files. Backups go regularly to a second drive in the machine, and over the network to another machine. The server is set up with Ansible: the playbook is public on GitHub as [ansible-infrastructure](https://github.com/Najahiri/ansible-infrastructure); production settings are not in it.

**VPS.** A virtual private server at Akamai Cloud. It hosts this website and my mail. Mail runs on Postfix and Dovecot from the Debian packages and is sent directly, with no external relay. SPF, DKIM and DMARC are configured. The DMARC policy is `p=reject`, and I read the aggregate reports. The webmail is SnappyMail, a lightweight open-source client, installed from its Debian repository and updated with `apt`. It runs in its own PHP-FPM pool under a dedicated unprivileged user, and it is the only site on the VPS with PHP enabled. Dovecot applies Sieve filters at delivery; I edit them from the webmail over ManageSieve, which only the server itself can reach. The webmail's admin panel requires two-factor authentication (TOTP). `fail2ban` bans IP addresses after repeated failed logins to SSH, Postfix, Dovecot and the webmail; bans for failed webmail logins block only the web ports, never SSH. The VPS is backed up through Akamai Cloud's backup service.

<h2 id="services">Services</h2>

<div class="infra-table" role="region" aria-label="Services" tabindex="0">

| Service | How it runs | Used by | Since |
|---|---|---|---|
| **This website** Personal website and portfolio | 11ty build, deployed by webhook | You, right now | 2020 |
| **Nextcloud** File sync and sharing | Native install behind Apache | Me and my family | 2021 |
| **Mail** Mail for dimonte.me | Postfix and Dovecot from the Debian packages, no external relay | Me | 2022 |
| **Foundry VTT** Virtual tabletop | `systemd` service under its own user | Me and my RPG players | 2023 |
| **WordPress sites** Websites for other people and organisations | Native install behind Apache | Their owners | 2025 |
| **Static blog** My blog | 11ty build, deployed by webhook | The public | 2025 |
| **Vaultwarden** Password manager | `docker compose` | Me and my family | 2025 |
| **SilverBullet** Personal notes | `docker compose` | Me | 2026 |
| **Calibre-web** E-book library | `docker compose` | Me | 2026 |
| **SnappyMail** Webmail at webmail.dimonte.me | PHP-FPM pool under its own user, from SnappyMail's Debian repository | Me | 2026 |

</div>

<h2 id="websites">Websites I host</h2>

Besides this website and my blog, [najahiri.blog](https://najahiri.blog/), I host these sites. I run the servers behind them; their design and content are their owners' work.

- [eagleshome.si](https://eagleshome.si/)
- [elisafumarola.it](https://elisafumarola.it/)
- [associazionemurialdo.it](https://associazionemurialdo.it/)

<h2 id="roadmap">Roadmap</h2>

- Off-site, encrypted backups.
- Monitoring and alerting.
- Configuration as code with Ansible for the VPS (mail and this website), as I already have for the services server.
- Deciding whether some services should sit behind a WireGuard VPN, without making access harder for the people who use them.
- Self-hosting DNS, once the current setup has proved reliable.
