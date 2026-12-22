/**
 * Aggiorna il feed Facebook della homepage (index.html) e scarica le foto in locale.
 *
 * Uso: node update-feed.mjs
 * Variabili opzionali:
 *   PW_CHANNEL=msedge|chrome   (in locale, per usare un browser gia installato)
 *   FB_POSTS_LIMIT=5           (numero massimo di post da mostrare)
 */

import { chromium } from 'playwright';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(SITE_ROOT, 'index.html');
const FEED_DIR = path.join(SITE_ROOT, 'assets', 'images', 'facebook');
const FEED_PUBLIC_PREFIX = 'assets/images/facebook/';
const AVATAR_SRC = 'assets/logos/cropped-proloco_capra-180x180.gif';
const FB_PAGE_URL = 'https://www.facebook.com/prolococapracotta/';

const PAGE_URL =
    'https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fprolococapracotta%2F' +
    '&tabs=timeline&width=500&height=2000&small_header=false&adapt_container_width=true' +
    '&hide_cover=false&show_facepile=false';

const MAX_POSTS = Math.max(1, parseInt(process.env.FB_POSTS_LIMIT || '5', 10) || 5);
const START_MARKER = '<!-- FB_FEED_START -->';
const END_MARKER = '<!-- FB_FEED_END -->';

const USER_AGENT =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ' +
    'Chrome/124.0.0.0 Safari/537.36';

const MONTHS_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
];

const IT_MONTH_INDEX = {
    gen: 0, gennaio: 0,
    feb: 1, febbraio: 1,
    mar: 2, marzo: 2,
    apr: 3, aprile: 3,
    mag: 4, maggio: 4,
    giu: 5, giugno: 5,
    lug: 6, luglio: 6,
    ago: 7, agosto: 7,
    set: 8, sett: 8, settembre: 8,
    ott: 9, ottobre: 9,
    nov: 10, novembre: 10,
    dic: 11, dicembre: 11
};

const EN_MONTH_INDEX = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function log(message) {
    console.log(`[${new Date().toISOString()}] ${message}`);
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/* -------------------------------------------------------------------------- */
/* Gestione date (Facebook mostra date relative o abbreviate in inglese)      */
/* -------------------------------------------------------------------------- */

function romeToday(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Rome',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(now);
    const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
    return { y: get('year'), m: get('month'), d: get('day') };
}

function shiftDays(ymd, deltaDays) {
    const dt = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d + deltaDays));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

function labelYmd(y, m, d) {
    // m: 1-12
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return `${d} ${MONTHS_IT[m - 1]} ${y}`;
}

function resolveYmd(monthIndex, day, year, today) {
    if (monthIndex === undefined || !Number.isInteger(day) || day < 1 || day > 31) return null;
    let y = year;
    if (!y) {
        y = today.y;
        const candidate = Date.UTC(y, monthIndex, day);
        const todayUtc = Date.UTC(today.y, today.m - 1, today.d);
        if (candidate > todayUtc + 24 * 60 * 60 * 1000) y -= 1;
    }
    return labelYmd(y, monthIndex + 1, day);
}

/**
 * Converte una stringa data di Facebook in "14 Dicembre 2026".
 * Ritorna null se non riconosce il formato.
 */
function parseDateLabel(raw, now = new Date()) {
    const s = String(raw || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return null;
    const today = romeToday(now);
    let m;

    // Relative: 3d, 5h, 23m, 2w, 4 g, 10 min, 2 settimane...
    if ((m = s.match(/^(\d+)\s*(m|min|mins|minuti|h|ore|ora|d|g|giorno|giorni|w|sett|settimana|settimane)$/i))) {
        const n = parseInt(m[1], 10);
        const unit = m[2].toLowerCase();
        let deltaDays = 0;
        if (/^(w|sett)/.test(unit)) deltaDays = n * 7;
        else if (/^(d|g)/.test(unit)) deltaDays = n;
        const ymd = shiftDays(today, -deltaDays);
        return labelYmd(ymd.y, ymd.m, ymd.d);
    }

    if (/^(just now|ora|adesso)$/i.test(s)) {
        return labelYmd(today.y, today.m, today.d);
    }

    // Inglese: "Dec 14", "December 14", "Dec 14, 2025"
    if ((m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:,\s*(\d{4}))?$/))) {
        const monthIndex = EN_MONTH_INDEX[m[1].toLowerCase()];
        if (monthIndex !== undefined) {
            return resolveYmd(monthIndex, parseInt(m[2], 10), m[3] ? parseInt(m[3], 10) : null, today);
        }
    }

    // "14 Dec", "14 dicembre", "14 dic 2025"
    if ((m = s.match(/^(\d{1,2})\s+([A-Za-zà]{3,10})\.?(?:,?\s+(\d{4}))?$/))) {
        const key = m[2].toLowerCase();
        const monthIndex = IT_MONTH_INDEX[key] ?? EN_MONTH_INDEX[key];
        if (monthIndex !== undefined) {
            return resolveYmd(monthIndex, parseInt(m[1], 10), m[3] ? parseInt(m[3], 10) : null, today);
        }
    }

    // "dicembre 14", "Dec 14" (mese prima)
    if ((m = s.match(/^([A-Za-zà]{3,10})\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/))) {
        const monthIndex = IT_MONTH_INDEX[m[1].toLowerCase()];
        if (monthIndex !== undefined) {
            return resolveYmd(monthIndex, parseInt(m[2], 10), m[3] ? parseInt(m[3], 10) : null, today);
        }
    }

    // Numerica: 14/12/2026
    if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) {
        return labelYmd(parseInt(m[3], 10), parseInt(m[2], 10), parseInt(m[1], 10));
    }

    return null;
}

/* -------------------------------------------------------------------------- */
/* Estrazione post dal Page Plugin pubblico di Facebook                       */
/* -------------------------------------------------------------------------- */

async function scrapePosts(now) {
    const launchOptions = {
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage']
    };
    if (process.env.PW_CHANNEL) launchOptions.channel = process.env.PW_CHANNEL;

    const browser = await chromium.launch(launchOptions);
    try {
        const context = await browser.newContext({
            locale: 'en-US',
            timezoneId: 'Europe/Rome',
            viewport: { width: 820, height: 2600 },
            userAgent: USER_AGENT
        });
        const page = await context.newPage();

        log('Apertura pagina Facebook...');
        await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 90000 });

        await page.waitForFunction(
            () => {
                const text = document.body ? document.body.innerText : '';
                return text.includes('Pro Loco Capracotta') && document.querySelectorAll('img').length >= 1;
            },
            null,
            { timeout: 90000 }
        );

        // Attende che le immagini visibili siano state caricate e il feed sia stabile
        try {
            await page.waitForFunction(
                () => Array.from(document.querySelectorAll('img')).some((img) => img.naturalWidth > 0),
                null,
                { timeout: 30000 }
            );
        } catch {
            // continua comunque: i controlli successivi segnaleranno eventuali problemi
        }
        await page.waitForTimeout(3500);

        const rawPosts = await page.evaluate(() => {
            const clean = (value) => String(value || '').replace(/\u00a0/g, ' ').trim();

            // Il feed del plugin e' un contenitore con figli diretti <a>, uno per post
            let best = [];
            for (const div of document.querySelectorAll('div')) {
                const kids = Array.from(div.children).filter((el) => {
                    if (el.tagName !== 'A') return false;
                    const text = el.innerText || '';
                    return el.querySelector('img') && text.length > 80 && text.includes('Pro Loco Capracotta');
                });
                if (kids.length > best.length) best = kids;
            }

            return best.map((anchor) => {
                const lines = String(anchor.innerText || '')
                    .split('\n')
                    .map(clean)
                    .filter(Boolean);

                // Il testo del post e' il nodo span "foglia" piu' lungo
                const leaves = Array.from(anchor.querySelectorAll('span'))
                    .filter((span) => span.children.length === 0)
                    .map((span) => span.textContent || '');
                leaves.sort((a, b) => b.length - a.length);
                const bodyText = leaves[0] || '';

                const seen = new Set();
                const images = Array.from(anchor.querySelectorAll('img'))
                    .map((img) => ({
                        src: img.currentSrc || img.src,
                        w: img.naturalWidth || 0,
                        h: img.naturalHeight || 0
                    }))
                    .filter((img) => img.src && img.w >= 150 && img.h >= 150)
                    .filter((img) => {
                        try {
                            const key = new URL(img.src).pathname;
                            if (seen.has(key)) return false;
                            seen.add(key);
                            return true;
                        } catch {
                            return false;
                        }
                    });

                return { lines, bodyText, images };
            });
        });

        const posts = [];
        for (const raw of rawPosts) {
            if (posts.length >= MAX_POSTS) break;

            const author = raw.lines[0] || 'Pro Loco Capracotta';
            const dateRaw = raw.lines[1] || '';
            if (!dateRaw) continue;

            // Post condiviso: [autore, data condivisione, nome pagina originale, data originale, ...]
            let sharedFrom = null;
            if (
                raw.lines.length >= 4 &&
                parseDateLabel(raw.lines[2], now) === null &&
                parseDateLabel(raw.lines[3], now) !== null
            ) {
                sharedFrom = raw.lines[2];
            }

            const dateLabel = parseDateLabel(dateRaw, now) || dateRaw;
            const bodyText = String(raw.bodyText || '').replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
            const images = raw.images || [];

            if (!bodyText && images.length === 0) continue;

            posts.push({
                author,
                dateLabel,
                dateRaw,
                sharedFrom,
                bodyText,
                images
            });
        }

        if (posts.length < 2) {
            throw new Error(
                `Numero di post estratti insufficiente (${posts.length}). ` +
                'Probabile modifica della struttura di Facebook o blocco temporaneo.'
            );
        }

        return posts;
    } finally {
        await browser.close();
    }
}

/* -------------------------------------------------------------------------- */
/* Download immagini                                                          */
/* -------------------------------------------------------------------------- */

function extFromContentType(contentType) {
    const ct = String(contentType || '').toLowerCase();
    if (ct.includes('image/jpeg') || ct.includes('image/jpg')) return 'jpg';
    if (ct.includes('image/png')) return 'png';
    if (ct.includes('image/webp')) return 'webp';
    if (ct.includes('image/gif')) return 'gif';
    if (ct.includes('image/avif')) return 'avif';
    return 'jpg';
}

function imageKey(url) {
    const u = new URL(url);
    return crypto.createHash('sha1').update(u.pathname).digest('hex').slice(0, 12);
}

async function fetchImage(url) {
    let lastError;
    for (let attempt = 1; attempt <= 4; attempt += 1) {
        try {
            const res = await fetch(url, {
                headers: {
                    'User-Agent': USER_AGENT,
                    Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
                    'Accept-Language': 'it-IT,it;q=0.9,en;q=0.8',
                    Referer: 'https://www.facebook.com/'
                },
                signal: AbortSignal.timeout(45000)
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contentType = res.headers.get('content-type') || '';
            const buffer = Buffer.from(await res.arrayBuffer());
            if (buffer.length < 1000) throw new Error(`file troppo piccolo (${buffer.length} byte)`);
            return { buffer, contentType };
        } catch (error) {
            lastError = error;
            if (attempt < 4) await sleep(attempt * 1200);
        }
    }
    throw lastError;
}

async function ensureImageLocal(url, existingFiles) {
    const key = imageKey(url);
    const existing = Array.from(existingFiles).find((name) => name.startsWith(`fb-${key}.`));
    if (existing) return existing;

    const { buffer, contentType } = await fetchImage(url);
    const filename = `fb-${key}.${extFromContentType(contentType)}`;
    const destination = path.join(FEED_DIR, filename);
    const temp = `${destination}.part`;
    await fs.writeFile(temp, buffer);
    await fs.rename(temp, destination);
    existingFiles.add(filename);
    log(`Scaricata immagine ${filename} (${buffer.length} byte, ${contentType || 'tipo sconosciuto'})`);
    return filename;
}

/* -------------------------------------------------------------------------- */
/* Rendering HTML                                                             */
/* -------------------------------------------------------------------------- */

function renderTextHtml(rawText) {
    const text = String(rawText || '').replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
    if (!text) return '';
    const blocks = text.split(/\n\s*\n+/).map((block) => block.trim()).filter(Boolean);
    return blocks
        .map((block) => {
            const lines = block.split('\n').map((line) => escapeHtml(line.trim())).filter(Boolean);
            return `                            <p>${lines.join('<br />')}</p>`;
        })
        .join('\n');
}

function renderPost(post, imageFiles) {
    const ind = '                    ';
    const lines = [];
    lines.push(`${ind}<article class="fb-post">`);
    lines.push(`${ind}    <header class="fb-post-header">`);
    lines.push(`${ind}        <img class="fb-avatar" src="${AVATAR_SRC}" alt="${escapeHtml(post.author)}" width="44" height="44" />`);
    lines.push(`${ind}        <div class="fb-post-meta">`);
    lines.push(
        `${ind}            <strong class="fb-author"><a href="${FB_PAGE_URL}" target="_blank" rel="noopener">` +
        `${escapeHtml(post.author)}</a></strong>`
    );
    lines.push(`${ind}            <span class="fb-date">${escapeHtml(post.dateLabel)}</span>`);
    lines.push(`${ind}        </div>`);
    lines.push(`${ind}        <a class="fb-badge" href="${FB_PAGE_URL}" target="_blank" rel="noopener">Facebook</a>`);
    lines.push(`${ind}    </header>`);

    if (post.sharedFrom) {
        lines.push(`${ind}    <p class="fb-shared">Condiviso da <strong>${escapeHtml(post.sharedFrom)}</strong></p>`);
    }

    const textHtml = renderTextHtml(post.bodyText);
    if (textHtml) {
        lines.push(`${ind}    <div class="fb-text">`);
        lines.push(textHtml);
        lines.push(`${ind}    </div>`);
    }

    const images = post.images.map((img, index) => {
        const file = imageFiles[index];
        const caption =
            post.images.length > 1
                ? `Foto ${index + 1} del post Facebook del ${post.dateLabel}`
                : `Foto dal post Facebook del ${post.dateLabel}`;
        return {
            publicSrc: FEED_PUBLIC_PREFIX + file,
            caption,
            w: img.w,
            h: img.h
        };
    });

    if (images.length === 1) {
        const img = images[0];
        const portrait = img.h > img.w;
        lines.push(`${ind}    <figure class="fb-photo-single${portrait ? ' is-portrait' : ''}">`);
        lines.push(`${ind}        <a class="fb-photo" href="${img.publicSrc}" data-caption="${escapeHtml(img.caption)}">`);
        lines.push(
            `${ind}            <img src="${img.publicSrc}" alt="${escapeHtml(img.caption)}" ` +
            `width="${img.w}" height="${img.h}" loading="lazy" />`
        );
        lines.push(`${ind}        </a>`);
        lines.push(`${ind}    </figure>`);
    } else if (images.length > 1) {
        // Slideshow orizzontale (swipe su mobile, frecce e pallini)
        lines.push(`${ind}    <figure class="fb-slideshow" data-slideshow>`);
        lines.push(`${ind}        <div class="fb-slides-stage">`);
        lines.push(`${ind}            <div class="fb-slides">`);
        for (const img of images) {
            lines.push(`${ind}                <a class="fb-photo fb-slide" href="${img.publicSrc}" data-caption="${escapeHtml(img.caption)}">`);
            lines.push(
                `${ind}                    <img src="${img.publicSrc}" alt="${escapeHtml(img.caption)}" ` +
                `width="${img.w}" height="${img.h}" loading="lazy" />`
            );
            lines.push(`${ind}                </a>`);
        }
        lines.push(`${ind}            </div>`);
        lines.push(`${ind}            <button type="button" class="fb-slide-nav prev" aria-label="Foto precedente">&#10094;</button>`);
        lines.push(`${ind}            <button type="button" class="fb-slide-nav next" aria-label="Foto successiva">&#10095;</button>`);
        lines.push(`${ind}            <span class="fb-slide-counter" aria-hidden="true">1 / ${images.length}</span>`);
        lines.push(`${ind}        </div>`);
        lines.push(`${ind}        <div class="fb-slide-dots" aria-label="Seleziona foto">`);
        for (let i = 0; i < images.length; i += 1) {
            lines.push(
                `${ind}            <button type="button" class="fb-slide-dot${i === 0 ? ' active' : ''}" ` +
                `data-slide-index="${i}" aria-label="Foto ${i + 1} di ${images.length}"` +
                `${i === 0 ? ' aria-current="true"' : ''}></button>`
            );
        }
        lines.push(`${ind}        </div>`);
        lines.push(`${ind}    </figure>`);
    }

    lines.push(`${ind}    <footer class="fb-post-footer">`);
    lines.push(
        `${ind}        <a class="fb-post-link" href="${FB_PAGE_URL}" target="_blank" rel="noopener">` +
        `Vedi su Facebook <span aria-hidden="true">&rarr;</span></a>`
    );
    lines.push(`${ind}    </footer>`);
    lines.push(`${ind}</article>`);
    return lines.join('\n');
}

/* -------------------------------------------------------------------------- */
/* Main                                                                       */
/* -------------------------------------------------------------------------- */

async function main() {
    const now = new Date();
    const posts = await scrapePosts(now);
    log(`Estratti ${posts.length} post da Facebook`);

    await fs.mkdir(FEED_DIR, { recursive: true });
    const existingList = await fs.readdir(FEED_DIR);
    const existingFiles = new Set(
        existingList.filter((name) => /^fb-[0-9a-f]{12}\.(jpg|jpeg|png|webp|gif|avif)$/.test(name))
    );
    const oldFeedFiles = existingList.filter(
        (name) => /^fb-.*\.(jpg|jpeg|png|webp|gif|avif)$/.test(name) && !existingFiles.has(name)
    );

    const usedFiles = new Set();
    const renderedPosts = [];

    for (const post of posts) {
        const imageFiles = [];
        for (const image of post.images) {
            const file = await ensureImageLocal(image.src, existingFiles);
            imageFiles.push(file);
            usedFiles.add(file);
        }
        renderedPosts.push(renderPost(post, imageFiles));
        log(
            `Post "${post.dateRaw}": ${post.bodyText.length} caratteri, ` +
            `${post.images.length} foto` + (post.sharedFrom ? `, condiviso da ${post.sharedFrom}` : '')
        );
    }

    // Aggiorna index.html tra i marker
    const originalHtml = await fs.readFile(INDEX_PATH, 'utf8');
    const startIndex = originalHtml.indexOf(START_MARKER);
    const endIndex = originalHtml.indexOf(END_MARKER);
    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
        throw new Error(
            `Marker ${START_MARKER} / ${END_MARKER} non trovati in index.html: aggiornamento interrotto.`
        );
    }

    const rendered = renderedPosts.join('\n\n');
    const newHtml =
        originalHtml.slice(0, startIndex + START_MARKER.length) +
        '\n' +
        rendered +
        '\n                    ' +
        originalHtml.slice(endIndex);

    const changed = newHtml !== originalHtml;
    if (changed) {
        await fs.writeFile(INDEX_PATH, newHtml, 'utf8');
        log('index.html aggiornato.');
    } else {
        log('index.html invariato.');
    }

    // Elimina le immagini non piu' referenziate dal feed
    const removedFiles = [];
    for (const file of [...existingFiles, ...oldFeedFiles]) {
        if (!usedFiles.has(file)) {
            await fs.unlink(path.join(FEED_DIR, file));
            removedFiles.push(file);
        }
    }
    if (removedFiles.length > 0) {
        log(`Rimosse ${removedFiles.length} immagini non piu' usate: ${removedFiles.join(', ')}`);
    }

    log(`Completato: ${posts.length} post, ${usedFiles.size} immagini nella cartella feed.`);

    // Riepilogo nel job summary di GitHub Actions (se disponibile)
    if (process.env.GITHUB_STEP_SUMMARY) {
        const summary = [
            '## Aggiornamento feed Facebook',
            '',
            `- Post estratti: **${posts.length}**`,
            `- Immagini: **${usedFiles.size}**`,
            `- \`index.html\`: **${changed ? 'aggiornato' : 'invariato'}**`,
            `- Immagini rimosse: **${removedFiles.length}**`,
            '',
            '| Data | Foto | Autore/Condivisione | Testo |',
            '| --- | --- | --- | --- |'
        ];
        for (const post of posts) {
            const origin = post.sharedFrom ? `Condiviso da ${post.sharedFrom}` : post.author;
            const preview = post.bodyText.replace(/\s+/g, ' ').slice(0, 90).replace(/\|/g, '\\|');
            summary.push(`| ${post.dateLabel} | ${post.images.length} | ${origin} | ${preview}… |`);
        }
        await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n', 'utf8');
    }
}

export { parseDateLabel, romeToday, shiftDays, labelYmd };

const isEntryPoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntryPoint) {
    main().catch((error) => {
        console.error(`ERRORE: ${error && error.stack ? error.stack : error}`);
        process.exitCode = 1;
    });
}
