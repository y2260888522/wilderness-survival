/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理：登录拦截 + 仪表盘 + 文章/技能/用户三个实体的增删改查、搜索与分页 */
(function () {
  const yuan_TOKEN_KEY = 'yuan_token';
  const yuan_USER_KEY = 'yuan_user';
  const yuan_BASE = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;

  const yuan_token = localStorage.getItem(yuan_TOKEN_KEY);
  if (!yuan_token) {
    window.location.replace('login.html?redirect=admin.html');
    return;
  }

  const yuan_el = (yuan_id) => document.getElementById(yuan_id);
  const yuan_state = {
    view: 'dashboard',
    article: { page: 1, pageSize: 8, keyword: '', categoryId: '' },
    skill: { page: 1, pageSize: 8, keyword: '', difficulty: '' },
    user: { page: 1, pageSize: 8, keyword: '', role: '' },
    categories: [],
    charts: {},
    editing: null
  };

  function yuan_escape(yuan_value) {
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

  function yuan_localInput(yuan_value) {
    const yuan_dateObj = new Date(yuan_value || Date.now());
    if (Number.isNaN(yuan_dateObj.getTime())) return '';
    const yuan_pad = (yuan_num) => String(yuan_num).padStart(2, '0');
    return `${yuan_dateObj.getFullYear()}-${yuan_pad(yuan_dateObj.getMonth() + 1)}-${yuan_pad(yuan_dateObj.getDate())}T${yuan_pad(yuan_dateObj.getHours())}:${yuan_pad(yuan_dateObj.getMinutes())}`;
  }

  function yuan_toast(yuan_message, yuan_type) {
    const yuan_box = yuan_el('formMsg');
    if (!yuan_box) return;
    yuan_box.textContent = yuan_message;
    yuan_box.hidden = false;
    yuan_box.className = `yuan_admin-formmsg ${yuan_type === 'error' ? 'is-error' : 'is-ok'}`;
  }

  async function yuan_api(yuan_path, yuan_options) {
    const yuan_optionsFinal = yuan_options || {};
    const yuan_headers = Object.assign(
      { Authorization: `Bearer ${yuan_token}` },
      yuan_optionsFinal.body ? { 'Content-Type': 'application/json' } : {}
    );

    const yuan_response = await fetch(`${yuan_BASE}${yuan_path}`, {
      ...yuan_optionsFinal,
      headers: Object.assign(yuan_headers, yuan_optionsFinal.headers || {})
    });

    let yuan_data = null;
    try {
      yuan_data = await yuan_response.json();
    } catch (yuan_error) {
      yuan_data = { code: yuan_response.status, msg: '响应解析失败' };
    }

    console.log(`[后台] ${yuan_optionsFinal.method || 'GET'} ${yuan_path} →`, yuan_data);

    if (yuan_response.status === 401 || yuan_data.code === 401) {
      localStorage.removeItem(yuan_TOKEN_KEY);
      localStorage.removeItem(yuan_USER_KEY);
      window.location.replace('login.html?redirect=admin.html');
      throw new Error('未登录');
    }

    if (yuan_data.code !== 0) throw new Error(yuan_data.msg || '请求失败');
    return yuan_data.data;
  }

  /* ---------------- 视图切换 ---------------- */
  const yuan_VIEW_META = {
    dashboard: { title: '仪表盘', subtitle: '数据来自 /api/admin/overview，全部由真实数据库统计生成。' },
    articles: { title: '文章管理', subtitle: '支持按标题/摘要搜索、按分类筛选，以及新增、编辑、删除。' },
    skills: { title: '技能管理', subtitle: '支持按名称/环境搜索、按难度筛选，以及新增、编辑、删除。' },
    users: { title: '用户管理', subtitle: '支持按账号/昵称搜索、按角色筛选；不能删除当前登录账号。' }
  };

  function yuan_setView(yuan_view) {
    yuan_state.view = yuan_view;
    ['dashboard', 'articles', 'skills', 'users'].forEach((yuan_key) => {
      yuan_el(`view${yuan_key.charAt(0).toUpperCase()}${yuan_key.slice(1)}`).hidden = yuan_key !== yuan_view;
    });
    document.querySelectorAll('.yuan_admin-navitem').forEach((yuan_btn) => {
      yuan_btn.classList.toggle('is-active', yuan_btn.dataset.view === yuan_view);
    });
    yuan_el('adminTitle').textContent = yuan_VIEW_META[yuan_view].title;
    yuan_el('adminSubtitle').textContent = yuan_VIEW_META[yuan_view].subtitle;

    if (yuan_view === 'dashboard') yuan_loadDashboard();
    if (yuan_view === 'articles') yuan_loadArticles();
    if (yuan_view === 'skills') yuan_loadSkills();
    if (yuan_view === 'users') yuan_loadUsers();
  }

  /* ---------------- 仪表盘 ---------------- */
  async function yuan_loadDashboard() {
    const yuan_data = await yuan_api('/api/admin/overview');
    const yuan_totals = yuan_data.totals || {};

    const yuan_cards = [
      { label: '文章总数', value: yuan_totals.yuan_articles, unit: '篇' },
      { label: '技能总数', value: yuan_totals.yuan_skills, unit: '项' },
      { label: '注册用户', value: yuan_totals.yuan_users, unit: '人' },
      { label: '分类数量', value: yuan_totals.yuan_categories, unit: '类' },
      { label: '装备条目', value: yuan_totals.yuan_gear, unit: '件' },
      { label: '累计阅读', value: yuan_totals.yuan_reads, unit: '次' }
    ];

    yuan_el('statCards').innerHTML = yuan_cards.map((yuan_item) => `
      <div class="yuan_admin-stat">
        <span>${yuan_escape(yuan_item.label)}</span>
        <strong>${yuan_escape(yuan_item.value)}<em>${yuan_escape(yuan_item.unit)}</em></strong>
      </div>`).join('');

    yuan_renderCharts(yuan_data);
  }

  function yuan_chart(yuan_id) {
    const yuan_dom = yuan_el(yuan_id);
    if (!yuan_dom || !window.echarts) return null;
    if (!yuan_state.charts[yuan_id]) {
      yuan_state.charts[yuan_id] = window.echarts.init(yuan_dom, null, { renderer: 'canvas' });
    }
    return yuan_state.charts[yuan_id];
  }

  function yuan_renderCharts(yuan_data) {
    const yuan_green = '#2f7a52';
    const yuan_axis = {
      axisLine: { lineStyle: { color: '#dfe3d8' } },
      axisLabel: { color: '#6b7568', fontSize: 11 },
      splitLine: { lineStyle: { color: '#eef1ea' } }
    };

    const yuan_categoryChart = yuan_chart('chartCategory');
    if (yuan_categoryChart) {
      const yuan_list = yuan_data.categories || [];
      yuan_categoryChart.setOption({
        color: [yuan_green],
        grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: yuan_list.map((yuan_item) => yuan_item.yuan_name),
          axisLine: yuan_axis.axisLine,
          axisLabel: { color: yuan_axis.axisLabel.color, fontSize: 10, interval: 0, rotate: 32 }
        },
        yAxis: { type: 'value', minInterval: 1, ...yuan_axis },
        series: [{
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { borderRadius: [6, 6, 0, 0] },
          data: yuan_list.map((yuan_item) => Number(yuan_item.yuan_count))
        }]
      });
    }

    const yuan_difficultyChart = yuan_chart('chartDifficulty');
    if (yuan_difficultyChart) {
      const yuan_list = yuan_data.difficulties || [];
      yuan_difficultyChart.setOption({
        color: ['#4f9b6e', '#c8a35a', '#1f4d36'],
        tooltip: { trigger: 'item', formatter: '{b}：{c} 项（{d}%）' },
        legend: { bottom: 0, icon: 'circle', textStyle: { color: '#55645a', fontSize: 11 } },
        series: [{
          type: 'pie',
          radius: ['46%', '68%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#fffdf8', borderWidth: 3 },
          label: { color: '#3c4d43', fontSize: 11, formatter: '{b}\n{c}' },
          data: yuan_list.map((yuan_item) => ({ name: yuan_item.yuan_name, value: Number(yuan_item.yuan_count) }))
        }]
      });
    }

    const yuan_topChart = yuan_chart('chartTop');
    if (yuan_topChart) {
      const yuan_list = (yuan_data.topArticles || []).slice().reverse();
      yuan_topChart.setOption({
        color: ['#c8a35a'],
        grid: { left: 8, right: 30, top: 12, bottom: 8, containLabel: true },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: { type: 'value', ...yuan_axis },
        yAxis: {
          type: 'category',
          data: yuan_list.map((yuan_item) => yuan_item.yuan_title.length > 18
            ? `${yuan_item.yuan_title.slice(0, 18)}…`
            : yuan_item.yuan_title),
          axisLine: yuan_axis.axisLine,
          axisLabel: { color: yuan_axis.axisLabel.color, fontSize: 11 }
        },
        series: [{
          type: 'bar',
          barMaxWidth: 16,
          itemStyle: { borderRadius: [0, 6, 6, 0] },
          data: yuan_list.map((yuan_item) => Number(yuan_item.yuan_read_count))
        }]
      });
    }
  }

  /* ---------------- 分页 ---------------- */
  function yuan_renderPager(yuan_id, yuan_total, yuan_page, yuan_pageSize, yuan_onChange) {
    const yuan_pages = Math.max(1, Math.ceil(yuan_total / yuan_pageSize));
    const yuan_box = yuan_el(yuan_id);
    yuan_box.innerHTML = `
      <span>共 ${yuan_total} 条 · 第 ${yuan_page} / ${yuan_pages} 页</span>
      <div class="yuan_admin-pagebtns">
        <button type="button" class="yuan_chip" data-page="${yuan_page - 1}" ${yuan_page <= 1 ? 'disabled' : ''}>上一页</button>
        <button type="button" class="yuan_chip" data-page="${yuan_page + 1}" ${yuan_page >= yuan_pages ? 'disabled' : ''}>下一页</button>
      </div>`;
    yuan_box.querySelectorAll('button[data-page]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => {
        const yuan_target = Number(yuan_btn.dataset.page);
        if (yuan_target >= 1 && yuan_target <= yuan_pages) yuan_onChange(yuan_target);
      });
    });
  }

  /* ---------------- 文章 ---------------- */
  async function yuan_loadCategories() {
    const yuan_data = await yuan_api('/api/admin/categories');
    yuan_state.categories = yuan_data.list || [];
    const yuan_select = yuan_el('articleCategory');
    const yuan_optionsHtml = ['<option value="">全部分类</option>'].concat(
      yuan_state.categories.map((yuan_item) => `<option value="${yuan_item.yuan_id}">${yuan_escape(yuan_item.yuan_name)}</option>`)
    ).join('');
    if (yuan_select) yuan_select.innerHTML = yuan_optionsHtml;
    return yuan_state.categories;
  }

  async function yuan_loadArticles() {
    const yuan_query = yuan_state.article;
    const yuan_data = await yuan_api(
      `/api/admin/articles?page=${yuan_query.page}&pageSize=${yuan_query.pageSize}` +
      `&keyword=${encodeURIComponent(yuan_query.keyword)}&categoryId=${yuan_query.categoryId || ''}`
    );

    yuan_el('articleBody').innerHTML = (yuan_data.list || []).map((yuan_item) => `
      <tr>
        <td>${yuan_item.yuan_id}</td>
        <td class="yuan_admin-cell-title">${yuan_escape(yuan_item.yuan_title)}</td>
        <td>${yuan_escape(yuan_item.yuan_category_name)}</td>
        <td>${yuan_escape(yuan_item.yuan_author)}</td>
        <td>${yuan_item.yuan_read_count}</td>
        <td>${yuan_item.yuan_is_featured ? '<span class="yuan_admin-badge">精选</span>' : '—'}</td>
        <td>${yuan_escape(yuan_date(yuan_item.yuan_published_at))}</td>
        <td class="yuan_admin-ops">
          <button type="button" data-edit="${yuan_item.yuan_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yuan_item.yuan_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="8" class="yuan_admin-empty">暂无数据</td></tr>';

    yuan_el('articleBody').querySelectorAll('[data-edit]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_openArticleForm(Number(yuan_btn.dataset.edit)));
    });
    yuan_el('articleBody').querySelectorAll('[data-del]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_remove('articles', Number(yuan_btn.dataset.del)));
    });

    yuan_renderPager('articlePager', yuan_data.total, yuan_data.page, yuan_data.pageSize, (yuan_page) => {
      yuan_state.article.page = yuan_page;
      yuan_loadArticles();
    });
  }

  async function yuan_openArticleForm(yuan_id) {
    let yuan_row = null;
    if (yuan_id) {
      const yuan_data = await yuan_api(`/api/admin/articles/${yuan_id}`);
      yuan_row = yuan_data.article;
    }

    yuan_state.editing = { entity: 'articles', id: yuan_id || 0 };
    yuan_el('formTitle').textContent = yuan_id ? `编辑文章 #${yuan_id}` : '新增文章';
    yuan_el('formBody').innerHTML = `
      <label>标题<input name="title" required maxlength="120" value="${yuan_escape(yuan_row ? yuan_row.yuan_title : '')}"></label>
      <label>所属分类<select name="categoryId" required>${yuan_state.categories.map((yuan_item) => `
        <option value="${yuan_item.yuan_id}" ${yuan_row && Number(yuan_row.yuan_category_id) === yuan_item.yuan_id ? 'selected' : ''}>${yuan_escape(yuan_item.yuan_name)}</option>`).join('')}</select></label>
      <label>作者<input name="author" required maxlength="40" value="${yuan_escape(yuan_row ? yuan_row.yuan_author : '杨长鉷')}"></label>
      <label class="is-wide">摘要<textarea name="summary" rows="2" required maxlength="300">${yuan_escape(yuan_row ? yuan_row.yuan_summary : '')}</textarea></label>
      <label class="is-wide">正文（支持 HTML）<textarea name="content" rows="6" required>${yuan_escape(yuan_row ? (yuan_row.yuan_content || '') : '')}</textarea></label>
      <label>封面图路径<input name="coverImage" maxlength="500" value="${yuan_escape(yuan_row ? yuan_row.yuan_cover_image : 'images/placeholder.svg')}"></label>
      <label>阅读量<input name="readCount" type="number" min="0" value="${yuan_row ? yuan_row.yuan_read_count : 0}"></label>
      <label>发布时间<input name="publishedAt" type="datetime-local" value="${yuan_row ? yuan_localInput(yuan_row.yuan_published_at) : yuan_localInput()}"></label>
      <label class="is-check"><input name="isFeatured" type="checkbox" ${yuan_row && yuan_row.yuan_is_featured ? 'checked' : ''}> 设为精选</label>`;
    yuan_showModal();
  }

  /* ---------------- 技能 ---------------- */
  async function yuan_loadSkills() {
    const yuan_query = yuan_state.skill;
    const yuan_data = await yuan_api(
      `/api/admin/skills?page=${yuan_query.page}&pageSize=${yuan_query.pageSize}` +
      `&keyword=${encodeURIComponent(yuan_query.keyword)}&difficulty=${encodeURIComponent(yuan_query.difficulty)}`
    );

    yuan_el('skillBody').innerHTML = (yuan_data.list || []).map((yuan_item) => `
      <tr>
        <td>${yuan_item.yuan_id}</td>
        <td class="yuan_admin-cell-title">${yuan_escape(yuan_item.yuan_name)}</td>
        <td>${yuan_escape(yuan_item.yuan_category_name)}</td>
        <td>${yuan_escape(yuan_item.yuan_difficulty)}</td>
        <td>${yuan_escape(yuan_item.yuan_environment)}</td>
        <td>${yuan_escape(yuan_item.yuan_duration)}</td>
        <td class="yuan_admin-ops">
          <button type="button" data-edit="${yuan_item.yuan_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yuan_item.yuan_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="7" class="yuan_admin-empty">暂无数据</td></tr>';

    yuan_el('skillBody').querySelectorAll('[data-edit]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_openSkillForm(Number(yuan_btn.dataset.edit), yuan_data.list));
    });
    yuan_el('skillBody').querySelectorAll('[data-del]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_remove('skills', Number(yuan_btn.dataset.del)));
    });

    yuan_renderPager('skillPager', yuan_data.total, yuan_data.page, yuan_data.pageSize, (yuan_page) => {
      yuan_state.skill.page = yuan_page;
      yuan_loadSkills();
    });
  }

  function yuan_openSkillForm(yuan_id, yuan_rows) {
    const yuan_row = yuan_id ? (yuan_rows || []).find((yuan_item) => yuan_item.yuan_id === yuan_id) : null;
    yuan_state.editing = { entity: 'skills', id: yuan_id || 0 };
    yuan_el('formTitle').textContent = yuan_id ? `编辑技能 #${yuan_id}` : '新增技能';
    yuan_el('formBody').innerHTML = `
      <label>技能名称<input name="name" required maxlength="80" value="${yuan_escape(yuan_row ? yuan_row.yuan_name : '')}"></label>
      <label>所属分类<select name="categoryId" required>${yuan_state.categories.map((yuan_item) => `
        <option value="${yuan_item.yuan_id}" ${yuan_row && Number(yuan_row.yuan_category_id) === yuan_item.yuan_id ? 'selected' : ''}>${yuan_escape(yuan_item.yuan_name)}</option>`).join('')}</select></label>
      <label>难度<select name="difficulty">${['入门', '进阶', '高阶'].map((yuan_item) => `
        <option value="${yuan_item}" ${yuan_row && yuan_row.yuan_difficulty === yuan_item ? 'selected' : ''}>${yuan_item}</option>`).join('')}</select></label>
      <label>预计耗时<input name="duration" required maxlength="40" value="${yuan_escape(yuan_row ? yuan_row.yuan_duration : '约 30 分钟')}"></label>
      <label class="is-wide">适用环境<input name="environment" required maxlength="80" value="${yuan_escape(yuan_row ? yuan_row.yuan_environment : '')}"></label>
      <label class="is-wide">操作步骤（每行一步）<textarea name="steps" rows="5" required>${yuan_escape(yuan_row ? yuan_row.yuan_steps : '')}</textarea></label>
      <label class="is-wide">安全提示<textarea name="caution" rows="2" required maxlength="300">${yuan_escape(yuan_row ? yuan_row.yuan_caution : '')}</textarea></label>`;
    yuan_showModal();
  }

  /* ---------------- 用户 ---------------- */
  async function yuan_loadUsers() {
    const yuan_query = yuan_state.user;
    const yuan_data = await yuan_api(
      `/api/admin/users?page=${yuan_query.page}&pageSize=${yuan_query.pageSize}` +
      `&keyword=${encodeURIComponent(yuan_query.keyword)}&role=${encodeURIComponent(yuan_query.role)}`
    );

    yuan_el('userBody').innerHTML = (yuan_data.list || []).map((yuan_item) => `
      <tr>
        <td>${yuan_item.yuan_id}</td>
        <td class="yuan_admin-cell-title">${yuan_escape(yuan_item.yuan_username)}</td>
        <td>${yuan_escape(yuan_item.yuan_nickname)}</td>
        <td><span class="yuan_admin-badge ${yuan_item.yuan_role === 'admin' ? 'is-admin' : ''}">${yuan_escape(yuan_item.yuan_role)}</span></td>
        <td>${yuan_escape(yuan_date(yuan_item.yuan_created_at))}</td>
        <td class="yuan_admin-ops">
          <button type="button" data-edit="${yuan_item.yuan_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yuan_item.yuan_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="6" class="yuan_admin-empty">暂无数据</td></tr>';

    yuan_el('userBody').querySelectorAll('[data-edit]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_openUserForm(Number(yuan_btn.dataset.edit), yuan_data.list));
    });
    yuan_el('userBody').querySelectorAll('[data-del]').forEach((yuan_btn) => {
      yuan_btn.addEventListener('click', () => yuan_remove('users', Number(yuan_btn.dataset.del)));
    });

    yuan_renderPager('userPager', yuan_data.total, yuan_data.page, yuan_data.pageSize, (yuan_page) => {
      yuan_state.user.page = yuan_page;
      yuan_loadUsers();
    });
  }

  function yuan_openUserForm(yuan_id, yuan_rows) {
    const yuan_row = yuan_id ? (yuan_rows || []).find((yuan_item) => yuan_item.yuan_id === yuan_id) : null;
    yuan_state.editing = { entity: 'users', id: yuan_id || 0 };
    yuan_el('formTitle').textContent = yuan_id ? `编辑用户 #${yuan_id}` : '新增用户';
    yuan_el('formBody').innerHTML = `
      <label>登录账号<input name="username" required maxlength="20" ${yuan_row ? 'disabled' : ''} value="${yuan_escape(yuan_row ? yuan_row.yuan_username : '')}" placeholder="4-20 位字母、数字或下划线"></label>
      <label>角色<select name="role">${['user', 'admin'].map((yuan_item) => `
        <option value="${yuan_item}" ${yuan_row && yuan_row.yuan_role === yuan_item ? 'selected' : ''}>${yuan_item}</option>`).join('')}</select></label>
      <label>昵称<input name="nickname" maxlength="30" value="${yuan_escape(yuan_row ? yuan_row.yuan_nickname : '')}"></label>
      <label>${yuan_row ? '重置密码（留空则不修改）' : '登录密码'}<input name="password" type="password" ${yuan_row ? '' : 'required'} placeholder="6-20 位，含字母和数字"></label>`;
    yuan_showModal();
  }

  /* ---------------- 删除 ---------------- */
  let yuan_confirmResolve = null;

  function yuan_confirm(yuan_message) {
    yuan_el('confirmText').textContent = yuan_message;
    yuan_el('confirmModal').hidden = false;
    document.body.style.overflow = 'hidden';
    return new Promise((yuan_resolve) => {
      yuan_confirmResolve = yuan_resolve;
    });
  }

  function yuan_closeConfirm(yuan_result) {
    yuan_el('confirmModal').hidden = true;
    document.body.style.overflow = '';
    if (yuan_confirmResolve) {
      yuan_confirmResolve(yuan_result);
      yuan_confirmResolve = null;
    }
  }

  document.querySelectorAll('[data-cclose]').forEach((yuan_node) => {
    yuan_node.addEventListener('click', () => yuan_closeConfirm(false));
  });
  yuan_el('confirmOk').addEventListener('click', () => yuan_closeConfirm(true));

  async function yuan_remove(yuan_entity, yuan_id) {
    const yuan_label = { articles: '文章', skills: '技能', users: '用户' }[yuan_entity];
    const yuan_ok = await yuan_confirm(`确定删除这条${yuan_label}记录吗？该操作不可撤销。`);
    if (!yuan_ok) return;

    try {
      await yuan_api(`/api/admin/${yuan_entity}/${yuan_id}`, { method: 'DELETE' });
      if (yuan_entity === 'articles') yuan_loadArticles();
      if (yuan_entity === 'skills') yuan_loadSkills();
      if (yuan_entity === 'users') yuan_loadUsers();
    } catch (yuan_error) {
      window.setTimeout(() => yuan_alert(`删除失败：${yuan_error.message}`), 0);
    }
  }

  function yuan_alert(yuan_message) {
    yuan_el('formTitle').textContent = '操作提示';
    yuan_el('formBody').innerHTML = `<p class="yuan_admin-alert-text">${yuan_escape(yuan_message)}</p>`;
    yuan_el('formDialog').querySelector('.yuan_admin-dialog-foot').querySelector('.yuan_btn').hidden = true;
    yuan_el('formMsg').hidden = true;
    yuan_state.editing = { entity: 'alert', id: 0 };
    yuan_el('formModal').hidden = false;
  }

  /* ---------------- 表单弹窗 ---------------- */
  function yuan_showModal() {
    yuan_el('formMsg').hidden = true;
    yuan_el('formSubmit').hidden = false;
    yuan_el('formModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function yuan_hideModal() {
    yuan_el('formModal').hidden = true;
    document.body.style.overflow = '';
    yuan_state.editing = null;
  }

  function yuan_readForm() {
    const yuan_form = yuan_el('formDialog');
    const yuan_data = {};
    yuan_form.querySelectorAll('input, select, textarea').forEach((yuan_field) => {
      if (!yuan_field.name) return;
      if (yuan_field.type === 'checkbox') {
        yuan_data[yuan_field.name] = yuan_field.checked;
      } else if (!yuan_field.disabled) {
        yuan_data[yuan_field.name] = yuan_field.value;
      }
    });
    return yuan_data;
  }

  yuan_el('formDialog').addEventListener('submit', async (yuan_event) => {
    yuan_event.preventDefault();
    const yuan_editing = yuan_state.editing;
    if (!yuan_editing || yuan_editing.entity === 'alert') return;

    const yuan_payload = yuan_readForm();
    const yuan_submit = yuan_el('formSubmit');
    yuan_submit.disabled = true;

    try {
      if (yuan_editing.id) {
        await yuan_api(`/api/admin/${yuan_editing.entity}/${yuan_editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(yuan_payload)
        });
      } else {
        await yuan_api(`/api/admin/${yuan_editing.entity}`, {
          method: 'POST',
          body: JSON.stringify(yuan_payload)
        });
      }

      yuan_hideModal();
      if (yuan_editing.entity === 'articles') yuan_loadArticles();
      if (yuan_editing.entity === 'skills') yuan_loadSkills();
      if (yuan_editing.entity === 'users') yuan_loadUsers();
    } catch (yuan_error) {
      yuan_toast(yuan_error.message, 'error');
    } finally {
      yuan_submit.disabled = false;
    }
  });

  document.querySelectorAll('[data-close]').forEach((yuan_node) => {
    yuan_node.addEventListener('click', yuan_hideModal);
  });
  document.addEventListener('keydown', (yuan_event) => {
    if (yuan_event.key === 'Escape' && !yuan_el('formModal').hidden) yuan_hideModal();
  });

  /* ---------------- 事件绑定 ---------------- */
  function yuan_debounce(yuan_fn, yuan_delay) {
    let yuan_timer = 0;
    return function () {
      window.clearTimeout(yuan_timer);
      yuan_timer = window.setTimeout(yuan_fn, yuan_delay);
    };
  }

  document.querySelectorAll('.yuan_admin-navitem').forEach((yuan_btn) => {
    yuan_btn.addEventListener('click', () => yuan_setView(yuan_btn.dataset.view));
  });

  yuan_el('articleKeyword').addEventListener('input', yuan_debounce(function () {
    yuan_state.article.keyword = yuan_el('articleKeyword').value.trim();
    yuan_state.article.page = 1;
    yuan_loadArticles();
  }, 350));

  yuan_el('articleCategory').addEventListener('change', function () {
    yuan_state.article.categoryId = yuan_el('articleCategory').value;
    yuan_state.article.page = 1;
    yuan_loadArticles();
  });

  yuan_el('skillKeyword').addEventListener('input', yuan_debounce(function () {
    yuan_state.skill.keyword = yuan_el('skillKeyword').value.trim();
    yuan_state.skill.page = 1;
    yuan_loadSkills();
  }, 350));

  yuan_el('skillDifficulty').addEventListener('change', function () {
    yuan_state.skill.difficulty = yuan_el('skillDifficulty').value;
    yuan_state.skill.page = 1;
    yuan_loadSkills();
  });

  yuan_el('userKeyword').addEventListener('input', yuan_debounce(function () {
    yuan_state.user.keyword = yuan_el('userKeyword').value.trim();
    yuan_state.user.page = 1;
    yuan_loadUsers();
  }, 350));

  yuan_el('userRole').addEventListener('change', function () {
    yuan_state.user.role = yuan_el('userRole').value;
    yuan_state.user.page = 1;
    yuan_loadUsers();
  });

  yuan_el('articleAdd').addEventListener('click', () => yuan_openArticleForm(0));
  yuan_el('skillAdd').addEventListener('click', () => yuan_openSkillForm(0));
  yuan_el('userAdd').addEventListener('click', () => yuan_openUserForm(0));

  yuan_el('adminLogout').addEventListener('click', function () {
    localStorage.removeItem(yuan_TOKEN_KEY);
    localStorage.removeItem(yuan_USER_KEY);
    window.location.href = 'login.html';
  });

  window.addEventListener('resize', yuan_debounce(function () {
    Object.values(yuan_state.charts).forEach((yuan_chartInstance) => yuan_chartInstance.resize());
  }, 180));

  /* ---------------- 初始化 ---------------- */
  function yuan_initUser() {
    let yuan_user = null;
    try {
      yuan_user = JSON.parse(localStorage.getItem(yuan_USER_KEY) || 'null');
    } catch (yuan_error) {
      yuan_user = null;
    }
    const yuan_name = (yuan_user && (yuan_user.yuan_nickname || yuan_user.yuan_username)) || '管理员';
    yuan_el('adminUser').textContent = yuan_name;
    yuan_el('adminAvatar').textContent = yuan_name.slice(0, 1);
  }

  (async function yuan_init() {
    yuan_initUser();
    try {
      await yuan_loadCategories();
    } catch (yuan_error) {
      console.error('[后台] 分类加载失败：', yuan_error);
    }
    yuan_setView('dashboard');
  })();
})();
