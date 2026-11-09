/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 求生技能页：按难度筛选 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_grid = document.getElementById('skillGrid');
  const yuan_chipsBox = document.getElementById('difficultyChips');
  const yuan_countNode = document.getElementById('skillCount');
  let yuan_difficulty = '';

  async function yuan_loadSkills() {
    yuan_grid.innerHTML = `
      <div class="yuan_skeleton" style="height: 190px;"></div>
      <div class="yuan_skeleton" style="height: 190px;"></div>`;

    try {
      const yuan_list = await yuan_S.get('/api/skills', { difficulty: yuan_difficulty });
      yuan_countNode.textContent = `共 ${yuan_list.length} 项技能`;
      yuan_grid.innerHTML = yuan_list.length
        ? yuan_list.map(yuan_S.renderSkillCard).join('')
        : '<div class="yuan_empty-state"><strong>该难度暂无技能</strong>换一个难度试试。</div>';
      console.log('[求生技能] 列表渲染完成', yuan_list);
    } catch (yuan_error) {
      console.error('[求生技能] 加载失败', yuan_error);
      yuan_grid.innerHTML = `<div class="yuan_empty-state"><strong>加载失败</strong>${yuan_S.escapeHtml(yuan_error.message)}</div>`;
      yuan_countNode.textContent = '';
    }
  }

  yuan_chipsBox.addEventListener('click', function (yuan_event) {
    const yuan_chip = yuan_event.target.closest('.yuan_chip');
    if (!yuan_chip) return;
    yuan_difficulty = yuan_chip.dataset.difficulty;
    yuan_chipsBox.querySelectorAll('.yuan_chip').forEach(function (yuan_item) {
      yuan_item.classList.toggle('yuan_active', yuan_item === yuan_chip);
    });
    yuan_loadSkills();
  });

  yuan_loadSkills();
})();
