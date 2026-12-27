---
layout: default
title: Teaching
permalink: /teaching/
description: Interactive teaching tools and courses by Christoph Kronenberg in public economics, taxation and health economics at the University of Duisburg-Essen, with earlier courses at the University of York.
---

<nav class="toc" aria-label="Sections">
  <a href="#university-of-duisburg-essen">Courses</a>
  <a href="#tools">Teaching tools</a>
  <a href="#student-evaluations">Evaluations</a>
</nav>

I teach economics as a tool for answering policy questions. Students should leave my courses able to reason about a tax, a regulation or a social insurance rule with economic theory, and then confront that reasoning with data. I teach theory and evidence together and treat causal inference as a skill every student can learn, whatever their mathematical background. In lectures I use peer instruction: students answer a conceptual question, discuss it in pairs and answer again, which shows me misconceptions while there is still time to address them. Students get low-stakes feedback on problem sets before any graded exam. Many students at the University of Duisburg-Essen are the first in their family to attend university, so I draw on examples from their own region and lives, and I show the researchers behind the papers we discuss, because role models shape who chooses to study economics. I teach in German at bachelor's level and mostly in English at master's level.

## Interactive teaching tools {#tools}

Small simulations that let students change a model's assumptions and see the result straight away, and a math refresher with practice and feedback. Each tool runs in the browser and needs no installation.

The tools are work in progress. If you spot an error or something is unclear, please let me know by [email](mailto:christoph.kronenberg@uni-due.de).

Feel free to use the tools in your own teaching. You may also adapt and share them if you credit me and keep the same license, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/){:rel="license"}.

<ul class="tool-cards">
{% for tool in site.data.tools %}
<li class="tool-card">
<a href="{{ tool.url | relative_url }}" tabindex="-1" aria-hidden="true"><img src="{{ tool.image | relative_url }}" alt="" width="640" height="360" loading="lazy"></a>
<div class="tool-card-body">
<p class="tool-level"><span class="visually-hidden">Level: </span>{{ tool.level }}</p>
<h3><a href="{{ tool.url | relative_url }}">{{ tool.title }}</a></h3>
<p>{{ tool.description }}</p>
<p class="meta">Courses: {% for course in tool.courses %}{% if course.lang %}<span lang="{{ course.lang }}">{{ course.name }}</span>{% else %}{{ course.name }}{% endif %}{% unless forloop.last %}, {% endunless %}{% endfor %} · {{ tool.languages }}</p>
</div>
</li>
{% endfor %}
</ul>

{% if site.task_log_url != "" and site.task_log_url %}
<p class="meta">Anonymous statistics are saved to improve the exercises. I store no IP addresses or identifiers.</p>
{% endif %}

## University of Duisburg-Essen

<ul class="papers">
<li><span class="title" lang="de">Finanzwissenschaftliche Steuerlehre</span> (Public Economics: Taxation)<br><span class="meta">Lecturer, 2026&ndash;present · Bachelor&rsquo;s level, taught in German</span></li>
<li><span class="title" lang="de">Fachseminar Finanzwissenschaft</span> (Seminar in Public Economics)<br><span class="meta">Lecturer, 2026&ndash;present · Bachelor&rsquo;s level, taught in German</span></li>
<li><span class="title">Social Security and Taxation I &amp; II</span> (Public Economics)<br><span class="meta">Lecturer, 2025&ndash;present · Master&rsquo;s level, taught in English</span></li>
<li><span class="title" lang="de">Einführung in die Gesundheitsökonomik - Theorie und Politik</span> (Introduction to Health Economics: Theory and Policy)<br><span class="meta">Lecturer, 2017&ndash;present · Bachelor&rsquo;s level, taught in German</span></li>
<li><span class="title">Bachelor and Master theses</span><br><span class="meta">Supervisor, 2017&ndash;present</span></li>
</ul>

## Student evaluations

<p>Overall course rating in the university's standard course evaluation, on a scale from 1 (very good) to 5 (very poor).</p>

<div class="table-wrap">
<table class="evals">
  <thead>
    <tr><th scope="col">Course</th><th scope="col">Term</th><th scope="col">Mean rating</th></tr>
  </thead>
  <tbody>
    <tr><td>Social Security and Taxation II</td><td>Summer 2026</td><td>1.42</td></tr>
    <tr><td>Social Security and Taxation I</td><td>Winter 2025/26</td><td>1.60</td></tr>
    <tr><td><span lang="de">Einführung in die Gesundheitsökonomik - Theorie und Politik</span> (Introduction to Health Economics: Theory and Policy)</td><td>Winter 2025/26</td><td>1.63</td></tr>
    <tr><td><span lang="de">Einführung in die Gesundheitsökonomik - Theorie und Politik</span> (Introduction to Health Economics: Theory and Policy)</td><td>Winter 2021/22</td><td>2.57</td></tr>
    <tr><td><span lang="de">Einführung in die Gesundheitsökonomik - Theorie und Politik</span> (Introduction to Health Economics: Theory and Policy)</td><td>Winter 2020/21</td><td>2.16</td></tr>
  </tbody>
</table>
</div>

## University of York

<ul class="papers">
<li><span class="title">Economics of Health Care Systems</span>, distance-learning MSc in Economic Evaluation for Health Technology Assessment<br><span class="meta">Module tutor, 2015 · Master&rsquo;s level, taught in English</span></li>
<li><span class="title">Analysing Patient-Level Data Using Hospital Episode Statistics</span>, Centre for Health Economics short course<br><span class="meta">Teaching assistant, 2013&ndash;2016 · Non-degree short course, taught in English</span></li>
</ul>
