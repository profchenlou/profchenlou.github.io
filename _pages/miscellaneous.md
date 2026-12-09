---
layout: default
title: Miscellaneous
title_zh: 学术服务
permalink: /miscellaneous/
description: Editorial roles, reviewing, committees and memberships of Chen Lou.
---
<section class="page-section" data-edit-list="service_groups">
<p class="service-intro"><span class="t-en" lang="en">Editorial appointments, reviewing, committee work and professional memberships.</span><span class="t-zh" lang="zh-Hans" hidden>编辑任职、同行评审、委员会工作及学术团体会员资格。</span></p>

<nav class="service-index" aria-label="On this page" data-label-zh="本页导航">
  <span class="service-index__label"><span class="t-en" lang="en">On this page</span><span class="t-zh" lang="zh-Hans" hidden>本页导航</span></span>
  <ul>
  {% for g in site.data.service %}
    <li><a href="#{{ g.title | slugify }}">{% include t.html en=g.title zh=g.title_zh %}</a></li>
  {% endfor %}
  </ul>
</nav>
</section>

{% for g in site.data.service %}
<section class="service-group" aria-labelledby="{{ g.title | slugify }}" data-edit-list="service-{{ forloop.index0 }}">
  <h2 id="{{ g.title | slugify }}" data-edit-item="service_groups">{% include t.html en=g.title zh=g.title_zh %}</h2>
  <ul class="service-list">
  {% for i in g.items %}
    <li class="service-list__item" data-edit-item="service-{{ forloop.parentloop.index0 }}">
      <span class="service-list__role">{% if i.url %}<a href="{{ i.url | escape }}" target="_blank" rel="noopener">{% include t.html en=i.text zh=i.text_zh %}</a>{% else %}{% include t.html en=i.text zh=i.text_zh %}{% endif %}</span>
      {% if i.years %}<span class="service-list__years">{% if i.years_zh %}{% include t.html en=i.years zh=i.years_zh %}{% else %}{{ i.years }}{% endif %}</span>{% endif %}
    </li>
  {% endfor %}
  </ul>
</section>
{% endfor %}
