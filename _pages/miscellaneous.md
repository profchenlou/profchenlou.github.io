---
layout: default
title: Leadership and Service
title_zh: 学术领导与服务
permalink: /leadership-and-service/
description: Leadership roles and school and university service of Chen Lou.
---
<section class="page-section" data-edit-list="service_groups">
{% for g in site.data.service %}
<section class="service-group" aria-labelledby="{{ g.title | slugify }}" data-edit-list="service-{{ forloop.index0 }}">
  <h2 id="{{ g.title | slugify }}" data-edit-item="service_groups">{% include t.html en=g.title zh=g.title_zh %}</h2>
  <ul class="service-list">
  {% for i in g.items %}
    <li class="service-list__item" data-edit-item="service-{{ forloop.parentloop.index0 }}">
      <span class="service-list__role">{% if i.url %}<a href="{{ i.url | escape }}" target="_blank" rel="noopener">{% include t.html en=i.text zh=i.text_zh %}</a>{% else %}{% include t.html en=i.text zh=i.text_zh %}{% endif %}</span>
      {% if i.years %}<span class="service-list__years">{% capture yr_en %}{% include year-range.html v=i.years %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=i.years_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}</span>{% endif %}
    </li>
  {% endfor %}
  </ul>
</section>
{% endfor %}
</section>
