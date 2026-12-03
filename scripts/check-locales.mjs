// Fails the build when the translation files disagree. Run by `npm run build` (and `npm run check:locales`).
//
// Two sets of hi.json, hinglish.json and en.json: the public site (src/locales) and the reception
// portal (src/dashboard/locales). For each set:
//  1. every key exists in all three files (and is the same kind: text, list or group)
//  2. no text is empty
//  3. every text uses the same {{placeholders}} and the same <tags> (for <Trans>) in all three languages
//  4. every literal key used in that part of the code, t('a.b') / t("a.b") / i18nKey="a.b", exists
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const LANGS = ['hi', 'hinglish', 'en'];
const errors = [];

const load = (dir, lang) => {
  const file = join(root, dir, `${lang}.json`);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    errors.push(`${dir}/${lang}.json: cannot read (${e.message})`);
    return {};
  }
};

/** { "a.b": value } for every leaf; arrays are leaves of their items ("a.list.0") */
const flatten = (obj, prefix = '', out = new Map()) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object') {
      out.set(key, Array.isArray(v) ? 'list' : 'group');
      flatten(v, key, out);
    } else out.set(key, v);
  }
  return out;
};

const kind = v => (v === 'list' || v === 'group' ? v : typeof v);
const tags = s => [...String(s).matchAll(/<\/?(\w+)\s*\/?>/g)].map(m => m[0].replace(/\s/g, '')).sort().join(',');
// Compared as a set: a language may repeat a value (Hindi "5 दिसंबर से 15 दिसंबर तक" names the month twice)
const placeholders = s => [...new Set([...String(s).matchAll(/\{\{\s*([\w.]+)[^}]*\}\}/g)].map(m => m[1]))].sort().join(',');

/** Checks 1 to 3 for one set of locale files; returns the flattened files and the key count */
const checkSet = dir => {
const files = Object.fromEntries(LANGS.map(l => [l, flatten(load(dir, l))]));
const allKeys = new Set(LANGS.flatMap(l => [...files[l].keys()]));
const at = l => `${dir}/${l}.json`;
for (const key of [...allKeys].sort()) {
  const present = LANGS.filter(l => files[l].has(key));
  const missing = LANGS.filter(l => !files[l].has(key));
  if (missing.length) {
    errors.push(`missing in ${missing.map(at).join(', ')}: ${key}`);
    continue;
  }
  const kinds = new Set(present.map(l => kind(files[l].get(key))));
  if (kinds.size > 1) {
    errors.push(`different kinds for ${dir}: ${key}: ${present.map(l => `${l}=${kind(files[l].get(key))}`).join(', ')}`);
    continue;
  }
  const values = present.map(l => files[l].get(key));
  if (typeof values[0] !== 'string') continue;
  present.forEach((l, i) => {
    if (!values[i].trim()) errors.push(`empty text in ${at(l)}: ${key}`);
  });
  const tg = present.map((l, i) => tags(values[i]));
  if (new Set(tg).size > 1) {
    errors.push(`tags differ for ${dir}: ${key}: ${present.map((l, i) => `${l}={${tg[i] || 'none'}}`).join(' ')}`);
  }
  const ph = present.map((l, i) => placeholders(values[i]));
  if (new Set(ph).size > 1) {
    errors.push(`placeholders differ for ${dir}: ${key}: ${present.map((l, i) => `${l}={${ph[i] || 'none'}}`).join(' ')}`);
  }
}
return { files, count: allKeys.size };
};

const site = checkSet('src/locales');
const reception = checkSet('src/dashboard/locales');

// The medical-review list (README) must only name existing keys
try {
  const medical = JSON.parse(readFileSync(join(root, 'src/locales/medical-keys.json'), 'utf8'));
  for (const k of medical) if (!site.files.hi.has(k)) errors.push(`medical-keys.json names a missing key: ${k}`);
} catch (e) {
  errors.push(`src/locales/medical-keys.json: cannot read (${e.message})`);
}

// Literal keys in the code: the public site uses src/locales, the reception portal (src/dashboard)
// its own namespace in src/dashboard/locales.
const walk = (dir, skipDashboard) =>
  readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return skipDashboard && name === 'dashboard' ? [] : walk(p, skipDashboard);
    return /\.(tsx?|jsx?)$/.test(name) ? [p] : [];
  });
const checkKeys = (files, en) => {
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    const uses = [
      ...src.matchAll(/\bt\(\s*(['"])([a-zA-Z][\w-]*(?:\.[\w-]+)+)\1/g),
      ...src.matchAll(/\bi18nKey=(['"])([a-zA-Z][\w-]*(?:\.[\w-]+)+)\1/g),
    ];
    for (const m of uses) {
      const key = m[2];
      // t('a.b', { returnObjects: true }) may point at a group or list
      if (!en.has(key)) {
        const line = src.slice(0, m.index).split('\n').length;
        errors.push(`unknown key ${key} used in ${relative(root, file).replace(/\\/g, '/')}:${line}`);
      }
    }
  }
};
checkKeys(walk(join(root, 'src'), true), site.files.en);
checkKeys(walk(join(root, 'src/dashboard'), false), reception.files.en);
// Keys built at run time in the reception code (t(`status.${s}`) etc.): every value they can take
const dynamicGroups = {
  status: ['Confirmed', 'Waitlisted', 'Cancelled', 'Arrived', 'Completed', 'NoShow'],
  source: ['Online', 'WalkIn', 'Reception'],
  templates: ['confirmation', 'reminder', 'rescheduled', 'cancelled', 'promoted'],
  messages: ['confirmation', 'waitlisted', 'reminder', 'rescheduled', 'cancelled', 'promoted'],
  affected: ['rescheduled', 'cancelled'],
  'errors.fields': ['name', 'phone', 'age', 'reason', 'notes', 'date', 'slotTime', 'locationId'],
};
for (const [group, names] of Object.entries(dynamicGroups)) {
  for (const n of names) if (!reception.files.en.has(`${group}.${n}`)) errors.push(`reception key missing: ${group}.${n}`);
}

if (errors.length) {
  console.error(`\nTranslation check failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):`);
  for (const e of errors) console.error('  - ' + e);
  console.error('\nFix hi.json, hinglish.json and en.json (src/locales or src/dashboard/locales) so all three agree.\n');
  process.exit(1);
}
console.log(`Translations OK: site ${site.count} keys, reception ${reception.count} keys, in ${LANGS.join(', ')}.`);
