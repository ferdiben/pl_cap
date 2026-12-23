# Automazione feed Facebook

Questo script aggiorna ogni giorno la sezione "Ultimi post da Facebook" della homepage
(`index.html`) estraendo gli ultimi post pubblici dalla pagina Facebook della Pro Loco
Capracotta e scaricando le relative foto in `assets/images/facebook/`.

Non usa iframe o embed di Facebook: i post vengono ricreati come contenuto nativo del sito.

## Come funziona

1. **GitHub Actions** (`.github/workflows/facebook-feed.yml`) parte ogni giorno alle 06:15 UTC
   (07:15/08:15 ora italiana) oppure manualmente da *Actions → Aggiorna feed Facebook → Run workflow*.
2. `automation/update-feed.mjs` apre con Playwright il Page Plugin pubblico di Facebook,
   estrae gli ultimi 5 post (testo, data, eventuale post condiviso, foto), scarica le immagini
   e riscrive la parte di `index.html` compresa tra `<!-- FB_FEED_START -->` e `<!-- FB_FEED_END -->`.
3. `automation/upload-ftp.mjs` carica via FTP le immagini nuove/modificate e i file statici
   principali (`index.html`, `css/style.css`, `js/main.js`), e rimuove dal server le foto di
   post non più presenti nel feed.
4. Il workflow committa e pusha le modifiche su `main` (solo se ci sono cambiamenti).

## Deploy automatico su push (`deploy-ftp.yml`)

Un secondo workflow, `.github/workflows/deploy-ftp.yml`, parte a ogni push sul branch `main`:

1. confronta il commit precedente con quello appena pushato tramite la GitHub Compare API;
2. considera solo i file del sito pubblico (esclude `.github/`, `automation/`, `.gitignore`, `README.md`, `SITE_AUDIT.md`);
3. scarica i file modificati/aggiunti dal commit e li carica via FTP nelle rispettive cartelle;
4. elimina dal server i file cancellati o i vecchi nomi dei file rinominati.

Non riscarica tutto il sito: carica solo i file cambiati. Usa lo stesso secret `FTP_PASS` del
workflow Facebook. I commit creati automaticamente dal workflow del feed Facebook non
innescano un secondo deploy (i push fatti con `GITHUB_TOKEN` non avviano altri workflow).

Per un test manuale senza toccare l'FTP:

```powershell
$env:DEPLOY_BEFORE = "hash_commit_precedente"
$env:DEPLOY_AFTER = "hash_commit_nuovo"
$env:DEPLOY_DRY_RUN = "1"
node automation/deploy-changed.mjs
```

## Configurazione richiesta (una sola volta)

Nel repository GitHub `ferdiben/pl_cap`:

1. Apri **Settings → Secrets and variables → Actions → New repository secret**.
2. Crea il secret:
   - **Name:** `FTP_PASS`
   - **Secret:** la password dell'account FTP `prolococapracotta.com`
3. (Facoltativo) In **Settings → Actions → General** verifica che i workflow siano abilitati
   e che il token abbia i permessi di scrittura (il workflow dichiara `permissions: contents: write`).
4. Avvia una prima esecuzione manuale da **Actions → Aggiorna feed Facebook → Run workflow**
   per pubblicare subito il nuovo feed e verificare che tutto funzioni.

Host e utente FTP (`ftp.prolococapracotta.com` / `prolococapracotta.com`) sono indicati nel
workflow; la password è custodita solo nel secret GitHub.

## Esecuzione in locale (facoltativa)

Requisiti: Node.js 20+.

```powershell
cd automation
npm ci
# In locale si puo' usare Microsoft Edge o Chrome gia' installati:
$env:PW_CHANNEL = "msedge"
node update-feed.mjs
```

Su Windows con PowerShell:

```powershell
# Solo simulazione upload (non modifica nulla)
$env:FTP_DRY_RUN = "1"
node upload-ftp.mjs

# Upload reale (richiede FTP_PASS)
$env:FTP_PASS = "..."
node upload-ftp.mjs
```

Su GitHub Actions viene usato Chromium scaricato con `npx playwright install --with-deps chromium`.

## File e limiti

- `index.html`: contiene i marker `<!-- FB_FEED_START -->` / `<!-- FB_FEED_END -->`; non rimuoverli.
- `assets/images/facebook/`: foto locali dei post correnti (nomi `fb-<hash12>.<ext>`).
- Se Facebook modifica la struttura della pagina o il plugin non carica, lo script esce con errore
  e il workflow fallisce senza sovrascrivere `index.html` né caricare file su FTP.
- Il workflow esegue il checkout dell'intero repository (circa 840 MB); se in futuro il repository
  si avvicina al limite di 1 GB di GitHub conviene spostare l'automazione in un repository dedicato
  più piccolo.
