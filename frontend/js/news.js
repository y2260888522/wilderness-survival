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

  /* 远端表仍是 yuan_ 前缀，这里用 PostgREST 别名映射为 yang_ 字段，渲染层无需区分数据来源 */
  const yang_SELECT = [
    'yang_id:yuan_id',
    'yang_title:yuan_title',
    'yang_summary:yuan_summary',
    'yang_content:yuan_content',
    'yang_category:yuan_category',
    'yang_source:yuan_source',
    'yang_author:yuan_author',
    'yang_cover_url:yuan_cover_url',
    'yang_tags:yuan_tags',
    'yang_views:yuan_views',
    'yang_is_featured:yuan_is_featured',
    'yang_published_at:yuan_published_at',
    'yang_created_at:yuan_created_at'
  ].join(',');

  const yang_LOCAL_URL = 'data/yang_ai_news.json';
  const yang_TIMEOUT = 8000;
  let yang_localRows = null;
  let yang_offline = false;

  function yang_timeout(yang_promise) {
    return Promise.race([
      yang_promise,
      new Promise(function (yang_resolve, yang_reject) {
        setTimeout(function () {
          yang_reject(new Error('Supabase 请求超时'));
        }, yang_TIMEOUT);
      })
    ]);
  }

  async function yang_localData() {
    if (yang_localRows) return yang_localRows;
    const yang_res = await fetch(yang_LOCAL_URL, { cache: 'no-store' });
    if (!yang_res.ok) throw new Error('本地缓存数据加载失败');
    yang_localRows = await yang_res.json();
    return yang_localRows;
  }

  function yang_sortByDate(yang_a, yang_b) {
    return new Date(yang_b.yang_published_at) - new Date(yang_a.yang_published_at);
  }

  function yang_useOffline(yang_reason) {
    if (!yang_offline) {
      console.warn('[AI 新闻] Supabase 不可用，切换本地缓存数据：', yang_reason);
    }
    yang_offline = true;
  }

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
    let yang_list = null;
    try {
      const { data, error } = await yang_timeout(
        yang_client
          .from('yuan_ai_news')
          .select(yang_SELECT)
          .eq('yuan_is_featured', true)
          .order('yuan_published_at', { ascending: false })
          .limit(2)
      );
      if (error) throw error;
      console.log('[AI 新闻] 头条数据', data);
      yang_list = data || [];
    } catch (yang_err) {
      yang_useOffline(yang_err.message || yang_err);
      const yang_rows = await yang_localData();
      yang_list = yang_rows.filter((yang_news) => yang_news.yang_is_featured).sort(yang_sortByDate).slice(0, 2);
    }
    yang_renderFeatured(yang_list);
  }

  async function yang_loadCategories() {
    let yang_categories = [];
    try {
      const { data, error } = await yang_timeout(
        yang_client
          .from('yuan_ai_news')
          .select('yang_category:yuan_category')
          .order('yuan_category', { ascending: true })
      );
      if (error) throw error;
      yang_categories = Array.from(new Set((data || []).map((yang_row) => yang_row.yang_category).filter(Boolean)));
    } catch (yang_err) {
      yang_useOffline(yang_err.message || yang_err);
      const yang_rows = await yang_localData();
      yang_categories = Array.from(
        new Set(yang_rows.map((yang_row) => yang_row.yang_category).filter(Boolean))
      ).sort();
    }

    yang_chipsBox.innerHTML =
      '<button class="yang_chip" type="button" data-category="">全部</button>' +
      yang_categories
        .map((yang_name) => `<button class="yang_chip" type="button" data-category="${yang_S.escapeHtml(yang_name)}">${yang_S.escapeHtml(yang_name)}</button>`)
        .join('');
    yang_updateChips();
    console.log('[AI 新闻] 分类列表', yang_categories);
  }

  function yang_renderEmpty() {
    yang_grid.innerHTML = `
        <div class="yang_empty-state">
          <strong>没有找到相关新闻</strong>
          换一个关键词，或切换到「全部」分类试试。
        </div>`;
    yang_renderPager(0);
  }

  async function yang_loadLocalList() {
    const yang_rows = await yang_localData();
    const yang_kw = yang_state.keyword.trim().toLowerCase();
    let yang_filtered = yang_rows.slice();

    if (yang_state.category) {
      yang_filtered = yang_filtered.filter((yang_news) => yang_news.yang_category === yang_state.category);
    }
    if (yang_kw) {
      yang_filtered = yang_filtered.filter((yang_news) =>
        [yang_news.yang_title, yang_news.yang_summary, yang_news.yang_source, yang_news.yang_author]
          .concat(yang_news.yang_tags || [])
          .join(' ')
          .toLowerCase()
          .includes(yang_kw)
      );
    }

    yang_filtered.sort(yang_sortByDate);
    const yang_total = yang_filtered.length;
    if (!yang_total) {
      yang_renderEmpty();
      return;
    }

    const yang_from = (yang_state.page - 1) * yang_state.pageSize;
    const yang_pageRows = yang_filtered.slice(yang_from, yang_from + yang_state.pageSize);
    const yang_tip = `<div class="yang_offline-tip">当前网络无法访问 Supabase，已自动切换到本地缓存数据（共 ${yang_total} 条）。</div>`;

    console.log('[AI 新闻] 本地缓存数据', { total: yang_total, page: yang_state.page, list: yang_pageRows });
    yang_grid.innerHTML = yang_tip + yang_pageRows.map(yang_renderCard).join('');
    yang_renderPager(yang_total);
  }

  async function yang_loadList() {
    yang_updateChips();
    yang_grid.innerHTML = yang_skeleton;

    try {
      const yang_from = (yang_state.page - 1) * yang_state.pageSize;
      let yang_query = yang_client
        .from('yuan_ai_news')
        .select(yang_SELECT, { count: 'exact' })
        .order('yuan_published_at', { ascending: false })
        .range(yang_from, yang_from + yang_state.pageSize - 1);

      if (yang_state.category) {
        yang_query = yang_query.eq('yuan_category', yang_state.category);
      }

      if (yang_state.keyword) {
        const yang_kw = yang_state.keyword.replace(/[,()%*]/g, ' ').trim();
        if (yang_kw) {
          yang_query = yang_query.or(
            `yuan_title.ilike.%${yang_kw}%,yuan_summary.ilike.%${yang_kw}%,yuan_source.ilike.%${yang_kw}%`
          );
        }
      }

      const { data, count, error } = await yang_timeout(yang_query);
      if (error) throw error;

      console.log('[AI 新闻] 列表数据', { count, list: data });

      if (!data || !data.length) {
        yang_renderEmpty();
        return;
      }

      yang_grid.innerHTML = data.map(yang_renderCard).join('');
      yang_renderPager(count || 0);
    } catch (yang_err) {
      yang_useOffline(yang_err.message || yang_err);
      await yang_loadLocalList();
    }
  }

  async function yang_openDetail(yang_id) {
    console.log('[AI 新闻] 打开详情', yang_id);
    let data = null;
    try {
      const yang_result = await yang_timeout(
        yang_client.from('yuan_ai_news').select(yang_SELECT).eq('yuan_id', yang_id).single()
      );
      if (yang_result.error) throw yang_result.error;
      data = yang_result.data;
    } catch (yang_err) {
      yang_useOffline(yang_err.message || yang_err);
      const yang_rows = await yang_localData();
      data = yang_rows.find((yang_news) => String(yang_news.yang_id) === String(yang_id)) || null;
    }

    if (!data) {
      console.error('[AI 新闻] 详情数据为空', yang_id);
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
