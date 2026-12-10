/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理：登录拦截 + 仪表盘 + 文章/技能/用户三个实体的增删改查、搜索与分页 */
(function () {
  const yang_TOKEN_KEY = 'yang_token';
  const yang_USER_KEY = 'yang_user';
  const yang_BASE = window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;

  const yang_token = localStorage.getItem(yang_TOKEN_KEY);
  if (!yang_token) {
    window.location.replace('login.html?redirect=admin.html');
    return;
  }

  const yang_el = (yang_id) => document.getElementById(yang_id);
  const yang_state = {
    view: 'dashboard',
    article: { page: 1, pageSize: 8, keyword: '', categoryId: '' },
    skill: { page: 1, pageSize: 8, keyword: '', difficulty: '' },
    user: { page: 1, pageSize: 8, keyword: '', role: '' },
    categories: [],
    charts: {},
    editing: null
  };

  function yang_escape(yang_value) {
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

  function yang_localInput(yang_value) {
    const yang_dateObj = new Date(yang_value || Date.now());
    if (Number.isNaN(yang_dateObj.getTime())) return '';
    const yang_pad = (yang_num) => String(yang_num).padStart(2, '0');
    return `${yang_dateObj.getFullYear()}-${yang_pad(yang_dateObj.getMonth() + 1)}-${yang_pad(yang_dateObj.getDate())}T${yang_pad(yang_dateObj.getHours())}:${yang_pad(yang_dateObj.getMinutes())}`;
  }

  function yang_toast(yang_message, yang_type) {
    const yang_box = yang_el('formMsg');
    if (!yang_box) return;
    yang_box.textContent = yang_message;
    yang_box.hidden = false;
    yang_box.className = `yang_admin-formmsg ${yang_type === 'error' ? 'is-error' : 'is-ok'}`;
  }

  async function yang_api(yang_path, yang_options) {
    const yang_optionsFinal = yang_options || {};
    const yang_headers = Object.assign(
      { Authorization: `Bearer ${yang_token}` },
      yang_optionsFinal.body ? { 'Content-Type': 'application/json' } : {}
    );

    const yang_response = await fetch(`${yang_BASE}${yang_path}`, {
      ...yang_optionsFinal,
      headers: Object.assign(yang_headers, yang_optionsFinal.headers || {})
    });

    let yang_data = null;
    try {
      yang_data = await yang_response.json();
    } catch (yang_error) {
      yang_data = { code: yang_response.status, msg: '响应解析失败' };
    }

    console.log(`[后台] ${yang_optionsFinal.method || 'GET'} ${yang_path} →`, yang_data);

    if (yang_response.status === 401 || yang_data.code === 401) {
      localStorage.removeItem(yang_TOKEN_KEY);
      localStorage.removeItem(yang_USER_KEY);
      window.location.replace('login.html?redirect=admin.html');
      throw new Error('未登录');
    }

    if (yang_data.code !== 0) throw new Error(yang_data.msg || '请求失败');
    return yang_data.data;
  }

  /* ---------------- 视图切换 ---------------- */
  const yang_VIEW_META = {
    dashboard: { title: '仪表盘', subtitle: '数据来自 /api/admin/overview，全部由真实数据库统计生成。' },
    articles: { title: '文章管理', subtitle: '支持按标题/摘要搜索、按分类筛选，以及新增、编辑、删除。' },
    skills: { title: '技能管理', subtitle: '支持按名称/环境搜索、按难度筛选，以及新增、编辑、删除。' },
    users: { title: '用户管理', subtitle: '支持按账号/昵称搜索、按角色筛选；不能删除当前登录账号。' }
  };

  function yang_setView(yang_view) {
    yang_state.view = yang_view;
    ['dashboard', 'articles', 'skills', 'users'].forEach((yang_key) => {
      yang_el(`view${yang_key.charAt(0).toUpperCase()}${yang_key.slice(1)}`).hidden = yang_key !== yang_view;
    });
    document.querySelectorAll('.yang_admin-navitem').forEach((yang_btn) => {
      yang_btn.classList.toggle('is-active', yang_btn.dataset.view === yang_view);
    });
    yang_el('adminTitle').textContent = yang_VIEW_META[yang_view].title;
    yang_el('adminSubtitle').textContent = yang_VIEW_META[yang_view].subtitle;

    if (yang_view === 'dashboard') yang_loadDashboard();
    if (yang_view === 'articles') yang_loadArticles();
    if (yang_view === 'skills') yang_loadSkills();
    if (yang_view === 'users') yang_loadUsers();
  }

  /* ---------------- 仪表盘 ---------------- */
  async function yang_loadDashboard() {
    const yang_data = await yang_api('/api/admin/overview');
    const yang_totals = yang_data.totals || {};

    const yang_cards = [
      { label: '文章总数', value: yang_totals.yang_articles, unit: '篇' },
      { label: '技能总数', value: yang_totals.yang_skills, unit: '项' },
      { label: '注册用户', value: yang_totals.yang_users, unit: '人' },
      { label: '分类数量', value: yang_totals.yang_categories, unit: '类' },
      { label: '装备条目', value: yang_totals.yang_gear, unit: '件' },
      { label: '累计阅读', value: yang_totals.yang_reads, unit: '次' }
    ];

    yang_el('statCards').innerHTML = yang_cards.map((yang_item) => `
      <div class="yang_admin-stat">
        <span>${yang_escape(yang_item.label)}</span>
        <strong>${yang_escape(yang_item.value)}<em>${yang_escape(yang_item.unit)}</em></strong>
      </div>`).join('');

    yang_renderCharts(yang_data);
  }

  function yang_chart(yang_id) {
    const yang_dom = yang_el(yang_id);
    if (!yang_dom || !window.echarts) return null;
    if (!yang_state.charts[yang_id]) {
      yang_state.charts[yang_id] = window.echarts.init(yang_dom, null, { renderer: 'canvas' });
    }
    return yang_state.charts[yang_id];
  }

  function yang_renderCharts(yang_data) {
    const yang_green = '#2f7a52';
    const yang_axis = {
      axisLine: { lineStyle: { color: '#dfe3d8' } },
      axisLabel: { color: '#6b7568', fontSize: 11 },
      splitLine: { lineStyle: { color: '#eef1ea' } }
    };

    const yang_categoryChart = yang_chart('chartCategory');
    if (yang_categoryChart) {
      const yang_list = yang_data.categories || [];
      yang_categoryChart.setOption({
        color: [yang_green],
        grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: yang_list.map((yang_item) => yang_item.yang_name),
          axisLine: yang_axis.axisLine,
          axisLabel: { color: yang_axis.axisLabel.color, fontSize: 10, interval: 0, rotate: 32 }
        },
        yAxis: { type: 'value', minInterval: 1, ...yang_axis },
        series: [{
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { borderRadius: [6, 6, 0, 0] },
          data: yang_list.map((yang_item) => Number(yang_item.yang_count))
        }]
      });
    }

    const yang_difficultyChart = yang_chart('chartDifficulty');
    if (yang_difficultyChart) {
      const yang_list = yang_data.difficulties || [];
      yang_difficultyChart.setOption({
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
          data: yang_list.map((yang_item) => ({ name: yang_item.yang_name, value: Number(yang_item.yang_count) }))
        }]
      });
    }

    const yang_topChart = yang_chart('chartTop');
    if (yang_topChart) {
      const yang_list = (yang_data.topArticles || []).slice().reverse();
      yang_topChart.setOption({
        color: ['#c8a35a'],
        grid: { left: 8, right: 30, top: 12, bottom: 8, containLabel: true },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        xAxis: { type: 'value', ...yang_axis },
        yAxis: {
          type: 'category',
          data: yang_list.map((yang_item) => yang_item.yang_title.length > 18
            ? `${yang_item.yang_title.slice(0, 18)}…`
            : yang_item.yang_title),
          axisLine: yang_axis.axisLine,
          axisLabel: { color: yang_axis.axisLabel.color, fontSize: 11 }
        },
        series: [{
          type: 'bar',
          barMaxWidth: 16,
          itemStyle: { borderRadius: [0, 6, 6, 0] },
          data: yang_list.map((yang_item) => Number(yang_item.yang_read_count))
        }]
      });
    }
  }

  /* ---------------- 分页 ---------------- */
  function yang_renderPager(yang_id, yang_total, yang_page, yang_pageSize, yang_onChange) {
    const yang_pages = Math.max(1, Math.ceil(yang_total / yang_pageSize));
    const yang_box = yang_el(yang_id);
    yang_box.innerHTML = `
      <span>共 ${yang_total} 条 · 第 ${yang_page} / ${yang_pages} 页</span>
      <div class="yang_admin-pagebtns">
        <button type="button" class="yang_chip" data-page="${yang_page - 1}" ${yang_page <= 1 ? 'disabled' : ''}>上一页</button>
        <button type="button" class="yang_chip" data-page="${yang_page + 1}" ${yang_page >= yang_pages ? 'disabled' : ''}>下一页</button>
      </div>`;
    yang_box.querySelectorAll('button[data-page]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => {
        const yang_target = Number(yang_btn.dataset.page);
        if (yang_target >= 1 && yang_target <= yang_pages) yang_onChange(yang_target);
      });
    });
  }

  /* ---------------- 文章 ---------------- */
  async function yang_loadCategories() {
    const yang_data = await yang_api('/api/admin/categories');
    yang_state.categories = yang_data.list || [];
    const yang_select = yang_el('articleCategory');
    const yang_optionsHtml = ['<option value="">全部分类</option>'].concat(
      yang_state.categories.map((yang_item) => `<option value="${yang_item.yang_id}">${yang_escape(yang_item.yang_name)}</option>`)
    ).join('');
    if (yang_select) yang_select.innerHTML = yang_optionsHtml;
    return yang_state.categories;
  }

  async function yang_loadArticles() {
    const yang_query = yang_state.article;
    const yang_data = await yang_api(
      `/api/admin/articles?page=${yang_query.page}&pageSize=${yang_query.pageSize}` +
      `&keyword=${encodeURIComponent(yang_query.keyword)}&categoryId=${yang_query.categoryId || ''}`
    );

    yang_el('articleBody').innerHTML = (yang_data.list || []).map((yang_item) => `
      <tr>
        <td>${yang_item.yang_id}</td>
        <td class="yang_admin-cell-title">${yang_escape(yang_item.yang_title)}</td>
        <td>${yang_escape(yang_item.yang_category_name)}</td>
        <td>${yang_escape(yang_item.yang_author)}</td>
        <td>${yang_item.yang_read_count}</td>
        <td>${yang_item.yang_is_featured ? '<span class="yang_admin-badge">精选</span>' : '—'}</td>
        <td>${yang_escape(yang_date(yang_item.yang_published_at))}</td>
        <td class="yang_admin-ops">
          <button type="button" data-edit="${yang_item.yang_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yang_item.yang_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="8" class="yang_admin-empty">暂无数据</td></tr>';

    yang_el('articleBody').querySelectorAll('[data-edit]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_openArticleForm(Number(yang_btn.dataset.edit)));
    });
    yang_el('articleBody').querySelectorAll('[data-del]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_remove('articles', Number(yang_btn.dataset.del)));
    });

    yang_renderPager('articlePager', yang_data.total, yang_data.page, yang_data.pageSize, (yang_page) => {
      yang_state.article.page = yang_page;
      yang_loadArticles();
    });
  }

  async function yang_openArticleForm(yang_id) {
    let yang_row = null;
    if (yang_id) {
      const yang_data = await yang_api(`/api/admin/articles/${yang_id}`);
      yang_row = yang_data.article;
    }

    yang_state.editing = { entity: 'articles', id: yang_id || 0 };
    yang_el('formTitle').textContent = yang_id ? `编辑文章 #${yang_id}` : '新增文章';
    yang_el('formBody').innerHTML = `
      <label>标题<input name="title" required maxlength="120" value="${yang_escape(yang_row ? yang_row.yang_title : '')}"></label>
      <label>所属分类<select name="categoryId" required>${yang_state.categories.map((yang_item) => `
        <option value="${yang_item.yang_id}" ${yang_row && Number(yang_row.yang_category_id) === yang_item.yang_id ? 'selected' : ''}>${yang_escape(yang_item.yang_name)}</option>`).join('')}</select></label>
      <label>作者<input name="author" required maxlength="40" value="${yang_escape(yang_row ? yang_row.yang_author : '编辑部')}"></label>
      <label class="is-wide">摘要<textarea name="summary" rows="2" required maxlength="300">${yang_escape(yang_row ? yang_row.yang_summary : '')}</textarea></label>
      <label class="is-wide">正文（支持 HTML）<textarea name="content" rows="6" required>${yang_escape(yang_row ? (yang_row.yang_content || '') : '')}</textarea></label>
      <label>封面图路径<input name="coverImage" maxlength="500" value="${yang_escape(yang_row ? yang_row.yang_cover_image : 'images/placeholder.svg')}"></label>
      <label>阅读量<input name="readCount" type="number" min="0" value="${yang_row ? yang_row.yang_read_count : 0}"></label>
      <label>发布时间<input name="publishedAt" type="datetime-local" value="${yang_row ? yang_localInput(yang_row.yang_published_at) : yang_localInput()}"></label>
      <label class="is-check"><input name="isFeatured" type="checkbox" ${yang_row && yang_row.yang_is_featured ? 'checked' : ''}> 设为精选</label>`;
    yang_showModal();
  }

  /* ---------------- 技能 ---------------- */
  async function yang_loadSkills() {
    const yang_query = yang_state.skill;
    const yang_data = await yang_api(
      `/api/admin/skills?page=${yang_query.page}&pageSize=${yang_query.pageSize}` +
      `&keyword=${encodeURIComponent(yang_query.keyword)}&difficulty=${encodeURIComponent(yang_query.difficulty)}`
    );

    yang_el('skillBody').innerHTML = (yang_data.list || []).map((yang_item) => `
      <tr>
        <td>${yang_item.yang_id}</td>
        <td class="yang_admin-cell-title">${yang_escape(yang_item.yang_name)}</td>
        <td>${yang_escape(yang_item.yang_category_name)}</td>
        <td>${yang_escape(yang_item.yang_difficulty)}</td>
        <td>${yang_escape(yang_item.yang_environment)}</td>
        <td>${yang_escape(yang_item.yang_duration)}</td>
        <td class="yang_admin-ops">
          <button type="button" data-edit="${yang_item.yang_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yang_item.yang_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="7" class="yang_admin-empty">暂无数据</td></tr>';

    yang_el('skillBody').querySelectorAll('[data-edit]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_openSkillForm(Number(yang_btn.dataset.edit), yang_data.list));
    });
    yang_el('skillBody').querySelectorAll('[data-del]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_remove('skills', Number(yang_btn.dataset.del)));
    });

    yang_renderPager('skillPager', yang_data.total, yang_data.page, yang_data.pageSize, (yang_page) => {
      yang_state.skill.page = yang_page;
      yang_loadSkills();
    });
  }

  function yang_openSkillForm(yang_id, yang_rows) {
    const yang_row = yang_id ? (yang_rows || []).find((yang_item) => yang_item.yang_id === yang_id) : null;
    yang_state.editing = { entity: 'skills', id: yang_id || 0 };
    yang_el('formTitle').textContent = yang_id ? `编辑技能 #${yang_id}` : '新增技能';
    yang_el('formBody').innerHTML = `
      <label>技能名称<input name="name" required maxlength="80" value="${yang_escape(yang_row ? yang_row.yang_name : '')}"></label>
      <label>所属分类<select name="categoryId" required>${yang_state.categories.map((yang_item) => `
        <option value="${yang_item.yang_id}" ${yang_row && Number(yang_row.yang_category_id) === yang_item.yang_id ? 'selected' : ''}>${yang_escape(yang_item.yang_name)}</option>`).join('')}</select></label>
      <label>难度<select name="difficulty">${['入门', '进阶', '高阶'].map((yang_item) => `
        <option value="${yang_item}" ${yang_row && yang_row.yang_difficulty === yang_item ? 'selected' : ''}>${yang_item}</option>`).join('')}</select></label>
      <label>预计耗时<input name="duration" required maxlength="40" value="${yang_escape(yang_row ? yang_row.yang_duration : '约 30 分钟')}"></label>
      <label class="is-wide">适用环境<input name="environment" required maxlength="80" value="${yang_escape(yang_row ? yang_row.yang_environment : '')}"></label>
      <label class="is-wide">操作步骤（每行一步）<textarea name="steps" rows="5" required>${yang_escape(yang_row ? yang_row.yang_steps : '')}</textarea></label>
      <label class="is-wide">安全提示<textarea name="caution" rows="2" required maxlength="300">${yang_escape(yang_row ? yang_row.yang_caution : '')}</textarea></label>`;
    yang_showModal();
  }

  /* ---------------- 用户 ---------------- */
  async function yang_loadUsers() {
    const yang_query = yang_state.user;
    const yang_data = await yang_api(
      `/api/admin/users?page=${yang_query.page}&pageSize=${yang_query.pageSize}` +
      `&keyword=${encodeURIComponent(yang_query.keyword)}&role=${encodeURIComponent(yang_query.role)}`
    );

    yang_el('userBody').innerHTML = (yang_data.list || []).map((yang_item) => `
      <tr>
        <td>${yang_item.yang_id}</td>
        <td class="yang_admin-cell-title">${yang_escape(yang_item.yang_username)}</td>
        <td>${yang_escape(yang_item.yang_nickname)}</td>
        <td><span class="yang_admin-badge ${yang_item.yang_role === 'admin' ? 'is-admin' : ''}">${yang_escape(yang_item.yang_role)}</span></td>
        <td>${yang_escape(yang_date(yang_item.yang_created_at))}</td>
        <td class="yang_admin-ops">
          <button type="button" data-edit="${yang_item.yang_id}">编辑</button>
          <button type="button" class="is-danger" data-del="${yang_item.yang_id}">删除</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="6" class="yang_admin-empty">暂无数据</td></tr>';

    yang_el('userBody').querySelectorAll('[data-edit]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_openUserForm(Number(yang_btn.dataset.edit), yang_data.list));
    });
    yang_el('userBody').querySelectorAll('[data-del]').forEach((yang_btn) => {
      yang_btn.addEventListener('click', () => yang_remove('users', Number(yang_btn.dataset.del)));
    });

    yang_renderPager('userPager', yang_data.total, yang_data.page, yang_data.pageSize, (yang_page) => {
      yang_state.user.page = yang_page;
      yang_loadUsers();
    });
  }

  function yang_openUserForm(yang_id, yang_rows) {
    const yang_row = yang_id ? (yang_rows || []).find((yang_item) => yang_item.yang_id === yang_id) : null;
    yang_state.editing = { entity: 'users', id: yang_id || 0 };
    yang_el('formTitle').textContent = yang_id ? `编辑用户 #${yang_id}` : '新增用户';
    yang_el('formBody').innerHTML = `
      <label>登录账号<input name="username" required maxlength="20" ${yang_row ? 'disabled' : ''} value="${yang_escape(yang_row ? yang_row.yang_username : '')}" placeholder="4-20 位字母、数字或下划线"></label>
      <label>角色<select name="role">${['user', 'admin'].map((yang_item) => `
        <option value="${yang_item}" ${yang_row && yang_row.yang_role === yang_item ? 'selected' : ''}>${yang_item}</option>`).join('')}</select></label>
      <label>昵称<input name="nickname" maxlength="30" value="${yang_escape(yang_row ? yang_row.yang_nickname : '')}"></label>
      <label>${yang_row ? '重置密码（留空则不修改）' : '登录密码'}<input name="password" type="password" ${yang_row ? '' : 'required'} placeholder="6-20 位，含字母和数字"></label>`;
    yang_showModal();
  }

  /* ---------------- 删除 ---------------- */
  let yang_confirmResolve = null;

  function yang_confirm(yang_message) {
    yang_el('confirmText').textContent = yang_message;
    yang_el('confirmModal').hidden = false;
    document.body.style.overflow = 'hidden';
    return new Promise((yang_resolve) => {
      yang_confirmResolve = yang_resolve;
    });
  }

  function yang_closeConfirm(yang_result) {
    yang_el('confirmModal').hidden = true;
    document.body.style.overflow = '';
    if (yang_confirmResolve) {
      yang_confirmResolve(yang_result);
      yang_confirmResolve = null;
    }
  }

  document.querySelectorAll('[data-cclose]').forEach((yang_node) => {
    yang_node.addEventListener('click', () => yang_closeConfirm(false));
  });
  yang_el('confirmOk').addEventListener('click', () => yang_closeConfirm(true));

  async function yang_remove(yang_entity, yang_id) {
    const yang_label = { articles: '文章', skills: '技能', users: '用户' }[yang_entity];
    const yang_ok = await yang_confirm(`确定删除这条${yang_label}记录吗？该操作不可撤销。`);
    if (!yang_ok) return;

    try {
      await yang_api(`/api/admin/${yang_entity}/${yang_id}`, { method: 'DELETE' });
      if (yang_entity === 'articles') yang_loadArticles();
      if (yang_entity === 'skills') yang_loadSkills();
      if (yang_entity === 'users') yang_loadUsers();
    } catch (yang_error) {
      window.setTimeout(() => yang_alert(`删除失败：${yang_error.message}`), 0);
    }
  }

  function yang_alert(yang_message) {
    yang_el('formTitle').textContent = '操作提示';
    yang_el('formBody').innerHTML = `<p class="yang_admin-alert-text">${yang_escape(yang_message)}</p>`;
    yang_el('formDialog').querySelector('.yang_admin-dialog-foot').querySelector('.yang_btn').hidden = true;
    yang_el('formMsg').hidden = true;
    yang_state.editing = { entity: 'alert', id: 0 };
    yang_el('formModal').hidden = false;
  }

  /* ---------------- 表单弹窗 ---------------- */
  function yang_showModal() {
    yang_el('formMsg').hidden = true;
    yang_el('formSubmit').hidden = false;
    yang_el('formModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function yang_hideModal() {
    yang_el('formModal').hidden = true;
    document.body.style.overflow = '';
    yang_state.editing = null;
  }

  function yang_readForm() {
    const yang_form = yang_el('formDialog');
    const yang_data = {};
    yang_form.querySelectorAll('input, select, textarea').forEach((yang_field) => {
      if (!yang_field.name) return;
      if (yang_field.type === 'checkbox') {
        yang_data[yang_field.name] = yang_field.checked;
      } else if (!yang_field.disabled) {
        yang_data[yang_field.name] = yang_field.value;
      }
    });
    return yang_data;
  }

  yang_el('formDialog').addEventListener('submit', async (yang_event) => {
    yang_event.preventDefault();
    const yang_editing = yang_state.editing;
    if (!yang_editing || yang_editing.entity === 'alert') return;

    const yang_payload = yang_readForm();
    const yang_submit = yang_el('formSubmit');
    yang_submit.disabled = true;

    try {
      if (yang_editing.id) {
        await yang_api(`/api/admin/${yang_editing.entity}/${yang_editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(yang_payload)
        });
      } else {
        await yang_api(`/api/admin/${yang_editing.entity}`, {
          method: 'POST',
          body: JSON.stringify(yang_payload)
        });
      }

      yang_hideModal();
      if (yang_editing.entity === 'articles') yang_loadArticles();
      if (yang_editing.entity === 'skills') yang_loadSkills();
      if (yang_editing.entity === 'users') yang_loadUsers();
    } catch (yang_error) {
      yang_toast(yang_error.message, 'error');
    } finally {
      yang_submit.disabled = false;
    }
  });

  document.querySelectorAll('[data-close]').forEach((yang_node) => {
    yang_node.addEventListener('click', yang_hideModal);
  });
  document.addEventListener('keydown', (yang_event) => {
    if (yang_event.key === 'Escape' && !yang_el('formModal').hidden) yang_hideModal();
  });

  /* ---------------- 事件绑定 ---------------- */
  function yang_debounce(yang_fn, yang_delay) {
    let yang_timer = 0;
    return function () {
      window.clearTimeout(yang_timer);
      yang_timer = window.setTimeout(yang_fn, yang_delay);
    };
  }

  document.querySelectorAll('.yang_admin-navitem').forEach((yang_btn) => {
    yang_btn.addEventListener('click', () => yang_setView(yang_btn.dataset.view));
  });

  yang_el('articleKeyword').addEventListener('input', yang_debounce(function () {
    yang_state.article.keyword = yang_el('articleKeyword').value.trim();
    yang_state.article.page = 1;
    yang_loadArticles();
  }, 350));

  yang_el('articleCategory').addEventListener('change', function () {
    yang_state.article.categoryId = yang_el('articleCategory').value;
    yang_state.article.page = 1;
    yang_loadArticles();
  });

  yang_el('skillKeyword').addEventListener('input', yang_debounce(function () {
    yang_state.skill.keyword = yang_el('skillKeyword').value.trim();
    yang_state.skill.page = 1;
    yang_loadSkills();
  }, 350));

  yang_el('skillDifficulty').addEventListener('change', function () {
    yang_state.skill.difficulty = yang_el('skillDifficulty').value;
    yang_state.skill.page = 1;
    yang_loadSkills();
  });

  yang_el('userKeyword').addEventListener('input', yang_debounce(function () {
    yang_state.user.keyword = yang_el('userKeyword').value.trim();
    yang_state.user.page = 1;
    yang_loadUsers();
  }, 350));

  yang_el('userRole').addEventListener('change', function () {
    yang_state.user.role = yang_el('userRole').value;
    yang_state.user.page = 1;
    yang_loadUsers();
  });

  yang_el('articleAdd').addEventListener('click', () => yang_openArticleForm(0));
  yang_el('skillAdd').addEventListener('click', () => yang_openSkillForm(0));
  yang_el('userAdd').addEventListener('click', () => yang_openUserForm(0));

  yang_el('adminLogout').addEventListener('click', function () {
    localStorage.removeItem(yang_TOKEN_KEY);
    localStorage.removeItem(yang_USER_KEY);
    window.location.href = 'login.html';
  });

  window.addEventListener('resize', yang_debounce(function () {
    Object.values(yang_state.charts).forEach((yang_chartInstance) => yang_chartInstance.resize());
  }, 180));

  /* ---------------- 初始化 ---------------- */
  function yang_initUser() {
    let yang_user = null;
    try {
      yang_user = JSON.parse(localStorage.getItem(yang_USER_KEY) || 'null');
    } catch (yang_error) {
      yang_user = null;
    }
    const yang_name = (yang_user && (yang_user.yang_nickname || yang_user.yang_username)) || '管理员';
    yang_el('adminUser').textContent = yang_name;
    yang_el('adminAvatar').textContent = yang_name.slice(0, 1);
  }

  (async function yang_init() {
    yang_initUser();
    try {
      await yang_loadCategories();
    } catch (yang_error) {
      console.error('[后台] 分类加载失败：', yang_error);
    }
    const yang_viewParam = new URLSearchParams(window.location.search).get('view');
    yang_setView(['dashboard', 'articles', 'skills', 'users'].includes(yang_viewParam) ? yang_viewParam : 'dashboard');
  })();
})();
