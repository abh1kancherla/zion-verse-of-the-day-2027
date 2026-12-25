// Makes the verse of the day flyers for WhatsApp, 1080 x 1350, from the same verses the Zion app shows.
//   node scripts/make_flyers.js OUT FROM TO [PICTURES]
//   node scripts/make_flyers.js flyers 2027-01-01 2027-01-31
// PICTURES is a folder of .jpg or .png backgrounds without words on them (default: pictures).
// A picture named by its date, such as Jan-01.png or 2027-01-01.png, goes on that day. Days without one use the drawn scenes in assets/verse.
// Needs Playwright and its Chromium.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const [out, from, to, pictures = path.join(root, 'pictures')] = process.argv.slice(2);
if (!to) throw new Error('Give OUT FROM TO, for example: flyers 2027-01-01 2027-01-31');

const source = fs.readFileSync(path.join(root, 'verses/calendarVerses.ts'), 'utf8');
const year = Number(source.match(/calendarYear\D*(\d{4})/)[1]);
const verses = source.split('\n').filter(l => l.startsWith('  {')).map(l => JSON.parse(l.trim().replace(/,$/, '')));
const books = {};
for (const [, code, english, telugu] of fs.readFileSync(path.join(root, 'verses/books.ts'), 'utf8').matchAll(/([1-3A-Z]{3})\|([^|\n]+)\|([^|\n`]+)/g)) books[code] = { english, telugu };
books.PSA.english = 'Psalm';

const data = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
const face = (name, file) => `@font-face{font-family:${name};src:url(${data(path.join(root, 'fonts', file), 'font/ttf')})}`;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const dated = {}, shared = [];
const list = folder => (fs.existsSync(folder) ? fs.readdirSync(folder) : []).filter(f => /\.(jpe?g|png)$/i.test(f)).sort().map(f => path.join(folder, f));
for (const file of list(pictures)) {
  const name = path.parse(file).name;
  const word = name.match(/^([a-z]{3})[a-z]*[-_ .]*(\d{1,2})$/i), full = name.match(/^\d{4}-(\d\d)-(\d\d)$/);
  const month = word ? MONTHS.indexOf(word[1].toLowerCase()) + 1 : full ? Number(full[1]) : 0;
  if (month) dated[`${String(month).padStart(2, '0')}-${(word ?? full)[2].padStart(2, '0')}`] = file;
  else shared.push(file);
}
if (!shared.length) shared.push(...list(path.join(root, 'assets/verse')));
const read = file => data(file, /png$/i.test(file) ? 'image/png' : 'image/jpeg');
const safe = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const page = `<!doctype html><meta charset="utf-8"><style>
${face('Words', 'SourceSerif4_500Medium.ttf')}
${face('Sans', 'HindGuntur_500Medium.ttf')}
${face('Bold', 'HindGuntur_600SemiBold.ttf')}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;color:#fff;text-align:center;position:relative;overflow:hidden;background:#0A1024}
#picture{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
/* The people are in the upper half of the picture, so that part stays clear and the words go below. */
#shade{position:absolute;inset:0;background:linear-gradient(rgba(10,16,36,.5),rgba(10,16,36,0) 15%,rgba(10,16,36,0) 34%,rgba(10,16,36,.74) 50%,rgba(10,16,36,.86))}
main{position:absolute;inset:0;padding:40px 72px 40px;display:flex;flex-direction:column;align-items:center}
h1{font:400 36px/1.3 Bold} #date{font:400 28px/1.4 Sans;color:#fff} h1,#date{text-shadow:0 1px 8px rgba(10,16,36,.8)}
#words{height:700px;margin-top:auto;width:100%;display:flex;flex-direction:column;justify-content:center}
#english{font-family:Words;font-size:1em;line-height:1.3;text-wrap:balance}
#telugu{font-family:Sans;font-size:.68em;line-height:1.55;margin-top:.7em;text-wrap:balance}
.ref{font:400 28px/1.5 Bold;color:#E6ECFB;margin-top:8px}
footer{display:flex;align-items:center;gap:16px;font:400 28px/1 Bold} footer span{padding-top:6px}
footer i{display:flex;width:64px;height:64px;border-radius:50%;background:#fff;align-items:center;justify-content:center}
footer img{max-width:48px;max-height:48px}
</style><img id="picture"><div id="shade"></div><main><h1>Verse of the day</h1><div id="date"></div>
<div id="words"><div><div id="english"></div><div class="ref" id="er"></div><div id="telugu"></div><div class="ref" id="tr"></div></div></div>
<footer><i><img src="${data(path.join(root, 'assets/logo.png'), 'image/png')}"></i><span>Zion House of Prayer</span></footer></main>`;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await tab.setContent(page);
  let made = 0;
  for (let day = new Date(`${from}T00:00:00Z`); day <= new Date(`${to}T00:00:00Z`); day.setUTCDate(day.getUTCDate() + 1)) {
    if (day.getUTCFullYear() !== year) throw new Error(`The calendar verses are for ${year}`);
    const iso = day.toISOString().slice(0, 10);
    const n = Math.round((day - Date.UTC(year, 0, 1)) / 86400000);
    const v = verses[n];
    const at = numbers => `${v.chapter}:${numbers}`;
    const fits = await tab.evaluate(async t => {
      const $ = id => document.getElementById(id);
      $('picture').src = t.picture;
      for (const id of ['date', 'english', 'er', 'telugu', 'tr']) $(id).innerHTML = t[id];
      await Promise.all([document.fonts.ready, $('picture').decode()]);
      const box = $('words');
      let size = 68;
      box.style.fontSize = `${size}px`;
      while (box.firstElementChild.offsetHeight > box.clientHeight - 30 && size > 30) box.style.fontSize = `${--size}px`;
      return size > 30;
    }, {
      picture: read(dated[iso.slice(5)] ?? shared[n % shared.length]),
      date: day.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
      english: safe(v.english),
      er: `– ${books[v.book].english} ${at(v.verse)} (KJV)`,
      telugu: safe(v.telugu),
      tr: `– ${books[v.book].telugu} ${at(v.teluguVerses ?? v.verse)} (IRV)`,
    });
    if (!fits) console.log(`${iso}: the words do not fit`);
    await tab.screenshot({ path: path.join(out, `${iso}.jpg`), type: 'jpeg', quality: 88 });
    made++;
  }
  await browser.close();
  console.log(`${made} flyers in ${out}`);
})();
