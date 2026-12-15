// Starter content for new pages, per site profile.
import YAML from 'yaml';

export function pageTemplate(site, { title, titleZh = '', slug }) {
  const tpl = site.profile.newPage || { front: { layout: 'default' }, body: '## {{title}}\n\nWrite your text here.\n' };
  const front = { ...tpl.front, title, permalink: `/${slug}/` };
  if ('title_zh' in tpl.front || titleZh) front.title_zh = titleZh;
  if ('slug' in tpl.front) front.slug = slug;
  const esc = (s) => s.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'));
  const fill = (s) => s.replace(/\{\{title\}\}/g, esc(title)).replace(/\{\{title_zh\}\}/g, esc(titleZh || title));
  return `---\n${YAML.stringify(front, { defaultStringType: 'QUOTE_DOUBLE', defaultKeyType: 'PLAIN', lineWidth: 0 })}---\n\n${fill(tpl.body)}`;
}
