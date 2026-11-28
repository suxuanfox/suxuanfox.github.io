# <font face='kaiti'>苏绚</font>
这个网站主要用于承载一些学习笔记和其它杂项，之后可能会逐步完善。

## 备考书目

`/exam/` 收录五本教材和一本习题集，每本书有独立阅读页和可折叠的多级目录。

- `files/exam/`：未经转换的原始 PDF，交给浏览器原生阅读器显示。
- `_data/exam_books.json`：书目和从 PDF 书签提取的目录；`page` 是从 1 开始的 PDF 实际页号，`label` 是书内印刷页码。
- `exam/<book-id>/index.md`：各书的页面入口。
- `_layouts/book.html`、`_includes/exam-toc.html`：阅读页与递归目录模板。
- `assets/css/exam.css`、`assets/js/exam-reader.js`：备考页面样式和章节定位。

更新 PDF 后，应同步更新其页数、书签目标和文件校验值；不要把印刷页码直接当作 PDF 实际页号。章节链接使用 `/exam/<book-id>/#page=N`，可直接收藏或分享。原 `/ques/` 地址自动跳转至 `/exam/`。

网站继续通过 GitHub Pages 的 Jekyll/Minima 构建发布，无需额外前端构建工具。
