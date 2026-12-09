/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 求生技能页：按难度筛选 */
(function () {
  const yang_S = window.yang_survival;
  const yang_grid = document.getElementById('skillGrid');
  const yang_chipsBox = document.getElementById('difficultyChips');
  const yang_countNode = document.getElementById('skillCount');
  let yang_difficulty = '';

  async function yang_loadSkills() {
    yang_grid.innerHTML = `
      <div class="yang_skeleton" style="height: 190px;"></div>
      <div class="yang_skeleton" style="height: 190px;"></div>`;

    try {
      const yang_list = await yang_S.get('/api/skills', { difficulty: yang_difficulty });
      yang_countNode.textContent = `共 ${yang_list.length} 项技能`;
      yang_grid.innerHTML = yang_list.length
        ? yang_list.map(yang_S.renderSkillCard).join('')
        : '<div class="yang_empty-state"><strong>该难度暂无技能</strong>换一个难度试试。</div>';
      console.log('[求生技能] 列表渲染完成', yang_list);
    } catch (yang_error) {
      console.error('[求生技能] 加载失败', yang_error);
      yang_grid.innerHTML = `<div class="yang_empty-state"><strong>加载失败</strong>${yang_S.escapeHtml(yang_error.message)}</div>`;
      yang_countNode.textContent = '';
    }
  }

  yang_chipsBox.addEventListener('click', function (yang_event) {
    const yang_chip = yang_event.target.closest('.yang_chip');
    if (!yang_chip) return;
    yang_difficulty = yang_chip.dataset.difficulty;
    yang_chipsBox.querySelectorAll('.yang_chip').forEach(function (yang_item) {
      yang_item.classList.toggle('yang_active', yang_item === yang_chip);
    });
    yang_loadSkills();
  });

  yang_loadSkills();
})();
