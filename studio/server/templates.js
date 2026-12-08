// Starter content for new pages, per site profile.
import YAML from 'yaml';

export function pageTemplate(site, { title, slug }) {
  const tpl = site.profile.newPage || { front: { layout: 'default' }, body: '## {{title}}\n\nWrite your text here.\n' };
  const front = { ...tpl.front, title, permalink: `/${slug}/` };
  if ('slug' in tpl.front) front.slug = slug;
  const fill = (s) => s.replace(/\{\{title\}\}/g, title.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;')));
  return `---\n${YAML.stringify(front, { defaultStringType: 'QUOTE_DOUBLE', defaultKeyType: 'PLAIN', lineWidth: 0 })}---\n\n${fill(tpl.body)}`;
}
