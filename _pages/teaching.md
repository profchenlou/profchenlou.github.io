---
layout: default
title: Teaching
title_zh: 教学
permalink: /teaching/
description: Courses taught by Chen Lou.
---
<section class="page-section">
<h2 id="courses"><span class="t-en" lang="en">Courses</span><span class="t-zh" lang="zh-Hans" hidden>课程</span></h2>

<h3><span class="t-en" lang="en">Nanyang Technological University</span><span class="t-zh" lang="zh-Hans" hidden>南洋理工大学</span></h3>
<ul class="course-list" data-edit-list="courses" data-edit-prefill='{"institution":"NTU"}'>
{% assign list = site.data.courses | where: "institution", "NTU" %}{% for c in list %}<li data-edit-item="courses">{% if c.code %}<span class="course-code">{{ c.code | escape }}</span>{% endif %}{% include t.html en=c.title zh=c.title_zh %}</li>
{% endfor %}</ul>

<h3><span class="t-en" lang="en">Michigan State University</span><span class="t-zh" lang="zh-Hans" hidden>密歇根州立大学</span></h3>
<ul class="course-list" data-edit-list="courses" data-edit-prefill='{"institution":"MSU"}'>
{% assign list = site.data.courses | where: "institution", "MSU" %}{% for c in list %}<li data-edit-item="courses">{% if c.code %}<span class="course-code">{{ c.code | escape }}</span>{% endif %}{% include t.html en=c.title zh=c.title_zh %}</li>
{% endfor %}</ul>
</section>
