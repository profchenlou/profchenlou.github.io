---
layout: default
title: Team
title_zh: 团队
permalink: /team/
description: Ph.D. and Master by Research students supervised by Chen Lou.
---
<section class="page-section">
<h2 id="phd-communication-studies"><span class="t-en" lang="en">Ph.D: Communication Studies</span><span class="t-zh" lang="zh-Hans" hidden>博士生：传播学研究</span></h2>
<ul class="team-list team-list--vertical" data-edit-list="team" data-edit-prefill='{"group":"Ph.D: Communication Studies"}'>
{% assign list = site.data.team | where: "group", "Ph.D: Communication Studies" %}{% for m in list %}
  <li class="team-person team-person--list" data-edit-item="team">
    <span class="team-person__name"><strong>{{ m.name }}</strong></span>
    {% if m.years %}<span class="team-person__years">{% include year-range.html v=m.years %}</span>{% endif %}
    {% if m.placement %}<span class="team-person__placement">{% include t.html en=m.placement zh=m.placement_zh %}</span>{% elsif m.status %}<span class="team-person__placement">{% include t.html en=m.status zh=m.status_zh %}</span>{% endif %}
  </li>
{% endfor %}
</ul>
</section>

<section class="page-section">
<h2 id="master-by-research-communication-studies"><span class="t-en" lang="en">Master by Research: Communication Studies</span><span class="t-zh" lang="zh-Hans" hidden>研究型硕士：传播学研究</span></h2>
<ul class="team-list team-list--vertical" data-edit-list="team" data-edit-prefill='{"group":"Master by Research: Communication Studies"}'>
{% assign list = site.data.team | where: "group", "Master by Research: Communication Studies" %}{% for m in list %}
  <li class="team-person team-person--list" data-edit-item="team">
    <span class="team-person__name"><strong>{{ m.name }}</strong></span>
    {% if m.years %}<span class="team-person__years">{% include year-range.html v=m.years %}</span>{% endif %}
    {% if m.co_supervisor %}<span class="team-person__note">{% include t.html en="Co-supervised" zh="共同指导" %}</span>{% endif %}
    {% if m.placement %}<span class="team-person__placement">{% include t.html en=m.placement zh=m.placement_zh %}</span>{% endif %}
  </li>
{% endfor %}
</ul>
</section>
