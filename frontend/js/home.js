/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 首页数据加载与渲染 */
(function () {
  const yang_S = window.yang_survival;

  function yang_showError(yang_container, yang_message) {
    if (!yang_container) return;
    yang_container.innerHTML = `<div class="yang_empty-state"><strong>内容加载失败</strong>${yang_S.escapeHtml(yang_message)}</div>`;
  }

  function yang_fillStats(yang_stats) {
    const yang_mappings = [
      ['statCategories', yang_stats.yang_categories],
      ['statArticles', yang_stats.yang_articles],
      ['statSkills', yang_stats.yang_skills],
      ['statReaders', yang_stats.yang_readers]
    ];
    yang_mappings.forEach(function (yang_item) {
      const yang_node = document.getElementById(yang_item[0]);
      if (yang_node) yang_node.textContent = yang_S.formatNumber(yang_item[1]);
    });
  }

  /* 首页 Canvas 背景动画：漂移粒子 + 近距离连线 */
  function yang_initCanvasBackground() {
    const yang_canvas = document.getElementById('yuanCanvasBg');
    if (!yang_canvas || !yang_canvas.getContext) return;

    const yang_ctx = yang_canvas.getContext('2d');
    const yang_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let yang_width = 0;
    let yang_height = 0;
    let yang_dots = [];
    let yang_frame = 0;
    let yang_running = true;

    function yang_resize() {
      const yang_dpr = Math.min(window.devicePixelRatio || 1, 2);
      yang_width = window.innerWidth;
      yang_height = window.innerHeight;
      yang_canvas.width = Math.floor(yang_width * yang_dpr);
      yang_canvas.height = Math.floor(yang_height * yang_dpr);
      yang_ctx.setTransform(yang_dpr, 0, 0, yang_dpr, 0, 0);

      const yang_count = Math.min(90, Math.max(26, Math.round((yang_width * yang_height) / 22000)));
      yang_dots = Array.from({ length: yang_count }, function () {
        return {
          x: Math.random() * yang_width,
          y: Math.random() * yang_height,
          r: 1 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          hue: Math.random() > 0.72 ? '191, 101, 41' : '44, 95, 69'
        };
      });
    }

    function yang_draw() {
      yang_ctx.clearRect(0, 0, yang_width, yang_height);

      yang_dots.forEach(function (yang_dot) {
        yang_dot.x += yang_dot.vx;
        yang_dot.y += yang_dot.vy;

        if (yang_dot.x < -20) yang_dot.x = yang_width + 20;
        if (yang_dot.x > yang_width + 20) yang_dot.x = -20;
        if (yang_dot.y < -20) yang_dot.y = yang_height + 20;
        if (yang_dot.y > yang_height + 20) yang_dot.y = -20;

        yang_ctx.beginPath();
        yang_ctx.arc(yang_dot.x, yang_dot.y, yang_dot.r, 0, Math.PI * 2);
        yang_ctx.fillStyle = `rgba(${yang_dot.hue}, 0.42)`;
        yang_ctx.fill();
      });

      for (let yang_i = 0; yang_i < yang_dots.length; yang_i += 1) {
        for (let yang_j = yang_i + 1; yang_j < yang_dots.length; yang_j += 1) {
          const yang_dx = yang_dots[yang_i].x - yang_dots[yang_j].x;
          const yang_dy = yang_dots[yang_i].y - yang_dots[yang_j].y;
          const yang_distance = Math.hypot(yang_dx, yang_dy);
          if (yang_distance < 130) {
            yang_ctx.beginPath();
            yang_ctx.moveTo(yang_dots[yang_i].x, yang_dots[yang_i].y);
            yang_ctx.lineTo(yang_dots[yang_j].x, yang_dots[yang_j].y);
            yang_ctx.strokeStyle = `rgba(44, 95, 69, ${(1 - yang_distance / 130) * 0.14})`;
            yang_ctx.lineWidth = 1;
            yang_ctx.stroke();
          }
        }
      }

      if (yang_running && !yang_reduced) {
        yang_frame = window.requestAnimationFrame(yang_draw);
      }
    }

    yang_resize();
    yang_draw();
    console.log('[首页] Canvas 背景动画已启动，粒子数量：', yang_dots.length);

    window.addEventListener('resize', function () {
      window.cancelAnimationFrame(yang_frame);
      yang_resize();
      yang_draw();
    });

    document.addEventListener('visibilitychange', function () {
      yang_running = !document.hidden;
      if (yang_running) {
        yang_draw();
      } else {
        window.cancelAnimationFrame(yang_frame);
      }
    });
  }

  async function yang_init() {
    try {
      const [yang_stats, yang_categories, yang_featured, yang_skills, yang_gear, yang_tips] = await Promise.all([
        yang_S.get('/api/stats'),
        yang_S.get('/api/categories'),
        yang_S.get('/api/articles', { featured: 1, pageSize: 3 }),
        yang_S.get('/api/skills'),
        yang_S.get('/api/gear'),
        yang_S.get('/api/tips')
      ]);

      yang_fillStats(yang_stats);

      const yang_categoryGrid = document.getElementById('categoryGrid');
      yang_categoryGrid.innerHTML = yang_categories.map(function (yang_category) {
        return `
          <a class="yang_category-card" href="knowledge.html?category=${encodeURIComponent(yang_category.yang_slug)}">
            <span class="yang_category-icon">${yang_S.icon(yang_category.yang_icon)}</span>
            <h3>${yang_S.escapeHtml(yang_category.yang_name)}</h3>
            <p>${yang_S.escapeHtml(yang_category.yang_description)}</p>
            <span class="yang_more">查看内容 ${yang_S.icon('arrow')}</span>
          </a>`;
      }).join('');

      const yang_featuredGrid = document.getElementById('featuredGrid');
      const yang_featuredList = yang_featured.list.slice(0, 3);
      yang_featuredGrid.innerHTML = yang_featuredList.length
        ? yang_featuredList.map(yang_S.renderArticleCard).join('')
        : '<div class="yang_empty-state"><strong>暂无精选文章</strong>稍后再来看看</div>';

      const yang_skillGrid = document.getElementById('skillGrid');
      yang_skillGrid.innerHTML = yang_skills.slice(0, 4).map(yang_S.renderSkillCard).join('');

      const yang_gearGrid = document.getElementById('gearGrid');
      yang_gearGrid.innerHTML = yang_gear.list.slice(0, 4).map(yang_S.renderGearCard).join('');

      const yang_tipsList = document.getElementById('tipsList');
      yang_tipsList.innerHTML = yang_tips.slice(0, 4).map(yang_S.renderTipItem).join('');

      console.log('[首页] 渲染完成', yang_stats);
    } catch (yang_error) {
      console.error('[首页] 数据加载失败', yang_error);
      yang_showError(document.getElementById('categoryGrid'), yang_error.message);
      yang_showError(document.getElementById('featuredGrid'), yang_error.message);
      yang_showError(document.getElementById('skillGrid'), yang_error.message);
      yang_showError(document.getElementById('gearGrid'), yang_error.message);
      yang_showError(document.getElementById('tipsList'), yang_error.message);
    }
  }

  yang_initCanvasBackground();
  yang_init();
})();
