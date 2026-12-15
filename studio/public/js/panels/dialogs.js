// Link, embed and "edit HTML" dialogs.
import { h, icon, dialog, toast } from '../ui.js';
import { get } from '../api.js';
import { parseEmbed, embedHtml } from '../embeds.js';

let anchorsCache = null;

export async function linkDialog(current) {
  const href = h('input', { type: 'text', value: current?.href || '', placeholder: 'https://… or pick a page below', 'aria-label': 'Link address', spellcheck: 'false', autofocus: true });
  const newTab = h('input', { type: 'checkbox', checked: current ? current.newTab : false });
  const list = h('div', { class: 'link-picker' }, h('p', { class: 'muted' }, 'Loading pages…'));
  const filter = h('input', { type: 'search', placeholder: 'Find a page or section…', 'aria-label': 'Find a page' });
  const render = () => {
    if (!anchorsCache) return; // still loading; render() runs again when it arrives
    const q = filter.value.toLowerCase();
    list.replaceChildren(...anchorsCache.flatMap((p) => {
      const rows = [];
      const pageHit = (p.title + p.url).toLowerCase().includes(q);
      const anchors = p.anchors.filter((a) => pageHit || (a.label + a.id).toLowerCase().includes(q));
      if (pageHit || anchors.length) rows.push(h('button', { type: 'button', class: 'pick page', onclick: () => { href.value = p.url; newTab.checked = false; } }, icon('file-text'), h('span', {}, p.title), h('code', {}, p.url)));
      for (const a of anchors.slice(0, 20)) rows.push(h('button', { type: 'button', class: 'pick anchor', onclick: () => { href.value = `${p.url}#${a.id}`; newTab.checked = false; } }, icon('hash'), h('span', {}, a.label), h('code', {}, `#${a.id}`)));
      return rows;
    }));
  };
  filter.addEventListener('input', render);
  (anchorsCache ? Promise.resolve(anchorsCache) : get('anchors')).then((a) => { anchorsCache = a; render(); }).catch((e) => list.replaceChildren(h('p', { class: 'error' }, e.message)));
  const quick = h('div', { class: 'row gap' },
    h('button', { class: 'btn small', type: 'button', onclick: () => { href.value = 'mailto:'; href.focus(); } }, icon('mail'), ' Email'),
    h('button', { class: 'btn small', type: 'button', onclick: () => { href.value = 'https://'; newTab.checked = true; href.focus(); } }, icon('globe'), ' Other website'));
  const res = await dialog({
    title: current ? 'Edit link' : 'Add link', wide: true,
    body: h('div', { class: 'form' }, h('div', { class: 'field' }, h('label', {}, 'Address'), href), quick, h('label', { class: 'check' }, newTab, ' Open in a new tab'), h('h3', {}, 'Pages on this site'), filter, list),
    buttons: [...(current ? [{ label: 'Remove link', value: 'remove', danger: true }] : []), { label: 'Cancel', value: null }, { label: 'Apply', primary: true, value: () => ({ href: href.value.trim(), newTab: newTab.checked }) }],
  });
  if (res && res !== 'remove' && !res.href) return null;
  if (res && res !== 'remove' && /^https?:\/\//.test(res.href) === false && !/^(mailto:|tel:|\/|#)/.test(res.href)) { toast('Use a full address starting with https:// (or pick a page).', 'error'); return null; }
  return res;
}

export async function embedDialog(kind) {
  const labels = { youtube: ['YouTube video', 'Paste the YouTube link (from Share) — e.g. https://youtu.be/…'], linkedin: ['LinkedIn post', 'Paste the post link, or better: ··· → "Embed this post" → copy the code'], iframe: ['Embed a web page', 'Paste a https:// address or an <iframe> embed code (Google Maps, Forms, Slides…)'] };
  const [title, help] = labels[kind] || labels.iframe;
  const input = h('textarea', { rows: 3, placeholder: help, 'aria-label': help, autofocus: true, spellcheck: 'false' });
  const preview = h('div', { class: 'embed-preview muted' }, 'A preview appears here.');
  let parsed = null;
  input.addEventListener('input', () => {
    parsed = parseEmbed(input.value);
    if (parsed.error) { preview.replaceChildren(h('p', { class: 'error' }, parsed.error)); return; }
    preview.innerHTML = embedHtml(parsed).replace('loading="lazy"', '');
    if (parsed.warning) preview.append(h('p', { class: 'muted' }, parsed.warning));
  });
  const ok = await dialog({ title: `Insert ${title}`, wide: true, body: h('div', { class: 'form' }, h('p', { class: 'muted' }, help), input, preview),
    buttons: [{ label: 'Cancel', value: null }, { label: 'Insert', primary: true, value: true, validate: () => (parsed && !parsed.error) || (toast(parsed?.error || 'Paste a link first', 'error'), false) }] });
  return ok ? parsed : null;
}

export async function codeDialog(title, html) {
  const ta = h('textarea', { class: 'code', rows: 22, spellcheck: 'false', 'aria-label': 'HTML' }, html);
  const res = await dialog({ title, wide: true, body: h('div', {}, h('p', { class: 'muted' }, 'Advanced: edit the HTML of this block directly. Site code like {{ … }} is kept as written.'), ta),
    buttons: [{ label: 'Cancel', value: null }, { label: 'Apply', primary: true, value: () => ta.value }] });
  return res;
}
