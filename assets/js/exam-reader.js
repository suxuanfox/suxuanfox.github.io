(function () {
  'use strict';

  const reader = document.querySelector('[data-book-reader]');
  if (!reader) return;

  let frame = reader.querySelector('[data-pdf-frame]');
  const toc = reader.querySelector('[data-reader-toc]');
  const workspace = reader.querySelector('[data-book-workspace]');
  const status = reader.querySelector('[data-reader-status]');
  const originalLinks = Array.from(reader.querySelectorAll('[data-original-pdf]'));
  const chapterLinks = Array.from(toc.querySelectorAll('a[data-pdf-page]'));
  const pageCount = Number(reader.dataset.pageCount);
  const pdfUrl = frame.dataset.pdfSrc;
  let currentPage = null;

  function pageFromHash() {
    const raw = new URLSearchParams(window.location.hash.slice(1)).get('page');
    if (raw === null || !/^-?\d+$/.test(raw)) return 1;
    const value = Number(raw);
    if (!Number.isSafeInteger(value)) return 1;
    return Math.max(1, Math.min(pageCount, value));
  }

  function indicateChapter(page, clickedLink) {
    chapterLinks.forEach(function (link) {
      link.removeAttribute('aria-current');
    });

    let activeLink = clickedLink || chapterLinks.find(function (link) {
      return Number(link.dataset.pdfPage) === page;
    });
    if (!activeLink) {
      let bestPage = -1;
      chapterLinks.forEach(function (link) {
        const chapterPage = Number(link.dataset.pdfPage);
        if (chapterPage <= page && chapterPage > bestPage) {
          bestPage = chapterPage;
          activeLink = link;
        }
      });
    }
    if (!activeLink) return;

    activeLink.setAttribute('aria-current', 'location');
    let parent = activeLink.parentElement;
    while (parent && parent !== toc) {
      if (parent.tagName === 'DETAILS') parent.open = true;
      parent = parent.parentElement;
    }

    if (toc.open) {
      const nav = toc.querySelector('.reader-toc-content');
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const visibleTop = navRect.top + nav.clientTop;
      const visibleBottom = visibleTop + nav.clientHeight;
      const padding = 12;
      // Reveal the selection within the TOC without moving the page or summary.
      if (linkRect.top < visibleTop + padding) {
        nav.scrollTop += linkRect.top - visibleTop - padding;
      } else if (linkRect.bottom > visibleBottom - padding) {
        nav.scrollTop += linkRect.bottom - visibleBottom + padding;
      }
    }
  }

  function showPage(page, clickedLink) {
    const target = pdfUrl + '#page=' + page + '&view=FitH&navpanes=0';
    // A user may have scrolled inside the native viewer since the last selection.
    // Re-selecting that chapter must still navigate back to its starting page.
    if (page !== currentPage || clickedLink) {
      if (currentPage === null) {
        frame.src = target;
        frame.hidden = false;
      } else {
        // Chromium's native PDF viewer can ignore fragment-only iframe navigation.
        // A fresh frame reads the destination while reusing the same cached PDF.
        const nextFrame = frame.cloneNode(false);
        nextFrame.src = target;
        nextFrame.hidden = false;
        frame.replaceWith(nextFrame);
        frame = nextFrame;
      }
      currentPage = page;
    }
    originalLinks.forEach(function (link) { link.href = target; });
    indicateChapter(page, clickedLink);
    status.textContent = '已选择 PDF 第 ' + page + ' 页，共 ' + pageCount + ' 页。';
  }

  function syncFromLocation() {
    const page = pageFromHash();
    if (window.location.hash && window.location.hash !== '#page=' + page) {
      window.history.replaceState(null, '', '#page=' + page);
    }
    showPage(page);
  }

  toc.addEventListener('click', function (event) {
    const link = event.target.closest('a[data-pdf-page]');
    if (!link || !toc.contains(link)) return;
    // Preserve modified clicks and the browser's open-in-new-tab behavior.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const page = Number(link.dataset.pdfPage);
    if (!Number.isInteger(page) || page < 1 || page > pageCount) return;
    if (window.location.hash !== '#page=' + page) {
      window.history.pushState(null, '', '#page=' + page);
    }
    showPage(page, link);
  });

  function syncTocLayout() {
    workspace.classList.toggle('toc-collapsed', !toc.open);
  }

  // Start with more reading space on phones; the native summary always opens it.
  if (window.matchMedia('(max-width: 760px)').matches) toc.open = false;
  toc.addEventListener('toggle', syncTocLayout);
  syncTocLayout();
  window.addEventListener('hashchange', syncFromLocation);
  window.addEventListener('popstate', syncFromLocation);
  syncFromLocation();
})();
