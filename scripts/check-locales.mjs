// Fails the build when the translation files disagree. Run by `npm run build` (and `npm run check:locales`).
//
// Checks, for src/locales/hi.json, hinglish.json and en.json:
//  1. every key exists in all three files (and is the same kind: text, list or group)
//  2. no text is empty
//  3. every text uses the same {{placeholders}} and the same <tags> (for <Trans>) in all three languages
//  4. every literal key used in the public-site code, t('a.b') or t("a.b"), exists
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const LANGS = ['hi', 'hinglish', 'en'];
const errors = [];

const load = lang => {
  const file = join(root, 'src/locales', `${lang}.json`);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    errors.push(`${lang}.json: cannot read (${e.message})`);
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

const files = Object.fromEntries(LANGS.map(l => [l, flatten(load(l))]));
const allKeys = new Set(LANGS.flatMap(l => [...files[l].keys()]));
const kind = v => (v === 'list' || v === 'group' ? v : typeof v);
const tags = s => [...String(s).matchAll(/<\/?(\w+)\s*\/?>/g)].map(m => m[0].replace(/\s/g, '')).sort().join(',');
// Compared as a set: a language may repeat a value (Hindi "5 दिसंबर से 15 दिसंबर तक" names the month twice)
const placeholders = s => [...new Set([...String(s).matchAll(/\{\{\s*([\w.]+)[^}]*\}\}/g)].map(m => m[1]))].sort().join(',');

for (const key of [...allKeys].sort()) {
  const present = LANGS.filter(l => files[l].has(key));
  const missing = LANGS.filter(l => !files[l].has(key));
  if (missing.length) {
    errors.push(`missing in ${missing.map(l => l + '.json').join(', ')}: ${key}`);
    continue;
  }
  const kinds = new Set(present.map(l => kind(files[l].get(key))));
  if (kinds.size > 1) {
    errors.push(`different kinds for ${key}: ${present.map(l => `${l}=${kind(files[l].get(key))}`).join(', ')}`);
    continue;
  }
  const values = present.map(l => files[l].get(key));
  if (typeof values[0] !== 'string') continue;
  present.forEach((l, i) => {
    if (!values[i].trim()) errors.push(`empty text in ${l}.json: ${key}`);
  });
  const tg = present.map((l, i) => tags(values[i]));
  if (new Set(tg).size > 1) {
    errors.push(`tags differ for ${key}: ${present.map((l, i) => `${l}={${tg[i] || 'none'}}`).join(' ')}`);
  }
  const ph = present.map((l, i) => placeholders(values[i]));
  if (new Set(ph).size > 1) {
    errors.push(`placeholders differ for ${key}: ${present.map((l, i) => `${l}={${ph[i] || 'none'}}`).join(' ')}`);
  }
}

// The medical-review list (README) must only name existing keys
try {
  const medical = JSON.parse(readFileSync(join(root, 'src/locales/medical-keys.json'), 'utf8'));
  for (const k of medical) if (!files.hi.has(k)) errors.push(`medical-keys.json names a missing key: ${k}`);
} catch (e) {
  errors.push(`src/locales/medical-keys.json: cannot read (${e.message})`);
}

// Literal keys in the public-site code (the dashboard is English-only and does not use i18n)
const walk = dir =>
  readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'dashboard' ? [] : walk(p);
    return /\.(tsx?|jsx?)$/.test(name) ? [p] : [];
  });
const en = files.en;
for (const file of walk(join(root, 'src'))) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*(['"])([a-zA-Z][\w-]*(?:\.[\w-]+)+)\1/g)) {
    const key = m[2];
    // t('a.b', { returnObjects: true }) may point at a group or list
    if (!en.has(key)) {
      const line = src.slice(0, m.index).split('\n').length;
      errors.push(`unknown key ${key} used in ${relative(root, file).replace(/\\/g, '/')}:${line}`);
    }
  }
}

if (errors.length) {
  console.error(`\nTranslation check failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):`);
  for (const e of errors) console.error('  - ' + e);
  console.error('\nFix src/locales/hi.json, hinglish.json and en.json so all three have the same keys.\n');
  process.exit(1);
}
console.log(`Translations OK: ${[...allKeys].length} keys in ${LANGS.join(', ')}.`);
