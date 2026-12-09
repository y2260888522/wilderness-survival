/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 装备清单页：按类别筛选 */
(function () {
  const yang_S = window.yang_survival;
  const yang_grid = document.getElementById('gearGrid');
  const yang_chipsBox = document.getElementById('gearChips');
  const yang_countNode = document.getElementById('gearCount');
  let yang_category = '';

  async function yang_loadGear() {
    yang_grid.innerHTML = `<div class="yang_skeleton" style="height: 300px;"></div><div class="yang_skeleton" style="height: 300px;"></div>`;

    try {
      const yang_data = await yang_S.get('/api/gear', { category: yang_category });
      yang_countNode.textContent = `共 ${yang_data.list.length} 件装备`;

      if (!yang_chipsBox.dataset.ready) {
        yang_chipsBox.innerHTML =
          '<button class="yang_chip yang_active" type="button" data-category="">全部</button>' +
          yang_data.categories.map(function (yang_item) {
            return `<button class="yang_chip" type="button" data-category="${yang_S.escapeHtml(yang_item)}">${yang_S.escapeHtml(yang_item)}</button>`;
          }).join('');
        yang_chipsBox.dataset.ready = '1';
      }

      yang_grid.innerHTML = yang_data.list.length
        ? yang_data.list.map(yang_S.renderGearCard).join('')
        : '<div class="yang_empty-state"><strong>该分类暂无装备</strong>换一个分类试试。</div>';
      console.log('[装备清单] 列表渲染完成', yang_data);
    } catch (yang_error) {
      console.error('[装备清单] 加载失败', yang_error);
      yang_grid.innerHTML = `<div class="yang_empty-state"><strong>加载失败</strong>${yang_S.escapeHtml(yang_error.message)}</div>`;
      yang_countNode.textContent = '';
    }
  }

  yang_chipsBox.addEventListener('click', function (yang_event) {
    const yang_chip = yang_event.target.closest('.yang_chip');
    if (!yang_chip) return;
    yang_category = yang_chip.dataset.category;
    yang_chipsBox.querySelectorAll('.yang_chip').forEach(function (yang_item) {
      yang_item.classList.toggle('yang_active', yang_item === yang_chip);
    });
    yang_loadGear();
  });

  yang_loadGear();
})();
