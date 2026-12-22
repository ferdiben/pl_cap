/**
 * Carica via FTP i file aggiornati del feed Facebook:
 *  - assets/images/facebook/* (nuove/modificate, rimuove quelle non piu' usate)
 *  - index.html
 *
 * Variabili d'ambiente:
 *   FTP_HOST (default: ftp.prolococapracotta.com)
 *   FTP_USER (default: prolococapracotta.com)
 *   FTP_PASS (obbligatoria)
 *   FTP_REMOTE_ROOT (default: /htdocs, gia' directory di partenza dell'account)
 *   FTP_DRY_RUN=1 (simula senza modificare nulla)
 */

import { Client } from 'basic-ftp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(SITE_ROOT, 'index.html');
const FEED_DIR = path.join(SITE_ROOT, 'assets', 'images', 'facebook');
const REMOTE_FEED_DIR = 'assets/images/facebook';
// File statici sempre allineati al repository (piccoli, pochi KB)
const STATIC_FILES = ['index.html', 'css/style.css', 'js/main.js'];

const HOST = process.env.FTP_HOST || 'ftp.prolococapracotta.com';
const USER = process.env.FTP_USER || 'prolococapracotta.com';
const PASS = process.env.FTP_PASS || '';
const DRY_RUN = process.env.FTP_DRY_RUN === '1';

function log(message) {
    console.log(`[${new Date().toISOString()}] ${message}`);
}

function formatBytes(bytes) {
    return `${(bytes / 1024).toFixed(1)} KB`;
}

async function main() {
    const localFiles = fs
        .readdirSync(FEED_DIR)
        .filter((name) => /^fb-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif|avif)$/.test(name))
        .sort();
    const localSet = new Set(localFiles);

    if (DRY_RUN) {
        log(`[DRY RUN] File locali da sincronizzare: ${localFiles.length}`);
        for (const file of localFiles) {
            const size = fs.statSync(path.join(FEED_DIR, file)).size;
            log(`[DRY RUN] ${REMOTE_FEED_DIR}/${file} (${formatBytes(size)})`);
        }
        for (const rel of STATIC_FILES) {
            log(`[DRY RUN] ${rel} (${formatBytes(fs.statSync(path.join(SITE_ROOT, rel)).size)})`);
        }
        return;
    }

    if (!PASS) {
        throw new Error(
            'Variabile FTP_PASS mancante. Su GitHub configura il secret FTP_PASS nelle impostazioni del repository.'
        );
    }

    const client = new Client(60000);
    client.ftp.verbose = process.env.FTP_VERBOSE === '1';

    try {
        log(`Connessione FTP a ${HOST}...`);
        await client.access({
            host: HOST,
            user: USER,
            password: PASS,
            secure: process.env.FTP_SECURE === 'true'
        });

        let root = await client.pwd();
        if (!/\/htdocs\/?$/.test(root)) {
            try {
                await client.cd('/htdocs');
                root = await client.pwd();
            } catch {
                // usa la directory corrente dell'account
            }
        }
        root = root.replace(/\/+$/, '');
        log(`Connesso, directory remota: ${root}`);

        // 1. Entra (o crea) la cartella remota delle immagini del feed
        const remoteFeedPath = `${root}/${REMOTE_FEED_DIR}`;
        await client.cd(root);
        for (const part of REMOTE_FEED_DIR.split('/')) {
            try {
                await client.cd(part);
            } catch {
                await client.send(`MKD ${part}`);
                await client.cd(part);
            }
        }
        const remoteFiles = await client.list();
        const remoteByName = new Map(remoteFiles.filter((f) => f.isFile).map((f) => [f.name, f]));

        let uploadedImages = 0;
        let uploadedBytes = 0;
        for (const file of localFiles) {
            const localPath = path.join(FEED_DIR, file);
            const size = fs.statSync(localPath).size;
            const remote = remoteByName.get(file);
            if (remote && remote.size === size) continue;
            await client.uploadFrom(localPath, file);
            uploadedImages += 1;
            uploadedBytes += size;
            log(`Caricata immagine ${REMOTE_FEED_DIR}/${file} (${formatBytes(size)})`);
        }
        log(`Immagini caricate: ${uploadedImages} (${formatBytes(uploadedBytes)})`);

        // 2. Carica i file statici principali (index.html, CSS, JS)
        await client.cd(root);
        for (const rel of STATIC_FILES) {
            const localPath = path.join(SITE_ROOT, rel);
            const size = fs.statSync(localPath).size;
            await client.uploadFrom(localPath, rel);
            log(`Caricato ${rel} (${formatBytes(size)})`);
        }

        // 3. Rimuove dal remoto le immagini non piu' referenziate
        await client.cd(remoteFeedPath);
        let removedImages = 0;
        for (const remote of remoteFiles) {
            if (!remote.isFile) continue;
            if (!/^fb-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif|avif)$/.test(remote.name)) continue;
            if (localSet.has(remote.name)) continue;
            await client.remove(remote.name);
            removedImages += 1;
            log(`Rimossa immagine remota non piu' usata: ${REMOTE_FEED_DIR}/${remote.name}`);
        }
        log(`Immagini rimosse dal remoto: ${removedImages}`);

        log('Upload FTP completato.');
    } finally {
        client.close();
    }
}

main().catch((error) => {
    console.error(`ERRORE: ${error && error.stack ? error.stack : error}`);
    process.exitCode = 1;
});
