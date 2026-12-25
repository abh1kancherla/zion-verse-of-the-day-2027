export type Book = { code: string; name: string; telugu: string; chapters: number };

const rows = `GEN|Genesis|ఆదికాండము|50
EXO|Exodus|నిర్గమకాండము|40
LEV|Leviticus|లేవీయకాండము|27
NUM|Numbers|సంఖ్యాకాండము|36
DEU|Deuteronomy|ద్వితీయోపదేశకాండము|34
JOS|Joshua|యెహోషువ|24
JDG|Judges|న్యాయాధిపతులు|21
RUT|Ruth|రూతు|4
1SA|1 Samuel|1 సమూయేలు|31
2SA|2 Samuel|2 సమూయేలు|24
1KI|1 Kings|1 రాజులు|22
2KI|2 Kings|2 రాజులు|25
1CH|1 Chronicles|1 దినవృత్తాంతములు|29
2CH|2 Chronicles|2 దినవృత్తాంతములు|36
EZR|Ezra|ఎజ్రా|10
NEH|Nehemiah|నెహెమ్యా|13
EST|Esther|ఎస్తేరు|10
JOB|Job|యోబు|42
PSA|Psalms|కీర్తనలు|150
PRO|Proverbs|సామెతలు|31
ECC|Ecclesiastes|ప్రసంగి|12
SNG|Song of Solomon|పరమగీతము|8
ISA|Isaiah|యెషయా|66
JER|Jeremiah|యిర్మీయా|52
LAM|Lamentations|విలాపవాక్యములు|5
EZK|Ezekiel|యెహెజ్కేలు|48
DAN|Daniel|దానియేలు|12
HOS|Hosea|హోషేయ|14
JOL|Joel|యోవేలు|3
AMO|Amos|ఆమోసు|9
OBA|Obadiah|ఓబద్యా|1
JON|Jonah|యోనా|4
MIC|Micah|మీకా|7
NAM|Nahum|నహూము|3
HAB|Habakkuk|హబక్కూకు|3
ZEP|Zephaniah|జెఫన్యా|3
HAG|Haggai|హగ్గయి|2
ZEC|Zechariah|జెకర్యా|14
MAL|Malachi|మలాకీ|4
MAT|Matthew|మత్తయి|28
MRK|Mark|మార్కు|16
LUK|Luke|లూకా|24
JHN|John|యోహాను|21
ACT|Acts|అపొస్తలుల కార్యములు|28
ROM|Romans|రోమీయులకు|16
1CO|1 Corinthians|1 కొరింథీయులకు|16
2CO|2 Corinthians|2 కొరింథీయులకు|13
GAL|Galatians|గలతీయులకు|6
EPH|Ephesians|ఎఫెసీయులకు|6
PHP|Philippians|ఫిలిప్పీయులకు|4
COL|Colossians|కొలొస్సయులకు|4
1TH|1 Thessalonians|1 థెస్సలొనీకయులకు|5
2TH|2 Thessalonians|2 థెస్సలొనీకయులకు|3
1TI|1 Timothy|1 తిమోతికి|6
2TI|2 Timothy|2 తిమోతికి|4
TIT|Titus|తీతుకు|3
PHM|Philemon|ఫిలేమోనుకు|1
HEB|Hebrews|హెబ్రీయులకు|13
JAS|James|యాకోబు|5
1PE|1 Peter|1 పేతురు|5
2PE|2 Peter|2 పేతురు|3
1JN|1 John|1 యోహాను|5
2JN|2 John|2 యోహాను|1
3JN|3 John|3 యోహాను|1
JUD|Jude|యూదా|1
REV|Revelation|ప్రకటన గ్రంథము|22`;

export const books: Book[] = rows.split('\n').map((row) => {
  const [code, name, telugu, chapters] = row.split('|');
  return { code, name, telugu, chapters: Number(chapters) };
});

export const bookByCode = (code: string) => books.find((b) => b.code === code)!;

export function chapterTitle(code: string, chapter: number): string {
  return `${code === 'PSA' ? 'Psalm' : bookByCode(code).name} ${chapter}`;
}
