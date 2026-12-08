/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 公共脚本：图标、接口请求、格式化与导航交互 */
(function () {
  /* 统一导航配置：所有页面共用，避免各页导航不一致 */
  const yuan_NAV_CONFIG = [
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

  function yuan_currentPage() {
    const yuan_file = window.location.pathname.split('/').pop() || 'index.html';
    return yuan_file === '' ? 'index.html' : yuan_file;
  }

  function yuan_renderNav() {
    const yuan_nav = document.getElementById('siteNav');
    if (!yuan_nav || yuan_nav.dataset.yuanRendered === 'true') return;

    const yuan_current = yuan_currentPage();
    const yuan_html = yuan_NAV_CONFIG.map((yuan_item) => {
      if (!yuan_item.children) {
        const yuan_active = yuan_item.href === yuan_current ? ' class="yuan_active"' : '';
        return `<a href="${yuan_item.href}"${yuan_active}>${yuan_item.label}</a>`;
      }

      const yuan_hasActive = yuan_item.children.some((yuan_child) => yuan_child.href === yuan_current);
      const yuan_items = yuan_item.children.map((yuan_child) => {
        const yuan_active = yuan_child.href === yuan_current ? ' class="yuan_active"' : '';
        return `<a href="${yuan_child.href}"${yuan_active}>${yuan_child.label}</a>`;
      }).join('');

      return `<div class="yuan_nav-group${yuan_hasActive ? ' is-active' : ''}">
        <button type="button" class="yuan_nav-grouptitle" aria-haspopup="true" aria-expanded="false">${yuan_item.label}<span class="yuan_nav-caret" aria-hidden="true"></span></button>
        <div class="yuan_nav-menu">${yuan_items}</div>
      </div>`;
    }).join('');

    yuan_nav.innerHTML = yuan_html;
    yuan_nav.dataset.yuanRendered = 'true';

    yuan_nav.querySelectorAll('.yuan_nav-group').forEach((yuan_group) => {
      const yuan_btn = yuan_group.querySelector('.yuan_nav-grouptitle');

      yuan_btn.addEventListener('click', (yuan_event) => {
        yuan_event.preventDefault();
        const yuan_opened = yuan_group.classList.contains('is-open');
        yuan_nav.querySelectorAll('.yuan_nav-group.is-open').forEach((yuan_other) => {
          yuan_other.classList.remove('is-open');
          yuan_other.querySelector('.yuan_nav-grouptitle').setAttribute('aria-expanded', 'false');
        });
        if (!yuan_opened) {
          yuan_group.classList.add('is-open');
          yuan_btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.addEventListener('click', (yuan_event) => {
      if (yuan_nav.contains(yuan_event.target)) return;
      yuan_nav.querySelectorAll('.yuan_nav-group.is-open').forEach((yuan_group) => {
        yuan_group.classList.remove('is-open');
        yuan_group.querySelector('.yuan_nav-grouptitle').setAttribute('aria-expanded', 'false');
      });
    });
  }

  yuan_renderNav();

  const yuan_ICONS = {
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

  function yuan_icon(yuan_name, yuan_className) {
    const yuan_body = yuan_ICONS[yuan_name] || '';
    return `<svg class="${yuan_className || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${yuan_body}</svg>`;
  }

  async function yuan_get(yuan_path, yuan_params) {
    const yuan_base = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
    const yuan_url = new URL(yuan_path, yuan_base);
    if (yuan_params) {
      Object.keys(yuan_params).forEach((yuan_key) => {
        const yuan_value = yuan_params[yuan_key];
        if (yuan_value !== undefined && yuan_value !== null && yuan_value !== '' && yuan_value !== 0) {
          yuan_url.searchParams.set(yuan_key, yuan_value);
        }
      });
    }

    let yuan_response;
    try {
      yuan_response = await fetch(yuan_url.toString());
    } catch (yuan_error) {
      console.error(`[接口] ${yuan_url.toString()} 请求失败`, yuan_error);
      throw new Error('无法连接后端服务，请先启动 http://localhost:8325 后再访问');
    }

    if (!yuan_response.ok) {
      throw new Error(`请求失败（${yuan_response.status}）`);
    }

    const yuan_payload = await yuan_response.json();
    console.log(`[接口] ${yuan_url.pathname}${yuan_url.search} →`, yuan_payload);

    if (yuan_payload.code !== 0) {
      throw new Error(yuan_payload.msg || '接口返回异常');
    }
    return yuan_payload.data;
  }

  function yuan_escapeHtml(yuan_value) {
    return String(yuan_value === null || yuan_value === undefined ? '' : yuan_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function yuan_formatNumber(yuan_value) {
    const yuan_number = Number(yuan_value) || 0;
    if (yuan_number >= 10000) {
      return `${(yuan_number / 10000).toFixed(1).replace(/\.0$/, '')} 万`;
    }
    return String(yuan_number);
  }

  function yuan_formatDate(yuan_value) {
    if (!yuan_value) return '';
    const yuan_date = new Date(yuan_value);
    if (Number.isNaN(yuan_date.getTime())) return String(yuan_value).slice(0, 10);
    const yuan_pad = (yuan_num) => String(yuan_num).padStart(2, '0');
    return `${yuan_date.getFullYear()}-${yuan_pad(yuan_date.getMonth() + 1)}-${yuan_pad(yuan_date.getDate())}`;
  }

  function yuan_initNav() {
    const yuan_header = document.querySelector('.yuan_site-header');
    const yuan_toggle = document.getElementById('navToggle');
    const yuan_nav = document.getElementById('siteNav');

    if (yuan_toggle && yuan_nav) {
      yuan_toggle.addEventListener('click', () => {
        yuan_nav.classList.toggle('yuan_is-open');
      });
    }

    if (yuan_header) {
      const yuan_onScroll = () => yuan_header.classList.toggle('yuan_is-scrolled', window.scrollY > 8);
      yuan_onScroll();
      window.addEventListener('scroll', yuan_onScroll, { passive: true });
    }

    const yuan_year = document.getElementById('currentYear');
    if (yuan_year) {
      yuan_year.textContent = new Date().getFullYear();
    }
  }

  function yuan_renderArticleCard(yuan_article) {
    const yuan_cover = yuan_article.yuan_cover_image
      ? `<img src="${yuan_escapeHtml(yuan_article.yuan_cover_image)}" alt="${yuan_escapeHtml(yuan_article.yuan_title)}" loading="lazy">`
      : '';
    return `
      <a class="yuan_article-card" href="detail.html?id=${yuan_article.yuan_id}">
        <div class="yuan_article-cover">
          ${yuan_cover}
          <span class="yuan_article-tag">${yuan_escapeHtml(yuan_article.yuan_category_name || '科普')}</span>
        </div>
        <div class="yuan_article-body">
          <h3>${yuan_escapeHtml(yuan_article.yuan_title)}</h3>
          <p>${yuan_escapeHtml(yuan_article.yuan_summary)}</p>
          <div class="yuan_article-meta">
            <span>${yuan_icon('calendar')}${yuan_formatDate(yuan_article.yuan_published_at)}</span>
            <span>${yuan_icon('eye')}${yuan_formatNumber(yuan_article.yuan_read_count)}</span>
          </div>
        </div>
      </a>`;
  }

  function yuan_renderSkillCard(yuan_skill) {
    const yuan_steps = String(yuan_skill.yuan_steps || '')
      .split('\n')
      .map((yuan_step) => yuan_step.trim())
      .filter(Boolean)
      .map((yuan_step) => `<li>${yuan_escapeHtml(yuan_step)}</li>`)
      .join('');
    return `
      <article class="yuan_skill-card">
        <div class="yuan_skill-top">
          <h3>${yuan_escapeHtml(yuan_skill.yuan_name)}</h3>
          <span class="yuan_skill-badge yuan_level-${yuan_escapeHtml(yuan_skill.yuan_difficulty)}">${yuan_escapeHtml(yuan_skill.yuan_difficulty)}</span>
        </div>
        <div class="yuan_skill-meta">
          <span>${yuan_icon('pin')}${yuan_escapeHtml(yuan_skill.yuan_environment)}</span>
          <span>${yuan_icon('clock')}${yuan_escapeHtml(yuan_skill.yuan_duration)}</span>
        </div>
        <details>
          <summary>${yuan_icon('chevronRight')}查看操作步骤</summary>
          <ol class="yuan_skill-steps">${yuan_steps}</ol>
          <p class="yuan_skill-caution">${yuan_escapeHtml(yuan_skill.yuan_caution)}</p>
        </details>
      </article>`;
  }

  function yuan_renderGearCard(yuan_gear) {
    return `
      <article class="yuan_gear-card">
        <div class="yuan_gear-image">
          <img src="${yuan_escapeHtml(yuan_gear.yuan_image)}" alt="${yuan_escapeHtml(yuan_gear.yuan_name)}" loading="lazy">
        </div>
        <div class="yuan_gear-body">
          <span class="yuan_gear-cat">${yuan_escapeHtml(yuan_gear.yuan_category)}</span>
          <h3>${yuan_escapeHtml(yuan_gear.yuan_name)}</h3>
          <p class="yuan_gear-purpose">${yuan_escapeHtml(yuan_gear.yuan_purpose)}</p>
          <div class="yuan_gear-meta">
            <span>${yuan_escapeHtml(yuan_gear.yuan_weight)} · 评分 ${Number(yuan_gear.yuan_rating)}</span>
            <span class="yuan_gear-price">¥${Number(yuan_gear.yuan_price).toFixed(0)}</span>
          </div>
        </div>
      </article>`;
  }

  function yuan_renderTipItem(yuan_tip) {
    return `
      <li class="yuan_tip-item">
        <span class="yuan_tip-level yuan_level-${yuan_escapeHtml(yuan_tip.yuan_level)}">${yuan_escapeHtml(yuan_tip.yuan_level)}</span>
        <div>
          <h4>${yuan_escapeHtml(yuan_tip.yuan_title)}</h4>
          <p>${yuan_escapeHtml(yuan_tip.yuan_content)}</p>
        </div>
      </li>`;
  }

  window.yuan_survival = {
    icon: yuan_icon,
    get: yuan_get,
    escapeHtml: yuan_escapeHtml,
    formatNumber: yuan_formatNumber,
    formatDate: yuan_formatDate,
    renderArticleCard: yuan_renderArticleCard,
    renderSkillCard: yuan_renderSkillCard,
    renderGearCard: yuan_renderGearCard,
    renderTipItem: yuan_renderTipItem,
    initNav: yuan_initNav
  };

  yuan_initNav();
})();

/* 登录状态入口：已登录显示昵称与退出，未登录显示登录 */
(function () {
  const yuan_authNav = document.getElementById('siteNav');
  if (!yuan_authNav || document.body.dataset.yuanAuthPage === 'true') return;

  const yuan_token = localStorage.getItem('yuan_token');
  let yuan_user = null;
  try {
    yuan_user = JSON.parse(localStorage.getItem('yuan_user') || 'null');
  } catch (yuan_error) {
    yuan_user = null;
  }

  const yuan_link = document.createElement('a');
  yuan_link.id = 'yuanNavAuth';

  if (yuan_token && yuan_user) {
    yuan_link.href = '#';
    yuan_link.className = 'yuan_nav-auth';
    yuan_link.textContent = `${yuan_user.yuan_nickname || yuan_user.yuan_username} · 退出`;
    yuan_link.addEventListener('click', (yuan_event) => {
      yuan_event.preventDefault();
      localStorage.removeItem('yuan_token');
      localStorage.removeItem('yuan_user');
      window.location.reload();
    });
    console.log('[登录状态] 当前登录用户：', yuan_user);
  } else {
    yuan_link.href = 'login.html';
    yuan_link.className = 'yuan_nav-auth';
    yuan_link.textContent = '登录';
  }

  yuan_authNav.appendChild(yuan_link);
})();
