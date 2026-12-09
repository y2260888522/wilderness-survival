/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 个人中心：登录校验、账号信息、收藏管理与设置 */
(function () {
  const yang_TOKEN_KEY = 'yang_token';
  const yang_USER_KEY = 'yang_user';
  const yang_FAV_KEY = 'yang_favorites';
  const yang_BASE = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;

  const yang_token = localStorage.getItem(yang_TOKEN_KEY);
  if (!yang_token) {
    window.location.replace('login.html?redirect=profile.html');
    return;
  }

  const yang_el = (yang_id) => document.getElementById(yang_id);
  const yang_S = window.yang_survival;

  function yang_escape(yang_value) {
    if (yang_S && typeof yang_S.escapeHtml === 'function') return yang_S.escapeHtml(yang_value);
    return String(yang_value == null ? '' : yang_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yang_date(yang_value) {
    if (!yang_value) return '—';
    const yang_dateObj = new Date(yang_value);
    if (Number.isNaN(yang_dateObj.getTime())) return String(yang_value).slice(0, 10);
    const yang_pad = (yang_num) => String(yang_num).padStart(2, '0');
    return `${yang_dateObj.getFullYear()}-${yang_pad(yang_dateObj.getMonth() + 1)}-${yang_pad(yang_dateObj.getDate())}`;
  }

  function yang_readFavorites() {
    try {
      const yang_list = JSON.parse(localStorage.getItem(yang_FAV_KEY) || '[]');
      return Array.isArray(yang_list) ? yang_list.filter((yang_id) => Number(yang_id) > 0) : [];
    } catch (yang_error) {
      return [];
    }
  }

  function yang_writeFavorites(yang_list) {
    localStorage.setItem(yang_FAV_KEY, JSON.stringify(yang_list));
    yang_el('profileFavCount').textContent = `${yang_list.length} 篇`;
  }

  function yang_toLogin() {
    localStorage.removeItem(yang_TOKEN_KEY);
    localStorage.removeItem(yang_USER_KEY);
    window.location.replace('login.html?redirect=profile.html');
  }

  function yang_renderUser(yang_user) {
    const yang_name = yang_user.yang_nickname || yang_user.yang_username || '用户';
    yang_el('profileAvatar').textContent = yang_name.slice(0, 1);
    yang_el('profileNickname').textContent = yang_name;
    yang_el('profileAccount').textContent = `@${yang_user.yang_username}`;
    yang_el('profileRole').textContent = yang_user.yang_role === 'admin' ? '管理员' : '普通用户';
    yang_el('profileJoined').textContent = yang_date(yang_user.yang_created_at);
    yang_el('settingsUsername').textContent = yang_user.yang_username;
    yang_el('settingsNickname').textContent = yang_name;
  }

  async function yang_loadUser() {
    const yang_response = await fetch(`${yang_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${yang_token}` }
    });

    if (yang_response.status === 401) {
      yang_toLogin();
      return;
    }

    const yang_data = await yang_response.json();
    console.log('[个人中心] /api/auth/me 返回：', yang_data);

    if (yang_data.code === 0 && yang_data.data && yang_data.data.user) {
      yang_renderUser(yang_data.data.user);
      localStorage.setItem(yang_USER_KEY, JSON.stringify(yang_data.data.user));
      return;
    }

    const yang_cached = localStorage.getItem(yang_USER_KEY);
    if (yang_cached) {
      try {
        yang_renderUser(JSON.parse(yang_cached));
      } catch (yang_error) {
        console.error('[个人中心] 本地用户信息解析失败：', yang_error);
      }
    }
  }

  async function yang_loadFavorites() {
    const yang_ids = yang_readFavorites();
    yang_el('profileFavCount').textContent = `${yang_ids.length} 篇`;

    if (!yang_ids.length) {
      yang_el('favoriteGrid').innerHTML = `
        <div class="yang_empty-state">
          <strong>还没有收藏文章</strong>
          在<a href="knowledge.html">科普知识库</a>打开任意文章，点击「收藏这篇文章」即可加入。
        </div>`;
      return;
    }

    const yang_results = await Promise.all(yang_ids.map(async (yang_id) => {
      try {
        const yang_response = await fetch(`${yang_BASE}/api/articles/${yang_id}`);
        const yang_data = await yang_response.json();
        return yang_data.code === 0 ? yang_data.data : null;
      } catch (yang_error) {
        console.error(`[个人中心] 文章 ${yang_id} 加载失败：`, yang_error);
        return null;
      }
    }));

    const yang_valid = yang_results.filter(Boolean);
    console.log('[个人中心] 收藏文章加载结果：', yang_valid);

    if (!yang_valid.length) {
      yang_el('favoriteGrid').innerHTML = `
        <div class="yang_empty-state"><strong>收藏的文章已不存在</strong>可能已被删除，可以清空收藏后重新添加。</div>`;
      return;
    }

    yang_el('favoriteGrid').innerHTML = yang_valid.map((yang_item) => `
      <article class="yang_article-card yang_profile-favcard">
        <a class="yang_article-cover" href="detail.html?id=${yang_item.yang_id}">
          <img src="${yang_escape(yang_item.yang_cover_image)}" alt="${yang_escape(yang_item.yang_title)}" loading="lazy">
          <span class="yang_article-tag">${yang_escape(yang_item.yang_category_name)}</span>
        </a>
        <div class="yang_article-body">
          <h3><a href="detail.html?id=${yang_item.yang_id}">${yang_escape(yang_item.yang_title)}</a></h3>
          <p>${yang_escape(yang_item.yang_summary)}</p>
          <div class="yang_profile-favfoot">
            <span>${yang_date(yang_item.yang_published_at)}</span>
            <button type="button" class="yang_chip" data-unfav="${yang_item.yang_id}">取消收藏</button>
          </div>
        </div>
      </article>`).join('');

    yang_el('favoriteGrid').querySelectorAll('[data-unfav]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', function () {
        const yang_removeId = Number(yang_btn.dataset.unfav);
        yang_writeFavorites(yang_readFavorites().filter((yang_id) => yang_id !== yang_removeId));
        yang_loadFavorites();
      });
    });
  }

  yang_el('profileClearFav').addEventListener('click', function () {
    if (!yang_readFavorites().length) return;
    yang_writeFavorites([]);
    yang_loadFavorites();
  });

  function yang_logout() {
    localStorage.removeItem(yang_TOKEN_KEY);
    localStorage.removeItem(yang_USER_KEY);
    window.location.href = 'index.html';
  }

  yang_el('profileLogout').addEventListener('click', yang_logout);
  yang_el('settingsLogout').addEventListener('click', yang_logout);

  document.querySelectorAll('.yang_profile-tab').forEach((yang_tab) => {
    yang_tab.addEventListener('click', function () {
      document.querySelectorAll('.yang_profile-tab').forEach((yang_item) => {
        yang_item.classList.toggle('is-active', yang_item === yang_tab);
      });
      const yang_panel = yang_tab.dataset.panel;
      yang_el('panelFavorites').hidden = yang_panel !== 'favorites';
      yang_el('panelSettings').hidden = yang_panel !== 'settings';
    });
  });

  (async function yang_init() {
    try {
      await yang_loadUser();
      await yang_loadFavorites();
    } catch (yang_error) {
      console.error('[个人中心] 初始化失败：', yang_error);
    }
  })();
})();
