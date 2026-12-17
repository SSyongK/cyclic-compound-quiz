import { useMemo, useState } from 'react';
import { CATEGORIES, COMPOUNDS } from '../data/compounds';
import { CompoundCategory } from '../types';
import { getMolecularFormula } from '../utils/chem';
import { MoleculeSvg } from './MoleculeSvg';

interface ReferenceViewProps {
  mistakeIds: string[];
}

export function ReferenceView({ mistakeIds }: ReferenceViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | 'mistakes' | CompoundCategory>('all');
  const [hideNames, setHideNames] = useState(false);

  const mistakeSet = useMemo(() => new Set(mistakeIds), [mistakeIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMPOUNDS.filter((c) => {
      if (category === 'mistakes' && !mistakeSet.has(c.id)) return false;
      if (category !== 'all' && category !== 'mistakes' && c.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.koreanName.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)) ||
        c.hint.toLowerCase().includes(q)
      );
    });
  }, [category, mistakeSet, search]);

  return (
    <div className="reference-layout">
      <section className="controls-card">
        <div className="control-row">
          <label className="select-wrap grow">
            <span className="control-label">화합물 검색</span>
            <input
              type="search"
              className="search-input"
              placeholder="영문명, 한글명, 약어(THF), 특징 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <label className="select-wrap">
            <span className="control-label">카테고리</span>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as 'all' | 'mistakes' | CompoundCategory)
              }
            >
              <option value="all">전체 ({COMPOUNDS.length}종)</option>
              <option value="mistakes">오답 노트 ({mistakeIds.length}종)</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.koreanLabel}
                </option>
              ))}
            </select>
          </label>

          <div className="control-actions">
            <button
              type="button"
              className={`btn-ghost ${hideNames ? 'active-toggle' : ''}`}
              onClick={() => setHideNames((h) => !h)}
            >
              {hideNames ? '이름 보이기' : '이름 가리기 (암기용)'}
            </button>
          </div>
        </div>
      </section>

      <p className="ref-count">총 {filtered.length}개 화합물 표시 중</p>

      <div className="ref-grid">
        {filtered.map((item) => {
          const formula = getMolecularFormula(item.smiles);
          const isMistake = mistakeSet.has(item.id);
          return (
            <article key={item.id} className={`ref-card ${isMistake ? 'is-mistake' : ''}`}>
              <div className="ref-card-top">
                <span className="formula-tag">{formula}</span>
                {isMistake && <span className="mistake-tag">오답</span>}
              </div>
              <MoleculeSvg
                smiles={item.smiles}
                width={220}
                height={155}
                label={item.name}
              />
              <div className={`ref-meta ${hideNames ? 'blurred' : ''}`}>
                <h3>{item.name}</h3>
                <p className="ref-korean">{item.koreanName}</p>
                {item.aliases.length > 0 && (
                  <p className="ref-aliases">별칭: {item.aliases.slice(0, 3).join(', ')}</p>
                )}
              </div>
              <p className="ref-hint">{item.hint}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
