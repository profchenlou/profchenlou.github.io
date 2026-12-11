---
layout: default
title: Curriculum Vitae
title_zh: 简历
permalink: /cv/
description: Education, appointments and editorial roles of Chen Lou.
---
{% if site.data.author.cv_pdf != "" %}<p><a href="{{ site.data.author.cv_pdf | relative_url }}" download>{% include i18n.html key="download_cv" %}</a></p>{% endif %}

<section class="page-section">
<h2 id="education"><span class="t-en" lang="en">Education</span><span class="t-zh" lang="zh-Hans" hidden>教育背景</span></h2>
<div class="cv-list" data-edit-list="cv_education">
{% for e in site.data.cv.education %}<div class="cv-row" data-edit-item="cv_education"><div class="cv-row__main"><strong>{% include t.html en=e.degree zh=e.degree_zh %}</strong><span class="t-en" lang="en">, </span><span class="t-zh" lang="zh-Hans" hidden>，</span>{% include t.html en=e.institution zh=e.institution_zh %}</div><div class="cv-row__when">{% capture yr_en %}{% include year-range.html v=e.period %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=e.period_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}</div></div>
{% endfor %}</div>
</section>

<section class="page-section">
<h2 id="appointments"><span class="t-en" lang="en">Appointments</span><span class="t-zh" lang="zh-Hans" hidden>任职经历</span></h2>
<div class="cv-list" data-edit-list="cv_appointments">
{% for e in site.data.cv.appointments %}<div class="cv-row" data-edit-item="cv_appointments"><div class="cv-row__main"><div class="cv-row__title"><strong>{% include t.html en=e.role zh=e.role_zh %}</strong>{% if e.org and e.org != "" %}<span class="t-en" lang="en">, </span><span class="t-zh" lang="zh-Hans" hidden>，</span>{% include t.html en=e.org zh=e.org_zh %}{% endif %}</div>{% if e.description %}<p class="cv-row__desc">{% include t.html en=e.description zh=e.description_zh %}</p>{% endif %}</div>{% if e.period and e.period != "" %}<div class="cv-row__when">{% capture yr_en %}{% include year-range.html v=e.period %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=e.period_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}</div>{% endif %}</div>
{% endfor %}</div>
</section>

<section class="page-section">
<h2 id="editorial-roles"><span class="t-en" lang="en">Editorial roles</span><span class="t-zh" lang="zh-Hans" hidden>学术期刊编辑职务</span></h2>
<div class="cv-list" data-edit-list="cv_editorial">
{% for e in site.data.cv.editorial_roles %}<div class="cv-row" data-edit-item="cv_editorial"><div class="cv-row__main"><div class="cv-row__title">{% if e.url %}<a href="{{ e.url | escape }}" target="_blank" rel="noopener"><strong>{% include t.html en=e.role zh=e.role_zh %}</strong></a>{% else %}<strong>{% include t.html en=e.role zh=e.role_zh %}</strong>{% endif %}</div>{% if e.description %}<p class="cv-row__desc">{% include t.html en=e.description zh=e.description_zh %}</p>{% endif %}</div>{% if e.period and e.period != "" %}<div class="cv-row__when">{% capture yr_en %}{% include year-range.html v=e.period %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=e.period_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}</div>{% endif %}</div>
{% endfor %}</div>

<h3><span class="t-en" lang="en">Special issue guest editor</span><span class="t-zh" lang="zh-Hans" hidden>特刊客座编辑</span></h3>
<div class="cv-list" data-edit-list="cv_special_issues">
{% for s in site.data.cv.special_issues %}<div class="cv-row" data-edit-item="cv_special_issues"><div class="cv-row__main"><div class="cv-row__title">{% if s.url %}<a href="{{ s.url | escape }}" target="_blank" rel="noopener"><strong>{% include t.html en=s.title zh=s.title_zh %}</strong></a>{% else %}<strong>{% include t.html en=s.title zh=s.title_zh %}</strong>{% endif %}</div><div class="cv-row__meta"><span class="cv-row__venue">{{ s.venue }}</span> · <span>{{ s.editors }}</span></div>{% if s.description %}<p class="cv-row__desc">{% include t.html en=s.description zh=s.description_zh %}</p>{% endif %}</div>{% if s.period and s.period != "" %}<div class="cv-row__when">{% capture yr_en %}{% include year-range.html v=s.period %}{% endcapture %}{% capture yr_zh %}{% include year-range.html v=s.period_zh full=true %}{% endcapture %}{% include t.html en=yr_en zh=yr_zh %}</div>{% endif %}</div>
{% endfor %}</div>
</section>
