// Format-preserving YAML edits: splice only the source range that changed, then re-parse to prove the
// result means exactly what was asked. Re-dumping the whole file would re-fold and re-quote everything.
import YAML from 'yaml';
import { isDeepStrictEqual } from 'node:util';

const OPTS = { version: '1.1' };
export const parseYaml = (text) => YAML.parse(text, OPTS);

const lineStart = (s, i) => s.lastIndexOf('\n', i - 1) + 1;
const lineEnd = (s, i) => { const e = s.indexOf('\n', i); return e < 0 ? s.length : e; };
const nl = (s) => (s && !s.endsWith('\n') ? s + '\n' : s);

function doc(text) {
  const d = YAML.parseDocument(text, OPTS);
  if (d.errors.length) throw new Error('YAML error: ' + d.errors[0].message);
  return d;
}

function dominantQuote(node) {
  const n = { PLAIN: 0, QUOTE_DOUBLE: 0, QUOTE_SINGLE: 0 };
  const count = (v) => { if (YAML.isScalar(v) && typeof v.value === 'string' && v.type in n) n[v.type]++; };
  // Values only: keys are almost always plain and would drown out the file's quoting style.
  YAML.visit(node, { Pair(_, p) { count(p.value); }, Seq(_, s) { s.items.forEach(count); } });
  return n.QUOTE_DOUBLE > n.PLAIN && n.QUOTE_DOUBLE >= n.QUOTE_SINGLE ? 'QUOTE_DOUBLE' : n.QUOTE_SINGLE > n.PLAIN ? 'QUOTE_SINGLE' : 'PLAIN';
}

// Block YAML for a value, every line after the first indented by `indent` spaces.
function block(value, indent, quote = 'PLAIN') {
  const s = YAML.stringify(value, { lineWidth: 0, defaultStringType: quote, defaultKeyType: 'PLAIN', version: '1.1' });
  return s.replace(/\n$/, '').split('\n').map((l, i) => (i && l ? ' '.repeat(indent) + l : l)).join('\n');
}

function scalarText(value, type) {
  if (value == null) return "''";
  if (typeof value !== 'string') return String(value);
  if (!value.includes('\n')) {
    if (type === 'QUOTE_DOUBLE') return JSON.stringify(value);
    if (type === 'QUOTE_SINGLE') return `'${value.replace(/'/g, "''")}'`;
  }
  return null;
}

function verify(text, path, expected) {
  const got = path.length ? doc(text).getIn(path) : parseYaml(text);
  const plain = got && typeof got.toJSON === 'function' ? got.toJSON() : got;
  if (!isDeepStrictEqual(plain, expected)) throw new Error(`YAML edit did not round-trip at ${path.join('.') || '(root)'}`);
  return text;
}

/** Set (or add) the value at `path`, touching only that value's text. */
export function setValue(text, path, value) {
  const d = doc(text);
  const key = path[path.length - 1];
  const parent = path.length > 1 ? d.getIn(path.slice(0, -1), true) : d.contents;
  if (YAML.isMap(parent)) {
    const pair = parent.items.find((p) => (YAML.isScalar(p.key) ? p.key.value : p.key) === key);
    if (pair) return verify(replacePairValue(text, pair, value), path, value);
    // Append a new key at the end of the map, with the map's indentation.
    const keyCol = parent.items.length ? parent.items[0].key.range[0] - lineStart(text, parent.items[0].key.range[0]) : 0;
    const at = parent.items.length ? afterNode(text, parent.items[parent.items.length - 1].value || parent.items[parent.items.length - 1].key) : text.length;
    const line = ' '.repeat(keyCol) + block({ [key]: value }, keyCol, dominantQuote(parent));
    return verify(text.slice(0, at) + nl(line) + text.slice(at), path, value);
  }
  if (YAML.isSeq(parent) && typeof key === 'number' && parent.items[key]) {
    const item = parent.items[key];
    const col = item.range[0] - lineStart(text, item.range[0]);
    const s = YAML.isScalar(item) ? scalarText(value, item.type) : null;
    const rep = s ?? block(value, col, dominantQuote(parent));
    return verify(text.slice(0, item.range[0]) + rep + text.slice(item.range[1]), path, value);
  }
  if (parent == null && path.length === 1) {
    const sep = text && !text.endsWith('\n') ? '\n' : '';
    return verify(text + sep + block({ [key]: value }, 0) + '\n', path, value);
  }
  throw new Error(`Cannot set ${path.join('.')}`);
}

function afterNode(text, node) {
  return Math.min(text.length, lineEnd(text, Math.max(node.range[1] - 1, node.range[0])) + 1);
}

function replacePairValue(text, pair, value) {
  const v = pair.value;
  const keyCol = pair.key.range[0] - lineStart(text, pair.key.range[0]);
  if (YAML.isScalar(v) && !(value && typeof value === 'object')) {
    const s = scalarText(value, v.type) ?? block(value, keyCol + 2, v.type === 'QUOTE_DOUBLE' || v.type === 'QUOTE_SINGLE' ? v.type : 'PLAIN');
    return text.slice(0, v.range[0]) + s + text.slice(v.range[1]);
  }
  // Collections (or a scalar becoming one): rewrite from after the colon to the end of the old value.
  const colon = text.indexOf(':', pair.key.range[1]);
  const end = v ? afterNode(text, v) : lineEnd(text, colon) + 1;
  const quote = v ? dominantQuote(v) : 'PLAIN';
  const isColl = value && typeof value === 'object' && (Array.isArray(value) ? value.length : Object.keys(value).length);
  const body = isColl ? '\n' + ' '.repeat(keyCol + 2) + block(value, keyCol + 2, quote) : ' ' + (scalarText(value, 'PLAIN') ?? block(value, keyCol + 2));
  return text.slice(0, colon + 1) + body + '\n' + text.slice(end);
}

/** Delete the key at `path` (whole lines). */
export function deleteKey(text, path) {
  const d = doc(text);
  const key = path[path.length - 1];
  const parent = path.length > 1 ? d.getIn(path.slice(0, -1), true) : d.contents;
  const pair = YAML.isMap(parent) && parent.items.find((p) => (YAML.isScalar(p.key) ? p.key.value : p.key) === key);
  if (!pair) return text;
  const start = lineStart(text, pair.key.range[0]);
  const end = afterNode(text, pair.value || pair.key);
  const out = text.slice(0, start) + text.slice(end);
  if (doc(out).hasIn(path)) throw new Error('YAML delete failed');
  return out;
}

/**
 * Replace the sequence at `path` with `items`. `origin[i]` is the original index item i came from
 * (or null for new ones); untouched original items keep their exact text, comments and blank lines.
 */
export function replaceSeq(text, path, items, origin = []) {
  const d = doc(text);
  const seq = path.length ? d.getIn(path, true) : d.contents;
  if (!YAML.isSeq(seq) || !seq.items.length) return setValue(text, path, items);
  if (!items.length) {
    const start = lineStart(text, seq.items[0].range[0]);
    const end = afterNode(text, seq.items[seq.items.length - 1]);
    const out = path.length ? setValue(text.slice(0, start) + text.slice(end), path, []) : '[]\n';
    return verify(out, path, []);
  }
  const old = seq.toJSON();
  const starts = seq.items.map((it) => lineStart(text, it.range[0]));
  const regionEnd = afterNode(text, seq.items[seq.items.length - 1]);
  const chunks = starts.map((s, j) => text.slice(s, j + 1 < starts.length ? starts[j + 1] : regionEnd));
  const dashCol = text.slice(starts[0]).match(/^ */)[0].length;
  const spaced = chunks.length > 1 && chunks.slice(0, -1).every((c) => /\n[ \t]*\n$/.test(c));
  const quote = dominantQuote(seq);
  const out = items.map((v, i) => {
    const j = origin[i];
    if (j != null && old[j] !== undefined && isDeepStrictEqual(old[j], v)) return nl(chunks[j]).replace(/\n[ \t]*\n$/, '\n');
    return ' '.repeat(dashCol) + block([v], dashCol, quote) + '\n';
  });
  const joined = out.map((c, i) => (spaced && i < out.length - 1 ? c + '\n' : c)).join('');
  // Keep whatever trailed the last original item (comments, blank lines) at the end of the region.
  const trail = (chunks[chunks.length - 1].match(/\n([ \t]*\n)+$/) || [''])[0].slice(1);
  return verify(text.slice(0, starts[0]) + joined + trail + text.slice(regionEnd), path, items);
}
