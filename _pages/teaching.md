---
layout: default
title: Teaching
title_zh: 教学
permalink: /teaching/
description: Courses taught and student supervision by Chen Lou.
---
## {% include i18n.html key="courses" %} {#courses}

{% assign institutions = site.data.courses | group_by: "institution" %}
{% for institution in institutions %}
{% if institution.name == "NTU" %}
<h3>{% include t.html en="Nanyang Technological University" zh="南洋理工大学" %}</h3>
{% elsif institution.name == "MSU" %}
<h3>{% include t.html en="Michigan State University" zh="密歇根州立大学" %}</h3>
{% elsif institution.name != "" %}
<h3>{{ institution.name | escape }}</h3>
{% endif %}
<ul class="course-list">
{% for c in institution.items %}<li>{% if c.code %}<span class="course-code">{{ c.code | escape }}</span>{% endif %}{% include t.html en=c.title zh=c.title_zh %}</li>
{% endfor %}</ul>
{% endfor %}

## {% include i18n.html key="supervision" %} {#supervision}

<p>{% include t.html en="I have supervised five PhD students and four master’s students, alongside final-year and URECA research projects." zh="我曾指导五名博士生和四名硕士生，也指导过毕业项目及本科生研究项目（URECA）。" %}</p>

<p><a href="{{ '/team/' | relative_url }}">{% include t.html en="Graduated students" zh="已毕业学生" %}</a> · <a href="{{ '/grants-awards/#awards-won-by-supervised-students' | relative_url }}">{% include t.html en="Student awards" zh="学生获奖情况" %}</a></p>
