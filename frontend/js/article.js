/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 文章详情页 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_params = new URLSearchParams(window.location.search);
  const yuan_id = Number(yuan_params.get('id'));

  const yuan_titleNode = document.getElementById('articleTitle');
  const yuan_categoryNode = document.getElementById('articleCategory');
  const yuan_metaNode = document.getElementById('articleMeta');
  const yuan_coverNode = document.getElementById('articleCover');
  const yuan_contentNode = document.getElementById('articleContent');
  const yuan_relatedSection = document.getElementById('relatedSection');
  const yuan_relatedGrid = document.getElementById('relatedGrid');

  function yuan_showError(yuan_message) {
    yuan_titleNode.textContent = '文章加载失败';
    yuan_contentNode.innerHTML = `<div class="yuan_empty-state"><strong>无法打开这篇文章</strong>${yuan_S.escapeHtml(yuan_message)}<br><a href="knowledge.html">返回知识库</a></div>`;
    yuan_metaNode.innerHTML = '';
    yuan_coverNode.style.display = 'none';
  }

  function yuan_initFavorite(yuan_articleId) {
    const yuan_favBtn = document.getElementById('articleFav');
    if (!yuan_favBtn || !yuan_articleId) return;

    const yuan_KEY = 'yuan_favorites';
    const yuan_read = () => {
      try {
        const yuan_list = JSON.parse(localStorage.getItem(yuan_KEY) || '[]');
        return Array.isArray(yuan_list) ? yuan_list.map(Number) : [];
      } catch (yuan_error) {
        return [];
      }
    };

    const yuan_paint = () => {
      const yuan_saved = yuan_read().includes(Number(yuan_articleId));
      yuan_favBtn.textContent = yuan_saved ? '已收藏 · 点击取消' : '收藏这篇文章';
      yuan_favBtn.classList.toggle('is-saved', yuan_saved);
    };

    yuan_favBtn.hidden = false;
    yuan_paint();

    yuan_favBtn.addEventListener('click', () => {
      const yuan_list = yuan_read();
      const yuan_idNum = Number(yuan_articleId);
      const yuan_next = yuan_list.includes(yuan_idNum)
        ? yuan_list.filter((yuan_item) => yuan_item !== yuan_idNum)
        : [...yuan_list, yuan_idNum];

      localStorage.setItem(yuan_KEY, JSON.stringify(yuan_next));
      yuan_paint();
      console.log('[文章详情] 收藏列表更新：', yuan_next);
    });
  }

  async function yuan_init() {
    if (!yuan_id) {
      yuan_showError('缺少文章编号');
      return;
    }

    try {
      const yuan_article = await yuan_S.get(`/api/articles/${yuan_id}`);

      document.title = `${yuan_article.yuan_title} | 荒野求生科普站`;
      yuan_titleNode.textContent = yuan_article.yuan_title;
      yuan_categoryNode.textContent = yuan_article.yuan_category_name;
      yuan_metaNode.innerHTML = `
        <span>${yuan_S.icon('calendar')}${yuan_S.formatDate(yuan_article.yuan_published_at)}</span>
        <span>${yuan_S.icon('eye')}${yuan_S.formatNumber(yuan_article.yuan_read_count)} 次阅读</span>
        <span>${yuan_S.icon('check')}作者 ${yuan_S.escapeHtml(yuan_article.yuan_author)}</span>`;

      if (yuan_article.yuan_cover_image) {
        yuan_coverNode.innerHTML = `<img src="${yuan_S.escapeHtml(yuan_article.yuan_cover_image)}" alt="${yuan_S.escapeHtml(yuan_article.yuan_title)}">`;
      } else {
        yuan_coverNode.style.display = 'none';
      }

      yuan_contentNode.innerHTML = yuan_article.yuan_content;

      yuan_initFavorite(yuan_article.yuan_id);

      if (yuan_article.yuan_related && yuan_article.yuan_related.length) {
        yuan_relatedSection.hidden = false;
        yuan_relatedGrid.innerHTML = yuan_article.yuan_related.map(function (yuan_item) {
          return `
            <a class="yuan_related-card" href="detail.html?id=${yuan_item.yuan_id}">
              <h3>${yuan_S.escapeHtml(yuan_item.yuan_title)}</h3>
              <p>${yuan_S.escapeHtml(yuan_item.yuan_summary)}</p>
              <span>继续阅读 →</span>
            </a>`;
        }).join('');
      }

      console.log('[文章详情] 渲染完成', yuan_article);
    } catch (yuan_error) {
      console.error('[文章详情] 加载失败', yuan_error);
      yuan_showError(yuan_error.message);
    }
  }

  yuan_init();
})();
