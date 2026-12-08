---
layout: default
title: Miscellaneous
title_zh: 学术服务
permalink: /miscellaneous/
description: Editorial roles, reviewing, committees and memberships of Chen Lou.
---
<p class="service-intro">{% include t.html en="Editorial appointments, reviewing, committee work and professional memberships." zh="编辑任职、同行评审、委员会工作及学术团体会员资格。" %}</p>

<nav class="service-index" aria-label="On this page" data-label-zh="本页导航">
  <span class="service-index__label">{% include t.html en="On this page" zh="本页导航" %}</span>
  <ul>
  {% for g in site.data.service %}
    {% capture heading_zh %}{{ g.title_zh | default: g.title }}{% endcapture %}
    <li><a href="#{{ g.title | slugify }}">{% include t.html en=g.title zh=heading_zh %}</a></li>
  {% endfor %}
  </ul>
</nav>

{% for g in site.data.service %}
{% capture heading_zh %}{{ g.title_zh | default: g.title }}{% endcapture %}
<section class="service-group" aria-labelledby="{{ g.title | slugify }}">
  <h2 id="{{ g.title | slugify }}">{% include t.html en=g.title zh=heading_zh %}</h2>
  <ul class="service-list">
  {% for i in g.items %}
    <li class="service-list__item">
      <span class="service-list__role">{% if i.url %}<a href="{{ i.url | escape }}" target="_blank" rel="noopener">{% include t.html en=i.text zh=i.text_zh %}</a>{% else %}{% include t.html en=i.text zh=i.text_zh %}{% endif %}</span>
      {% if i.years %}<span class="service-list__years">{% if i.years_zh %}{% include t.html en=i.years zh=i.years_zh %}{% else %}{{ i.years }}{% endif %}</span>{% endif %}
    </li>
  {% endfor %}
  </ul>
</section>
{% endfor %}
