---
layout: default
title: Grants & Awards
title_zh: 科研项目与荣誉
permalink: /grants-awards/
description: Research grants and awards of Chen Lou.
---
<section class="page-section">
<h2 id="grants"><span class="t-en" lang="en">Grants</span><span class="t-zh" lang="zh-Hans" hidden>科研项目</span></h2>
<ul class="year-list" data-edit-list="grants">
{% for g in site.data.grants %}<li data-edit-item="grants"><time class="year">{% include year-range.html v=g.year %}</time><div><strong>{% include t.html en=g.title zh=g.title_zh %}</strong><p class="record-meta">{% include t.html en=g.role zh=g.role_zh %} · {% include t.html en=g.funder zh=g.funder_zh %}{% if g.years %} · {% capture yr_en %}{% include year-range.html v=g.years %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=g.years_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}{% endif %}{% if g.amount %} · {% include t.html en="Amount: " zh="金额：" %}{% if g.amount_zh %}{% include t.html en=g.amount zh=g.amount_zh %}{% else %}{{ g.amount }}{% endif %}{% endif %}</p></div></li>
{% endfor %}</ul>
</section>

<section class="page-section">
<h2 id="awards"><span class="t-en" lang="en">Awards</span><span class="t-zh" lang="zh-Hans" hidden>奖项荣誉</span></h2>
<ul class="year-list" data-edit-list="awards" data-edit-prefill='{"kind":"research"}'>
{% for a in site.data.awards %}{% if a.kind != "students" %}<li data-edit-item="awards"><time class="year">{% include year-range.html v=a.year %}</time><div>{% include t.html en=a.text zh=a.text_zh %}</div></li>{% endif %}
{% endfor %}</ul>

<h3 id="awards-won-by-supervised-students"><span class="t-en" lang="en">Awards won by supervised students</span><span class="t-zh" lang="zh-Hans" hidden>指导学生获得的奖项</span></h3>
<ul class="year-list" data-edit-list="awards" data-edit-prefill='{"kind":"students"}'>
{% for a in site.data.awards %}{% if a.kind == "students" %}<li data-edit-item="awards"><time class="year">{% include year-range.html v=a.year %}</time><div>{% include t.html en=a.text zh=a.text_zh %}</div></li>{% endif %}
{% endfor %}</ul>
</section>
