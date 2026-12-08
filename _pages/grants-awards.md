---
layout: default
title: Grants & Awards
title_zh: 科研项目与荣誉
permalink: /grants-awards/
description: Research grants and awards of Chen Lou.
---
## {% include i18n.html key="grants" %} {#grants}

<ul class="year-list">
{% for g in site.data.grants %}<li><time class="year">{{ g.year }}</time><div><strong>{% include t.html en=g.title zh=g.title_zh %}</strong><p class="record-meta">{% include t.html en=g.role zh=g.role_zh %} · {% include t.html en=g.funder zh=g.funder_zh %}{% if g.years %} · {% if g.years_zh %}{% include t.html en=g.years zh=g.years_zh %}{% else %}{{ g.years }}{% endif %}{% endif %}{% if g.amount %} · {% include t.html en="Amount" zh="金额" %}: {% if g.amount_zh %}{% include t.html en=g.amount zh=g.amount_zh %}{% else %}{{ g.amount }}{% endif %}{% endif %}</p></div></li>
{% endfor %}</ul>

## {% include i18n.html key="awards" %} {#awards}

<ul class="year-list">
{% for a in site.data.awards %}{% if a.kind != "students" %}<li><time class="year">{{ a.year }}</time><div>{% include t.html en=a.text zh=a.text_zh %}</div></li>{% endif %}
{% endfor %}</ul>

### {% include t.html en="Awards won by supervised students" zh="指导学生获得的奖项" %} {#awards-won-by-supervised-students}

<ul class="year-list">
{% for a in site.data.awards %}{% if a.kind == "students" %}<li><time class="year">{{ a.year }}</time><div>{% include t.html en=a.text zh=a.text_zh %}</div></li>{% endif %}
{% endfor %}</ul>
