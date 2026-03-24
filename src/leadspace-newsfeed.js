/**
 * Simple pagination for .newsfeed__item rows inside .leadspace-newsfeed.
 */
function initNewsfeedPagination() {
  const root = document.querySelector('.leadspace-newsfeed');
  if (!root) return;

  const items = [...root.querySelectorAll('.newsfeed__item[data-news-page]')];
  const buttons = [...root.querySelectorAll('.newsfeed__pagination-container button[data-page]')];
  if (!items.length || !buttons.length) return;

  function showPage(index) {
    items.forEach((el) => {
      const page = Number(el.getAttribute('data-news-page'), 10);
      el.hidden = page !== index;
    });
    buttons.forEach((btn) => {
      const i = Number(btn.getAttribute('data-page'), 10);
      btn.classList.toggle('active', i === index);
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.getAttribute('data-page'), 10);
      showPage(i);
    });
  });

  showPage(0);
}

document.addEventListener('DOMContentLoaded', initNewsfeedPagination);
