// Screenshots for "Expenxe installarla sull'iPhone" (IT) and "Expenxe - install it on your iPhone" (EN).
//
// The app screens come from the real app (index.html) driven in Edge at iPhone size (390 x 844 pt,
// saved at 520 x 1125 px like the existing pictures) with sample data; the Safari steps are iOS 26
// mockups (address bar at the bottom, Share inside the "≡" page menu), drawn at 260 x 562 pt, 2x.
// Run from this folder with the app served on :8765:
//
//   python -m http.server 8765        (in the repo root)
//   npm install && node shoot.mjs     -> out/it/*.png, out/en/*.png
//
// File names match the images of the guide: s1 Safari menu, s2 share sheet, s3 Add to Home,
// s5 settings, s6 new expense, s7 expense read from the photo, s8 list, s9 report, s10 crop, s11 month.

import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:8765/';
const OUT = path.resolve('out');
const APP = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 520 / 390 };   // -> 520 x 1125 px
const MOCK = { viewport: { width: 260, height: 562 }, deviceScaleFactor: 2 };          // -> 520 x 1124 px
const NOW = new Date('2026-11-03T10:00:00');   // month picker: November is "this month", as in the guide

const T = {
  it: {
    menu: ['Condividi', 'Aggiungi ai Preferiti', 'Aggiungi segnalibro', 'Trova nella pagina'],
    apps: ['AirDrop', 'Messaggi', 'Mail', 'Outlook'],
    share: ['Copia', 'Aggiungi a Elenco lettura', 'Aggiungi ai Preferiti', 'Aggiungi alla schermata Home', 'Trova nella pagina'],
    cancel: 'Annulla', addTitle: 'Aggiungi a Home', add: 'Aggiungi', webApp: 'Apri come app web',
    addNote: "Un'icona verrà aggiunta alla schermata Home per accedere rapidamente a questo sito web.",
    dest: ['Bologna, cliente A', 'Torino, cliente B', 'Malpensa', 'Milano'], train: 'treno A/R',
  },
  en: {
    menu: ['Share', 'Add to Favourites', 'Add Bookmark', 'Find on Page'],
    apps: ['AirDrop', 'Messages', 'Mail', 'Outlook'],
    share: ['Copy', 'Add to Reading List', 'Add to Favourites', 'Add to Home Screen', 'Find on Page'],
    cancel: 'Cancel', addTitle: 'Add to Home Screen', add: 'Add', webApp: 'Open as Web App',
    addNote: 'An icon will be added to your Home Screen so you can quickly access this website.',
    dest: ['Bologna, customer A', 'Turin, customer B', 'Malpensa', 'Milan'], train: 'return train',
  },
};

// Same sample month as the guide: October 2026, 7 expenses, 148.00 invoices + 107.90 receipts.
const sample = (l) => [
  { date: '2026-10-06', col: 'H', amount: 62.00, doc: 'fattura', dest: l.dest[0], att: true },
  { date: '2026-10-06', col: 'O', amount: 14.50, doc: 'scontrino', dest: l.dest[0] },
  { date: '2026-10-06', col: 'I', amount: 38.00, doc: 'fattura', dest: l.dest[0] },
  { date: '2026-10-07', col: 'L', amount: 65.00, doc: 'scontrino', dest: l.dest[0] },
  { date: '2026-10-07', col: 'M', amount: 23.40, doc: 'scontrino', dest: l.dest[0] },
  { date: '2026-10-13', col: 'G', amount: 48.00, doc: 'fattura', dest: l.dest[1], note: l.train, att: true },
  { date: '2026-10-20', col: 'N', amount: 5.00, doc: 'scontrino', dest: l.dest[2] },
  { date: '2026-09-15', col: 'H', amount: 166.20, doc: 'fattura', dest: l.dest[3] },
  { date: '2026-11-03', col: 'N', amount: 8.00, doc: 'scontrino', dest: l.dest[2] },
];

const ORANGE = '#ff6a00';
const ring = `outline:2.5px solid ${ORANGE};outline-offset:2px;box-shadow:0 0 0 7px rgba(255,106,0,.22)`;
const marker = (n, css) =>
  `<div style="position:absolute;${css};width:24px;height:24px;border-radius:50%;background:${ORANGE};color:#fff;font:700 14px/24px system-ui,'Segoe UI',sans-serif;text-align:center;z-index:5">${n}</div>`;
// Black corners of the phone, as in the existing guide pictures.
const frame = `<div style="position:fixed;inset:0;border-radius:30px;box-shadow:0 0 0 40px #000;pointer-events:none;z-index:2147483647"></div>`;
const font = `font-family:-apple-system,'SF Pro Text','Segoe UI',system-ui,sans-serif`;

// Icons drawn with SVG: no external assets.
const ico = {
  share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
  star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>',
  book: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/></svg>',
  find: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  glasses: '<svg width="18" height="16" viewBox="0 0 26 16" fill="none" stroke="#111" stroke-width="2"><circle cx="6.5" cy="8" r="4.5"/><circle cx="19.5" cy="8" r="4.5"/><path d="M11 8h4"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  pageMenu: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  mic: '<svg width="13" height="15" viewBox="0 0 20 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><rect x="6" y="2" width="8" height="13" rx="4"/><path d="M2 11a8 8 0 0 0 16 0M10 19v3"/></svg>',
  tabs: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="13" height="13" rx="3"/><path d="M8 4h10a3 3 0 0 1 3 3v10"/></svg>',
};

/**
 * Step 1 on iOS 26 (bottom tab bar, as on the phones of the company): back / forward, the address
 * field with the page menu "≡" on its left, tabs on the right. "≡" opens the menu with Share.
 */
function safariOverlay(l) {
  const items = l.menu.map((m, i) => {
    const icon = [ico.share, ico.star, ico.book, ico.find][i];
    const hl = i === 0 ? `border-radius:10px;${ring};background:#fff;` : '';
    return `<div style="position:relative;display:flex;justify-content:space-between;align-items:center;height:38px;padding:0 12px;${hl}${i ? 'border-top:1px solid rgba(0,0,0,.08)' : ''}"><span>${m}</span>${icon}</div>`;
  }).join('');
  // Drawn on a 260 x 562 layer scaled 1.5x over the 390 x 844 app, so it matches the other mockups.
  return `<div id="__ov" style="position:fixed;left:0;top:0;width:260px;height:562.67px;transform:scale(1.5);transform-origin:0 0;z-index:2147483600;pointer-events:none;${font};font-size:13.5px;color:#111">
    <div style="position:absolute;left:0;right:0;bottom:0;height:78px;background:linear-gradient(rgba(242,242,247,0),rgba(242,242,247,.96) 40%)"></div>
    <div style="position:absolute;left:8px;right:8px;bottom:14px;height:42px;display:flex;gap:6px;align-items:center">
      <div style="width:66px;height:42px;border-radius:21px;background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:space-around;font-size:22px;color:#111">‹<span style="color:#b0b0b5">›</span></div>
      <div style="flex:1;min-width:0;height:42px;border-radius:21px;background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.15);display:flex;align-items:center;gap:5px;padding:0 9px 0 5px">
        <span style="flex:none;width:30px;height:30px;border-radius:50%;background:#fff;display:grid;place-items:center;${ring}">${ico.pageMenu}</span>
        <span style="flex:1;min-width:0;font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">emanuelegoratti.github.io</span>${ico.mic}</div>
      <div style="width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.15);display:grid;place-items:center">${ico.tabs}</div>
    </div>
    <div style="position:absolute;left:10px;bottom:68px;width:196px;border-radius:16px;background:rgba(250,250,252,.98);box-shadow:0 8px 30px rgba(0,0,0,.25);padding:4px 0">${items}</div>
    ${marker(1, 'left:196px;bottom:224px')}
    <div style="position:absolute;inset:0;border-radius:30px;box-shadow:0 0 0 40px #000"></div></div>`;
}

/** Step 2: Safari share sheet with "Add to Home Screen". */
function shareSheet(l) {
  const apps = l.apps.map((a, i) => `<div style="text-align:center;width:52px"><div style="width:52px;height:52px;border-radius:12px;background:${['#0a84ff', '#30c759', '#1e88ff', '#0f6cbd'][i]}"></div><div style="font-size:10.5px;color:#444;margin-top:5px">${a}</div></div>`).join('');
  const icons = [ico.copy, ico.glasses, ico.star, ico.plus, ico.find];
  const rows = l.share.map((s, i) => `<div style="position:relative;display:flex;justify-content:space-between;align-items:center;height:42px;padding:0 14px;${i ? 'border-top:1px solid #e5e5ea;' : ''}${i === 3 ? `border-radius:12px;background:#fff;${ring};` : ''}"><span>${s}</span>${icons[i]}${i === 3 ? marker(2, 'right:-8px;top:-14px') : ''}</div>`).join('');
  return `<body style="margin:0;${font};font-size:13.5px;color:#111;background:#9a9a9f">
    <div style="position:absolute;left:0;right:0;top:138px;bottom:0;background:#f2f2f7;border-radius:22px 22px 0 0;padding:12px 11px">
      <div style="background:#fff;border-radius:12px;padding:8px 10px;display:flex;gap:10px;align-items:center">
        <img src="${BASE}icon-192.png" style="width:36px;height:36px;border-radius:9px"><div><b style="font-size:14px">Expenxe</b><div style="color:#8e8e93;font-size:12px">emanuelegoratti.github.io</div></div></div>
      <div style="display:flex;gap:12px;margin:14px 2px">${apps}</div>
      <div style="background:#fff;border-radius:12px">${rows}</div>
    </div>${frame}</body>`;
}

/** Step 3: "Add to Home Screen" with "Open as Web App" on (always shown on iOS 26). */
function addToHome(l) {
  return `<body style="margin:0;${font};font-size:13.5px;color:#111;background:#f2f2f7">
    <div style="padding:16px 22px 0;font-weight:600;font-size:14px">9:41</div>
    <div style="position:relative;display:flex;justify-content:space-between;align-items:center;padding:12px 12px 10px">
      <span style="color:#007aff;font-size:15px">${l.cancel}</span><b style="font-size:13.5px">${l.addTitle}</b>
      <span style="position:relative;color:#007aff;font-size:15px;font-weight:700;padding:2px 6px;border-radius:8px;${ring}">${l.add}${marker(3, 'right:24px;top:30px')}</span></div>
    <div style="margin:6px 11px;background:#fff;border-radius:12px;padding:10px;display:flex;gap:12px;align-items:center">
      <img src="${BASE}icon-192.png" style="width:44px;height:44px;border-radius:10px"><div style="flex:1;min-width:0"><div style="font-size:15px;border-bottom:1px solid #e5e5ea;padding-bottom:5px">Expenxe</div><div style="color:#8e8e93;font-size:11.5px;padding-top:5px;white-space:nowrap;overflow:hidden">https://emanuelegoratti.github.io/expenxe/</div></div></div>
    <div style="margin:14px 11px 0;background:#fff;border-radius:12px;padding:0 12px;height:40px;display:flex;justify-content:space-between;align-items:center"><span>${l.webApp}</span>
      <span style="width:42px;height:25px;border-radius:13px;background:#34c759;position:relative"><span style="position:absolute;right:2px;top:2px;width:21px;height:21px;border-radius:50%;background:#fff"></span></span></div>
    <div style="margin:7px 19px;color:#8e8e93;font-size:11.5px;line-height:1.35">${l.addNote}</div>${frame}</body>`;
}

/** Photo of a receipt on a desk, for the crop and the automatic reading (Italian bar receipt: OCR is "ita"). */
const receiptHtml = `<body style="margin:0;width:600px;height:800px;display:grid;place-items:center;background:repeating-linear-gradient(0deg,#4a3526 0 9px,#523b2b 9px 18px)">
  <div style="width:330px;padding:26px 24px 30px;background:#fbfaf6;transform:rotate(-4deg);box-shadow:0 10px 30px rgba(0,0,0,.45);font:15px/1.5 'Consolas','Courier New',monospace;color:#111">
    <div style="text-align:center;font-weight:700;font-size:20px">BAR CENTRALE</div>
    <div style="text-align:center;font-size:12px">Via Indipendenza 12 - Bologna<br>P.IVA 01234567890</div><br>
    <div style="display:flex;justify-content:space-between"><span>Primo piatto</span><span>8,00</span></div>
    <div style="display:flex;justify-content:space-between"><span>Acqua</span><span>1,50</span></div>
    <div style="display:flex;justify-content:space-between"><span>Caffe'</span><span>1,50</span></div>
    <div style="display:flex;justify-content:space-between"><span>Coperto</span><span>3,50</span></div>
    <hr style="border:0;border-top:1px solid #333;margin:14px 0">
    <div style="display:flex;justify-content:space-between;font-weight:700;font-size:18px"><span>TOTALE EURO</span><span>14,50</span></div><br>
    <div style="text-align:center;font-size:11px">03/11/26 13:21 &nbsp; DOC. 0042<br>GRAZIE E ARRIVEDERCI</div>
    <div style="margin:16px auto 0;width:200px;height:34px;background:repeating-linear-gradient(90deg,#111 0 2px,#fff 2px 4px,#111 4px 5px,#fff 5px 8px)"></div>
  </div></body>`;

async function shot(page, file) {
  await page.waitForTimeout(500);   // sheet animations
  await page.screenshot({ path: file });
  console.log('  ' + path.relative(OUT, file));
}

const browser = await chromium.launch({ channel: 'msedge' });
fs.mkdirSync(OUT, { recursive: true });

// The receipt photo used by both languages.
const receiptFile = path.join(OUT, 'receipt.png');
{
  const p = await browser.newPage({ viewport: { width: 600, height: 800 } });
  await p.setContent(receiptHtml);
  await p.screenshot({ path: receiptFile });
  await p.close();
}

await browser.close();

for (const lang of ['it', 'en']) {
  const l = T[lang];
  const dir = path.join(OUT, lang);
  fs.mkdirSync(dir, { recursive: true });
  console.log(lang);

  // Browser UI language too. Note: headless Edge still draws the native date field in US order
  // (11/03/2026) in English; on the iPhone it follows the phone's region.
  const locale = lang === 'it' ? 'it-IT' : 'en-GB';
  const browser = await chromium.launch({ channel: 'msedge', args: ['--lang=' + locale] });
  const common = { colorScheme: 'light', locale, timezoneId: 'Europe/Rome', serviceWorkers: 'block' };
  const ctx = await browser.newContext({ ...APP, ...common });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(NOW);
  await page.addInitScript((lg) => localStorage.setItem('expenxe.lang', lg), lang);
  await page.goto(BASE);
  await page.waitForSelector('#b-add');

  // 1. First start in Safari (no name, no template: the two notices), "..." menu on Share.
  await page.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), safariOverlay(l));
  await shot(page, path.join(dir, 's1.png'));
  await page.evaluate(() => document.getElementById('__ov').remove());

  // 2-3. Safari mockups.
  const mockCtx = await browser.newContext({ ...MOCK, ...common });
  const mock = await mockCtx.newPage();
  await mock.setContent(shareSheet(l)); await shot(mock, path.join(dir, 's2.png'));
  await mock.setContent(addToHome(l)); await shot(mock, path.join(dir, 's3.png'));
  await mockCtx.close();

  // 5. Settings with the name entered, template not loaded yet.
  await page.evaluate(async () => { await setCfg('name', 'Mario Rossi'); });
  await page.reload(); await page.waitForSelector('#b-add');
  await page.click('#b-set'); await page.waitForSelector('#d-set[open]');
  await shot(page, path.join(dir, 's5.png'));

  // Sample data: template loaded, last destination, the expenses (two with an attachment).
  await page.evaluate(async ({ rows, last }) => {
    await setCfg('template', new ArrayBuffer(16)); await setCfg('templateName', 'nota_spese.xlsx');
    await setCfg('lastDest', last); await setCfg('lastBackupAt', Date.now());
    const png = await (await fetch('icon-192.png')).blob();
    let n = 0;
    for (const r of rows) {
      const id = 'demo' + (++n), o = { id, created: Date.now() - 1000 + n, updated: Date.now() - 1000 + n, currency: 'EUR', note: '', ...r };
      if (r.att) { const k = id + '_a'; await putFoto(k, png); o.att = [{ k, type: 'image/png', name: 'doc.png' }]; o.photo = true }
      else { o.att = []; o.photo = false }
      await putSpesa(o);
    }
    await setCfg('lastBackupAt', Date.now() + 1000);
  }, { rows: sample(l), last: l.dest[0] });
  await page.reload(); await page.waitForSelector('#b-add');

  // 6. New expense, empty.
  await page.click('#b-add'); await page.waitForSelector('#d-form[open]');
  await shot(page, path.join(dir, 's6.png'));

  // 10. Crop of the receipt photo.
  await page.setInputFiles('#f-photo', receiptFile);
  await page.waitForSelector('#d-crop[open]');
  await page.waitForTimeout(1500);   // edge detection
  await shot(page, path.join(dir, 's10.png'));

  // 7. After the crop: fields read from the photo (real OCR of the app).
  await page.click('#c-ok');
  await page.waitForSelector('#f .ocr', { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('#d-form .sheet, #d-form form, #d-form')?.scrollTo?.(0, 0));
  await shot(page, path.join(dir, 's7.png'));
  await page.evaluate(() => document.getElementById('d-form').close());

  // 8. List of October; 11. month picker; 9. report.
  await page.click('#b-prev'); await page.waitForTimeout(300);
  await shot(page, path.join(dir, 's8.png'));
  await page.click('#m-lbl'); await page.waitForSelector('#d-month[open]');
  await shot(page, path.join(dir, 's11.png'));
  await page.evaluate(() => document.getElementById('d-month').close());
  await page.click('#b-report'); await page.waitForSelector('#d-rep[open]');
  await shot(page, path.join(dir, 's9.png'));

  await ctx.close();
  await browser.close();
}
