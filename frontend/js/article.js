/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 文章详情页 */
(function () {
  const yang_S = window.yang_survival;
  const yang_params = new URLSearchParams(window.location.search);
  const yang_id = Number(yang_params.get('id'));

  const yang_titleNode = document.getElementById('articleTitle');
  const yang_categoryNode = document.getElementById('articleCategory');
  const yang_metaNode = document.getElementById('articleMeta');
  const yang_coverNode = document.getElementById('articleCover');
  const yang_contentNode = document.getElementById('articleContent');
  const yang_relatedSection = document.getElementById('relatedSection');
  const yang_relatedGrid = document.getElementById('relatedGrid');

  function yang_showError(yang_message) {
    yang_titleNode.textContent = '文章加载失败';
    yang_contentNode.innerHTML = `<div class="yang_empty-state"><strong>无法打开这篇文章</strong>${yang_S.escapeHtml(yang_message)}<br><a href="knowledge.html">返回知识库</a></div>`;
    yang_metaNode.innerHTML = '';
    yang_coverNode.style.display = 'none';
  }

  function yang_initFavorite(yang_articleId) {
    const yang_favBtn = document.getElementById('articleFav');
    if (!yang_favBtn || !yang_articleId) return;

    const yang_KEY = 'yang_favorites';
    const yang_read = () => {
      try {
        const yang_list = JSON.parse(localStorage.getItem(yang_KEY) || '[]');
        return Array.isArray(yang_list) ? yang_list.map(Number) : [];
      } catch (yang_error) {
        return [];
      }
    };

    const yang_paint = () => {
      const yang_saved = yang_read().includes(Number(yang_articleId));
      yang_favBtn.textContent = yang_saved ? '已收藏 · 点击取消' : '收藏这篇文章';
      yang_favBtn.classList.toggle('is-saved', yang_saved);
    };

    yang_favBtn.hidden = false;
    yang_paint();

    yang_favBtn.addEventListener('click', () => {
      const yang_list = yang_read();
      const yang_idNum = Number(yang_articleId);
      const yang_next = yang_list.includes(yang_idNum)
        ? yang_list.filter((yang_item) => yang_item !== yang_idNum)
        : [...yang_list, yang_idNum];

      localStorage.setItem(yang_KEY, JSON.stringify(yang_next));
      yang_paint();
      console.log('[文章详情] 收藏列表更新：', yang_next);
    });
  }

  async function yang_init() {
    if (!yang_id) {
      yang_showError('缺少文章编号');
      return;
    }

    try {
      const yang_article = await yang_S.get(`/api/articles/${yang_id}`);

      document.title = `${yang_article.yang_title} | 荒野求生科普站`;
      yang_titleNode.textContent = yang_article.yang_title;
      yang_categoryNode.textContent = yang_article.yang_category_name;
      yang_metaNode.innerHTML = `
        <span>${yang_S.icon('calendar')}${yang_S.formatDate(yang_article.yang_published_at)}</span>
        <span>${yang_S.icon('eye')}${yang_S.formatNumber(yang_article.yang_read_count)} 次阅读</span>
        <span>${yang_S.icon('check')}作者 ${yang_S.escapeHtml(yang_article.yang_author)}</span>`;

      if (yang_article.yang_cover_image) {
        yang_coverNode.innerHTML = `<img src="${yang_S.escapeHtml(yang_article.yang_cover_image)}" alt="${yang_S.escapeHtml(yang_article.yang_title)}">`;
      } else {
        yang_coverNode.style.display = 'none';
      }

      yang_contentNode.innerHTML = yang_article.yang_content;

      yang_initFavorite(yang_article.yang_id);

      if (yang_article.yang_related && yang_article.yang_related.length) {
        yang_relatedSection.hidden = false;
        yang_relatedGrid.innerHTML = yang_article.yang_related.map(function (yang_item) {
          return `
            <a class="yang_related-card" href="detail.html?id=${yang_item.yang_id}">
              <h3>${yang_S.escapeHtml(yang_item.yang_title)}</h3>
              <p>${yang_S.escapeHtml(yang_item.yang_summary)}</p>
              <span>继续阅读 →</span>
            </a>`;
        }).join('');
      }

      console.log('[文章详情] 渲染完成', yang_article);
    } catch (yang_error) {
      console.error('[文章详情] 加载失败', yang_error);
      yang_showError(yang_error.message);
    }
  }

  yang_init();
})();
