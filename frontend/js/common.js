/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 公共脚本：图标、接口请求、格式化与导航交互 */
(function () {
  /* 统一导航配置：所有页面共用，避免各页导航不一致 */
  const yang_NAV_CONFIG = [
    { label: '首页', href: 'index.html' },
    {
      label: '知识内容',
      children: [
        { label: '科普知识库', href: 'knowledge.html' },
        { label: '求生技能', href: 'skills.html' },
        { label: '装备清单', href: 'gear.html' },
        { label: '求生自测', href: 'quiz.html' }
      ]
    },
    {
      label: 'AI 能力',
      children: [
        { label: 'AI 问答', href: 'ai.html' },
        { label: 'RAG 知识库', href: 'kb.html' },
        { label: '评论分析', href: 'review.html' },
        { label: '图像识别', href: 'vision.html' },
        { label: '语音识别', href: 'speech.html' },
        { label: 'Supabase 聊天', href: 'supabase-chat.html' },
        { label: 'AI 新闻', href: 'news.html' }
      ]
    },
    {
      label: '我的',
      children: [
        { label: '个人中心', href: 'profile.html' },
        { label: '个人简历', href: 'resume.html' },
        { label: '后台管理', href: 'admin.html' },
        { label: '登录 / 注册', href: 'login.html' }
      ]
    }
  ];

  function yang_currentPage() {
    const yang_file = window.location.pathname.split('/').pop() || 'index.html';
    return yang_file === '' ? 'index.html' : yang_file;
  }

  function yang_renderNav() {
    const yang_nav = document.getElementById('siteNav');
    if (!yang_nav || yang_nav.dataset.yuanRendered === 'true') return;

    const yang_current = yang_currentPage();
    const yang_html = yang_NAV_CONFIG.map((yang_item) => {
      if (!yang_item.children) {
        const yang_active = yang_item.href === yang_current ? ' class="yang_active"' : '';
        return `<a href="${yang_item.href}"${yang_active}>${yang_item.label}</a>`;
      }

      const yang_hasActive = yang_item.children.some((yang_child) => yang_child.href === yang_current);
      const yang_items = yang_item.children.map((yang_child) => {
        const yang_active = yang_child.href === yang_current ? ' class="yang_active"' : '';
        return `<a href="${yang_child.href}"${yang_active}>${yang_child.label}</a>`;
      }).join('');

      return `<div class="yang_nav-group${yang_hasActive ? ' is-active' : ''}">
        <button type="button" class="yang_nav-grouptitle" aria-haspopup="true" aria-expanded="false">${yang_item.label}<span class="yang_nav-caret" aria-hidden="true"></span></button>
        <div class="yang_nav-menu">${yang_items}</div>
      </div>`;
    }).join('');

    yang_nav.innerHTML = yang_html;
    yang_nav.dataset.yuanRendered = 'true';

    yang_nav.querySelectorAll('.yang_nav-group').forEach((yang_group) => {
      const yang_btn = yang_group.querySelector('.yang_nav-grouptitle');

      yang_btn.addEventListener('click', (yang_event) => {
        yang_event.preventDefault();
        const yang_opened = yang_group.classList.contains('is-open');
        yang_nav.querySelectorAll('.yang_nav-group.is-open').forEach((yang_other) => {
          yang_other.classList.remove('is-open');
          yang_other.querySelector('.yang_nav-grouptitle').setAttribute('aria-expanded', 'false');
        });
        if (!yang_opened) {
          yang_group.classList.add('is-open');
          yang_btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.addEventListener('click', (yang_event) => {
      if (yang_nav.contains(yang_event.target)) return;
      yang_nav.querySelectorAll('.yang_nav-group.is-open').forEach((yang_group) => {
        yang_group.classList.remove('is-open');
        yang_group.querySelector('.yang_nav-grouptitle').setAttribute('aria-expanded', 'false');
      });
    });
  }

  yang_renderNav();

  const yang_ICONS = {
    mountain: '<path d="M3 20h18L14.5 8l-2.6 5-2.4-4L3 20z"/><path d="M10.9 9.2l1 1.9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    water: '<path d="M12 2.7l5.2 5.7a7.3 7.3 0 1 1-10.4 0L12 2.7z"/>',
    fire: '<path d="M12 3c.7 2.8 3 4.4 4.7 6.6A6.7 6.7 0 0 1 12 21a6.7 6.7 0 0 1-4.7-11.4C9 7.4 11.3 5.8 12 3z"/><path d="M12 17.5c1.4-.9 1.7-2.6.6-3.9-.4 1-1.5 1.6-1.5 2.8 0 .6.3 1 .9 1.1z"/>',
    shelter: '<path d="M3 20L12 4l9 16"/><path d="M8.6 20l3.4-6 3.4 6"/>',
    navigation: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2z"/>',
    firstaid: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6"/><path d="M12 10v5M9.5 12.5h5"/>',
    food: '<path d="M11 20a7 7 0 0 1-1.6-13.8C15 5.6 16.6 5 18.5 3c1 2 1.5 4.2 1.5 7.5 0 5.2-4 9.5-9 9.5z"/><path d="M3 21c0-3.1 2-5.3 5.2-6C11 14.5 12.5 13 13.5 12"/>',
    weather: '<path d="M17.5 18H7a4.5 4.5 0 0 1-.7-8.9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/>',
    signal: '<path d="M4.9 4.9a10 10 0 0 0 0 14.2M19.1 19.1a10 10 0 0 0 0-14.2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 15.5a5 5 0 0 0 0-7"/><circle cx="12" cy="12" r="1.8"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9L12 3.5z"/>',
    weight: '<path d="M6 8h12l2 12H4L6 8z"/><circle cx="12" cy="5.5" r="2.5"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    warning: '<path d="M12 3l9.5 17h-19L12 3z"/><path d="M12 9v5M12 17.2h.01"/>'
  };

  function yang_icon(yang_name, yang_className) {
    const yang_body = yang_ICONS[yang_name] || '';
    return `<svg class="${yang_className || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${yang_body}</svg>`;
  }

  async function yang_get(yang_path, yang_params) {
    const yang_base = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
    const yang_url = new URL(yang_path, yang_base);
    if (yang_params) {
      Object.keys(yang_params).forEach((yang_key) => {
        const yang_value = yang_params[yang_key];
        if (yang_value !== undefined && yang_value !== null && yang_value !== '' && yang_value !== 0) {
          yang_url.searchParams.set(yang_key, yang_value);
        }
      });
    }

    let yang_response;
    try {
      yang_response = await fetch(yang_url.toString());
    } catch (yang_error) {
      console.error(`[接口] ${yang_url.toString()} 请求失败`, yang_error);
      throw new Error('无法连接后端服务，请先启动 http://localhost:8325 后再访问');
    }

    if (!yang_response.ok) {
      throw new Error(`请求失败（${yang_response.status}）`);
    }

    const yang_payload = await yang_response.json();
    console.log(`[接口] ${yang_url.pathname}${yang_url.search} →`, yang_payload);

    if (yang_payload.code !== 0) {
      throw new Error(yang_payload.msg || '接口返回异常');
    }
    return yang_payload.data;
  }

  function yang_escapeHtml(yang_value) {
    return String(yang_value === null || yang_value === undefined ? '' : yang_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function yang_formatNumber(yang_value) {
    const yang_number = Number(yang_value) || 0;
    if (yang_number >= 10000) {
      return `${(yang_number / 10000).toFixed(1).replace(/\.0$/, '')} 万`;
    }
    return String(yang_number);
  }

  function yang_formatDate(yang_value) {
    if (!yang_value) return '';
    const yang_date = new Date(yang_value);
    if (Number.isNaN(yang_date.getTime())) return String(yang_value).slice(0, 10);
    const yang_pad = (yang_num) => String(yang_num).padStart(2, '0');
    return `${yang_date.getFullYear()}-${yang_pad(yang_date.getMonth() + 1)}-${yang_pad(yang_date.getDate())}`;
  }

  function yang_initNav() {
    const yang_header = document.querySelector('.yang_site-header');
    const yang_toggle = document.getElementById('navToggle');
    const yang_nav = document.getElementById('siteNav');

    if (yang_toggle && yang_nav) {
      yang_toggle.addEventListener('click', () => {
        yang_nav.classList.toggle('yang_is-open');
      });
    }

    if (yang_header) {
      const yang_onScroll = () => yang_header.classList.toggle('yang_is-scrolled', window.scrollY > 8);
      yang_onScroll();
      window.addEventListener('scroll', yang_onScroll, { passive: true });
    }

    const yang_year = document.getElementById('currentYear');
    if (yang_year) {
      yang_year.textContent = new Date().getFullYear();
    }
  }

  function yang_renderArticleCard(yang_article) {
    const yang_cover = yang_article.yang_cover_image
      ? `<img src="${yang_escapeHtml(yang_article.yang_cover_image)}" alt="${yang_escapeHtml(yang_article.yang_title)}" loading="lazy">`
      : '';
    return `
      <a class="yang_article-card" href="detail.html?id=${yang_article.yang_id}">
        <div class="yang_article-cover">
          ${yang_cover}
          <span class="yang_article-tag">${yang_escapeHtml(yang_article.yang_category_name || '科普')}</span>
        </div>
        <div class="yang_article-body">
          <h3>${yang_escapeHtml(yang_article.yang_title)}</h3>
          <p>${yang_escapeHtml(yang_article.yang_summary)}</p>
          <div class="yang_article-meta">
            <span>${yang_icon('calendar')}${yang_formatDate(yang_article.yang_published_at)}</span>
            <span>${yang_icon('eye')}${yang_formatNumber(yang_article.yang_read_count)}</span>
          </div>
        </div>
      </a>`;
  }

  function yang_renderSkillCard(yang_skill) {
    const yang_steps = String(yang_skill.yang_steps || '')
      .split('\n')
      .map((yang_step) => yang_step.trim())
      .filter(Boolean)
      .map((yang_step) => `<li>${yang_escapeHtml(yang_step)}</li>`)
      .join('');
    return `
      <article class="yang_skill-card">
        <div class="yang_skill-top">
          <h3>${yang_escapeHtml(yang_skill.yang_name)}</h3>
          <span class="yang_skill-badge yang_level-${yang_escapeHtml(yang_skill.yang_difficulty)}">${yang_escapeHtml(yang_skill.yang_difficulty)}</span>
        </div>
        <div class="yang_skill-meta">
          <span>${yang_icon('pin')}${yang_escapeHtml(yang_skill.yang_environment)}</span>
          <span>${yang_icon('clock')}${yang_escapeHtml(yang_skill.yang_duration)}</span>
        </div>
        <details>
          <summary>${yang_icon('chevronRight')}查看操作步骤</summary>
          <ol class="yang_skill-steps">${yang_steps}</ol>
          <p class="yang_skill-caution">${yang_escapeHtml(yang_skill.yang_caution)}</p>
        </details>
      </article>`;
  }

  function yang_renderGearCard(yang_gear) {
    return `
      <article class="yang_gear-card">
        <div class="yang_gear-image">
          <img src="${yang_escapeHtml(yang_gear.yang_image)}" alt="${yang_escapeHtml(yang_gear.yang_name)}" loading="lazy">
        </div>
        <div class="yang_gear-body">
          <span class="yang_gear-cat">${yang_escapeHtml(yang_gear.yang_category)}</span>
          <h3>${yang_escapeHtml(yang_gear.yang_name)}</h3>
          <p class="yang_gear-purpose">${yang_escapeHtml(yang_gear.yang_purpose)}</p>
          <div class="yang_gear-meta">
            <span>${yang_escapeHtml(yang_gear.yang_weight)} · 评分 ${Number(yang_gear.yang_rating)}</span>
            <span class="yang_gear-price">¥${Number(yang_gear.yang_price).toFixed(0)}</span>
          </div>
        </div>
      </article>`;
  }

  function yang_renderTipItem(yang_tip) {
    return `
      <li class="yang_tip-item">
        <span class="yang_tip-level yang_level-${yang_escapeHtml(yang_tip.yang_level)}">${yang_escapeHtml(yang_tip.yang_level)}</span>
        <div>
          <h4>${yang_escapeHtml(yang_tip.yang_title)}</h4>
          <p>${yang_escapeHtml(yang_tip.yang_content)}</p>
        </div>
      </li>`;
  }

  window.yang_survival = {
    icon: yang_icon,
    get: yang_get,
    escapeHtml: yang_escapeHtml,
    formatNumber: yang_formatNumber,
    formatDate: yang_formatDate,
    renderArticleCard: yang_renderArticleCard,
    renderSkillCard: yang_renderSkillCard,
    renderGearCard: yang_renderGearCard,
    renderTipItem: yang_renderTipItem,
    initNav: yang_initNav
  };

  yang_initNav();
})();

/* 登录状态入口：已登录显示昵称与退出，未登录显示登录 */
(function () {
  const yang_authNav = document.getElementById('siteNav');
  if (!yang_authNav || document.body.dataset.yuanAuthPage === 'true') return;

  const yang_token = localStorage.getItem('yang_token');
  let yang_user = null;
  try {
    yang_user = JSON.parse(localStorage.getItem('yang_user') || 'null');
  } catch (yang_error) {
    yang_user = null;
  }

  const yang_link = document.createElement('a');
  yang_link.id = 'yuanNavAuth';

  if (yang_token && yang_user) {
    yang_link.href = '#';
    yang_link.className = 'yang_nav-auth';
    yang_link.textContent = `${yang_user.yang_nickname || yang_user.yang_username} · 退出`;
    yang_link.addEventListener('click', (yang_event) => {
      yang_event.preventDefault();
      localStorage.removeItem('yang_token');
      localStorage.removeItem('yang_user');
      window.location.reload();
    });
    console.log('[登录状态] 当前登录用户：', yang_user);
  } else {
    yang_link.href = 'login.html';
    yang_link.className = 'yang_nav-auth';
    yang_link.textContent = '登录';
  }

  yang_authNav.appendChild(yang_link);
})();
