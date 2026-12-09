---
layout: default
title: Engagement
title_zh: 媒体与交流
permalink: /engagement/
description: Media coverage, interviews and talks by Chen Lou.
---
<section class="page-section">
<h2 id="media"><span class="t-en" lang="en">Media coverage</span><span class="t-zh" lang="zh-Hans" hidden>媒体报道</span></h2>
<ul class="media-list" data-edit-list="media">
{% for m in site.data.media %}
{% assign video_id = "" %}
{% if m.url contains "youtube.com/watch?v=" %}
  {% assign video_id = m.url | split: "v=" | last | split: "&" | first %}
{% endif %}
<li class="media-item" data-edit-item="media" id="media-{{ forloop.index }}">
  <div class="media-item__content">
    <p class="media-item__meta">
      {% include t.html en=m.outlet zh=m.outlet_zh %} <span aria-hidden="true">·</span>
      {% assign date_en = m.date | date: "%-d %B %Y" %}
      {% assign date_zh = m.date | date: "%Y年%-m月%-d日" %}
      <time datetime="{{ m.date }}">{% include t.html en=date_en zh=date_zh %}</time>
      {% if m.type contains "video" or video_id != "" %}<span aria-hidden="true"> · </span>{% include t.html en="Video" zh="视频" %}{% endif %}
      {% if m.language == "zh" %}<span aria-hidden="true"> · </span>{% include t.html en="Chinese" zh="中文" %}{% endif %}
    </p>
    <p class="media-item__title">
      {% if m.url %}<a href="{{ m.url | escape }}">{% endif %}{% include t.html en=m.title zh=m.title_zh %}{% if m.url %}</a>{% endif %}
    </p>
    {% if video_id != "" %}{% unless m.url contains "&t=2s" %}{% include media-embed.html media=m embed_id=video_id %}{% endunless %}{% endif %}
  </div>
</li>
{% endfor %}
</ul>
</section>

<section class="page-section">
<h2 id="talks"><span class="t-en" lang="en">Talks</span><span class="t-zh" lang="zh-Hans" hidden>讲座</span></h2>

<h3 id="keynote-speeches"><span class="t-en" lang="en">Keynote speeches</span><span class="t-zh" lang="zh-Hans" hidden>主旨演讲</span></h3>
<ul class="dot-list" data-edit-list="talks" data-edit-prefill='{"kind":"keynote"}'>
{% assign list = site.data.talks | where: "kind", "keynote" %}{% for t in list %}{% assign talk_en = t.text | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}{% assign talk_zh = t.text_zh | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}<li data-edit-item="talks">{% include t.html en=talk_en zh=talk_zh %}</li>
{% endfor %}</ul>

<h3 id="invited-talks"><span class="t-en" lang="en">Invited talks</span><span class="t-zh" lang="zh-Hans" hidden>特邀演讲</span></h3>
<ul class="dot-list" data-edit-list="talks" data-edit-prefill='{"kind":"invited"}'>
{% assign list = site.data.talks | where: "kind", "invited" %}{% for t in list %}{% assign talk_en = t.text | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}{% assign talk_zh = t.text_zh | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}<li data-edit-item="talks">{% include t.html en=talk_en zh=talk_zh %}</li>
{% endfor %}</ul>

<h3 id="panels-and-pre-conferences"><span class="t-en" lang="en">Panels and pre-conferences</span><span class="t-zh" lang="zh-Hans" hidden>专题讨论与会前会议</span></h3>
<ul class="dot-list" data-edit-list="talks" data-edit-prefill='{"kind":"panel"}'>
{% assign list = site.data.talks | where: "kind", "panel" %}{% for t in list %}{% assign talk_en = t.text | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}{% assign talk_zh = t.text_zh | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}<li data-edit-item="talks">{% include t.html en=talk_en zh=talk_zh %}</li>
{% endfor %}</ul>

<h3 id="talks-at-ntu"><span class="t-en" lang="en">Talks at NTU</span><span class="t-zh" lang="zh-Hans" hidden>南洋理工大学讲座</span></h3>
<ul class="dot-list" data-edit-list="talks" data-edit-prefill='{"kind":"internal"}'>
{% assign list = site.data.talks | where: "kind", "internal" %}{% for t in list %}{% assign talk_en = t.text | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}{% assign talk_zh = t.text_zh | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}<li data-edit-item="talks">{% include t.html en=talk_en zh=talk_zh %}</li>
{% endfor %}</ul>
</section>
