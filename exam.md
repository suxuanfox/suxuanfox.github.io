---
layout: page
title: 备考
permalink: /exam/
body_class: page
exam_styles: true
description: 君子终日乾乾夕惕若厉无咎
---

<div class="exam-intro">
  <p>五本教材，一本习题集。点击书名阅读，展开目录可直达章节。</p>
</div>

<div class="exam-books">
{% for book in site.data.exam_books %}
  {% assign book_path = '/exam/' | append: book.id | append: '/' %}
  <section class="exam-book" aria-labelledby="book-{{ book.id }}">
    <div class="exam-book-heading">
      <div>
        <h2 class="exam-book-title" id="book-{{ book.id }}"><a href="{{ book_path | relative_url }}">{{ book.title | escape }}</a></h2>
        <p class="exam-book-meta">{{ book.author | escape }} · {% if book.kind == 'exercise' %}习题集{% else %}教材{% endif %} · {{ book.pages }} 页</p>
        <p class="exam-book-meta">{{ book.subtitle | escape }}</p>
      </div>
      <a href="{{ book_path | relative_url }}" class="exam-book-read" aria-label="阅读{{ book.title | escape }}">阅读</a>
    </div>
    <details class="exam-book-toc">
      <summary>{{ book.title | escape }} · 目录</summary>
      <nav aria-label="{{ book.title | escape }}的目录">
        {% include exam-toc.html entries=book.toc base=book_path %}
      </nav>
    </details>
  </section>
{% endfor %}
</div>
