/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 装备清单页：按类别筛选 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_grid = document.getElementById('gearGrid');
  const yuan_chipsBox = document.getElementById('gearChips');
  const yuan_countNode = document.getElementById('gearCount');
  let yuan_category = '';

  async function yuan_loadGear() {
    yuan_grid.innerHTML = `<div class="yuan_skeleton" style="height: 300px;"></div><div class="yuan_skeleton" style="height: 300px;"></div>`;

    try {
      const yuan_data = await yuan_S.get('/api/gear', { category: yuan_category });
      yuan_countNode.textContent = `共 ${yuan_data.list.length} 件装备`;

      if (!yuan_chipsBox.dataset.ready) {
        yuan_chipsBox.innerHTML =
          '<button class="yuan_chip yuan_active" type="button" data-category="">全部</button>' +
          yuan_data.categories.map(function (yuan_item) {
            return `<button class="yuan_chip" type="button" data-category="${yuan_S.escapeHtml(yuan_item)}">${yuan_S.escapeHtml(yuan_item)}</button>`;
          }).join('');
        yuan_chipsBox.dataset.ready = '1';
      }

      yuan_grid.innerHTML = yuan_data.list.length
        ? yuan_data.list.map(yuan_S.renderGearCard).join('')
        : '<div class="yuan_empty-state"><strong>该分类暂无装备</strong>换一个分类试试。</div>';
      console.log('[装备清单] 列表渲染完成', yuan_data);
    } catch (yuan_error) {
      console.error('[装备清单] 加载失败', yuan_error);
      yuan_grid.innerHTML = `<div class="yuan_empty-state"><strong>加载失败</strong>${yuan_S.escapeHtml(yuan_error.message)}</div>`;
      yuan_countNode.textContent = '';
    }
  }

  yuan_chipsBox.addEventListener('click', function (yuan_event) {
    const yuan_chip = yuan_event.target.closest('.yuan_chip');
    if (!yuan_chip) return;
    yuan_category = yuan_chip.dataset.category;
    yuan_chipsBox.querySelectorAll('.yuan_chip').forEach(function (yuan_item) {
      yuan_item.classList.toggle('yuan_active', yuan_item === yuan_chip);
    });
    yuan_loadGear();
  });

  yuan_loadGear();
})();
