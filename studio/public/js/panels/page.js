// Page settings (front matter): title, banner, description. Edits preview live in the layout.
import { h, icon, toast } from '../ui.js';
import { api } from '../api.js';
import { pickAsset } from './assets.js';

const CROPS = ['center top', 'center 20%', 'center 30%', 'center 40%', 'center', 'center 60%', 'center 70%', 'center bottom'];

export function pageSettings(host, { info, payload, pending, onChange, onHeroData }) {
  const val = (k) => (k in pending ? pending[k] : payload.front[k] ?? '');
  const set = (k, v) => { pending[k] = v; onChange(); };
  const fields = info.frontMatter.map((f) => {
    let input;
    if (f.type === 'textarea') input = h('textarea', { rows: 3, oninput: () => set(f.key, input.value) }, val(f.key));
    else if (f.type === 'crop') {
      input = h('select', { onchange: () => set(f.key, input.value) }, [...new Set([val(f.key), ...CROPS].filter(Boolean))].map((c) => h('option', { value: c, selected: c === val(f.key) }, c)));
    } else {
      input = h('input', { type: 'text', value: val(f.key), spellcheck: f.type === 'image' ? 'false' : 'true', oninput: () => set(f.key, input.value) });
      if (f.type === 'image') {
        const preview = h('img', { class: 'thumb', src: val(f.key) || '', alt: '', hidden: !val(f.key) });
        input.addEventListener('input', () => { preview.src = input.value; preview.hidden = !input.value; });
        return h('div', { class: 'field' }, h('label', {}, f.label), preview, h('div', { class: 'url-field' }, input,
          h('button', { class: 'btn small', type: 'button', onclick: async () => {
            const r = await pickAsset({ kind: 'image', dir: 'hero', title: 'Choose a banner image' });
            if (r?.[0]) { input.value = r[0]; preview.src = r[0]; preview.hidden = false; set(f.key, r[0]); }
          } }, icon('image'), ' Choose')));
      }
    }
    return h('div', { class: 'field' }, h('label', {}, f.label), input);
  });
  const hero = info.hero && payload.front[info.hero.key] ? h('div', { class: 'field' }, h('label', {}, 'Banner image'),
    h('button', { class: 'btn small', type: 'button', onclick: async () => {
      const r = await pickAsset({ kind: 'image', dir: '', title: 'Choose a banner image' });
      if (!r?.[0]) return;
      const file = r[0].replace(new RegExp(`^/${info.hero.dir}/`), '');
      await api('data/set', { file: info.hero.file, path: [payload.front[info.hero.key]], value: file });
      toast('Banner changed', 'ok');
      onHeroData();
    } }, icon('image'), ' Choose banner…')) : null;
  host.replaceChildren(
    h('p', { class: 'muted small' }, payload.part ? 'Site parts have no page settings.' : `Address: ${payload.url}`),
    ...(payload.part ? [] : fields), hero);
}
