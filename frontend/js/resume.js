/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash */
/* 个人简历页：Canvas 粒子背景、滚动渐显与打印 */
(function () {
  const yuan_canvas = document.getElementById('resumeCanvas');
  const yuan_hero = document.querySelector('.yuan_resume-hero');
  const yuan_printBtn = document.getElementById('resumePrint');
  const yuan_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function yuan_initCanvas() {
    if (!yuan_canvas || !yuan_hero) return;

    const yuan_ctx = yuan_canvas.getContext('2d');
    if (!yuan_ctx) return;

    let yuan_width = 0;
    let yuan_height = 0;
    let yuan_dpr = 1;
    let yuan_nodes = [];
    let yuan_frame = 0;
    let yuan_lastTime = 0;
    const yuan_pointer = { x: -9999, y: -9999, active: false };

    function yuan_resize() {
      const yuan_rect = yuan_hero.getBoundingClientRect();
      yuan_width = Math.max(320, Math.round(yuan_rect.width));
      yuan_height = Math.max(320, Math.round(yuan_rect.height));
      yuan_dpr = Math.min(window.devicePixelRatio || 1, 2);

      yuan_canvas.width = Math.round(yuan_width * yuan_dpr);
      yuan_canvas.height = Math.round(yuan_height * yuan_dpr);
      yuan_canvas.style.width = `${yuan_width}px`;
      yuan_canvas.style.height = `${yuan_height}px`;
      yuan_ctx.setTransform(yuan_dpr, 0, 0, yuan_dpr, 0, 0);

      yuan_buildNodes();
      if (yuan_reduceMotion) yuan_draw(0);
    }

    function yuan_buildNodes() {
      const yuan_count = Math.min(96, Math.max(34, Math.round((yuan_width * yuan_height) / 16000)));
      yuan_nodes = [];
      for (let yuan_i = 0; yuan_i < yuan_count; yuan_i += 1) {
        yuan_nodes.push({
          yuan_x: Math.random() * yuan_width,
          yuan_y: Math.random() * yuan_height,
          yuan_vx: (Math.random() - 0.5) * 0.28,
          yuan_vy: (Math.random() - 0.5) * 0.28,
          yuan_r: 0.9 + Math.random() * 1.7,
          yuan_alpha: 0.3 + Math.random() * 0.45
        });
      }
    }

    function yuan_draw(yuan_delta) {
      yuan_ctx.clearRect(0, 0, yuan_width, yuan_height);

      yuan_nodes.forEach((yuan_node) => {
        if (!yuan_reduceMotion) {
          yuan_node.yuan_x += yuan_node.yuan_vx * yuan_delta * 0.06;
          yuan_node.yuan_y += yuan_node.yuan_vy * yuan_delta * 0.06;
        }

        if (yuan_node.yuan_x < -20) yuan_node.yuan_x = yuan_width + 20;
        if (yuan_node.yuan_x > yuan_width + 20) yuan_node.yuan_x = -20;
        if (yuan_node.yuan_y < -20) yuan_node.yuan_y = yuan_height + 20;
        if (yuan_node.yuan_y > yuan_height + 20) yuan_node.yuan_y = -20;
      });

      for (let yuan_i = 0; yuan_i < yuan_nodes.length; yuan_i += 1) {
        const yuan_a = yuan_nodes[yuan_i];
        for (let yuan_j = yuan_i + 1; yuan_j < yuan_nodes.length; yuan_j += 1) {
          const yuan_b = yuan_nodes[yuan_j];
          const yuan_dx = yuan_a.yuan_x - yuan_b.yuan_x;
          const yuan_dy = yuan_a.yuan_y - yuan_b.yuan_y;
          const yuan_dist = Math.hypot(yuan_dx, yuan_dy);
          if (yuan_dist > 132) continue;
          const yuan_opacity = (1 - yuan_dist / 132) * 0.24;
          yuan_ctx.strokeStyle = `rgba(214, 232, 219, ${yuan_opacity.toFixed(3)})`;
          yuan_ctx.lineWidth = 0.8;
          yuan_ctx.beginPath();
          yuan_ctx.moveTo(yuan_a.yuan_x, yuan_a.yuan_y);
          yuan_ctx.lineTo(yuan_b.yuan_x, yuan_b.yuan_y);
          yuan_ctx.stroke();
        }
      }

      yuan_nodes.forEach((yuan_node) => {
        if (yuan_pointer.active) {
          const yuan_dx = yuan_node.yuan_x - yuan_pointer.x;
          const yuan_dy = yuan_node.yuan_y - yuan_pointer.y;
          const yuan_dist = Math.hypot(yuan_dx, yuan_dy);
          if (yuan_dist < 118 && yuan_dist > 0.5) {
            const yuan_push = (1 - yuan_dist / 118) * 0.9;
            yuan_node.yuan_x += (yuan_dx / yuan_dist) * yuan_push;
            yuan_node.yuan_y += (yuan_dy / yuan_dist) * yuan_push;

            yuan_ctx.strokeStyle = `rgba(200, 163, 90, ${((1 - yuan_dist / 118) * 0.4).toFixed(3)})`;
            yuan_ctx.lineWidth = 0.9;
            yuan_ctx.beginPath();
            yuan_ctx.moveTo(yuan_node.yuan_x, yuan_node.yuan_y);
            yuan_ctx.lineTo(yuan_pointer.x, yuan_pointer.y);
            yuan_ctx.stroke();
          }
        }

        yuan_ctx.beginPath();
        yuan_ctx.arc(yuan_node.yuan_x, yuan_node.yuan_y, yuan_node.yuan_r, 0, Math.PI * 2);
        yuan_ctx.fillStyle = `rgba(244, 241, 230, ${yuan_node.yuan_alpha.toFixed(3)})`;
        yuan_ctx.fill();
      });
    }

    function yuan_loop(yuan_time) {
      if (document.hidden) {
        yuan_frame = 0;
        return;
      }
      const yuan_delta = yuan_lastTime ? Math.min(48, yuan_time - yuan_lastTime) : 16;
      yuan_lastTime = yuan_time;
      yuan_draw(yuan_delta);
      yuan_frame = window.requestAnimationFrame(yuan_loop);
    }

    if (!yuan_reduceMotion) {
      yuan_frame = window.requestAnimationFrame(yuan_loop);
    }

    let yuan_resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(yuan_resizeTimer);
      yuan_resizeTimer = window.setTimeout(yuan_resize, 160);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !yuan_reduceMotion && !yuan_frame) {
        yuan_lastTime = 0;
        yuan_frame = window.requestAnimationFrame(yuan_loop);
      }
    });

    yuan_hero.addEventListener('pointermove', function (yuan_event) {
      const yuan_rect = yuan_hero.getBoundingClientRect();
      yuan_pointer.x = yuan_event.clientX - yuan_rect.left;
      yuan_pointer.y = yuan_event.clientY - yuan_rect.top;
      yuan_pointer.active = true;
    });

    yuan_hero.addEventListener('pointerleave', function () {
      yuan_pointer.active = false;
      yuan_pointer.x = -9999;
      yuan_pointer.y = -9999;
    });

    yuan_resize();
  }

  function yuan_initReveal() {
    const yuan_items = document.querySelectorAll('.yuan_resume-reveal');
    if (!yuan_items.length) return;

    if (yuan_reduceMotion || !('IntersectionObserver' in window)) {
      yuan_items.forEach((yuan_item) => yuan_item.classList.add('is-visible'));
      return;
    }

    const yuan_observer = new IntersectionObserver(function (yuan_entries) {
      yuan_entries.forEach(function (yuan_entry) {
        if (!yuan_entry.isIntersecting) return;
        yuan_entry.target.classList.add('is-visible');
        yuan_observer.unobserve(yuan_entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    yuan_items.forEach(function (yuan_item, yuan_index) {
      yuan_item.style.transitionDelay = `${Math.min(yuan_index * 60, 240)}ms`;
      yuan_observer.observe(yuan_item);
    });
  }

  if (yuan_printBtn) {
    yuan_printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  yuan_initCanvas();
  yuan_initReveal();
})();
