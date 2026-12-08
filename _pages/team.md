---
layout: default
title: Team
title_zh: 团队
permalink: /team/
description: Students supervised by Chen Lou.
---
{% assign groups = site.data.team | group_by: "group" %}
{% for g in groups %}
{% if g.name == "Ph.D." %}
## {% include t.html en="Ph.D." zh="博士生" %} {#phd}
{% elsif g.name == "M.A. (Master of Communication Studies)" %}
## {% include t.html en="M.A. (Master of Communication Studies)" zh="传播学硕士生" %} {#ma-master-of-communication-studies}
{% else %}
## {{ g.name }}
{% endif %}

<ul class="team-list">
{% for m in g.items %}
  <li class="team-person">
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
{% endfor %}
