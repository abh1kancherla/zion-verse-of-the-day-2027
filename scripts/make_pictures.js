// Makes the background picture for each day with Nano Banana 3, from the prompts in prompts/.
//   node scripts/make_pictures.js FROM TO [--again]
//   node scripts/make_pictures.js 2027-01-01 2027-01-03
// Days that already have a picture are skipped, so nothing is paid for twice. --again replaces them.
// The Gemini key is read from GEMINI_API_KEY. In a Claude cloud session it is a network secret, added on the way out.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const again = args.includes('--again');
const [from, to = from] = args.filter(a => a !== '--again');
if (!/^2027-\d\d-\d\d$/.test(from ?? '') || !/^2027-\d\d-\d\d$/.test(to)) throw new Error('Give FROM and TO, for example: 2027-01-01 2027-01-03');

const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3';
const key = process.env.GEMINI_API_KEY || 'added-by-the-network-secret';
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

function promptFor(iso) {
  const text = fs.readFileSync(path.join(root, 'prompts', `${iso.slice(0, 7)}.md`), 'utf8');
  const found = text.split(/^## /m).find(part => part.startsWith(iso))?.match(/```\n([\s\S]+?)\n```/);
  if (!found) throw new Error(`No prompt for ${iso}`);
  return found[1].trim();
}

async function ask(prompt) {
  const reply = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: '4:5', imageSize: '2K' } },
    }),
    signal: AbortSignal.timeout(180000),
  });
  const body = await reply.json();
  if (!reply.ok) throw new Error(`Google said ${reply.status}: ${body.error?.message ?? 'no reason given'}`);
  const image = body.candidates?.[0]?.content?.parts?.find(p => p.inlineData && !p.thought)?.inlineData;
  if (!image) throw new Error(`No picture came back (${body.candidates?.[0]?.finishReason ?? body.promptFeedback?.blockReason ?? 'no reason given'})`);
  return `data:${image.mimeType};base64,${image.data}`;
}

(async () => {
  const days = [];
  for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  const file = iso => path.join(root, 'pictures', `${iso}.jpg`);
  const todo = days.filter(iso => again || !fs.existsSync(file(iso)));
  if (!todo.length) return console.log('Every day asked for already has a picture');
  fs.mkdirSync(path.join(root, 'pictures'), { recursive: true });
  const browser = await chromium.launch();
  let failed = 0;
  try {
    // Pictures are kept at the flyer's own size, so the repository stays small.
    const tab = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
    for (const iso of todo) {
      try {
        const picture = await ask(promptFor(iso));
        await tab.setContent('<style>*{margin:0}img{display:block;width:1080px;height:1350px;object-fit:cover}</style><img>');
        await tab.evaluate(async src => { const i = document.querySelector('img'); i.src = src; await i.decode(); }, picture);
        await tab.screenshot({ path: file(iso), type: 'jpeg', quality: 90 });
        console.log(`${iso}: picture made`);
      } catch (error) {
        failed++;
        console.error(`${iso}: ${error.message}`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
})();
