/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 首页数据加载与渲染 */
(function () {
  const yuan_S = window.yuan_survival;

  function yuan_showError(yuan_container, yuan_message) {
    if (!yuan_container) return;
    yuan_container.innerHTML = `<div class="yuan_empty-state"><strong>内容加载失败</strong>${yuan_S.escapeHtml(yuan_message)}</div>`;
  }

  function yuan_fillStats(yuan_stats) {
    const yuan_mappings = [
      ['statCategories', yuan_stats.yuan_categories],
      ['statArticles', yuan_stats.yuan_articles],
      ['statSkills', yuan_stats.yuan_skills],
      ['statReaders', yuan_stats.yuan_readers]
    ];
    yuan_mappings.forEach(function (yuan_item) {
      const yuan_node = document.getElementById(yuan_item[0]);
      if (yuan_node) yuan_node.textContent = yuan_S.formatNumber(yuan_item[1]);
    });
  }

  /* 首页 Canvas 背景动画：漂移粒子 + 近距离连线 */
  function yuan_initCanvasBackground() {
    const yuan_canvas = document.getElementById('yuanCanvasBg');
    if (!yuan_canvas || !yuan_canvas.getContext) return;

    const yuan_ctx = yuan_canvas.getContext('2d');
    const yuan_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let yuan_width = 0;
    let yuan_height = 0;
    let yuan_dots = [];
    let yuan_frame = 0;
    let yuan_running = true;

    function yuan_resize() {
      const yuan_dpr = Math.min(window.devicePixelRatio || 1, 2);
      yuan_width = window.innerWidth;
      yuan_height = window.innerHeight;
      yuan_canvas.width = Math.floor(yuan_width * yuan_dpr);
      yuan_canvas.height = Math.floor(yuan_height * yuan_dpr);
      yuan_ctx.setTransform(yuan_dpr, 0, 0, yuan_dpr, 0, 0);

      const yuan_count = Math.min(90, Math.max(26, Math.round((yuan_width * yuan_height) / 22000)));
      yuan_dots = Array.from({ length: yuan_count }, function () {
        return {
          x: Math.random() * yuan_width,
          y: Math.random() * yuan_height,
          r: 1 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          hue: Math.random() > 0.72 ? '191, 101, 41' : '44, 95, 69'
        };
      });
    }

    function yuan_draw() {
      yuan_ctx.clearRect(0, 0, yuan_width, yuan_height);

      yuan_dots.forEach(function (yuan_dot) {
        yuan_dot.x += yuan_dot.vx;
        yuan_dot.y += yuan_dot.vy;

        if (yuan_dot.x < -20) yuan_dot.x = yuan_width + 20;
        if (yuan_dot.x > yuan_width + 20) yuan_dot.x = -20;
        if (yuan_dot.y < -20) yuan_dot.y = yuan_height + 20;
        if (yuan_dot.y > yuan_height + 20) yuan_dot.y = -20;

        yuan_ctx.beginPath();
        yuan_ctx.arc(yuan_dot.x, yuan_dot.y, yuan_dot.r, 0, Math.PI * 2);
        yuan_ctx.fillStyle = `rgba(${yuan_dot.hue}, 0.42)`;
        yuan_ctx.fill();
      });

      for (let yuan_i = 0; yuan_i < yuan_dots.length; yuan_i += 1) {
        for (let yuan_j = yuan_i + 1; yuan_j < yuan_dots.length; yuan_j += 1) {
          const yuan_dx = yuan_dots[yuan_i].x - yuan_dots[yuan_j].x;
          const yuan_dy = yuan_dots[yuan_i].y - yuan_dots[yuan_j].y;
          const yuan_distance = Math.hypot(yuan_dx, yuan_dy);
          if (yuan_distance < 130) {
            yuan_ctx.beginPath();
            yuan_ctx.moveTo(yuan_dots[yuan_i].x, yuan_dots[yuan_i].y);
            yuan_ctx.lineTo(yuan_dots[yuan_j].x, yuan_dots[yuan_j].y);
            yuan_ctx.strokeStyle = `rgba(44, 95, 69, ${(1 - yuan_distance / 130) * 0.14})`;
            yuan_ctx.lineWidth = 1;
            yuan_ctx.stroke();
          }
        }
      }

      if (yuan_running && !yuan_reduced) {
        yuan_frame = window.requestAnimationFrame(yuan_draw);
      }
    }

    yuan_resize();
    yuan_draw();
    console.log('[首页] Canvas 背景动画已启动，粒子数量：', yuan_dots.length);

    window.addEventListener('resize', function () {
      window.cancelAnimationFrame(yuan_frame);
      yuan_resize();
      yuan_draw();
    });

    document.addEventListener('visibilitychange', function () {
      yuan_running = !document.hidden;
      if (yuan_running) {
        yuan_draw();
      } else {
        window.cancelAnimationFrame(yuan_frame);
      }
    });
  }

  async function yuan_init() {
    try {
      const [yuan_stats, yuan_categories, yuan_featured, yuan_skills, yuan_gear, yuan_tips] = await Promise.all([
        yuan_S.get('/api/stats'),
        yuan_S.get('/api/categories'),
        yuan_S.get('/api/articles', { featured: 1, pageSize: 3 }),
        yuan_S.get('/api/skills'),
        yuan_S.get('/api/gear'),
        yuan_S.get('/api/tips')
      ]);

      yuan_fillStats(yuan_stats);

      const yuan_categoryGrid = document.getElementById('categoryGrid');
      yuan_categoryGrid.innerHTML = yuan_categories.map(function (yuan_category) {
        return `
          <a class="yuan_category-card" href="knowledge.html?category=${encodeURIComponent(yuan_category.yuan_slug)}">
            <span class="yuan_category-icon">${yuan_S.icon(yuan_category.yuan_icon)}</span>
            <h3>${yuan_S.escapeHtml(yuan_category.yuan_name)}</h3>
            <p>${yuan_S.escapeHtml(yuan_category.yuan_description)}</p>
            <span class="yuan_more">查看内容 ${yuan_S.icon('arrow')}</span>
          </a>`;
      }).join('');

      const yuan_featuredGrid = document.getElementById('featuredGrid');
      const yuan_featuredList = yuan_featured.list.slice(0, 3);
      yuan_featuredGrid.innerHTML = yuan_featuredList.length
        ? yuan_featuredList.map(yuan_S.renderArticleCard).join('')
        : '<div class="yuan_empty-state"><strong>暂无精选文章</strong>稍后再来看看</div>';

      const yuan_skillGrid = document.getElementById('skillGrid');
      yuan_skillGrid.innerHTML = yuan_skills.slice(0, 4).map(yuan_S.renderSkillCard).join('');

      const yuan_gearGrid = document.getElementById('gearGrid');
      yuan_gearGrid.innerHTML = yuan_gear.list.slice(0, 4).map(yuan_S.renderGearCard).join('');

      const yuan_tipsList = document.getElementById('tipsList');
      yuan_tipsList.innerHTML = yuan_tips.slice(0, 4).map(yuan_S.renderTipItem).join('');

      console.log('[首页] 渲染完成', yuan_stats);
    } catch (yuan_error) {
      console.error('[首页] 数据加载失败', yuan_error);
      yuan_showError(document.getElementById('categoryGrid'), yuan_error.message);
      yuan_showError(document.getElementById('featuredGrid'), yuan_error.message);
      yuan_showError(document.getElementById('skillGrid'), yuan_error.message);
      yuan_showError(document.getElementById('gearGrid'), yuan_error.message);
      yuan_showError(document.getElementById('tipsList'), yuan_error.message);
    }
  }

  yuan_initCanvasBackground();
  yuan_init();
})();
