# SITO PRO LOCO CAPRACOTTA – HTML/CSS/JS Statico (Migrazione da WordPress)

Questo progetto è la migrazione completa del sito
**https://www.prolococapracotta.com/** da WordPress a un sito statico
realizzato esclusivamente con HTML5, CSS3 e JavaScript vanilla.

## Struttura del progetto

```
sito_nuovo/
├── index.html                  # Homepage
├── sitemap.xml                 # Mappa del sito per i motori di ricerca
├── robots.txt                  # Istruzioni per i crawler
├── .htaccess                   # Redirect 301 da vecchi URL WordPress (Apache)
├── README.md                   # Questo file
├── SITE_AUDIT.md               # Audit completo del sito originale
├── css/
│   ├── style.css               # Fogli di stile principali (replica identità grafica envo-magazine)
│   └── responsive.css          # Media queries e aggiustamenti mobile
├── js/
│   └── main.js                 # Menu mobile, slider, lightbox, iniezione sidebar
├── assets/
│   ├── fonts/                  # Font Roboto Condensed 300/400/700 locali (woff2)
│   ├── images/                 # Immagini del sito (homepage, articoli, galleria, pagine interne)
│   └── logos/                  # Logo, favicon, loghi amici e istituzionali
└── pages/
    ├── info-ricettivita/       # Dove siamo, Numeri Utili, Alberghi e ristoranti, Orari autobus
    ├── arte-cultura/           # Storia, Origini del nome, Sanniti, Museo, Fontane
    ├── sport-tempo-libero/     # Sci di Fondo, Giardino Flora, ASD Capracotta
    ├── benessere-gastronomia/  # L'Ortica, La Rosa Canina
    ├── galleria-fotografica/   # Galleria fotografica: 47 album (12 sezioni) + pagine album in albums/
    └── articoli/               # Articoli e notizie migrati
```

## Fasi di lavoro eseguite

1. **FASE 1 – AUDIT**: analisi completa del sito originale (homepage, tutte le pagine del menu, galleria NextGEN, articoli, sidebar, footer). Documentato in `SITE_AUDIT.md`.
2. **FASE 2 – ACQUISIZIONE**: scaricate tutte le immagini e risorse grafiche originali dal server FTP e dal sito online, salvate localmente in `assets/`. Nessuna immagine è rimasta collegata al server WordPress.
3. **FASE 3 – SVILUPPO**: realizzato il sito statico replicando fedelmente grafica, layout, colori, contenuti e navigazione del sito originale.
4. **FASE 4 – VERIFICA**: da eseguire in locale (vedi sotto).
5. **FASE 5 – CONSEGNA**: sito completo, sorgenti, risorse, SITE_AUDIT.md, README, mappatura URL e redirect `.htaccess`.

## Tecnologie utilizzate

- HTML5
- CSS3 (nessun framework CSS esterno come Bootstrap)
- JavaScript vanilla (nessuna libreria esterna: no jQuery, no React, no Vue)
- Nessun CMS, nessun database, nessun PHP

## Come avviare il sito in locale

Il sito è completamente statico: basta aprire il file `index.html` in un browser.

Opzione 1 – aprire direttamente il file:
```
C:\Users\ferdi\Desktop\sitoPL\sito_nuovo\index.html
```

Opzione 2 – usare un server locale semplice (consigliato per verificare correttamente i percorsi e il sidebar dinamico), ad esempio con Python:
```
python -m http.server 8000
```
poi aprire `http://localhost:8000/` nel browser.

## Come pubblicare su hosting statico tramite FTP

1. Collegarsi via FTP al server di destinazione (es. `ftp.prolococapracotta.com`).
2. Caricare l'intera cartella `sito_nuovo/` (o il suo contenuto) nella directory pubblica del server (solitamente `public_html` o `/`).
3. Assicurarsi che il server supporti `.htaccess` (Apache) per i redirect 301.
4. Verificare che `index.html` si trovi nella radice del sito.

## Redirect URL (vecchio WordPress → nuovo statico)

Il file `.htaccess` contiene i redirect 301 per preservare l'indicizzazione Google. Esempi:
- `/dove-siamo/` → `/pages/info-ricettivita/dove-siamo.html`
- `/numeri-utili/` → `/pages/info-ricettivita/numeri-utili.html`
- `/alberghi-e-ristoranti/` → `/pages/info-ricettivita/alberghi-e-ristoranti.html`
- `/orari-treni-e-bus/` → `/pages/info-ricettivita/orari-autobus.html`
- `/storia-dalle-origini-ai-giorni-nostri/` → `/pages/arte-cultura/storia.html`
- `/le-origini-del-nome/` → `/pages/arte-cultura/origini-nome.html`
- `/capracotta-e-i-sanniti/` → `/pages/arte-cultura/sanniti.html`
- `/museo-comunale/` → `/pages/arte-cultura/museo.html`
- `/fontanili-di-capracotta/` → `/pages/arte-cultura/fontane.html`
- `/sci-di-fondo-2/` → `/pages/sport-tempo-libero/sci-fondo.html`
- `/giardino-della-flora-appenninica/` → `/pages/sport-tempo-libero/giardino-flora.html`
- `/asd-capracotta/` → `/pages/sport-tempo-libero/asd-capracotta.html`
- `/lortica-una-pianta-troppo-poco-apprezzata/` → `/pages/benessere-gastronomia/ortica.html`
- `/la-rosa-canina/` → `/pages/benessere-gastronomia/rosa-canina.html`
- `/galleria-fotografica/` → `/pages/galleria-fotografica/index.html`

## Cosa è stato eliminato (rispetto a WordPress)

- WordPress core, plugin, tema envo-magazine
- jQuery, prototype, scriptaculous, Bootstrap
- FontAwesome (sostituito da icone SVG/CSS custom)
- Sistema di commenti, login/registrazione, pannello admin
- RSS feed, XML-RPC, meta generator WordPress
- Emoji WordPress, chiamate API wp-json
- Plugin Facebook, widget social non indispensabili
- ShinyStat e altri script di tracciamento
- Codice PHP e database MySQL

## Cosa è stato mantenuto

- Logo, colori istituzionali, tipografia (Roboto Condensed)
- Menu di navigazione con dropdown e menu responsive (hamburger) per smartphone
- Sidebar con Meteo Capracotta (iframe ilMeteo.it), Link Amici, Link Istituzionali, Articoli recenti/popolari, Archivio Articoli
- Galleria fotografica con lightbox JavaScript (apertura immagini ingrandite, navigazione, chiusura con ESC o clic esterno)
- Tutti gli articoli, pagine, titoli, testi, date, fotografie e collegamenti originali
- Link esterni agli amici e istituzioni
- Contatti Pro Loco nel footer (P.zza Falconi, 8 – 86082 Capracotta IS, P.IVA 00365260942, email)
- Sitemap XML e robots.txt per SEO

## Note

- Il sito non fa alcuna richiesta verso il vecchio server WordPress.
- Tutte le immagini sono salvate localmente in `assets/` e non collegate al server originale.
- Non sono state introdotte animazioni vistose o gradienti non presenti nell'originale.
- Il risultato è riconoscibile come il sito originale della Pro Loco Capracotta, liberato da WordPress.
