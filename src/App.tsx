import { useCallback, useEffect, useState } from 'react';
import { QuizView } from './components/QuizView';
import { ReferenceView } from './components/ReferenceView';
import { COMPOUNDS } from './data/compounds';

type Tab = 'quiz' | 'reference';

const MISTAKES_STORAGE_KEY = 'cyclic-quiz-mistakes-v1';

function loadMistakes(): string[] {
  try {
    const raw = localStorage.getItem(MISTAKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('quiz');
  const [mistakeIds, setMistakeIds] = useState<string[]>(loadMistakes);

  useEffect(() => {
    try {
      localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(mistakeIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [mistakeIds]);

  const handleRecordResult = useCallback((compoundId: string, isCorrect: boolean) => {
    setMistakeIds((prev) => {
      const exists = prev.includes(compoundId);
      if (isCorrect) {
        return exists ? prev.filter((id) => id !== compoundId) : prev;
      }
      return exists ? prev : [...prev, compoundId];
    });
  }, []);

  const handleClearMistakes = useCallback(() => {
    setMistakeIds([]);
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              ⬡
            </span>
            <div>
              <h1>Cyclic Compound Quiz</h1>
              <p>유기화학 고리 화합물 관용명 암기 퀴즈 ({COMPOUNDS.length}종)</p>
            </div>
          </div>

          <nav className="tab-nav" aria-label="메인 탭">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => setActiveTab('quiz')}
            >
              퀴즈 풀기
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'reference' ? 'active' : ''}`}
              onClick={() => setActiveTab('reference')}
            >
              화합물 도감
            </button>
          </nav>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'quiz' ? (
          <QuizView
            mistakeIds={mistakeIds}
            onRecordResult={handleRecordResult}
            onClearMistakes={handleClearMistakes}
          />
        ) : (
          <ReferenceView mistakeIds={mistakeIds} />
        )}
      </main>
    </div>
  );
}
