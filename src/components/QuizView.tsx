import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, COMPOUNDS } from '../data/compounds';
import { Compound, CompoundCategory, QuizMode, QuizQuestion } from '../types';
import { getMolecularFormula } from '../utils/chem';
import { buildChoices, isAnswerMatch, shuffleArray } from '../utils/quiz';
import { MoleculeSvg } from './MoleculeSvg';

interface QuizViewProps {
  mistakeIds: string[];
  onRecordResult: (compoundId: string, isCorrect: boolean) => void;
  onClearMistakes: () => void;
}

type CategoryFilter = 'all' | 'mistakes' | CompoundCategory;
type QuestionLimit = 10 | 20 | 'all';

const MODE_LABELS: { id: QuizMode; label: string; desc: string }[] = [
  { id: 'structure-to-name', label: '구조 → 이름', desc: '4지선다 객관식' },
  { id: 'name-to-structure', label: '이름 → 구조', desc: '4지선다 구조 매칭' },
  { id: 'type-name', label: '이름 직접 입력', desc: '주관식 암기 테스트' },
];

export function QuizView({
  mistakeIds,
  onRecordResult,
  onClearMistakes,
}: QuizViewProps) {
  const [mode, setMode] = useState<QuizMode>('structure-to-name');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [questionLimit, setQuestionLimit] = useState<QuestionLimit>(10);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sessionWrong, setSessionWrong] = useState<Compound[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const filteredPool = useMemo(() => {
    if (categoryFilter === 'all') return COMPOUNDS;
    if (categoryFilter === 'mistakes') {
      const set = new Set(mistakeIds);
      return COMPOUNDS.filter((c) => set.has(c.id));
    }
    return COMPOUNDS.filter((c) => c.category === categoryFilter);
  }, [categoryFilter, mistakeIds]);

  const startNewRound = useCallback(
    (poolOverride?: Compound[]) => {
      const source = poolOverride ?? filteredPool;
      if (source.length === 0) return;

      const shuffled = shuffleArray(source);
      const count =
        questionLimit === 'all' ? shuffled.length : Math.min(questionLimit, shuffled.length);
      const selected = shuffled.slice(0, count);

      const built: QuizQuestion[] = selected.map((target) => ({
        target,
        choices: buildChoices(target, COMPOUNDS, 4),
      }));

      setQuestions(built);
      setCurrentIndex(0);
      setSelectedChoiceId(null);
      setTypedAnswer('');
      setIsSubmitted(false);
      setIsCorrect(null);
      setShowHint(false);
      setScore(0);
      setStreak(0);
      setSessionWrong([]);
      setIsFinished(false);
    },
    [filteredPool, questionLimit]
  );

  // Start initial round on mount
  useEffect(() => {
    if (questions.length === 0 && filteredPool.length > 0 && !isFinished) {
      startNewRound();
    }
  }, [filteredPool.length, isFinished, questions.length, startNewRound]);

  const currentQuestion = questions[currentIndex];

  const handleSelectChoice = useCallback(
    (choice: Compound) => {
      if (isSubmitted || !currentQuestion) return;
      const correct = choice.id === currentQuestion.target.id;
      setSelectedChoiceId(choice.id);
      setIsSubmitted(true);
      setIsCorrect(correct);
      onRecordResult(currentQuestion.target.id, correct);

      if (correct) {
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
      } else {
        setStreak(0);
        setSessionWrong((prev) => [...prev, currentQuestion.target]);
      }
    },
    [currentQuestion, isSubmitted, onRecordResult]
  );

  const handleSubmitTyped = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (isSubmitted || !currentQuestion) return;
      if (!typedAnswer.trim()) return;

      const correct = isAnswerMatch(typedAnswer, currentQuestion.target);
      setIsSubmitted(true);
      setIsCorrect(correct);
      onRecordResult(currentQuestion.target.id, correct);

      if (correct) {
        setScore((s) => s + 1);
        setStreak((st) => st + 1);
      } else {
        setStreak(0);
        setSessionWrong((prev) => [...prev, currentQuestion.target]);
      }
    },
    [currentQuestion, isSubmitted, onRecordResult, typedAnswer]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      setIsFinished(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedChoiceId(null);
    setTypedAnswer('');
    setIsSubmitted(false);
    setIsCorrect(null);
    setShowHint(false);
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (mode === 'type-name' && !isSubmitted && !isFinished) {
      inputRef.current?.focus();
    }
  }, [currentIndex, mode, isSubmitted, isFinished]);

  // Keyboard shortcuts: 1-4 for MC choices, Enter for Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !currentQuestion) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        if (e.key === 'Enter' && isSubmitted) {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      if (!isSubmitted && mode !== 'type-name') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentQuestion.choices[idx]) {
          e.preventDefault();
          handleSelectChoice(currentQuestion.choices[idx]);
        }
      } else if (isSubmitted && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, handleNext, handleSelectChoice, isFinished, isSubmitted, mode]);

  const targetFormula = useMemo(() => {
    if (!currentQuestion) return '';
    return getMolecularFormula(currentQuestion.target.smiles);
  }, [currentQuestion]);

  return (
    <div className="quiz-layout">
      {/* Control Bar */}
      <section className="controls-card" aria-label="퀴즈 설정">
        <div className="control-group">
          <span className="control-label">퀴즈 모드</span>
          <div className="segmented-control">
            {MODE_LABELS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`seg-btn ${mode === m.id ? 'active' : ''}`}
                onClick={() => {
                  setMode(m.id);
                  setSelectedChoiceId(null);
                  setTypedAnswer('');
                  setIsSubmitted(false);
                  setIsCorrect(null);
                }}
              >
                <span className="seg-title">{m.label}</span>
                <span className="seg-desc">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="control-row">
          <label className="select-wrap">
            <span className="control-label">카테고리</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
            >
              <option value="all">전체 화합물 ({COMPOUNDS.length}종)</option>
              <option value="mistakes">오답 노트 ({mistakeIds.length}종)</option>
              {CATEGORIES.map((cat) => {
                const count = COMPOUNDS.filter((c) => c.category === cat.id).length;
                return (
                  <option key={cat.id} value={cat.id}>
                    {cat.koreanLabel} — {cat.label} ({count})
                  </option>
                );
              })}
            </select>
          </label>

          <label className="select-wrap">
            <span className="control-label">문제 수</span>
            <select
              value={questionLimit}
              onChange={(e) => {
                const v = e.target.value;
                setQuestionLimit(v === 'all' ? 'all' : (Number(v) as 10 | 20));
              }}
            >
              <option value={10}>10문제</option>
              <option value={20}>20문제</option>
              <option value="all">전체 셔플</option>
            </select>
          </label>

          <div className="control-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={filteredPool.length === 0}
              onClick={() => startNewRound()}
            >
              새 퀴즈 시작
            </button>
            {mistakeIds.length > 0 && (
              <button
                type="button"
                className="btn-ghost"
                onClick={onClearMistakes}
                title="저장된 오답 목록 비우기"
              >
                오답 초기화
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Empty State */}
      {filteredPool.length === 0 ? (
        <section className="quiz-card empty-state">
          <h2>선택한 조건에 해당하는 화합물이 없습니다</h2>
          <p>
            {categoryFilter === 'mistakes'
              ? '아직 오답 노트에 저장된 화합물이 없습니다. 전체 또는 카테고리 퀴즈를 먼저 풀어보세요!'
              : '다른 카테고리를 선택해 주세요.'}
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setCategoryFilter('all')}
          >
            전체 화합물로 전환
          </button>
        </section>
      ) : isFinished ? (
        /* Summary Screen */
        <section className="quiz-card summary-card">
          <div className="summary-header">
            <span className="badge">라운드 완료</span>
            <h2>
              {questions.length}문제 중 {score}문제 정답 (
              {questions.length > 0 ? Math.round((score / questions.length) * 100) : 0}%)
            </h2>
          </div>

          {sessionWrong.length > 0 ? (
            <div className="wrong-list">
              <h3>틀린 화합물 복습 ({sessionWrong.length}종)</h3>
              <div className="wrong-grid">
                {sessionWrong.map((item) => (
                  <div key={item.id} className="wrong-item">
                    <MoleculeSvg
                      smiles={item.smiles}
                      width={180}
                      height={130}
                      label={item.name}
                    />
                    <div className="wrong-info">
                      <strong>{item.name}</strong>
                      <span>{item.koreanName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="perfect-msg">완벽합니다! 이번 라운드에서 틀린 문제가 없습니다.</p>
          )}

          <div className="summary-actions">
            <button type="button" className="btn-primary" onClick={() => startNewRound()}>
              다시 풀기
            </button>
            {sessionWrong.length > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => startNewRound(sessionWrong)}
              >
                틀린 {sessionWrong.length}문제만 다시 풀기
              </button>
            )}
          </div>
        </section>
      ) : currentQuestion ? (
        /* Active Question */
        <section className="quiz-card">
          <div className="quiz-statusbar">
            <div className="progress-info">
              <span>
                문제 <strong>{currentIndex + 1}</strong> / {questions.length}
              </span>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
            <div className="score-badges">
              <span className="pill">점수: {score}</span>
              <span className="pill streak">연속: {streak}🔥</span>
            </div>
          </div>

          {/* Prompt Area */}
          {mode === 'name-to-structure' ? (
            <div className="prompt-name-box">
              <span className="prompt-subtitle">다음 이름에 해당하는 구조를 고르세요</span>
              <h2 className="prompt-title">{currentQuestion.target.name}</h2>
              <p className="prompt-korean">{currentQuestion.target.koreanName}</p>
            </div>
          ) : (
            <div className="prompt-structure-box">
              <span className="prompt-subtitle">
                {mode === 'structure-to-name'
                  ? '이 고리 화합물의 관용명(Common Name)은?'
                  : '구조를 보고 관용명을 입력하세요 (영문·한글·약어 가능)'}
              </span>
              <div className="structure-stage">
                <MoleculeSvg
                  smiles={currentQuestion.target.smiles}
                  width={340}
                  height={240}
                  label="퀴즈 대상 화학 구조"
                />
              </div>
              <div className="hint-bar">
                <button
                  type="button"
                  className="btn-hint"
                  onClick={() => setShowHint((h) => !h)}
                >
                  {showHint ? '힌트 숨기기' : '힌트 보기'}
                </button>
                {showHint && (
                  <span className="hint-text">
                    분자식: <strong>{targetFormula}</strong> · {currentQuestion.target.hint}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Answer Area */}
          {mode === 'structure-to-name' && (
            <div className="choices-text-grid">
              {currentQuestion.choices.map((choice, idx) => {
                const isSelected = selectedChoiceId === choice.id;
                const isTarget = choice.id === currentQuestion.target.id;
                let stateClass = '';
                if (isSubmitted) {
                  if (isTarget) stateClass = 'correct';
                  else if (isSelected) stateClass = 'wrong';
                  else stateClass = 'dimmed';
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isSubmitted}
                    className={`choice-btn ${stateClass}`}
                    onClick={() => handleSelectChoice(choice)}
                  >
                    <span className="choice-key">{idx + 1}</span>
                    <span className="choice-main">
                      <strong>{choice.name}</strong>
                      <small>{choice.koreanName}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'name-to-structure' && (
            <div className="choices-structure-grid">
              {currentQuestion.choices.map((choice, idx) => {
                const isSelected = selectedChoiceId === choice.id;
                const isTarget = choice.id === currentQuestion.target.id;
                let stateClass = '';
                if (isSubmitted) {
                  if (isTarget) stateClass = 'correct';
                  else if (isSelected) stateClass = 'wrong';
                  else stateClass = 'dimmed';
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={isSubmitted}
                    className={`structure-choice-btn ${stateClass}`}
                    onClick={() => handleSelectChoice(choice)}
                  >
                    <span className="choice-key floating">{idx + 1}</span>
                    <MoleculeSvg
                      smiles={choice.smiles}
                      width={220}
                      height={160}
                      label={`보기 ${idx + 1}`}
                    />
                    {isSubmitted && (
                      <span className="revealed-label">
                        {choice.name} ({choice.koreanName})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'type-name' && (
            <form className="type-form" onSubmit={handleSubmitTyped}>
              <input
                ref={inputRef}
                type="text"
                className="type-input"
                placeholder="예: Pyridine, 피리딘, THF, gamma-butyrolactone..."
                value={typedAnswer}
                disabled={isSubmitted}
                onChange={(e) => setTypedAnswer(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              {!isSubmitted && (
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!typedAnswer.trim()}
                >
                  정답 확인
                </button>
              )}
            </form>
          )}

          {/* Feedback Banner */}
          {isSubmitted && (
            <div className={`feedback-banner ${isCorrect ? 'ok' : 'err'}`}>
              <div className="feedback-content">
                <strong>{isCorrect ? '정답입니다!' : '오답입니다.'}</strong>
                <span>
                  {currentQuestion.target.name} ({currentQuestion.target.koreanName}) ·{' '}
                  <code>{targetFormula}</code> — {currentQuestion.target.hint}
                </span>
              </div>
              <button type="button" className="btn-next" onClick={handleNext}>
                {currentIndex + 1 >= questions.length ? '결과 보기' : '다음 문제 (Enter)'}
              </button>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
