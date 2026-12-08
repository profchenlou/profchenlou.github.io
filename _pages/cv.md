---
layout: default
title: Curriculum Vitae
title_zh: 简历
permalink: /cv/
description: Education, appointments and memberships of Chen Lou.
---
{% if site.data.author.cv_pdf != "" %}<p><a href="{{ site.data.author.cv_pdf | relative_url }}" download>{% include i18n.html key="download_cv" %}</a></p>{% endif %}

## {% include i18n.html key="education" %} {#education}

<div class="cv-list">
{% for e in site.data.cv.education %}<div class="cv-row"><div><strong>{% include t.html en=e.degree zh=e.degree_zh %}</strong>, {% include t.html en=e.institution zh=e.institution_zh %}</div><div class="cv-row__when">{% include t.html en=e.period zh=e.period_zh %}</div></div>
{% endfor %}</div>

## {% include i18n.html key="appointments" %} {#appointments}

<div class="cv-list">
{% for e in site.data.cv.appointments %}<div class="cv-row"><div><strong>{% include t.html en=e.role zh=e.role_zh %}</strong>{% if e.org %}, {% include t.html en=e.org zh=e.org_zh %}{% endif %}</div>{% unless e.period contains "[NOT FOUND]" %}{% if e.period and e.period != "" %}<div class="cv-row__when">{% include t.html en=e.period zh=e.period_zh %}</div>{% endif %}{% endunless %}</div>
{% endfor %}</div>

## {% include i18n.html key="memberships" %} {#memberships}

<div class="cv-list">
{% for m in site.data.cv.memberships %}<div class="cv-row"><div>{% include t.html en=m.body zh=m.body_zh %}</div><div class="cv-row__when">{% include t.html en=m.years zh=m.years_zh %}</div></div>
{% endfor %}</div>

## {% include i18n.html key="honours" %} {#honours}

<ul class="dot-list">
{% for h in site.data.cv.honours %}<li>{% include t.html en=h.en zh=h.zh %}</li>
{% endfor %}</ul>

<p><span class="t-en" lang="en">Research grants and awards are listed on <a href="{{ '/grants-awards/' | relative_url }}">Grants &amp; Awards</a>, publications on <a href="{{ '/research/' | relative_url }}">Research</a>, and editorial and reviewing service on <a href="{{ '/miscellaneous/' | relative_url }}">Miscellaneous</a>.</span><span class="t-zh" lang="zh-Hans" hidden>科研项目与奖项列于<a href="{{ '/grants-awards/' | relative_url }}">科研项目与荣誉</a>，学术成果列于<a href="{{ '/research/' | relative_url }}">研究</a>，编辑与审稿服务列于<a href="{{ '/miscellaneous/' | relative_url }}">学术服务</a>。</span></p>
