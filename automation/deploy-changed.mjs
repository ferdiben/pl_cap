/**
 * Deploy su FTP dei soli file modificati in un push GitHub.
 *
 * Pensato per GitHub Actions (.github/workflows/deploy-ftp.yml):
 *  - legge l'evento push da GITHUB_EVENT_PATH (before / after)
 *  - chiede a GitHub l'elenco dei file cambiati (Compare API)
 *  - scarica i file dal commit after e li carica via FTP
 *  - rimuove dal server i file cancellati (o vecchi nomi di file rinominati)
 *
 * Variabili d'ambiente:
 *   FTP_HOST, FTP_USER, FTP_PASS (obbligatoria)
 *   GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_EVENT_PATH, GITHUB_SHA
 *   DEPLOY_BEFORE / DEPLOY_AFTER (opzionali, per test manuali)
 *   DEPLOY_DRY_RUN=1 (opzionale, simula senza scaricare né toccare l'FTP)
 */

import { Client } from 'basic-ftp';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const REPO = process.env.GITHUB_REPOSITORY || 'ferdiben/pl_cap';
const TOKEN = process.env.GITHUB_TOKEN || '';
const DRY_RUN = process.env.DEPLOY_DRY_RUN === '1';
const WORK_DIR = path.join(os.tmpdir(), 'pl-cap-deploy-files');

const FTP_HOST = process.env.FTP_HOST || 'ftp.prolococapracotta.com';
const FTP_USER = process.env.FTP_USER || 'prolococapracotta.com';
const FTP_PASS = process.env.FTP_PASS || '';

// File/cartelle del repository che non fanno parte del sito pubblico
const SKIP_PREFIXES = ['.github/', 'automation/'];
const SKIP_FILES = new Set(['.gitignore', 'README.md', 'SITE_AUDIT.md']);

function log(message) {
    console.log(`[${new Date().toISOString()}] ${message}`);
}

function isDeployable(filename) {
    if (!filename) return false;
    if (SKIP_FILES.has(filename)) return false;
    return !SKIP_PREFIXES.some((prefix) => filename.startsWith(prefix));
}

function readEvent() {
    const eventPath = process.env.GITHUB_EVENT_PATH;
    if (!eventPath || !fs.existsSync(eventPath)) return {};
    try {
        return JSON.parse(fs.readFileSync(eventPath, 'utf8'));
    } catch (error) {
        throw new Error(`Impossibile leggere GITHUB_EVENT_PATH: ${error.message}`);
    }
}

function githubHeaders(accept) {
    const headers = {
        Accept: accept,
        'User-Agent': 'pl-capracotta-deploy'
    };
    if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
    return headers;
}

async function getChangedFiles(before, after) {
    const url = `https://api.github.com/repos/${REPO}/compare/${before}...${after}`;
    const res = await fetch(url, { headers: githubHeaders('application/vnd.github+json') });
    if (!res.ok) {
        const body = await res.text();
        throw new Error(`GitHub Compare API ${res.status}: ${body.slice(0, 300)}`);
    }
    const data = await res.json();
    const files = Array.isArray(data.files) ? data.files : [];
    if (files.length >= 300) {
        throw new Error(
            'GitHub confronta al massimo 300 file per push: deploy automatico interrotto per sicurezza. ' +
            'Dividi il push in più commit oppure usa automation/upload-ftp.mjs.'
        );
    }
    return files;
}

async function downloadFile(relativePath, commitSha) {
    const encodedPath = relativePath.split('/').map(encodeURIComponent).join('/');
    const url = `https://raw.githubusercontent.com/${REPO}/${commitSha}/${encodedPath}`;
    let res = await fetch(url, { headers: githubHeaders('application/vnd.github.raw+json') });
    if (!res.ok) {
        // fallback sull'API contents (utile anche per repo privati)
        const apiUrl = `https://api.github.com/repos/${REPO}/contents/${encodedPath}?ref=${commitSha}`;
        res = await fetch(apiUrl, { headers: githubHeaders('application/vnd.github.raw+json') });
    }
    if (!res.ok) {
        throw new Error(`Download ${relativePath} fallito: HTTP ${res.status}`);
    }
    const destination = path.join(WORK_DIR, relativePath.split('/').join(path.sep));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, Buffer.from(await res.arrayBuffer()));
    return destination;
}

async function ensureRemoteDirs(client, root, relativeDirs) {
    const sorted = Array.from(new Set(relativeDirs))
        .filter((dir) => dir && dir !== '.')
        .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));

    for (const dir of sorted) {
        await client.cd(root);
        for (const part of dir.split('/')) {
            try {
                await client.cd(part);
            } catch {
                await client.send(`MKD ${part}`);
                await client.cd(part);
            }
        }
    }
    await client.cd(root);
}

function uploadPriority(relativePath) {
    if (relativePath.endsWith('.html')) return 3;
    if (relativePath.endsWith('.css') || relativePath.endsWith('.js')) return 2;
    if (relativePath.startsWith('assets/')) return 1;
    return 2;
}

async function main() {
    const event = readEvent();
    const before = process.env.DEPLOY_BEFORE || event.before;
    const after = process.env.DEPLOY_AFTER || event.after || process.env.GITHUB_SHA;

    if (!before || /^0+$/.test(before)) {
        throw new Error('Commit "before" non valido nell\'evento push: deploy interrotto.');
    }
    if (!after) {
        throw new Error('Commit "after" mancante: deploy interrotto.');
    }

    log(`Confronto commit ${before.slice(0, 7)}...${after.slice(0, 7)} su ${REPO}`);
    const changed = await getChangedFiles(before, after);
    log(`File cambiati nel push: ${changed.length}`);

    const uploads = [];
    const deletes = [];

    for (const file of changed) {
        const filename = file.filename;
        const status = file.status;
        const currentDeployable = isDeployable(filename);

        if (status === 'removed') {
            if (currentDeployable) deletes.push(filename);
            continue;
        }

        if (currentDeployable) uploads.push(filename);

        if (status === 'renamed' && file.previous_filename && isDeployable(file.previous_filename)) {
            deletes.push(file.previous_filename);
        }
    }

    uploads.sort((a, b) => uploadPriority(a) - uploadPriority(b) || a.localeCompare(b));
    const uniqueDeletes = Array.from(new Set(deletes)).filter((f) => !uploads.includes(f));

    log(`Da caricare: ${uploads.length} | Da rimuovere: ${uniqueDeletes.length}`);
    for (const f of uploads) log(`  UPLOAD ${f}`);
    for (const f of uniqueDeletes) log(`  DELETE ${f}`);

    if (uploads.length === 0 && uniqueDeletes.length === 0) {
        log('Nessun file del sito pubblico modificato: niente da deployare.');
        return;
    }

    if (DRY_RUN) {
        log('[DRY RUN] Simulazione completata: nessuna modifica su FTP.');
        return;
    }

    if (!FTP_PASS) {
        throw new Error(
            'Variabile FTP_PASS mancante. Configura il secret FTP_PASS nelle impostazioni GitHub del repository.'
        );
    }

    fs.rmSync(WORK_DIR, { recursive: true, force: true });
    fs.mkdirSync(WORK_DIR, { recursive: true });

    // Scarica prima tutti i file da caricare, così se un download fallisce non tocchiamo l'FTP
    const localFiles = new Map();
    for (const relativePath of uploads) {
        const localPath = await downloadFile(relativePath, after);
        localFiles.set(relativePath, localPath);
    }
    log(`Scaricati ${localFiles.size} file dal commit ${after.slice(0, 7)}`);

    const client = new Client(60000);
    client.ftp.verbose = process.env.FTP_VERBOSE === '1';
    try {
        log(`Connessione FTP a ${FTP_HOST}...`);
        await client.access({
            host: FTP_HOST,
            user: FTP_USER,
            password: FTP_PASS,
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

        const dirs = uploads.map((f) => path.posix.dirname(f));
        await ensureRemoteDirs(client, root, dirs);

        let uploadedBytes = 0;
        for (const relativePath of uploads) {
            const localPath = localFiles.get(relativePath);
            const size = fs.statSync(localPath).size;
            await client.uploadFrom(localPath, relativePath);
            uploadedBytes += size;
            log(`Caricato ${relativePath} (${(size / 1024).toFixed(1)} KB)`);
        }

        let removed = 0;
        for (const relativePath of uniqueDeletes) {
            await client.cd(root);
            try {
                await client.remove(relativePath);
                removed += 1;
                log(`Rimosso ${relativePath}`);
            } catch (error) {
                if (error && error.code === 550) {
                    log(`Gia assente sul server: ${relativePath}`);
                } else {
                    throw error;
                }
            }
        }

        log(
            `Deploy completato: ${uploads.length} file caricati (${(uploadedBytes / 1024).toFixed(1)} KB), ` +
            `${removed} rimossi.`
        );

        if (process.env.GITHUB_STEP_SUMMARY) {
            const summary = [
                '## Deploy FTP',
                '',
                `- Commit: \`${after.slice(0, 7)}\``,
                `- File caricati: **${uploads.length}** (${(uploadedBytes / 1024).toFixed(1)} KB)`,
                `- File rimossi: **${removed}**`,
                ''
            ];
            if (uploads.length) {
                summary.push('### Caricati', ...uploads.map((f) => `- \`${f}\``), '');
            }
            if (uniqueDeletes.length) {
                summary.push('### Rimossi', ...uniqueDeletes.map((f) => `- \`${f}\``), '');
            }
            await fs.promises.appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n', 'utf8');
        }
    } finally {
        client.close();
    }
}

main().catch((error) => {
    console.error(`ERRORE: ${error && error.stack ? error.stack : error}`);
    process.exitCode = 1;
});
