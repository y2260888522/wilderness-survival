/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 知识库：分类筛选、搜索与分页 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_state = {
    page: 1,
    pageSize: 6,
    categoryId: 0,
    keyword: '',
    slug: ''
  };

  const yuan_grid = document.getElementById('articleGrid');
  const yuan_chipsBox = document.getElementById('categoryChips');
  const yuan_pager = document.getElementById('pager');
  const yuan_searchForm = document.getElementById('searchForm');
  const yuan_searchInput = document.getElementById('searchInput');

  const yuan_skeleton = `
    <div class="yuan_skeleton" style="height: 360px;"></div>
    <div class="yuan_skeleton" style="height: 360px;"></div>
    <div class="yuan_skeleton" style="height: 360px;"></div>`;

  function yuan_updateChips() {
    yuan_chipsBox.querySelectorAll('.yuan_chip').forEach(function (yuan_chip) {
      const yuan_value = Number(yuan_chip.dataset.category);
      yuan_chip.classList.toggle('yuan_active', yuan_value === yuan_state.categoryId);
    });
  }

  function yuan_renderPager(yuan_total) {
    const yuan_totalPages = Math.max(1, Math.ceil(yuan_total / yuan_state.pageSize));
    if (yuan_total === 0) {
      yuan_pager.innerHTML = '';
      return;
    }

    const yuan_pageButtons = [];
    for (let yuan_index = 1; yuan_index <= yuan_totalPages; yuan_index += 1) {
      yuan_pageButtons.push(
        `<button type="button" data-page="${yuan_index}" class="${yuan_index === yuan_state.page ? 'yuan_active' : ''}">${yuan_index}</button>`
      );
    }

    yuan_pager.innerHTML = `
      <button type="button" data-page="${yuan_state.page - 1}" ${yuan_state.page === 1 ? 'disabled' : ''} aria-label="上一页">${yuan_S.icon('chevronLeft')}</button>
      ${yuan_pageButtons.join('')}
      <button type="button" data-page="${yuan_state.page + 1}" ${yuan_state.page === yuan_totalPages ? 'disabled' : ''} aria-label="下一页">${yuan_S.icon('chevronRight')}</button>
      <span class="yuan_pager-info">共 ${yuan_total} 篇文章 · 第 ${yuan_state.page}/${yuan_totalPages} 页</span>`;
  }

  async function yuan_loadArticles() {
    yuan_updateChips();
    yuan_grid.innerHTML = yuan_skeleton;

    try {
      const yuan_data = await yuan_S.get('/api/articles', {
        page: yuan_state.page,
        pageSize: yuan_state.pageSize,
        categoryId: yuan_state.categoryId,
        keyword: yuan_state.keyword
      });

      if (!yuan_data.list.length) {
        yuan_grid.innerHTML = `
          <div class="yuan_empty-state">
            <strong>没有找到相关文章</strong>
            换一个关键词，或切换到「全部」分类试试。
          </div>`;
      } else {
        yuan_grid.innerHTML = yuan_data.list.map(yuan_S.renderArticleCard).join('');
      }

      yuan_renderPager(yuan_data.total);
      console.log('[知识库] 列表渲染完成', yuan_data);
    } catch (yuan_error) {
      console.error('[知识库] 文章加载失败', yuan_error);
      yuan_grid.innerHTML = `<div class="yuan_empty-state"><strong>加载失败</strong>${yuan_S.escapeHtml(yuan_error.message)}</div>`;
      yuan_pager.innerHTML = '';
    }
  }

  async function yuan_init() {
    const yuan_params = new URLSearchParams(window.location.search);
    yuan_state.slug = yuan_params.get('category') || '';

    try {
      const yuan_categories = await yuan_S.get('/api/categories');
      yuan_chipsBox.innerHTML =
        '<button class="yuan_chip" type="button" data-category="0">全部</button>' +
        yuan_categories.map(function (yuan_category) {
          return `<button class="yuan_chip" type="button" data-category="${yuan_category.yuan_id}" data-slug="${yuan_category.yuan_slug}">${yuan_S.escapeHtml(yuan_category.yuan_name)}</button>`;
        }).join('');

      if (yuan_state.slug) {
        const yuan_matched = yuan_categories.find(function (yuan_category) {
          return yuan_category.yuan_slug === yuan_state.slug;
        });
        if (yuan_matched) yuan_state.categoryId = yuan_matched.yuan_id;
      }
    } catch (yuan_error) {
      console.error('[知识库] 分类加载失败', yuan_error);
      yuan_chipsBox.insertAdjacentHTML(
        'beforeend',
        `<span class="yuan_pager-info">分类加载失败：${yuan_S.escapeHtml(yuan_error.message)}</span>`
      );
    }

    await yuan_loadArticles();
  }

  yuan_chipsBox.addEventListener('click', function (yuan_event) {
    const yuan_chip = yuan_event.target.closest('.yuan_chip');
    if (!yuan_chip) return;
    yuan_state.categoryId = Number(yuan_chip.dataset.category);
    yuan_state.page = 1;
    yuan_loadArticles();
  });

  yuan_pager.addEventListener('click', function (yuan_event) {
    const yuan_button = yuan_event.target.closest('button[data-page]');
    if (!yuan_button || yuan_button.disabled) return;
    const yuan_targetPage = Number(yuan_button.dataset.page);
    if (yuan_targetPage < 1 || yuan_targetPage === yuan_state.page) return;
    yuan_state.page = yuan_targetPage;
    yuan_loadArticles();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  yuan_searchForm.addEventListener('submit', function (yuan_event) {
    yuan_event.preventDefault();
    yuan_state.keyword = yuan_searchInput.value.trim();
    yuan_state.page = 1;
    yuan_loadArticles();
  });

  yuan_init();
})();
