// Turn whatever the user pastes (a YouTube/LinkedIn/Vimeo link, or full <iframe> embed code) into an embed.
const YT = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;

function seconds(t) {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return +t;
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
}

export function embedKind(src = '') {
  if (/youtube(-nocookie)?\.com|youtu\.be/.test(src)) return { kind: 'youtube', label: 'YouTube video' };
  if (/linkedin\.com/.test(src)) return { kind: 'linkedin', label: 'LinkedIn post' };
  if (/vimeo\.com/.test(src)) return { kind: 'vimeo', label: 'Vimeo video' };
  if (/google\.[a-z.]+\/maps/.test(src)) return { kind: 'map', label: 'Map' };
  return { kind: 'iframe', label: 'Embedded page' };
}

/** @returns {{src:string, height?:string, title:string, kind:string, warning?:string} | {error:string}} */
export function parseEmbed(input) {
  let text = String(input || '').trim();
  let height;
  let title = '';
  const tag = /<iframe\b[^>]*>/i.exec(text);
  if (tag) {
    const attr = (n) => (new RegExp(`\\s${n}\\s*=\\s*(["'])(.*?)\\1`, 'i').exec(tag[0]) || [])[2];
    text = (attr('src') || '').replace(/&amp;/g, '&');
    height = attr('height');
    title = attr('title') || '';
  }
  let url;
  try { url = new URL(text); } catch { return { error: 'Paste a link (starting with https://) or the embed code.' }; }
  if (url.protocol !== 'https:') return { error: 'Only https:// addresses can be embedded.' };

  const yt = YT.exec(text);
  if (yt) {
    const start = seconds(url.searchParams.get('t') || url.searchParams.get('start'));
    return { kind: 'youtube', src: `https://www.youtube.com/embed/${yt[1]}${start ? `?start=${start}` : ''}`, title: title || 'YouTube video' };
  }
  if (/(^|\.)linkedin\.com$/.test(url.hostname)) {
    let urn = /urn:li:(share|ugcPost|activity):(\d+)/.exec(decodeURIComponent(text));
    if (!urn) { const m = /-(ugcPost|activity|share)-(\d{10,})/.exec(url.pathname); if (m) urn = [m[0], m[1], m[2]]; }
    if (!urn) return { error: 'That LinkedIn link has no post id. On LinkedIn, open the post\'s ··· menu, choose "Embed this post" and paste the code here.' };
    return {
      kind: 'linkedin', src: `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`, height: height || '600', title: title || 'LinkedIn post',
      warning: tag ? undefined : 'If the post shows as blank, use LinkedIn\'s "Embed this post" code instead of the link.',
    };
  }
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(text);
  if (vimeo) return { kind: 'vimeo', src: `https://player.vimeo.com/video/${vimeo[1]}`, title: title || 'Vimeo video' };
  return { ...embedKind(text), src: url.href, height: height || '500', title: title || 'Embedded content', warning: 'Some websites refuse to be shown inside other pages; check Preview.' };
}

export function embedHtml(e) {
  const common = `src="${e.src.replace(/"/g, '&quot;')}" title="${(e.title || '').replace(/"/g, '&quot;')}" loading="lazy"`;
  if (e.kind === 'youtube' || e.kind === 'vimeo') {
    return `<iframe ${common} style="width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 12px;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  }
  if (e.kind === 'linkedin') return `<iframe ${common} height="${e.height || 600}" style="width: 100%; max-width: 504px; border: 0;" allowfullscreen></iframe>`;
  return `<iframe ${common} height="${e.height || 500}" style="width: 100%; border: 0;"></iframe>`;
}
