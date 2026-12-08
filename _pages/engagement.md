---
layout: default
title: Engagement
title_zh: 媒体与交流
permalink: /engagement/
description: Media coverage, interviews and talks by Chen Lou.
---
## {% include i18n.html key="media" %} {#media}

<ul class="media-list">
{% for m in site.data.media %}
{% assign video_id = "" %}
{% if m.url contains "youtube.com/watch?v=" %}
  {% assign video_id = m.url | split: "v=" | last | split: "&" | first %}
{% endif %}
<li class="media-item" id="media-{{ forloop.index }}">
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

## {% include i18n.html key="talks" %} {#talks}

{% assign kinds = "keynote,invited,panel,internal" | split: "," %}
{% assign names = "Keynote speeches,Invited talks,Panels and pre-conferences,Talks at NTU" | split: "," %}
{% assign names_zh = "主旨演讲,特邀演讲,专题讨论与会前会议,南洋理工大学讲座" | split: "," %}
{% for k in kinds %}{% assign list = site.data.talks | where: "kind", k %}{% assign category_en = names[forloop.index0] %}{% assign category_zh = names_zh[forloop.index0] %}{% if list.size > 0 %}
### {% include t.html en=category_en zh=category_zh %} {#{{ category_en | slugify }}}

<ul class="dot-list">
{% for t in list %}{% assign talk_en = t.text | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}{% assign talk_zh = t.text_zh | escape | replace: "Lou, C.", "<strong>Lou, C.</strong>" %}<li>{% include t.html en=talk_en zh=talk_zh %}</li>
{% endfor %}</ul>
{% endif %}{% endfor %}
