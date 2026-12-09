/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash */
/* 个人简历页：Canvas 粒子背景、滚动渐显与打印 */
(function () {
  const yang_canvas = document.getElementById('resumeCanvas');
  const yang_hero = document.querySelector('.yang_resume-hero');
  const yang_printBtn = document.getElementById('resumePrint');
  const yang_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function yang_initCanvas() {
    if (!yang_canvas || !yang_hero) return;

    const yang_ctx = yang_canvas.getContext('2d');
    if (!yang_ctx) return;

    let yang_width = 0;
    let yang_height = 0;
    let yang_dpr = 1;
    let yang_nodes = [];
    let yang_frame = 0;
    let yang_lastTime = 0;
    const yang_pointer = { x: -9999, y: -9999, active: false };

    function yang_resize() {
      const yang_rect = yang_hero.getBoundingClientRect();
      yang_width = Math.max(320, Math.round(yang_rect.width));
      yang_height = Math.max(320, Math.round(yang_rect.height));
      yang_dpr = Math.min(window.devicePixelRatio || 1, 2);

      yang_canvas.width = Math.round(yang_width * yang_dpr);
      yang_canvas.height = Math.round(yang_height * yang_dpr);
      yang_canvas.style.width = `${yang_width}px`;
      yang_canvas.style.height = `${yang_height}px`;
      yang_ctx.setTransform(yang_dpr, 0, 0, yang_dpr, 0, 0);

      yang_buildNodes();
      if (yang_reduceMotion) yang_draw(0);
    }

    function yang_buildNodes() {
      const yang_count = Math.min(96, Math.max(34, Math.round((yang_width * yang_height) / 16000)));
      yang_nodes = [];
      for (let yang_i = 0; yang_i < yang_count; yang_i += 1) {
        yang_nodes.push({
          yang_x: Math.random() * yang_width,
          yang_y: Math.random() * yang_height,
          yang_vx: (Math.random() - 0.5) * 0.28,
          yang_vy: (Math.random() - 0.5) * 0.28,
          yang_r: 0.9 + Math.random() * 1.7,
          yang_alpha: 0.3 + Math.random() * 0.45
        });
      }
    }

    function yang_draw(yang_delta) {
      yang_ctx.clearRect(0, 0, yang_width, yang_height);

      yang_nodes.forEach((yang_node) => {
        if (!yang_reduceMotion) {
          yang_node.yang_x += yang_node.yang_vx * yang_delta * 0.06;
          yang_node.yang_y += yang_node.yang_vy * yang_delta * 0.06;
        }

        if (yang_node.yang_x < -20) yang_node.yang_x = yang_width + 20;
        if (yang_node.yang_x > yang_width + 20) yang_node.yang_x = -20;
        if (yang_node.yang_y < -20) yang_node.yang_y = yang_height + 20;
        if (yang_node.yang_y > yang_height + 20) yang_node.yang_y = -20;
      });

      for (let yang_i = 0; yang_i < yang_nodes.length; yang_i += 1) {
        const yang_a = yang_nodes[yang_i];
        for (let yang_j = yang_i + 1; yang_j < yang_nodes.length; yang_j += 1) {
          const yang_b = yang_nodes[yang_j];
          const yang_dx = yang_a.yang_x - yang_b.yang_x;
          const yang_dy = yang_a.yang_y - yang_b.yang_y;
          const yang_dist = Math.hypot(yang_dx, yang_dy);
          if (yang_dist > 132) continue;
          const yang_opacity = (1 - yang_dist / 132) * 0.24;
          yang_ctx.strokeStyle = `rgba(214, 232, 219, ${yang_opacity.toFixed(3)})`;
          yang_ctx.lineWidth = 0.8;
          yang_ctx.beginPath();
          yang_ctx.moveTo(yang_a.yang_x, yang_a.yang_y);
          yang_ctx.lineTo(yang_b.yang_x, yang_b.yang_y);
          yang_ctx.stroke();
        }
      }

      yang_nodes.forEach((yang_node) => {
        if (yang_pointer.active) {
          const yang_dx = yang_node.yang_x - yang_pointer.x;
          const yang_dy = yang_node.yang_y - yang_pointer.y;
          const yang_dist = Math.hypot(yang_dx, yang_dy);
          if (yang_dist < 118 && yang_dist > 0.5) {
            const yang_push = (1 - yang_dist / 118) * 0.9;
            yang_node.yang_x += (yang_dx / yang_dist) * yang_push;
            yang_node.yang_y += (yang_dy / yang_dist) * yang_push;

            yang_ctx.strokeStyle = `rgba(200, 163, 90, ${((1 - yang_dist / 118) * 0.4).toFixed(3)})`;
            yang_ctx.lineWidth = 0.9;
            yang_ctx.beginPath();
            yang_ctx.moveTo(yang_node.yang_x, yang_node.yang_y);
            yang_ctx.lineTo(yang_pointer.x, yang_pointer.y);
            yang_ctx.stroke();
          }
        }

        yang_ctx.beginPath();
        yang_ctx.arc(yang_node.yang_x, yang_node.yang_y, yang_node.yang_r, 0, Math.PI * 2);
        yang_ctx.fillStyle = `rgba(244, 241, 230, ${yang_node.yang_alpha.toFixed(3)})`;
        yang_ctx.fill();
      });
    }

    function yang_loop(yang_time) {
      if (document.hidden) {
        yang_frame = 0;
        return;
      }
      const yang_delta = yang_lastTime ? Math.min(48, yang_time - yang_lastTime) : 16;
      yang_lastTime = yang_time;
      yang_draw(yang_delta);
      yang_frame = window.requestAnimationFrame(yang_loop);
    }

    if (!yang_reduceMotion) {
      yang_frame = window.requestAnimationFrame(yang_loop);
    }

    let yang_resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(yang_resizeTimer);
      yang_resizeTimer = window.setTimeout(yang_resize, 160);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !yang_reduceMotion && !yang_frame) {
        yang_lastTime = 0;
        yang_frame = window.requestAnimationFrame(yang_loop);
      }
    });

    yang_hero.addEventListener('pointermove', function (yang_event) {
      const yang_rect = yang_hero.getBoundingClientRect();
      yang_pointer.x = yang_event.clientX - yang_rect.left;
      yang_pointer.y = yang_event.clientY - yang_rect.top;
      yang_pointer.active = true;
    });

    yang_hero.addEventListener('pointerleave', function () {
      yang_pointer.active = false;
      yang_pointer.x = -9999;
      yang_pointer.y = -9999;
    });

    yang_resize();
  }

  function yang_initReveal() {
    const yang_items = document.querySelectorAll('.yang_resume-reveal');
    if (!yang_items.length) return;

    if (yang_reduceMotion || !('IntersectionObserver' in window)) {
      yang_items.forEach((yang_item) => yang_item.classList.add('is-visible'));
      return;
    }

    const yang_observer = new IntersectionObserver(function (yang_entries) {
      yang_entries.forEach(function (yang_entry) {
        if (!yang_entry.isIntersecting) return;
        yang_entry.target.classList.add('is-visible');
        yang_observer.unobserve(yang_entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    yang_items.forEach(function (yang_item, yang_index) {
      yang_item.style.transitionDelay = `${Math.min(yang_index * 60, 240)}ms`;
      yang_observer.observe(yang_item);
    });
  }

  if (yang_printBtn) {
    yang_printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  yang_initCanvas();
  yang_initReveal();
})();
