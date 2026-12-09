---
layout: default
title: Research
title_zh: 研究
permalink: /research/
description: Chen Lou’s research on consumer psychology, advertising effects, influencer advertising and AI ethics.
---
<section class="page-section">
<h2 id="themes"><span class="t-en" lang="en">Research themes</span><span class="t-zh" lang="zh-Hans" hidden>研究方向</span></h2>
<p><span class="t-en" lang="en">I study how people process marketing messages and how advertising shapes their attitudes and behaviour. My work draws on consumer psychology, information-processing theory and persuasion research.</span><span class="t-zh" lang="zh-Hans" hidden>我研究人们如何处理营销信息，以及广告如何影响他们的态度和行为。我的研究以消费者心理学、信息加工理论和说服研究为基础。</span></p>
<p><span class="t-en" lang="en">My current work looks at influencer advertising and AI-enabled advertising, including how trust, transparency, knowledge of persuasive intent and algorithmic bias affect consumers.</span><span class="t-zh" lang="zh-Hans" hidden>我目前的研究关注网红广告与人工智能赋能的广告，探讨信任、透明度、说服意图认知以及算法偏见如何影响消费者。</span></p>
<p class="research-source"><a href="https://dr.ntu.edu.sg/entities/person/Chen-Lou"><span class="t-en" lang="en">Research profile at NTU</span><span class="t-zh" lang="zh-Hans" hidden>南洋理工大学学术主页</span></a></p>
</section>

<section class="page-section">
<h2 id="publications"><span class="t-en" lang="en">Publications</span><span class="t-zh" lang="zh-Hans" hidden>学术成果</span></h2>
<div class="pub-tools" role="search">
  <label class="pub-filter" for="pubFilter">
    {% include icon.html name="search" %}
    <span class="visually-hidden"><span class="t-en" lang="en">Filter publications</span><span class="t-zh" lang="zh-Hans" hidden>筛选学术成果</span></span>
    <input id="pubFilter" type="search" placeholder="Filter by title, author, venue or year" data-placeholder-zh="按标题、作者、刊物或年份筛选">
  </label>
  <div class="pub-tabs" role="group" aria-label="Publication type" data-label-zh="学术成果类别">
    <button type="button" data-type="all" aria-pressed="true"><span class="t-en" lang="en">All</span><span class="t-zh" lang="zh-Hans" hidden>全部</span></button>
    <button type="button" data-type="journal" aria-pressed="false"><span class="t-en" lang="en">Journal articles</span><span class="t-zh" lang="zh-Hans" hidden>期刊论文</span></button>
    <button type="button" data-type="chapter" aria-pressed="false"><span class="t-en" lang="en">Book chapters</span><span class="t-zh" lang="zh-Hans" hidden>著作章节</span></button>
  </div>
  <div class="pub-topic-filter" role="group" aria-label="Research topic" data-label-zh="研究主题">
    <button type="button" data-topic="all" aria-pressed="true"><span class="t-en" lang="en">All topics</span><span class="t-zh" lang="zh-Hans" hidden>全部主题</span></button>
    {% for topic in site.data.topics %}<button type="button" data-topic="{{ topic.id }}" aria-pressed="false">{% include t.html en=topic.title zh=topic.title_zh %}</button>{% endfor %}
  </div>
  <p class="pub-count" role="status" aria-live="polite"></p>
</div>

<section class="pub-section" data-edit-list="publications" data-edit-prefill='{"type":"journal"}' id="publications-journal" data-type="journal" lang="en">
  <h3><span class="t-en" lang="en">Journal articles</span><span class="t-zh" lang="zh-Hans" hidden>期刊论文</span></h3>
  {% include pub-list.html type="journal" %}
</section>

<section class="pub-section" data-edit-list="publications" data-edit-prefill='{"type":"chapter"}' id="publications-chapter" data-type="chapter" lang="en">
  <h3><span class="t-en" lang="en">Book chapters</span><span class="t-zh" lang="zh-Hans" hidden>著作章节</span></h3>
  {% include pub-list.html type="chapter" %}
</section>


</section>
