/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 知识库：分类筛选、搜索与分页 */
(function () {
  const yang_S = window.yang_survival;
  const yang_state = {
    page: 1,
    pageSize: 6,
    categoryId: 0,
    keyword: '',
    slug: ''
  };

  const yang_grid = document.getElementById('articleGrid');
  const yang_chipsBox = document.getElementById('categoryChips');
  const yang_pager = document.getElementById('pager');
  const yang_searchForm = document.getElementById('searchForm');
  const yang_searchInput = document.getElementById('searchInput');

  const yang_skeleton = `
    <div class="yang_skeleton" style="height: 360px;"></div>
    <div class="yang_skeleton" style="height: 360px;"></div>
    <div class="yang_skeleton" style="height: 360px;"></div>`;

  function yang_updateChips() {
    yang_chipsBox.querySelectorAll('.yang_chip').forEach(function (yang_chip) {
      const yang_value = Number(yang_chip.dataset.category);
      yang_chip.classList.toggle('yang_active', yang_value === yang_state.categoryId);
    });
  }

  function yang_renderPager(yang_total) {
    const yang_totalPages = Math.max(1, Math.ceil(yang_total / yang_state.pageSize));
    if (yang_total === 0) {
      yang_pager.innerHTML = '';
      return;
    }

    const yang_pageButtons = [];
    for (let yang_index = 1; yang_index <= yang_totalPages; yang_index += 1) {
      yang_pageButtons.push(
        `<button type="button" data-page="${yang_index}" class="${yang_index === yang_state.page ? 'yang_active' : ''}">${yang_index}</button>`
      );
    }

    yang_pager.innerHTML = `
      <button type="button" data-page="${yang_state.page - 1}" ${yang_state.page === 1 ? 'disabled' : ''} aria-label="上一页">${yang_S.icon('chevronLeft')}</button>
      ${yang_pageButtons.join('')}
      <button type="button" data-page="${yang_state.page + 1}" ${yang_state.page === yang_totalPages ? 'disabled' : ''} aria-label="下一页">${yang_S.icon('chevronRight')}</button>
      <span class="yang_pager-info">共 ${yang_total} 篇文章 · 第 ${yang_state.page}/${yang_totalPages} 页</span>`;
  }

  async function yang_loadArticles() {
    yang_updateChips();
    yang_grid.innerHTML = yang_skeleton;

    try {
      const yang_data = await yang_S.get('/api/articles', {
        page: yang_state.page,
        pageSize: yang_state.pageSize,
        categoryId: yang_state.categoryId,
        keyword: yang_state.keyword
      });

      if (!yang_data.list.length) {
        yang_grid.innerHTML = `
          <div class="yang_empty-state">
            <strong>没有找到相关文章</strong>
            换一个关键词，或切换到「全部」分类试试。
          </div>`;
      } else {
        yang_grid.innerHTML = yang_data.list.map(yang_S.renderArticleCard).join('');
      }

      yang_renderPager(yang_data.total);
      console.log('[知识库] 列表渲染完成', yang_data);
    } catch (yang_error) {
      console.error('[知识库] 文章加载失败', yang_error);
      yang_grid.innerHTML = `<div class="yang_empty-state"><strong>加载失败</strong>${yang_S.escapeHtml(yang_error.message)}</div>`;
      yang_pager.innerHTML = '';
    }
  }

  async function yang_init() {
    const yang_params = new URLSearchParams(window.location.search);
    yang_state.slug = yang_params.get('category') || '';

    try {
      const yang_categories = await yang_S.get('/api/categories');
      yang_chipsBox.innerHTML =
        '<button class="yang_chip" type="button" data-category="0">全部</button>' +
        yang_categories.map(function (yang_category) {
          return `<button class="yang_chip" type="button" data-category="${yang_category.yang_id}" data-slug="${yang_category.yang_slug}">${yang_S.escapeHtml(yang_category.yang_name)}</button>`;
        }).join('');

      if (yang_state.slug) {
        const yang_matched = yang_categories.find(function (yang_category) {
          return yang_category.yang_slug === yang_state.slug;
        });
        if (yang_matched) yang_state.categoryId = yang_matched.yang_id;
      }
    } catch (yang_error) {
      console.error('[知识库] 分类加载失败', yang_error);
      yang_chipsBox.insertAdjacentHTML(
        'beforeend',
        `<span class="yang_pager-info">分类加载失败：${yang_S.escapeHtml(yang_error.message)}</span>`
      );
    }

    await yang_loadArticles();
  }

  yang_chipsBox.addEventListener('click', function (yang_event) {
    const yang_chip = yang_event.target.closest('.yang_chip');
    if (!yang_chip) return;
    yang_state.categoryId = Number(yang_chip.dataset.category);
    yang_state.page = 1;
    yang_loadArticles();
  });

  yang_pager.addEventListener('click', function (yang_event) {
    const yang_button = yang_event.target.closest('button[data-page]');
    if (!yang_button || yang_button.disabled) return;
    const yang_targetPage = Number(yang_button.dataset.page);
    if (yang_targetPage < 1 || yang_targetPage === yang_state.page) return;
    yang_state.page = yang_targetPage;
    yang_loadArticles();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  yang_searchForm.addEventListener('submit', function (yang_event) {
    yang_event.preventDefault();
    yang_state.keyword = yang_searchInput.value.trim();
    yang_state.page = 1;
    yang_loadArticles();
  });

  yang_init();
})();
