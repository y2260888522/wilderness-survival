/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash */
/* AI 新闻列表：通过 Supabase REST 直连 public.yuan_ai_news，支持分类筛选、搜索、分页与详情弹窗 */
(function () {
  const yang_S = window.yang_survival;
  const yang_SUPABASE_URL = 'https://rmyuxqmijhkozmgqzsbj.supabase.co';
  const yang_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteXV4cW1pamhrb3ptZ3F6c2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MjgwNzMsImV4cCI6MjExMTAwNDA3M30.5W7hyfFjEw52flCA3T8TTZhXSfUywBrRzOfl6X8FIN4';

  const yang_state = {
    page: 1,
    pageSize: 6,
    category: '',
    keyword: ''
  };

  const yang_featuredBox = document.getElementById('featuredBox');
  const yang_grid = document.getElementById('newsGrid');
  const yang_chipsBox = document.getElementById('categoryChips');
  const yang_pager = document.getElementById('pager');
  const yang_searchForm = document.getElementById('searchForm');
  const yang_searchInput = document.getElementById('searchInput');
  const yang_countLabel = document.getElementById('newsCount');
  const yang_modal = document.getElementById('newsModal');
  const yang_modalCat = document.getElementById('newsModalCat');
  const yang_modalTitle = document.getElementById('newsModalTitle');
  const yang_modalMeta = document.getElementById('newsModalMeta');
  const yang_modalContent = document.getElementById('newsModalContent');

  const yang_skeleton = `
    <div class="yang_skeleton" style="height: 360px;"></div>
    <div class="yang_skeleton" style="height: 360px;"></div>
    <div class="yang_skeleton" style="height: 360px;"></div>`;

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('[AI 新闻] 本地 supabase-js 未加载，请检查 js/vendor/supabase.js');
    yang_grid.innerHTML = '<div class="yang_empty-state"><strong>组件加载失败</strong>本地 supabase-js 未加载，请刷新页面重试。</div>';
    return;
  }

  const yang_client = window.supabase.createClient(yang_SUPABASE_URL, yang_SUPABASE_KEY);

  function yang_formatViews(yang_value) {
    return `${yang_S.formatNumber(yang_value)} 阅读`;
  }

  function yang_tagsHtml(yang_tags) {
    if (!Array.isArray(yang_tags) || !yang_tags.length) return '';
    return `<div class="yang_news-tags">${yang_tags
      .map((yang_tag) => `<span>${yang_S.escapeHtml(yang_tag)}</span>`)
      .join('')}</div>`;
  }

  function yang_renderFeatured(yang_list) {
    if (!yang_list.length) {
      yang_featuredBox.innerHTML = '';
      return;
    }
    yang_featuredBox.innerHTML = yang_list
      .map(
        (yang_news) => `
      <article class="yang_news-featured-card" data-id="${yang_news.yang_id}" tabindex="0" role="button">
        <div class="yang_news-featured-cover">
          <img src="${yang_S.escapeHtml(yang_news.yang_cover_url || '')}" alt="${yang_S.escapeHtml(yang_news.yang_title)}" loading="lazy">
          <span class="yang_article-tag">${yang_S.escapeHtml(yang_news.yang_category)}</span>
        </div>
        <div class="yang_news-featured-body">
          <h3>${yang_S.escapeHtml(yang_news.yang_title)}</h3>
          <p>${yang_S.escapeHtml(yang_news.yang_summary)}</p>
          <div class="yang_article-meta">
            <span>${yang_S.icon('pin')}${yang_S.escapeHtml(yang_news.yang_source)}</span>
            <span>${yang_S.icon('calendar')}${yang_S.formatDate(yang_news.yang_published_at)}</span>
            <span>${yang_S.icon('eye')}${yang_formatViews(yang_news.yang_views)}</span>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function yang_renderCard(yang_news) {
    return `
      <article class="yang_article-card yang_news-card" data-id="${yang_news.yang_id}" tabindex="0" role="button">
        <div class="yang_article-cover">
          <img src="${yang_S.escapeHtml(yang_news.yang_cover_url || '')}" alt="${yang_S.escapeHtml(yang_news.yang_title)}" loading="lazy">
          <span class="yang_article-tag">${yang_S.escapeHtml(yang_news.yang_category)}</span>
        </div>
        <div class="yang_article-body">
          <h3>${yang_S.escapeHtml(yang_news.yang_title)}</h3>
          <p>${yang_S.escapeHtml(yang_news.yang_summary)}</p>
          ${yang_tagsHtml(yang_news.yang_tags)}
          <div class="yang_article-meta">
            <span>${yang_S.icon('pin')}${yang_S.escapeHtml(yang_news.yang_source)}</span>
            <span>${yang_S.icon('calendar')}${yang_S.formatDate(yang_news.yang_published_at)}</span>
            <span>${yang_S.icon('eye')}${yang_formatViews(yang_news.yang_views)}</span>
          </div>
        </div>
      </article>`;
  }

  function yang_renderPager(yang_total) {
    const yang_totalPages = Math.max(1, Math.ceil(yang_total / yang_state.pageSize));
    if (yang_total === 0) {
      yang_pager.innerHTML = '';
      yang_countLabel.textContent = '共 0 条';
      return;
    }

    const yang_buttons = [];
    for (let yang_index = 1; yang_index <= yang_totalPages; yang_index += 1) {
      yang_buttons.push(
        `<button type="button" data-page="${yang_index}" class="${yang_index === yang_state.page ? 'yang_active' : ''}">${yang_index}</button>`
      );
    }

    yang_pager.innerHTML = `
      <button type="button" data-page="${yang_state.page - 1}" ${yang_state.page === 1 ? 'disabled' : ''} aria-label="上一页">${yang_S.icon('chevronLeft')}</button>
      ${yang_buttons.join('')}
      <button type="button" data-page="${yang_state.page + 1}" ${yang_state.page === yang_totalPages ? 'disabled' : ''} aria-label="下一页">${yang_S.icon('chevronRight')}</button>
      <span class="yang_pager-info">共 ${yang_total} 条新闻 · 第 ${yang_state.page}/${yang_totalPages} 页</span>`;
    yang_countLabel.textContent = `共 ${yang_total} 条`;
  }

  function yang_updateChips() {
    yang_chipsBox.querySelectorAll('.yang_chip').forEach(function (yang_chip) {
      yang_chip.classList.toggle('yang_active', yang_chip.dataset.category === yang_state.category);
    });
  }

  async function yang_loadFeatured() {
    const { data, error } = await yang_client
      .from('yuan_ai_news')
      .select('*')
      .eq('yang_is_featured', true)
      .order('yang_published_at', { ascending: false })
      .limit(2);

    if (error) {
      console.error('[AI 新闻] 头条加载失败', error);
      yang_featuredBox.innerHTML = '';
      return;
    }
    console.log('[AI 新闻] 头条数据', data);
    yang_renderFeatured(data || []);
  }

  async function yang_loadCategories() {
    const { data, error } = await yang_client
      .from('yuan_ai_news')
      .select('yang_category')
      .order('yang_category', { ascending: true });

    if (error) {
      console.error('[AI 新闻] 分类加载失败', error);
      return;
    }

    const yang_categories = Array.from(new Set((data || []).map((yang_row) => yang_row.yang_category).filter(Boolean)));
    yang_chipsBox.innerHTML =
      '<button class="yang_chip" type="button" data-category="">全部</button>' +
      yang_categories
        .map((yang_name) => `<button class="yang_chip" type="button" data-category="${yang_S.escapeHtml(yang_name)}">${yang_S.escapeHtml(yang_name)}</button>`)
        .join('');
    yang_updateChips();
    console.log('[AI 新闻] 分类列表', yang_categories);
  }

  async function yang_loadList() {
    yang_updateChips();
    yang_grid.innerHTML = yang_skeleton;

    const yang_from = (yang_state.page - 1) * yang_state.pageSize;
    let yang_query = yang_client
      .from('yuan_ai_news')
      .select('*', { count: 'exact' })
      .order('yang_published_at', { ascending: false })
      .range(yang_from, yang_from + yang_state.pageSize - 1);

    if (yang_state.category) {
      yang_query = yang_query.eq('yang_category', yang_state.category);
    }

    if (yang_state.keyword) {
      const yang_kw = yang_state.keyword.replace(/[,()%*]/g, ' ').trim();
      if (yang_kw) {
        yang_query = yang_query.or(
          `yang_title.ilike.%${yang_kw}%,yang_summary.ilike.%${yang_kw}%,yang_source.ilike.%${yang_kw}%`
        );
      }
    }

    const { data, count, error } = await yang_query;

    if (error) {
      console.error('[AI 新闻] 列表加载失败', error);
      const yang_hint = /fetch|network/i.test(String(error.message))
        ? '无法连接 Supabase，请检查网络或代理设置后刷新重试。'
        : yang_S.escapeHtml(error.message);
      yang_grid.innerHTML = `<div class="yang_empty-state"><strong>暂未加载到新闻</strong>${yang_hint}</div>`;
      yang_pager.innerHTML = '';
      yang_countLabel.textContent = '—';
      return;
    }

    console.log('[AI 新闻] 列表数据', { count, list: data });

    if (!data || !data.length) {
      yang_grid.innerHTML = `
        <div class="yang_empty-state">
          <strong>没有找到相关新闻</strong>
          换一个关键词，或切换到「全部」分类试试。
        </div>`;
      yang_renderPager(0);
      return;
    }

    yang_grid.innerHTML = data.map(yang_renderCard).join('');
    yang_renderPager(count || 0);
  }

  async function yang_openDetail(yang_id) {
    console.log('[AI 新闻] 打开详情', yang_id);
    const { data, error } = await yang_client.from('yuan_ai_news').select('*').eq('yang_id', yang_id).single();

    if (error || !data) {
      console.error('[AI 新闻] 详情加载失败', error);
      return;
    }

    console.log('[AI 新闻] 详情数据', data);
    yang_modalCat.textContent = data.yang_category;
    yang_modalTitle.textContent = data.yang_title;
    yang_modalMeta.innerHTML = `
      <span>${yang_S.icon('pin')}${yang_S.escapeHtml(data.yang_source)}</span>
      <span>${yang_S.icon('eye')}${yang_S.escapeHtml(data.yang_author || '未署名')}</span>
      <span>${yang_S.icon('calendar')}${yang_S.formatDate(data.yang_published_at)}</span>
      <span>${yang_S.icon('eye')}${yang_formatViews(data.yang_views)}</span>`;
    yang_modalContent.innerHTML =
      String(data.yang_content || '')
        .split(/\n\s*\n/)
        .filter((yang_para) => yang_para.trim())
        .map((yang_para) => `<p>${yang_S.escapeHtml(yang_para.trim())}</p>`)
        .join('') + yang_tagsHtml(data.yang_tags);

    yang_modal.hidden = false;
    document.body.classList.add('yang_news-modal-open');
  }

  function yang_closeDetail() {
    yang_modal.hidden = true;
    document.body.classList.remove('yang_news-modal-open');
  }

  yang_chipsBox.addEventListener('click', function (yang_event) {
    const yang_chip = yang_event.target.closest('.yang_chip');
    if (!yang_chip) return;
    yang_state.category = yang_chip.dataset.category || '';
    yang_state.page = 1;
    yang_loadList();
  });

  yang_pager.addEventListener('click', function (yang_event) {
    const yang_button = yang_event.target.closest('button[data-page]');
    if (!yang_button || yang_button.disabled) return;
    const yang_targetPage = Number(yang_button.dataset.page);
    if (yang_targetPage < 1 || yang_targetPage === yang_state.page) return;
    yang_state.page = yang_targetPage;
    yang_loadList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  yang_searchForm.addEventListener('submit', function (yang_event) {
    yang_event.preventDefault();
    yang_state.keyword = yang_searchInput.value.trim();
    yang_state.page = 1;
    yang_loadList();
  });

  document.addEventListener('click', function (yang_event) {
    const yang_card = yang_event.target.closest('[data-id]');
    if (yang_card) {
      yang_openDetail(yang_card.dataset.id);
      return;
    }
    if (yang_event.target.closest('[data-yuan-close]') || yang_event.target.closest('#newsModalClose')) {
      yang_closeDetail();
    }
  });

  document.addEventListener('keydown', function (yang_event) {
    if (yang_event.key === 'Escape' && !yang_modal.hidden) {
      yang_closeDetail();
    }
  });

  yang_featuredBox.addEventListener('keydown', function (yang_event) {
    if (yang_event.key !== 'Enter' && yang_event.key !== ' ') return;
    const yang_card = yang_event.target.closest('[data-id]');
    if (!yang_card) return;
    yang_event.preventDefault();
    yang_openDetail(yang_card.dataset.id);
  });

  yang_grid.addEventListener('keydown', function (yang_event) {
    if (yang_event.key !== 'Enter' && yang_event.key !== ' ') return;
    const yang_card = yang_event.target.closest('[data-id]');
    if (!yang_card) return;
    yang_event.preventDefault();
    yang_openDetail(yang_card.dataset.id);
  });

  (async function yang_init() {
    await Promise.all([yang_loadFeatured(), yang_loadCategories()]);
    await yang_loadList();
  })();
})();
