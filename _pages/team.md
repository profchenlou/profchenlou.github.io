---
layout: default
title: Team
title_zh: 团队
permalink: /team/
description: Students supervised by Chen Lou.
---
<section class="page-section">
<h2 id="phd"><span class="t-en" lang="en">Ph.D.</span><span class="t-zh" lang="zh-Hans" hidden>博士生</span></h2>
<ul class="team-list" data-edit-list="team" data-edit-prefill='{"group":"Ph.D."}'>
{% assign list = site.data.team | where: "group", "Ph.D." %}{% for m in list %}
  <li class="team-person" data-edit-item="team">
    {% if m.image %}<img class="team-person__image" src="{{ m.image | relative_url }}" alt="{{ m.name | escape }}" width="234" height="230" decoding="async">{% endif %}
    <div class="team-person__details">
      <span class="team-person__name"><strong>{{ m.name }}</strong></span>
      {% if m.co_supervisor %}<span class="team-person__note">{% include t.html en="Co-supervised" zh="共同指导" %}</span>{% endif %}
      {% if m.years %}<span class="team-person__years">{{ m.years }}</span>{% endif %}
      {% if m.thesis %}<span class="team-person__thesis">{{ m.thesis }}</span>{% endif %}
      {% if m.placement %}<span class="team-person__placement">{{ m.placement }}</span>{% endif %}
    </div>
  </li>
{% endfor %}
</ul>
</section>

<section class="page-section">
<h2 id="ma-master-of-communication-studies"><span class="t-en" lang="en">M.A. (Master of Communication Studies)</span><span class="t-zh" lang="zh-Hans" hidden>传播学硕士生</span></h2>
<ul class="team-list" data-edit-list="team" data-edit-prefill='{"group":"M.A. (Master of Communication Studies)"}'>
{% assign list = site.data.team | where: "group", "M.A. (Master of Communication Studies)" %}{% for m in list %}
  <li class="team-person" data-edit-item="team">
    {% if m.image %}<img class="team-person__image" src="{{ m.image | relative_url }}" alt="{{ m.name | escape }}" width="234" height="230" decoding="async">{% endif %}
    <div class="team-person__details">
      <span class="team-person__name"><strong>{{ m.name }}</strong></span>
      {% if m.co_supervisor %}<span class="team-person__note">{% include t.html en="Co-supervised" zh="共同指导" %}</span>{% endif %}
      {% if m.years %}<span class="team-person__years">{{ m.years }}</span>{% endif %}
      {% if m.thesis %}<span class="team-person__thesis">{{ m.thesis }}</span>{% endif %}
      {% if m.placement %}<span class="team-person__placement">{{ m.placement }}</span>{% endif %}
    </div>
  </li>
{% endfor %}
</ul>
</section>
