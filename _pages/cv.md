---
layout: default
title: Curriculum Vitae
title_zh: 简历
permalink: /cv/
description: Education, appointments and memberships of Chen Lou.
---
{% if site.data.author.cv_pdf != "" %}<p><a href="{{ site.data.author.cv_pdf | relative_url }}" download>{% include i18n.html key="download_cv" %}</a></p>{% endif %}

<section class="page-section">
<h2 id="education"><span class="t-en" lang="en">Education</span><span class="t-zh" lang="zh-Hans" hidden>教育背景</span></h2>
<div class="cv-list" data-edit-list="cv_education">
{% for e in site.data.cv.education %}<div class="cv-row" data-edit-item="cv_education"><div><strong>{% include t.html en=e.degree zh=e.degree_zh %}</strong>, {% include t.html en=e.institution zh=e.institution_zh %}</div><div class="cv-row__when">{% include t.html en=e.period zh=e.period_zh %}</div></div>
{% endfor %}</div>
</section>

<section class="page-section">
<h2 id="appointments"><span class="t-en" lang="en">Appointments</span><span class="t-zh" lang="zh-Hans" hidden>任职经历</span></h2>
<div class="cv-list" data-edit-list="cv_appointments">
{% for e in site.data.cv.appointments %}<div class="cv-row" data-edit-item="cv_appointments"><div><strong>{% include t.html en=e.role zh=e.role_zh %}</strong>{% if e.org %}, {% include t.html en=e.org zh=e.org_zh %}{% endif %}</div>{% if e.period and e.period != "" %}<div class="cv-row__when">{% include t.html en=e.period zh=e.period_zh %}</div>{% endif %}</div>
{% endfor %}</div>
</section>

<section class="page-section">
<h2 id="memberships"><span class="t-en" lang="en">Memberships</span><span class="t-zh" lang="zh-Hans" hidden>专业学会会员资格</span></h2>
<div class="cv-list" data-edit-list="cv_memberships">
{% for m in site.data.cv.memberships %}<div class="cv-row" data-edit-item="cv_memberships"><div>{% include t.html en=m.body zh=m.body_zh %}</div><div class="cv-row__when">{% include t.html en=m.years zh=m.years_zh %}</div></div>
{% endfor %}</div>
</section>

<section class="page-section">
<h2 id="honours"><span class="t-en" lang="en">Student honours</span><span class="t-zh" lang="zh-Hans" hidden>学生时期荣誉</span></h2>
<ul class="dot-list" data-edit-list="cv_honours">
{% for h in site.data.cv.honours %}<li data-edit-item="cv_honours">{% include t.html en=h.en zh=h.zh %}</li>
{% endfor %}</ul>
</section>

<section class="page-section">
<p><span class="t-en" lang="en">Research grants and awards are listed on <a href="/grants-awards/">Grants &amp; Awards</a>, publications on <a href="/research/">Research</a>, and editorial and reviewing service on <a href="/miscellaneous/">Miscellaneous</a>.</span><span class="t-zh" lang="zh-Hans" hidden>科研项目与奖项列于<a href="/grants-awards/">科研项目与荣誉</a>，学术成果列于<a href="/research/">研究</a>，编辑与审稿服务列于<a href="/miscellaneous/">学术服务</a>。</span></p>
</section>
