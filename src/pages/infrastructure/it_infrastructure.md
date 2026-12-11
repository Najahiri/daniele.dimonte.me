---
pageName: "Infrastruttura"
description: "Come gestisco due server Debian per la mia posta, la sincronizzazione dei file, un password manager e diversi siti web: architettura, servizi e principi."
---

# Infrastruttura self-hosted

Gestisco due server Linux che ospitano file-hosting, un password manager, la mia posta, diversi siti web e altri servizi.
Molti di questi servizi sono usati ogni giorno, quindi li gestisco con la stessa cura dei sistemi in produzione.

Questa pagina descrive come sono costruiti.

<h2 id="overview">Panoramica</h2>

<div class="label_rows">
  <span class="entry_date">Server</span>
  <span>Due, entrambi con Debian: una mia macchina a Viterbo con IP fisso e un server privato virtuale (VPS) su Akamai Cloud (ex Linode).</span>
  <span class="entry_date">Usati da</span>
  <span>Me, la mia famiglia, i miei giocatori di GdR, i proprietari dei siti che ospito e il pubblico.</span>
  <span class="entry_date">Posta</span>
  <span>Il mio server di posta, senza relay esterni. SPF, DKIM e DMARC sono configurati, con una policy DMARC <code>p=reject</code>.</span>
  <span class="entry_date">Accesso</span>
  <span>SSH solo con chiavi. L’accesso con password è disattivato, ed entrambi i server hanno un firewall.</span>
  <span class="entry_date">Backup</span>
  <span>Entrambi i server hanno un backup. I backup off-site sono nella roadmap.</span>
  <span class="entry_date">Configurazione</span>
  <span>Il server dei servizi è configurato come codice: un <a href="https://github.com/Najahiri/ansible-infrastructure">playbook Ansible, pubblico su GitHub</a>, lo ricostruisce a partire da un’installazione pulita di Debian. Il VPS è ancora configurato a mano.</span>
</div>

<h2 id="principles">Principi</h2>

- Un solo accesso per l'amministrazione: SSH, solo con chiavi. L'accesso con password è disattivato.
- Dove possibile, i servizi girano con utenti dedicati senza privilegi.
- I deploy partono a ogni push: un webhook dice al server di scaricare il sito che ho generato in locale. Sul server non viene generato nulla.
- Rimuovo i servizi che non uso più, invece di lasciarli girare senza manutenzione.

<h2 id="domains">Domini e DNS</h2>

Ho diversi domini, tra cui dimonte.me e dimonte.ch. Il DNS di tutti è gestito in un unico posto, su Akamai Cloud. Le registrazioni sono divise tra Namecheap e Infomaniak, e le sto riunendo su Infomaniak.

<h2 id="architecture">Architettura</h2>

Ogni nome viene risolto dal DNS su Akamai Cloud, poi i client si collegano direttamente al server che lo ospita. Il traffico web usa HTTPS, la posta va solo al VPS, e amministro entrambi i server via SSH.

{# The diagram is two drawings, one for wide screens and one for phones; src/style.css shows the one that fits.
   Their labels are in src/_data/infraDiagram.yaml. Keep the lines below together: a blank line inside the figure would end it. #}

<figure class="infra-diagram">
{% drawing %}{% include "infra-diagram-wide.svg" %}{% enddrawing %}
{% drawing %}{% include "infra-diagram-narrow.svg" %}{% enddrawing %}
</figure>

<h2 id="servers">I due server</h2>

Entrambi i server usano Debian, con Apache come reverse proxy e certificati TLS di Let's Encrypt, gestiti con `certbot`. Entrambi hanno un firewall, gestito con `ufw`.

**Server dei servizi.** Una mia macchina, a Viterbo, con IP fisso, che amministro da remoto. Ogni servizio gira nel modo più adatto: Nextcloud e i siti WordPress come installazioni native dietro Apache, Vaultwarden, SilverBullet e Calibre-web con `docker compose`, Foundry VTT come servizio `systemd` con il proprio utente, e il blog come file statici. I backup vanno regolarmente su un secondo disco nella macchina e, via rete, su un'altra macchina. Il server è configurato con Ansible: il playbook è pubblico su GitHub come [ansible-infrastructure](https://github.com/Najahiri/ansible-infrastructure); le impostazioni di produzione non ne fanno parte.

**VPS.** Un server privato virtuale su Akamai Cloud. Ospita questo sito e la mia posta. La posta gira con Postfix e Dovecot dai pacchetti Debian ed è inviata direttamente, senza relay esterni. SPF, DKIM e DMARC sono configurati. La policy DMARC è `p=reject`, e leggo i report aggregati. La webmail è SnappyMail, un client leggero e open source, installato dal repository Debian di SnappyMail e aggiornato con `apt`. Gira in un proprio pool PHP-FPM con un utente dedicato e non privilegiato, ed è l'unico sito sul VPS con PHP attivo. Dovecot applica i filtri Sieve alla consegna; li modifico dalla webmail tramite ManageSieve, raggiungibile solo dal server stesso. Il pannello di amministrazione della webmail è protetto con autenticazione a due fattori (TOTP). `fail2ban` blocca gli indirizzi IP dopo ripetuti accessi falliti a SSH, Postfix, Dovecot e alla webmail; i blocchi per accessi falliti alla webmail chiudono solo le porte web, mai SSH. Il backup del VPS è fatto dal servizio di backup di Akamai Cloud.

<h2 id="services">Servizi</h2>

<div class="infra-table" role="region" aria-label="Servizi" tabindex="0">

| Servizio | Funzionamento | Usato da | Dal |
|---|---|---|---|
| **Questo sito** Sito personale e portfolio | Build 11ty, deploy via webhook | Tu, adesso | 2020 |
| **Nextcloud** Sincronizzazione e condivisione di file | Installazione nativa dietro Apache | Me e la mia famiglia | 2021 |
| **Posta** Posta per dimonte.me | Postfix e Dovecot dai pacchetti Debian, senza relay esterni | Me | 2022 |
| **Foundry VTT** Tavolo da gioco virtuale | Servizio `systemd` con il proprio utente | Me e i miei giocatori di GdR | 2023 |
| **Siti WordPress** Siti web per altre persone e organizzazioni | Installazione nativa dietro Apache | I loro proprietari | 2025 |
| **Blog statico** Il mio blog | Build 11ty, deploy via webhook | Il pubblico | 2025 |
| **Vaultwarden** Password manager | `docker compose` | Me e la mia famiglia | 2025 |
| **SilverBullet** Note personali | `docker compose` | Me | 2026 |
| **Calibre-web** Biblioteca di e-book | `docker compose` | Me | 2026 |
| **SnappyMail** Webmail su webmail.dimonte.me | Pool PHP-FPM con il proprio utente, dal repository Debian di SnappyMail | Me | 2026 |

</div>

<h2 id="websites">Siti che ospito</h2>

Oltre a questo sito e al mio blog, [najahiri.blog](https://najahiri.blog/), ospito questi siti. Gestisco i server su cui girano; la grafica e i contenuti sono opera dei loro proprietari.

- [eagleshome.si](https://eagleshome.si/)
- [elisafumarola.it](https://elisafumarola.it/)
- [associazionemurialdo.it](https://associazionemurialdo.it/)

<h2 id="roadmap">Roadmap</h2>

- Backup off-site cifrati.
- Monitoraggio e allarmi.
- Configurazione come codice con Ansible anche per il VPS (posta e questo sito), come già per il server dei servizi.
- Decidere se alcuni servizi debbano stare dietro una VPN WireGuard, senza rendere l'accesso più difficile a chi li usa.
- Gestire il DNS in self-hosting, quando l'attuale configurazione si sarà dimostrata affidabile.
