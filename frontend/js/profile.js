/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 个人中心：登录校验、账号信息、收藏管理与设置 */
(function () {
  const yuan_TOKEN_KEY = 'yuan_token';
  const yuan_USER_KEY = 'yuan_user';
  const yuan_FAV_KEY = 'yuan_favorites';
  const yuan_BASE = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;

  const yuan_token = localStorage.getItem(yuan_TOKEN_KEY);
  if (!yuan_token) {
    window.location.replace('login.html?redirect=profile.html');
    return;
  }

  const yuan_el = (yuan_id) => document.getElementById(yuan_id);
  const yuan_S = window.yuan_survival;

  function yuan_escape(yuan_value) {
    if (yuan_S && typeof yuan_S.escapeHtml === 'function') return yuan_S.escapeHtml(yuan_value);
    return String(yuan_value == null ? '' : yuan_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yuan_date(yuan_value) {
    if (!yuan_value) return '—';
    const yuan_dateObj = new Date(yuan_value);
    if (Number.isNaN(yuan_dateObj.getTime())) return String(yuan_value).slice(0, 10);
    const yuan_pad = (yuan_num) => String(yuan_num).padStart(2, '0');
    return `${yuan_dateObj.getFullYear()}-${yuan_pad(yuan_dateObj.getMonth() + 1)}-${yuan_pad(yuan_dateObj.getDate())}`;
  }

  function yuan_readFavorites() {
    try {
      const yuan_list = JSON.parse(localStorage.getItem(yuan_FAV_KEY) || '[]');
      return Array.isArray(yuan_list) ? yuan_list.filter((yuan_id) => Number(yuan_id) > 0) : [];
    } catch (yuan_error) {
      return [];
    }
  }

  function yuan_writeFavorites(yuan_list) {
    localStorage.setItem(yuan_FAV_KEY, JSON.stringify(yuan_list));
    yuan_el('profileFavCount').textContent = `${yuan_list.length} 篇`;
  }

  function yuan_toLogin() {
    localStorage.removeItem(yuan_TOKEN_KEY);
    localStorage.removeItem(yuan_USER_KEY);
    window.location.replace('login.html?redirect=profile.html');
  }

  function yuan_renderUser(yuan_user) {
    const yuan_name = yuan_user.yuan_nickname || yuan_user.yuan_username || '用户';
    yuan_el('profileAvatar').textContent = yuan_name.slice(0, 1);
    yuan_el('profileNickname').textContent = yuan_name;
    yuan_el('profileAccount').textContent = `@${yuan_user.yuan_username}`;
    yuan_el('profileRole').textContent = yuan_user.yuan_role === 'admin' ? '管理员' : '普通用户';
    yuan_el('profileJoined').textContent = yuan_date(yuan_user.yuan_created_at);
    yuan_el('settingsUsername').textContent = yuan_user.yuan_username;
    yuan_el('settingsNickname').textContent = yuan_name;
  }

  async function yuan_loadUser() {
    const yuan_response = await fetch(`${yuan_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${yuan_token}` }
    });

    if (yuan_response.status === 401) {
      yuan_toLogin();
      return;
    }

    const yuan_data = await yuan_response.json();
    console.log('[个人中心] /api/auth/me 返回：', yuan_data);

    if (yuan_data.code === 0 && yuan_data.data && yuan_data.data.user) {
      yuan_renderUser(yuan_data.data.user);
      localStorage.setItem(yuan_USER_KEY, JSON.stringify(yuan_data.data.user));
      return;
    }

    const yuan_cached = localStorage.getItem(yuan_USER_KEY);
    if (yuan_cached) {
      try {
        yuan_renderUser(JSON.parse(yuan_cached));
      } catch (yuan_error) {
        console.error('[个人中心] 本地用户信息解析失败：', yuan_error);
      }
    }
  }

  async function yuan_loadFavorites() {
    const yuan_ids = yuan_readFavorites();
    yuan_el('profileFavCount').textContent = `${yuan_ids.length} 篇`;

    if (!yuan_ids.length) {
      yuan_el('favoriteGrid').innerHTML = `
        <div class="yuan_empty-state">
          <strong>还没有收藏文章</strong>
          在<a href="knowledge.html">科普知识库</a>打开任意文章，点击「收藏这篇文章」即可加入。
        </div>`;
      return;
    }

    const yuan_results = await Promise.all(yuan_ids.map(async (yuan_id) => {
      try {
        const yuan_response = await fetch(`${yuan_BASE}/api/articles/${yuan_id}`);
        const yuan_data = await yuan_response.json();
        return yuan_data.code === 0 ? yuan_data.data : null;
      } catch (yuan_error) {
        console.error(`[个人中心] 文章 ${yuan_id} 加载失败：`, yuan_error);
        return null;
      }
    }));

    const yuan_valid = yuan_results.filter(Boolean);
    console.log('[个人中心] 收藏文章加载结果：', yuan_valid);

    if (!yuan_valid.length) {
      yuan_el('favoriteGrid').innerHTML = `
        <div class="yuan_empty-state"><strong>收藏的文章已不存在</strong>可能已被删除，可以清空收藏后重新添加。</div>`;
      return;
    }

    yuan_el('favoriteGrid').innerHTML = yuan_valid.map((yuan_item) => `
      <article class="yuan_article-card yuan_profile-favcard">
        <a class="yuan_article-cover" href="detail.html?id=${yuan_item.yuan_id}">
          <img src="${yuan_escape(yuan_item.yuan_cover_image)}" alt="${yuan_escape(yuan_item.yuan_title)}" loading="lazy">
          <span class="yuan_article-tag">${yuan_escape(yuan_item.yuan_category_name)}</span>
        </a>
        <div class="yuan_article-body">
          <h3><a href="detail.html?id=${yuan_item.yuan_id}">${yuan_escape(yuan_item.yuan_title)}</a></h3>
          <p>${yuan_escape(yuan_item.yuan_summary)}</p>
          <div class="yuan_profile-favfoot">
            <span>${yuan_date(yuan_item.yuan_published_at)}</span>
            <button type="button" class="yuan_chip" data-unfav="${yuan_item.yuan_id}">取消收藏</button>
          </div>
        </div>
      </article>`).join('');

    yuan_el('favoriteGrid').querySelectorAll('[data-unfav]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', function () {
        const yuan_removeId = Number(yuan_btn.dataset.unfav);
        yuan_writeFavorites(yuan_readFavorites().filter((yuan_id) => yuan_id !== yuan_removeId));
        yuan_loadFavorites();
      });
    });
  }

  yuan_el('profileClearFav').addEventListener('click', function () {
    if (!yuan_readFavorites().length) return;
    yuan_writeFavorites([]);
    yuan_loadFavorites();
  });

  function yuan_logout() {
    localStorage.removeItem(yuan_TOKEN_KEY);
    localStorage.removeItem(yuan_USER_KEY);
    window.location.href = 'index.html';
  }

  yuan_el('profileLogout').addEventListener('click', yuan_logout);
  yuan_el('settingsLogout').addEventListener('click', yuan_logout);

  document.querySelectorAll('.yuan_profile-tab').forEach((yuan_tab) => {
    yuan_tab.addEventListener('click', function () {
      document.querySelectorAll('.yuan_profile-tab').forEach((yuan_item) => {
        yuan_item.classList.toggle('is-active', yuan_item === yuan_tab);
      });
      const yuan_panel = yuan_tab.dataset.panel;
      yuan_el('panelFavorites').hidden = yuan_panel !== 'favorites';
      yuan_el('panelSettings').hidden = yuan_panel !== 'settings';
    });
  });

  (async function yuan_init() {
    try {
      await yuan_loadUser();
      await yuan_loadFavorites();
    } catch (yuan_error) {
      console.error('[个人中心] 初始化失败：', yuan_error);
    }
  })();
})();
