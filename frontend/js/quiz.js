/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 求生自测：答题、判分与解析 */
(function () {
  const yang_S = window.yang_survival;
  const yang_KEYS = ['A', 'B', 'C', 'D'];

  const yang_listNode = document.getElementById('quizList');
  const yang_actionsNode = document.getElementById('quizActions');
  const yang_progressTitle = document.getElementById('progressTitle');
  const yang_progressFill = document.getElementById('progressFill');
  const yang_progressText = document.getElementById('progressText');
  const yang_hintNode = document.getElementById('quizHint');
  const yang_resultPanel = document.getElementById('resultPanel');
  const yang_scoreRing = document.getElementById('scoreRing');
  const yang_scoreValue = document.getElementById('scoreValue');
  const yang_resultTitle = document.getElementById('resultTitle');
  const yang_resultDesc = document.getElementById('resultDesc');

  let yang_questions = [];
  let yang_answers = {};

  function yang_render() {
    yang_listNode.innerHTML = yang_questions.map(function (yang_question, yang_index) {
      const yang_options = yang_KEYS.map(function (yang_key) {
        return `
          <label class="yang_option" data-key="${yang_key}">
            <input type="radio" name="q${yang_question.yang_id}" value="${yang_key}">
            <span class="yang_option-key">${yang_key}</span>
            <span class="yang_option-text">${yang_S.escapeHtml(yang_question[`yang_option_${yang_key.toLowerCase()}`])}</span>
          </label>`;
      }).join('');

      return `
        <article class="yang_question-card" data-id="${yang_question.yang_id}">
          <div class="yang_question-top">
            <span class="yang_question-index">第 ${String(yang_index + 1).padStart(2, '0')} 题</span>
            <span class="yang_question-cat">${yang_S.escapeHtml(yang_question.yang_category)}</span>
          </div>
          <h3>${yang_S.escapeHtml(yang_question.yang_question)}</h3>
          <div class="yang_options">${yang_options}</div>
          <div class="yang_explanation">
            <strong>正确答案：${yang_question.yang_answer}</strong>　${yang_S.escapeHtml(yang_question.yang_explanation)}
          </div>
        </article>`;
    }).join('');
  }

  function yang_answeredCount() {
    return Object.keys(yang_answers).length;
  }

  function yang_updateProgress() {
    const yang_total = yang_questions.length;
    const yang_answered = yang_answeredCount();
    const yang_percent = yang_total ? Math.round((yang_answered / yang_total) * 100) : 0;
    yang_progressFill.style.width = `${yang_percent}%`;
    yang_progressText.textContent = `${yang_answered} / ${yang_total} 题`;
    if (yang_progressTitle) {
      yang_progressTitle.textContent = yang_answered === yang_total && yang_total > 0 ? '已全部作答' : '作答中';
    }
  }

  function yang_grade() {
    const yang_answered = yang_answeredCount();
    if (yang_answered < yang_questions.length) {
      yang_hintNode.textContent = `还有 ${yang_questions.length - yang_answered} 题未作答`;
      const yang_cards = Array.from(yang_listNode.querySelectorAll('.yang_question-card'));
      const yang_target = yang_cards.find(function (yang_card) {
        return !yang_answers[yang_card.dataset.id];
      });
      if (yang_target) yang_target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    yang_hintNode.textContent = '';
    let yang_score = 0;

    yang_listNode.querySelectorAll('.yang_question-card').forEach(function (yang_card) {
      const yang_question = yang_questions.find(function (yang_item) {
        return String(yang_item.yang_id) === yang_card.dataset.id;
      });
      const yang_selected = yang_answers[yang_card.dataset.id];
      if (yang_selected === yang_question.yang_answer) yang_score += 1;

      yang_card.classList.add('yang_is-answered');
      yang_card.querySelectorAll('.yang_option').forEach(function (yang_option) {
        yang_option.classList.add('yang_is-disabled');
        const yang_input = yang_option.querySelector('input');
        yang_input.disabled = true;
        if (yang_option.dataset.key === yang_question.yang_answer) {
          yang_option.classList.add('yang_is-correct');
        } else if (yang_option.dataset.key === yang_selected) {
          yang_option.classList.add('yang_is-wrong');
        }
      });
    });

    const yang_total = yang_questions.length;
    const yang_percent = Math.round((yang_score / yang_total) * 100);
    yang_scoreRing.style.setProperty('--yang_score', yang_percent);
    yang_scoreValue.textContent = yang_percent;

    if (yang_percent >= 90) {
      yang_resultTitle.textContent = '荒野老手';
      yang_resultDesc.textContent = `你答对了 ${yang_score} / ${yang_total} 题。知识储备很扎实，但仍要在真实环境中保持谨慎，优先规避风险。`;
    } else if (yang_percent >= 70) {
      yang_resultTitle.textContent = '基本合格';
      yang_resultDesc.textContent = `你答对了 ${yang_score} / ${yang_total} 题。基础判断已经过关，建议重点复习答错的题目，并到技能页动手练习。`;
    } else if (yang_percent >= 50) {
      yang_resultTitle.textContent = '需要补课';
      yang_resultDesc.textContent = `你答对了 ${yang_score} / ${yang_total} 题。部分关键场景容易判断失误，出发前请完整阅读水源、天气与急救相关文章。`;
    } else {
      yang_resultTitle.textContent = '高风险区';
      yang_resultDesc.textContent = `你答对了 ${yang_score} / ${yang_total} 题。建议先不要进入无人荒野，从知识库的基础文章开始系统学习。`;
    }

    document.getElementById('submitQuiz').disabled = true;
    yang_resultPanel.classList.add('yang_is-visible');
    yang_updateProgress();
    yang_progressTitle.textContent = `得分 ${yang_percent}`;
    yang_resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    console.log('[求生自测] 判分完成', { score: yang_score, total: yang_total, percent: yang_percent });
  }

  function yang_reset() {
    yang_answers = {};
    yang_hintNode.textContent = '';
    yang_resultPanel.classList.remove('yang_is-visible');
    document.getElementById('submitQuiz').disabled = false;
    yang_progressTitle.textContent = '尚未开始';
    yang_render();
    yang_updateProgress();
    document.getElementById('progressFill').style.width = '0%';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  yang_listNode.addEventListener('change', function (yang_event) {
    const yang_input = yang_event.target;
    if (!yang_input.matches('input[type="radio"]')) return;
    const yang_card = yang_input.closest('.yang_question-card');
    yang_answers[yang_card.dataset.id] = yang_input.value;
    yang_card.querySelectorAll('.yang_option').forEach(function (yang_option) {
      yang_option.classList.toggle('yang_is-checked', yang_option.dataset.key === yang_input.value);
    });
    yang_updateProgress();
  });

  async function yang_init() {
    try {
      const yang_data = await yang_S.get('/api/quiz');
      yang_questions = yang_data.list;
      yang_render();
      yang_actionsNode.hidden = false;
      yang_updateProgress();
      console.log('[求生自测] 题目加载完成', yang_data);
    } catch (yang_error) {
      console.error('[求生自测] 题目加载失败', yang_error);
      yang_listNode.innerHTML = `<div class="yang_empty-state"><strong>题目加载失败</strong>${yang_S.escapeHtml(yang_error.message)}</div>`;
    }
  }

  document.getElementById('submitQuiz').addEventListener('click', yang_grade);
  document.getElementById('resetQuiz').addEventListener('click', yang_reset);
  document.getElementById('retryQuiz').addEventListener('click', yang_reset);

  yang_init();
})();
