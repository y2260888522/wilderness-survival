/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash */
/* AI 新闻列表：通过 Supabase REST 直连 public.yuan_ai_news，支持分类筛选、搜索、分页与详情弹窗 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_SUPABASE_URL = 'https://rmyuxqmijhkozmgqzsbj.supabase.co';
  const yuan_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteXV4cW1pamhrb3ptZ3F6c2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MjgwNzMsImV4cCI6MjExMTAwNDA3M30.5W7hyfFjEw52flCA3T8TTZhXSfUywBrRzOfl6X8FIN4';

  const yuan_state = {
    page: 1,
    pageSize: 6,
    category: '',
    keyword: ''
  };

  const yuan_featuredBox = document.getElementById('featuredBox');
  const yuan_grid = document.getElementById('newsGrid');
  const yuan_chipsBox = document.getElementById('categoryChips');
  const yuan_pager = document.getElementById('pager');
  const yuan_searchForm = document.getElementById('searchForm');
  const yuan_searchInput = document.getElementById('searchInput');
  const yuan_countLabel = document.getElementById('newsCount');
  const yuan_modal = document.getElementById('newsModal');
  const yuan_modalCat = document.getElementById('newsModalCat');
  const yuan_modalTitle = document.getElementById('newsModalTitle');
  const yuan_modalMeta = document.getElementById('newsModalMeta');
  const yuan_modalContent = document.getElementById('newsModalContent');

  const yuan_skeleton = `
    <div class="yuan_skeleton" style="height: 360px;"></div>
    <div class="yuan_skeleton" style="height: 360px;"></div>
    <div class="yuan_skeleton" style="height: 360px;"></div>`;

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('[AI 新闻] 本地 supabase-js 未加载，请检查 js/vendor/supabase.js');
    yuan_grid.innerHTML = '<div class="yuan_empty-state"><strong>组件加载失败</strong>本地 supabase-js 未加载，请刷新页面重试。</div>';
    return;
  }

  const yuan_client = window.supabase.createClient(yuan_SUPABASE_URL, yuan_SUPABASE_KEY);

  function yuan_formatViews(yuan_value) {
    return `${yuan_S.formatNumber(yuan_value)} 阅读`;
  }

  function yuan_tagsHtml(yuan_tags) {
    if (!Array.isArray(yuan_tags) || !yuan_tags.length) return '';
    return `<div class="yuan_news-tags">${yuan_tags
      .map((yuan_tag) => `<span>${yuan_S.escapeHtml(yuan_tag)}</span>`)
      .join('')}</div>`;
  }

  function yuan_renderFeatured(yuan_list) {
    if (!yuan_list.length) {
      yuan_featuredBox.innerHTML = '';
      return;
    }
    yuan_featuredBox.innerHTML = yuan_list
      .map(
        (yuan_news) => `
      <article class="yuan_news-featured-card" data-id="${yuan_news.yuan_id}" tabindex="0" role="button">
        <div class="yuan_news-featured-cover">
          <img src="${yuan_S.escapeHtml(yuan_news.yuan_cover_url || '')}" alt="${yuan_S.escapeHtml(yuan_news.yuan_title)}" loading="lazy">
          <span class="yuan_article-tag">${yuan_S.escapeHtml(yuan_news.yuan_category)}</span>
        </div>
        <div class="yuan_news-featured-body">
          <h3>${yuan_S.escapeHtml(yuan_news.yuan_title)}</h3>
          <p>${yuan_S.escapeHtml(yuan_news.yuan_summary)}</p>
          <div class="yuan_article-meta">
            <span>${yuan_S.icon('pin')}${yuan_S.escapeHtml(yuan_news.yuan_source)}</span>
            <span>${yuan_S.icon('calendar')}${yuan_S.formatDate(yuan_news.yuan_published_at)}</span>
            <span>${yuan_S.icon('eye')}${yuan_formatViews(yuan_news.yuan_views)}</span>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function yuan_renderCard(yuan_news) {
    return `
      <article class="yuan_article-card yuan_news-card" data-id="${yuan_news.yuan_id}" tabindex="0" role="button">
        <div class="yuan_article-cover">
          <img src="${yuan_S.escapeHtml(yuan_news.yuan_cover_url || '')}" alt="${yuan_S.escapeHtml(yuan_news.yuan_title)}" loading="lazy">
          <span class="yuan_article-tag">${yuan_S.escapeHtml(yuan_news.yuan_category)}</span>
        </div>
        <div class="yuan_article-body">
          <h3>${yuan_S.escapeHtml(yuan_news.yuan_title)}</h3>
          <p>${yuan_S.escapeHtml(yuan_news.yuan_summary)}</p>
          ${yuan_tagsHtml(yuan_news.yuan_tags)}
          <div class="yuan_article-meta">
            <span>${yuan_S.icon('pin')}${yuan_S.escapeHtml(yuan_news.yuan_source)}</span>
            <span>${yuan_S.icon('calendar')}${yuan_S.formatDate(yuan_news.yuan_published_at)}</span>
            <span>${yuan_S.icon('eye')}${yuan_formatViews(yuan_news.yuan_views)}</span>
          </div>
        </div>
      </article>`;
  }

  function yuan_renderPager(yuan_total) {
    const yuan_totalPages = Math.max(1, Math.ceil(yuan_total / yuan_state.pageSize));
    if (yuan_total === 0) {
      yuan_pager.innerHTML = '';
      yuan_countLabel.textContent = '共 0 条';
      return;
    }

    const yuan_buttons = [];
    for (let yuan_index = 1; yuan_index <= yuan_totalPages; yuan_index += 1) {
      yuan_buttons.push(
        `<button type="button" data-page="${yuan_index}" class="${yuan_index === yuan_state.page ? 'yuan_active' : ''}">${yuan_index}</button>`
      );
    }

    yuan_pager.innerHTML = `
      <button type="button" data-page="${yuan_state.page - 1}" ${yuan_state.page === 1 ? 'disabled' : ''} aria-label="上一页">${yuan_S.icon('chevronLeft')}</button>
      ${yuan_buttons.join('')}
      <button type="button" data-page="${yuan_state.page + 1}" ${yuan_state.page === yuan_totalPages ? 'disabled' : ''} aria-label="下一页">${yuan_S.icon('chevronRight')}</button>
      <span class="yuan_pager-info">共 ${yuan_total} 条新闻 · 第 ${yuan_state.page}/${yuan_totalPages} 页</span>`;
    yuan_countLabel.textContent = `共 ${yuan_total} 条`;
  }

  function yuan_updateChips() {
    yuan_chipsBox.querySelectorAll('.yuan_chip').forEach(function (yuan_chip) {
      yuan_chip.classList.toggle('yuan_active', yuan_chip.dataset.category === yuan_state.category);
    });
  }

  async function yuan_loadFeatured() {
    const { data, error } = await yuan_client
      .from('yuan_ai_news')
      .select('*')
      .eq('yuan_is_featured', true)
      .order('yuan_published_at', { ascending: false })
      .limit(2);

    if (error) {
      console.error('[AI 新闻] 头条加载失败', error);
      yuan_featuredBox.innerHTML = '';
      return;
    }
    console.log('[AI 新闻] 头条数据', data);
    yuan_renderFeatured(data || []);
  }

  async function yuan_loadCategories() {
    const { data, error } = await yuan_client
      .from('yuan_ai_news')
      .select('yuan_category')
      .order('yuan_category', { ascending: true });

    if (error) {
      console.error('[AI 新闻] 分类加载失败', error);
      return;
    }

    const yuan_categories = Array.from(new Set((data || []).map((yuan_row) => yuan_row.yuan_category).filter(Boolean)));
    yuan_chipsBox.innerHTML =
      '<button class="yuan_chip" type="button" data-category="">全部</button>' +
      yuan_categories
        .map((yuan_name) => `<button class="yuan_chip" type="button" data-category="${yuan_S.escapeHtml(yuan_name)}">${yuan_S.escapeHtml(yuan_name)}</button>`)
        .join('');
    yuan_updateChips();
    console.log('[AI 新闻] 分类列表', yuan_categories);
  }

  async function yuan_loadList() {
    yuan_updateChips();
    yuan_grid.innerHTML = yuan_skeleton;

    const yuan_from = (yuan_state.page - 1) * yuan_state.pageSize;
    let yuan_query = yuan_client
      .from('yuan_ai_news')
      .select('*', { count: 'exact' })
      .order('yuan_published_at', { ascending: false })
      .range(yuan_from, yuan_from + yuan_state.pageSize - 1);

    if (yuan_state.category) {
      yuan_query = yuan_query.eq('yuan_category', yuan_state.category);
    }

    if (yuan_state.keyword) {
      const yuan_kw = yuan_state.keyword.replace(/[,()%*]/g, ' ').trim();
      if (yuan_kw) {
        yuan_query = yuan_query.or(
          `yuan_title.ilike.%${yuan_kw}%,yuan_summary.ilike.%${yuan_kw}%,yuan_source.ilike.%${yuan_kw}%`
        );
      }
    }

    const { data, count, error } = await yuan_query;

    if (error) {
      console.error('[AI 新闻] 列表加载失败', error);
      const yuan_hint = /fetch|network/i.test(String(error.message))
        ? '无法连接 Supabase，请检查网络或代理设置后刷新重试。'
        : yuan_S.escapeHtml(error.message);
      yuan_grid.innerHTML = `<div class="yuan_empty-state"><strong>暂未加载到新闻</strong>${yuan_hint}</div>`;
      yuan_pager.innerHTML = '';
      yuan_countLabel.textContent = '—';
      return;
    }

    console.log('[AI 新闻] 列表数据', { count, list: data });

    if (!data || !data.length) {
      yuan_grid.innerHTML = `
        <div class="yuan_empty-state">
          <strong>没有找到相关新闻</strong>
          换一个关键词，或切换到「全部」分类试试。
        </div>`;
      yuan_renderPager(0);
      return;
    }

    yuan_grid.innerHTML = data.map(yuan_renderCard).join('');
    yuan_renderPager(count || 0);
  }

  async function yuan_openDetail(yuan_id) {
    console.log('[AI 新闻] 打开详情', yuan_id);
    const { data, error } = await yuan_client.from('yuan_ai_news').select('*').eq('yuan_id', yuan_id).single();

    if (error || !data) {
      console.error('[AI 新闻] 详情加载失败', error);
      return;
    }

    console.log('[AI 新闻] 详情数据', data);
    yuan_modalCat.textContent = data.yuan_category;
    yuan_modalTitle.textContent = data.yuan_title;
    yuan_modalMeta.innerHTML = `
      <span>${yuan_S.icon('pin')}${yuan_S.escapeHtml(data.yuan_source)}</span>
      <span>${yuan_S.icon('eye')}${yuan_S.escapeHtml(data.yuan_author || '未署名')}</span>
      <span>${yuan_S.icon('calendar')}${yuan_S.formatDate(data.yuan_published_at)}</span>
      <span>${yuan_S.icon('eye')}${yuan_formatViews(data.yuan_views)}</span>`;
    yuan_modalContent.innerHTML =
      String(data.yuan_content || '')
        .split(/\n\s*\n/)
        .filter((yuan_para) => yuan_para.trim())
        .map((yuan_para) => `<p>${yuan_S.escapeHtml(yuan_para.trim())}</p>`)
        .join('') + yuan_tagsHtml(data.yuan_tags);

    yuan_modal.hidden = false;
    document.body.classList.add('yuan_news-modal-open');
  }

  function yuan_closeDetail() {
    yuan_modal.hidden = true;
    document.body.classList.remove('yuan_news-modal-open');
  }

  yuan_chipsBox.addEventListener('click', function (yuan_event) {
    const yuan_chip = yuan_event.target.closest('.yuan_chip');
    if (!yuan_chip) return;
    yuan_state.category = yuan_chip.dataset.category || '';
    yuan_state.page = 1;
    yuan_loadList();
  });

  yuan_pager.addEventListener('click', function (yuan_event) {
    const yuan_button = yuan_event.target.closest('button[data-page]');
    if (!yuan_button || yuan_button.disabled) return;
    const yuan_targetPage = Number(yuan_button.dataset.page);
    if (yuan_targetPage < 1 || yuan_targetPage === yuan_state.page) return;
    yuan_state.page = yuan_targetPage;
    yuan_loadList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  yuan_searchForm.addEventListener('submit', function (yuan_event) {
    yuan_event.preventDefault();
    yuan_state.keyword = yuan_searchInput.value.trim();
    yuan_state.page = 1;
    yuan_loadList();
  });

  document.addEventListener('click', function (yuan_event) {
    const yuan_card = yuan_event.target.closest('[data-id]');
    if (yuan_card) {
      yuan_openDetail(yuan_card.dataset.id);
      return;
    }
    if (yuan_event.target.closest('[data-yuan-close]') || yuan_event.target.closest('#newsModalClose')) {
      yuan_closeDetail();
    }
  });

  document.addEventListener('keydown', function (yuan_event) {
    if (yuan_event.key === 'Escape' && !yuan_modal.hidden) {
      yuan_closeDetail();
    }
  });

  yuan_featuredBox.addEventListener('keydown', function (yuan_event) {
    if (yuan_event.key !== 'Enter' && yuan_event.key !== ' ') return;
    const yuan_card = yuan_event.target.closest('[data-id]');
    if (!yuan_card) return;
    yuan_event.preventDefault();
    yuan_openDetail(yuan_card.dataset.id);
  });

  yuan_grid.addEventListener('keydown', function (yuan_event) {
    if (yuan_event.key !== 'Enter' && yuan_event.key !== ' ') return;
    const yuan_card = yuan_event.target.closest('[data-id]');
    if (!yuan_card) return;
    yuan_event.preventDefault();
    yuan_openDetail(yuan_card.dataset.id);
  });

  (async function yuan_init() {
    await Promise.all([yuan_loadFeatured(), yuan_loadCategories()]);
    await yuan_loadList();
  })();
})();
