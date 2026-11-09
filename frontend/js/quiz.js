/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 求生自测：答题、判分与解析 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_KEYS = ['A', 'B', 'C', 'D'];

  const yuan_listNode = document.getElementById('quizList');
  const yuan_actionsNode = document.getElementById('quizActions');
  const yuan_progressTitle = document.getElementById('progressTitle');
  const yuan_progressFill = document.getElementById('progressFill');
  const yuan_progressText = document.getElementById('progressText');
  const yuan_hintNode = document.getElementById('quizHint');
  const yuan_resultPanel = document.getElementById('resultPanel');
  const yuan_scoreRing = document.getElementById('scoreRing');
  const yuan_scoreValue = document.getElementById('scoreValue');
  const yuan_resultTitle = document.getElementById('resultTitle');
  const yuan_resultDesc = document.getElementById('resultDesc');

  let yuan_questions = [];
  let yuan_answers = {};

  function yuan_render() {
    yuan_listNode.innerHTML = yuan_questions.map(function (yuan_question, yuan_index) {
      const yuan_options = yuan_KEYS.map(function (yuan_key) {
        return `
          <label class="yuan_option" data-key="${yuan_key}">
            <input type="radio" name="q${yuan_question.yuan_id}" value="${yuan_key}">
            <span class="yuan_option-key">${yuan_key}</span>
            <span class="yuan_option-text">${yuan_S.escapeHtml(yuan_question[`yuan_option_${yuan_key.toLowerCase()}`])}</span>
          </label>`;
      }).join('');

      return `
        <article class="yuan_question-card" data-id="${yuan_question.yuan_id}">
          <div class="yuan_question-top">
            <span class="yuan_question-index">第 ${String(yuan_index + 1).padStart(2, '0')} 题</span>
            <span class="yuan_question-cat">${yuan_S.escapeHtml(yuan_question.yuan_category)}</span>
          </div>
          <h3>${yuan_S.escapeHtml(yuan_question.yuan_question)}</h3>
          <div class="yuan_options">${yuan_options}</div>
          <div class="yuan_explanation">
            <strong>正确答案：${yuan_question.yuan_answer}</strong>　${yuan_S.escapeHtml(yuan_question.yuan_explanation)}
          </div>
        </article>`;
    }).join('');
  }

  function yuan_answeredCount() {
    return Object.keys(yuan_answers).length;
  }

  function yuan_updateProgress() {
    const yuan_total = yuan_questions.length;
    const yuan_answered = yuan_answeredCount();
    const yuan_percent = yuan_total ? Math.round((yuan_answered / yuan_total) * 100) : 0;
    yuan_progressFill.style.width = `${yuan_percent}%`;
    yuan_progressText.textContent = `${yuan_answered} / ${yuan_total} 题`;
    if (yuan_progressTitle) {
      yuan_progressTitle.textContent = yuan_answered === yuan_total && yuan_total > 0 ? '已全部作答' : '作答中';
    }
  }

  function yuan_grade() {
    const yuan_answered = yuan_answeredCount();
    if (yuan_answered < yuan_questions.length) {
      yuan_hintNode.textContent = `还有 ${yuan_questions.length - yuan_answered} 题未作答`;
      const yuan_cards = Array.from(yuan_listNode.querySelectorAll('.yuan_question-card'));
      const yuan_target = yuan_cards.find(function (yuan_card) {
        return !yuan_answers[yuan_card.dataset.id];
      });
      if (yuan_target) yuan_target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    yuan_hintNode.textContent = '';
    let yuan_score = 0;

    yuan_listNode.querySelectorAll('.yuan_question-card').forEach(function (yuan_card) {
      const yuan_question = yuan_questions.find(function (yuan_item) {
        return String(yuan_item.yuan_id) === yuan_card.dataset.id;
      });
      const yuan_selected = yuan_answers[yuan_card.dataset.id];
      if (yuan_selected === yuan_question.yuan_answer) yuan_score += 1;

      yuan_card.classList.add('yuan_is-answered');
      yuan_card.querySelectorAll('.yuan_option').forEach(function (yuan_option) {
        yuan_option.classList.add('yuan_is-disabled');
        const yuan_input = yuan_option.querySelector('input');
        yuan_input.disabled = true;
        if (yuan_option.dataset.key === yuan_question.yuan_answer) {
          yuan_option.classList.add('yuan_is-correct');
        } else if (yuan_option.dataset.key === yuan_selected) {
          yuan_option.classList.add('yuan_is-wrong');
        }
      });
    });

    const yuan_total = yuan_questions.length;
    const yuan_percent = Math.round((yuan_score / yuan_total) * 100);
    yuan_scoreRing.style.setProperty('--yuan_score', yuan_percent);
    yuan_scoreValue.textContent = yuan_percent;

    if (yuan_percent >= 90) {
      yuan_resultTitle.textContent = '荒野老手';
      yuan_resultDesc.textContent = `你答对了 ${yuan_score} / ${yuan_total} 题。知识储备很扎实，但仍要在真实环境中保持谨慎，优先规避风险。`;
    } else if (yuan_percent >= 70) {
      yuan_resultTitle.textContent = '基本合格';
      yuan_resultDesc.textContent = `你答对了 ${yuan_score} / ${yuan_total} 题。基础判断已经过关，建议重点复习答错的题目，并到技能页动手练习。`;
    } else if (yuan_percent >= 50) {
      yuan_resultTitle.textContent = '需要补课';
      yuan_resultDesc.textContent = `你答对了 ${yuan_score} / ${yuan_total} 题。部分关键场景容易判断失误，出发前请完整阅读水源、天气与急救相关文章。`;
    } else {
      yuan_resultTitle.textContent = '高风险区';
      yuan_resultDesc.textContent = `你答对了 ${yuan_score} / ${yuan_total} 题。建议先不要进入无人荒野，从知识库的基础文章开始系统学习。`;
    }

    document.getElementById('submitQuiz').disabled = true;
    yuan_resultPanel.classList.add('yuan_is-visible');
    yuan_updateProgress();
    yuan_progressTitle.textContent = `得分 ${yuan_percent}`;
    yuan_resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    console.log('[求生自测] 判分完成', { score: yuan_score, total: yuan_total, percent: yuan_percent });
  }

  function yuan_reset() {
    yuan_answers = {};
    yuan_hintNode.textContent = '';
    yuan_resultPanel.classList.remove('yuan_is-visible');
    document.getElementById('submitQuiz').disabled = false;
    yuan_progressTitle.textContent = '尚未开始';
    yuan_render();
    yuan_updateProgress();
    document.getElementById('progressFill').style.width = '0%';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  yuan_listNode.addEventListener('change', function (yuan_event) {
    const yuan_input = yuan_event.target;
    if (!yuan_input.matches('input[type="radio"]')) return;
    const yuan_card = yuan_input.closest('.yuan_question-card');
    yuan_answers[yuan_card.dataset.id] = yuan_input.value;
    yuan_card.querySelectorAll('.yuan_option').forEach(function (yuan_option) {
      yuan_option.classList.toggle('yuan_is-checked', yuan_option.dataset.key === yuan_input.value);
    });
    yuan_updateProgress();
  });

  async function yuan_init() {
    try {
      const yuan_data = await yuan_S.get('/api/quiz');
      yuan_questions = yuan_data.list;
      yuan_render();
      yuan_actionsNode.hidden = false;
      yuan_updateProgress();
      console.log('[求生自测] 题目加载完成', yuan_data);
    } catch (yuan_error) {
      console.error('[求生自测] 题目加载失败', yuan_error);
      yuan_listNode.innerHTML = `<div class="yuan_empty-state"><strong>题目加载失败</strong>${yuan_S.escapeHtml(yuan_error.message)}</div>`;
    }
  }

  document.getElementById('submitQuiz').addEventListener('click', yuan_grade);
  document.getElementById('resetQuiz').addEventListener('click', yuan_reset);
  document.getElementById('retryQuiz').addEventListener('click', yuan_reset);

  yuan_init();
})();
