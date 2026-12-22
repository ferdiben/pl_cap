# SITE_AUDIT – Pro Loco Capracotta (migrazione WordPress → HTML/CSS/JS)

## 1. Informazioni generali

| Campo | Valore |
|-------|--------|
| Sito originale | https://www.prolococapracotta.com/ |
| CMS | WordPress 4.9.29 |
| Tema attivo | envo-magazine (versione 1.3.4) |
| Titolo sito | Pro Loco Capracotta |
| Lingua | it-IT |
| Bootstrap | 3.3.7 (usato dal tema) |
| FontAwesome | 4.7.0 |
| Font | Roboto Condensed (300, 400, 700) da Google Fonts |
| Lightbox | lightbox-2 (versione 1.8) |
| Slider homepage | Recent Posts Flexslider |
| Meteo | iframe da ilMeteo.it (città 1304) |
| Galleria | NextGEN Gallery 3.2.23 |
| Backup FTP scaricato in | `C:\Users\ferdi\Desktop\sitoPL\ftp_download\` |
| Nuovo sito (destinazione) | `C:\Users\ferdi\Desktop\sitoPL\sito_nuovo\` |

---

## 2. Mappa delle pagine e struttura di navigazione

### Menu principale (voci di primo livello)

| Voce | Tipo | Sottopagine |
|------|------|-------------|
| Info e ricettività | Custom (dropdown) | Dove siamo, Numeri Utili, Alberghi e ristoranti, Orari autobus |
| Arte e cultura | Custom (dropdown) | Storia: dalle origini ai giorni nostri, Le origini del nome, Capracotta e i Sanniti, Museo Comunale con viaggi virtuali, Fontane di Capracotta |
| Sport e tempo libero | Custom (dropdown) | Sci di Fondo, Giardino della Flora Appenninica, A.S.D. Capracotta |
| Benessere e Gastronomia | Custom (dropdown) | L'Ortica, La Rosa Canina |
| Galleria Fotografica | Pagina | – |

### Pagine interne (con contenuti già estratti)

| Pagina | URL originale | File locale proposto | Stato contenuto | Contenuto estratto |
|--------|---------------|----------------------|-----------------|--------------------|
| Homepage | / | index.html | ✅ Completo | Slider + elenco articoli + sidebar meteo |
| Dove siamo | /dove-siamo/ | pages/info-ricettivita/dove-siamo.html | ✅ Completo | Immagine dovesiamo.jpeg + contatore visualizzazioni |
| Numeri Utili | /numeri-utili/ | pages/info-ricettivita/numeri-utili.html | ✅ Completo | Tabella 11 contatti (Comune, Pro Loco, Guardia Medica, ecc.) |
| Alberghi e ristoranti | /alberghi-e-ristoranti/ | pages/info-ricettivita/alberghi-e-ristoranti.html | ✅ Completo | Dove Dormire (18 strutture) + Dove Mangiare (3 ristoranti) |
| Orari autobus | /orari-treni-e-bus/ | pages/info-ricettivita/orari-autobus.html | ✅ Completo | Tabelle orari bus (agosto 2013): Isernia, Agnone, Pescopennataro |
| Storia: dalle origini ai giorni nostri | /storia-dalle-origini-ai-giorni-nostri/ | pages/arte-cultura/storia.html | ✅ Completo | Contenuto originale estratto e migrato |
| Le origini del nome | /le-origini-del-nome/ | pages/arte-cultura/origini-nome.html | ✅ Completo | Contenuto originale estratto e migrato |
| Capracotta e i Sanniti | /capracotta-e-i-sanniti/ | pages/arte-cultura/sanniti.html | ✅ Completo | Contenuto originale estratto e migrato |
| Museo Comunale con viaggi virtuali | /museo-comunale/ | pages/arte-cultura/museo.html | ✅ Completo | Contenuto originale estratto e migrato |
| Fontane di Capracotta | /fontanili-di-capracotta/ | pages/arte-cultura/fontane.html | ✅ Completo | Contenuto originale estratto e migrato |
| Sci di Fondo | /sci-di-fondo-2/ | pages/sport-tempo-libero/sci-fondo.html | ✅ Completo | Contenuto originale estratto e migrato |
| Giardino della Flora Appenninica | /giardino-della-flora-appenninica/ | pages/sport-tempo-libero/giardino-flora.html | ✅ Completo | Contenuto originale estratto e migrato |
| A.S.D. Capracotta | /asd-capracotta/ | pages/sport-tempo-libero/asd-capracotta.html | ✅ Completo | Contenuto originale estratto e migrato |
| L'Ortica | /lortica-una-pianta-troppo-poco-apprezzata/ | pages/benessere-gastronomia/ortica.html | ✅ Completo | Contenuto originale estratto e migrato |
| La Rosa Canina | /la-rosa-canina/ | pages/benessere-gastronomia/rosa-canina.html | ✅ Completo | Contenuto originale estratto e migrato |
| Galleria Fotografica | /galleria-fotografica/ | pages/galleria-fotografica/index.html | ✅ Parziale | Album mappati (vedi sez. 5) |

---

## 3. Sidebar (blocchi laterali, presenti su tutte le pagine)

| Widget | Titolo | Contenuto | Azione |
|--------|--------|-----------|--------|
| Meteo Capracotta | Meteo Capracotta | iframe ilMeteo.it (box previsioni città 1304) | **Mantenere** (verificare HTTPS) |
| Link Amici | Link Amici | 8 link con immagine/logo | **Mantenere** |
| Link Istituzionali | Link Istituzionali | 4 link con immagine/logo | **Mantenere** |
| Articoli recenti | Articoli recenti | Ultimi 6 articoli con thumb | **Mantenere** (statico) |
| Articoli popolari | Articoli popolari | Articoli più letti | **Da valutare** |
| Archivio Articoli | Archivio Articoli | Select mesi 2011-2022 | **Mantenere** (pagina archivio) |
| mrlink directory | (widget testo) | Link a mrlink.it | Rimuovere (esterno, non essenziale) |
| ShinyStat | (widget testo) | Codice tracciamento | Rimuovere (tracciamento) |
| Meta | Meta | Accedi, RSS, WordPress.org | Rimuovere (riferimenti WP) |

---

## 4. Footer

| Blocco | Contenuto | Azione |
|--------|-----------|--------|
| Contatti Pro Loco | PRO LOCO CAPRACOTTA<br>P.zza Falconi, 8<br>86082 – Capracotta (IS)<br>P.IVA 00365260942<br>Email: prolococapracotta@gmail.com | **Mantenere** |
| Credits WordPress | "Proudly powered by WordPress – Tema: Envo Magazine" | Rimuovere (riferimento WP) |

---

## 5. Galleria Fotografica – NextGEN (album mappati)

| Anno / Evento | Album | N. foto |
|---------------|-------|---------|
| Madonna di Loreto 7-8-9 Settembre 2014 | 7set_OresteD'Andrea | 150 |
| | 8set_OresteD'Andrea | 131 |
| | 9set_OresteD'Andrea | 150 |
| | 9set(2)_OresteD'Andrea | 111 |
| Estate 2014 | S.Sebastiano (13lug14) | 100 |
| | CorpusDomini (22giu14) | 74 |
| | Sant'Anna (27lug14) | 50 |
| | LaPezzata (3ago14) | 23 |
| | SantaLucia (24ago2014) | 85 |
| | SfilataSpose (30ago14) | 173 |
| Vacanze di Natale 2013 | BefanaInPiazza (6gen14) | 11 |
| | CuappotARota (27dic13) | 15 |
| | BabboNatale (24dic13) | 37 |
| Estate 2013 | LaPezzata (4ago2013) | 40 |
| | S.Lucia (25ago2013) | 84 |
| | Sant'Anna (28lug2013) | 68 |
| | S.Sebastiano (14lug2013) | 37 |
| | S.Antonio (16giu2013) | 78 |
| | S.Giovanni (23giu2013) | 81 |
| | Casalbordino (9giu2013) | 13 |
| Inverno-Primavera 2013 | Visita Papa (24apr2013) | 6 |
| | Pezzata in Trasferta | 8 |
| | Carnevale (9feb2013) | 19 |
| Vacanze di Natale 2012 | La Befana (6gen2013) | 13 |
| | Presepe Natale 2012 | 18 |
| | Fiaccolata (31dic2012) | 18 |
| | Costumi (28dic12) | 11 |
| | Cuappott a Rota 2012 | 28 |
| | Babbo Natale 2012 | 7 |
| Agosto 2012 | Sfilata Spose (26ago2012) | 259 |
| | Santa Lucia (19ago2012) | 60 |
| | LaPezzata (5ago2012) | 61 |
| Giugno – Luglio 2012 | Sant'Anna (29lug2012) | 59 |
| | S.Sebastiano (15lug2012) | 95 |
| | S. Giovanni (24giu2012) | 91 |
| | S.Antonio (17giu2012) | 64 |
| Inverno 2012 | Prato Gentile (12feb2012) | 12 |
| | NeveRecord (4feb2012) | 36 |
| | Neve (3feb2012) | 15 |
| Vacanze di Natale 2011 | SciNordico (30dic2011) | 65 |
| | CuappottARota (26dic11) | 17 |
| | BabboNatale (24dic2011) | 13 |
| Autunno 2011 | Visita Ambasc. Di Tella | 8 |
| | Vincitori Concorso 2011 | 9 |
| | PremiazioneConcorsi2011 | 13 |
| | SindacoRagazzi2011 | 7 |
| 7-8-9 Settembre 2011 | MadonnaDiLoreto2011 | 44 |

> Le thumb degli album si trovano in `wp-content/gallery/<cartella>/cache/` sul server FTP scaricato.

---

## 6. Articoli in homepage (prima pagina) – estratto

| Titolo | Data | Categoria | URL |
|--------|------|-----------|-----|
| Programma Natale 2022 | 27 Dicembre 2022 | eventi-attualita | /eventi-attualita/ |
| Galleria Fotografica Pezzata 2022 | 9 Settembre 2022 | eventi-attualita | /eventi-attualita/ |
| Estate Capracottese 2022 | 1 Agosto 2022 | eventi-attualita | /eventi-attualita/ |
| Sogna la Tranquillità, Vivi Capracotta! Programma Estate 2021 | 3 Agosto 2021 | estate-2021 | /estate-2021/ |
| L'Estate ad Alta Quota – Estate Capracottese 2020 | 1 Agosto 2020 | estate-2020 | /estate-2020/ |
| Programma Natalizio: Capracotta presenta gli eventi per il Natale | 20 Dicembre 2019 | eventi-attualita | /eventi-attualita/ |
| Accensione del Presepe in Piazza | 5 Novembre 2019 | natale-2019 | /natale-2019/ |
| Seconda Rassegna Cinematografica sulla Montagna | 13 Ottobre 2019 | sci-club-capracotta | /sci-club-capracotta/ |
| Programma Estate 2019 "L'Estate ad Alta Quota" | 23 Luglio 2019 | estate-2019 | /eventi-estivi/ |
| Prima edizione della "CorriAmo Capracotta" | 23 Luglio 2019 | estate-2019 | /estate-2019/ |

> Archivio mensile: 2011-2022 (viste le opzioni del select Archivio Articoli). Paginazione homepage: fino a pagina 19.

---

## 7. Risorse grafiche da recuperare

| Risorsa | URL originale | Destinazione locale |
|---------|---------------|---------------------|
| Favicon 32x32 | /wp-content/uploads/2016/07/cropped-proloco_capra-32x32.gif | assets/logos/ |
| Favicon 192x192 | /wp-content/uploads/2016/07/cropped-proloco_capra-192x192.gif | assets/logos/ |
| Apple Touch Icon 180x180 | /wp-content/uploads/2016/07/cropped-proloco_capra-180x180.gif | assets/logos/ |
| msapplication Tile 270x270 | /wp-content/uploads/2016/07/cropped-proloco_capra-270x270.gif | assets/logos/ |
| Immagine "Dove siamo" | /wp-content/uploads/2011/12/dovesiamo.jpeg | assets/images/ |
| Immagini articoli homepage | /wp-content/uploads/YYYY/MM/*.jpg | assets/images/ |
| Thumb galleria NextGEN | /wp-content/gallery/*/cache/*.jpg | assets/images/galleria/ |
| Logo amici/istituzionali | /wp-content/uploads/2011-2013/*.jpg, *.gif, *.jpeg | assets/logos/amici, assets/logos/istituzionali |

> Il sito header mostra solo testo "Pro Loco Capracotta" (site-branding-logo vuoto). Logo da verificare online.

---

## 8. Funzionalità da mantenere vs eliminare

### Da ELIMINARE (zero riferimenti a WordPress)
- WordPress core, wp-admin, wp-includes, wp-json, xmlrpc
- Plugin Facebook, commenti, login/registrazione, pannello admin
- RSS feed, meta generator, emoji WP
- jQuery, prototype, scriptaculous, Bootstrap (sostituiti da CSS/JS vanilla)
- FontAwesome (sostituito da icone SVG/CSS custom)
- ShinyStat, tracciamento, widget Meta
- Codice PHP, database MySQL

### Da MANTENERE
- Menu navigazione responsive con dropdown
- Collegamenti social ufficiali (se presenti)
- Link istituzionali e amici
- Galleria fotografica con lightbox JS vanilla
- Meteo Capracotta (iframe ilMeteo.it, se funzionante in HTTPS)
- Form ricerca (statica)
- Articoli, pagine, galleria con contenuti originali

---

## 9. Layout template (ricorrente su tutte le pagine)

```
<header.site-header>
  <div.site-heading>
    <div.site-branding-logo> (vuoto – solo testo)
    <div.site-branding-text>
      <h1.site-title> o <p.site-title>Pro Loco Capracotta</h1>
<nav.main-menu>
  <ul#menu-pro-loco.nav.navbar-nav (dropdown voci)
<div.container.main-container>
  <div.row>
    <article.col-md-8>
      <div.main-content-page>
        <header><h1.single-title>Titolo</h1><time.posted-on></time>
        <div.entry-content> (contenuto pagina)
    <aside#sidebar.col-md-4>
      <widget Meteo, Link Amici, Link Istituzionali, Articoli recenti, Archivio
<div#content-footer-section.container-fluid>
  <div.textwidget PRO LOCO CAPRACOTTA (contatti)
<footer#colophon.footer-credits> (testo centrato)
```

---

## 10. Criticità note

1. Meteo usa HTTP (`http://www.ilmeteo.it/...`) – in HTTPS potrebbe venire bloccato; verificare alternativa HTTPS o rimuovere.
2. Alcune pagine del menu non ancora visitate (storia, origini, sanniti, museo, fontane, sci, giardino, asd, ortica, rosa-canina) – contenuti da estrarre.
3. Articoli storici (2011-2022): centinaia, non tutti visitabili singolarmente in tempi brevi. Homepage + archivio mensile coprono l'indicizzazione.
4. Link esterni amici/istituzionali puntano a domini che potrebbero non esistere più – mantenere i link, verificare singolarmente.
5. Immagini NextGEN in `wp-content/gallery/*/cache/` – thumb da recuperare per la galleria statica.

---

## 11. Mappatura URL (vecchio → nuovo)

| Vecchio URL | Nuovo URL | File |
|-------------|-----------|------|
| / | / | index.html |
| /dove-siamo/ | /pages/info-ricettivita/dove-siamo.html | ... |
| /numeri-utili/ | /pages/info-ricettivita/numeri-utili.html | ... |
| /alberghi-e-ristoranti/ | /pages/info-ricettivita/alberghi-e-ristoranti.html | ... |
| /orari-treni-e-bus/ | /pages/info-ricettivita/orari-autobus.html | ... |
| /storia-dalle-origini-ai-giorni-nostri/ | /pages/arte-cultura/storia.html | ... |
| /le-origini-del-nome/ | /pages/arte-cultura/origini-nome.html | ... |
| /capracotta-e-i-sanniti/ | /pages/arte-cultura/sanniti.html | ... |
| /museo-comunale/ | /pages/arte-cultura/museo.html | ... |
| /fontanili-di-capracotta/ | /pages/arte-cultura/fontane.html | ... |
| /sci-di-fondo-2/ | /pages/sport-tempo-libero/sci-fondo.html | ... |
| /giardino-della-flora-appenninica/ | /pages/sport-tempo-libero/giardino-flora.html | ... |
| /asd-capracotta/ | /pages/sport-tempo-libero/asd-capracotta.html | ... |
| /lortica-una-pianta-troppo-poco-apprezzata/ | /pages/benessere-gastronomia/ortica.html | ... |
| /la-rosa-canina/ | /pages/benessere-gastronomia/rosa-canina.html | ... |
| /galleria-fotografica/ | /pages/galleria-fotografica/index.html | ... |
| /page/N/ | /pages/articoli/page-N.html | ... |

---

## 12. File da creare nel nuovo sito

```
sito_nuovo/
├── index.html
├── pages/
│   ├── info-ricettivita/
│   ├── arte-cultura/
│   ├── sport-tempo-libero/
│   ├── benessere-gastronomia/
│   ├── galleria-fotografica/
│   └── articoli/
├── assets/
│   ├── images/
│   ├── logos/
│   └── icons/
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── components.css
├── js/
│   ├── main.js
│   ├── navigation.js
│   ├── gallery.js
│   └── articles.js
├── sitemap.xml
├── robots.txt
├── .htaccess
├── README.md
└── SITE_AUDIT.md
```

---

## Stato avanzamento

- [x] FASE 1 – AUDIT: analisi homepage, tutte le 14 pagine del menu, galleria completa, articoli
- [x] FASE 1 – AUDIT: SITE_AUDIT.md redatto
- [x] FASE 2 – ACQUISIZIONE: scaricate tutte le immagini originali (home, articoli, pagine interne, fontane originali, logo, favicon, loghi amici/istituzionali)
- [x] FASE 3 – SVILUPPO: realizzato sito statico completo (index + 14 pagine + 15 articoli + galleria + CSS + JS + archivio)
- [x] FASE 4 – VERIFICA: test locale tramite server HTTP — ~1000 riferimenti locali verificati, 0 rotti; 0 errori console; 0 immagini rotte; sidebar dinamica OK; lightbox con immagine originale OK (apertura/ESC/chiusura); menu mobile hamburger OK; sezione corrente evidenziata; archivio con 13 mesi funzionanti; confronto visivo con il sito originale (header, menu, slider, meteo, articoli, sidebar, tipografia)
- [x] FASE 5 – CONSEGNA: README.md, redirect (.htaccess), sitemap.xml, robots.txt, SITE_AUDIT.md

### Nota sulla galleria fotografica
Tutti gli album sono stati migrati integralmente: 47 album storici NextGEN della galleria ufficiale (12 sezioni, 2.567 foto) più 11 album recuperati da gallerie presenti in `wp-content/gallery` ma non più collegate/visualizzate (Pezzata 2022 con 242 foto richiamata dall'articolo "Galleria Fotografica Pezzata 2022", 7/8/9 Settembre 2017, Neve 1 gen 2015, Caduti in Guerra 3 nov 2013, e altre). Totale: 58 album in 17 sezioni, 3.410 foto originali con thumbnail e lightbox. Ogni album ha una pagina dedicata in `pages/galleria-fotografica/albums/` con griglia di thumbnail e lightbox sulle foto originali (copiate localmente dal backup FTP in `assets/images/galleria/albums/`). La pagina galleria principale mostra le 58 card album con thumbnail originali, titolo e conteggio foto reali. Presenti anche le 5 foto originali "Fontane di Capracotta" con lightbox. Nessuna immagine inventata o sostituita con immagini generiche.

### Nota sugli articoli
Sono stati migrati i 15 articoli principali visibili in homepage e nella sezione popolari/recenti. L'archivio storico completo (pagine 2-19 del sito originale) contiene ulteriori articoli non visitati singolarmente: sono indicizzati nel selettore "Archivio Articoli" con i mesi attivi e la pagina `pages/articoli/archivio.html` elenca tutti gli articoli migrati.
