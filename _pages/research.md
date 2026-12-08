---
layout: default
title: Research
title_zh: 研究
permalink: /research/
description: Chen Lou’s research on consumer psychology, advertising effects, influencer advertising and AI ethics.
---

## {% include i18n.html key="themes" %} {#themes}

{% include t.html tag="p" en="I study how people process marketing messages and how advertising shapes their attitudes and behaviour. My work draws on consumer psychology, information-processing theory and persuasion research." zh="我研究人们如何处理营销信息，以及广告如何影响他们的态度和行为。我的研究以消费者心理学、信息加工理论和说服研究为基础。" %}

{% include t.html tag="p" en="My current work looks at influencer advertising and AI-enabled advertising, including how trust, transparency, knowledge of persuasive intent and algorithmic bias affect consumers." zh="我目前的研究关注网红广告与人工智能赋能的广告，探讨信任、透明度、说服意图认知以及算法偏见如何影响消费者。" %}

<p class="research-source"><a href="{{ site.data.author.links.first.url }}">{% include t.html en="Research profile at NTU" zh="南洋理工大学学术主页" %}</a></p>

{%- assign all_publication_types = "journal,chapter,editorial,conference,thesis" | split: "," -%}
{%- capture publication_type_list -%}{%- for category in all_publication_types -%}{%- assign category_items = site.data.publications | where: "type", category -%}{%- if category_items.size > 0 -%}{{ category }},{%- endif -%}{%- endfor -%}{%- endcapture -%}
{%- assign publication_types = publication_type_list | split: "," | compact -%}
<h2 id="publications">{% include i18n.html key="publications" %}</h2>

<div class="pub-tools" role="search">
  <label class="pub-filter" for="pubFilter">
    {% include icon.html name="search" %}
    <span class="visually-hidden">{% include t.html en="Filter publications" zh="筛选学术成果" %}</span>
    <input id="pubFilter" type="search" placeholder="Filter by title, author, venue or year" data-placeholder-zh="按标题、作者、刊物或年份筛选">
  </label>
  <div class="pub-tabs" role="group" aria-label="Publication type" data-label-zh="学术成果类别">
    <button type="button" data-type="all" aria-pressed="true">{% include i18n.html key="all" %}</button>
    {% for category in publication_types %}<button type="button" data-type="{{ category }}" aria-pressed="false">{% include i18n.html key=category %}</button>{% endfor %}
  </div>
  <p class="pub-count" role="status" aria-live="polite"></p>
</div>

{% for category in publication_types %}
{% assign items = site.data.publications | where: "type", category %}
{% if items.size > 0 %}
<section class="pub-section" id="publications-{{ category }}" data-type="{{ category }}" lang="en">
  <h3>{% include i18n.html key=category %}</h3>
  {% include pub-list.html type=category %}
</section>
{% endif %}
{% endfor %}
