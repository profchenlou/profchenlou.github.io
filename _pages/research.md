---
layout: default
title: Research
title_zh: 研究
permalink: /research/
description: Chen Lou’s research on consumer psychology, advertising effects, influencer advertising and AI ethics.
---
<section class="page-section">
<h2 id="record"><span class="t-en" lang="en">Research record</span><span class="t-zh" lang="zh-Hans" hidden>研究记录</span></h2>
<div class="research-record">
  <div class="research-record__card">
    <strong class="research-record__value">14975</strong>
    <span class="research-record__label"><span class="t-en" lang="en">Citations</span><span class="t-zh" lang="zh-Hans" hidden>引用次数</span></span>
  </div>
  <div class="research-record__card">
    <strong class="research-record__value">33</strong>
    <span class="research-record__label"><span class="t-en" lang="en">h-index</span><span class="t-zh" lang="zh-Hans" hidden>h 指数</span></span>
  </div>
  <div class="research-record__card">
    <strong class="research-record__value"><span class="t-en" lang="en">Top 2%</span><span class="t-zh" lang="zh-Hans" hidden>前 2%</span></strong>
    <span class="research-record__label"><span class="t-en" lang="en">Stanford/Elsevier Scientists</span><span class="t-zh" lang="zh-Hans" hidden>斯坦福/爱思唯尔全球顶尖科学家</span></span>
  </div>
  <div class="research-record__card">
    <strong class="research-record__value"><span class="t-en" lang="en">Ranked #1</span><span class="t-zh" lang="zh-Hans" hidden>全球排名第一</span></strong>
    <span class="research-record__label"><span class="t-en" lang="en">Highly Ranked Scholars in Advertisement, ScholarGPS</span><span class="t-zh" lang="zh-Hans" hidden>ScholarGPS 广告学高排名学者</span></span>
  </div>
</div>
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
