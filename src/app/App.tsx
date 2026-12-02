import { useEffect, useState } from 'react';
import { getLevel } from '../core';
import { AssemblyLevel } from './components/AssemblyLevel';
import { LanguagePanel } from './components/LanguagePanel';
import { MachineCodeLevel } from './components/MachineCodeLevel';
import { useLanguageStore } from './store';

const LEVEL_IDS = ['level-01', 'level-02'] as const;
type LevelId = (typeof LEVEL_IDS)[number];

export default function App() {
  const [currentLevelId, setCurrentLevelId] = useState<LevelId>('level-01');
  const completedLevels = useLanguageStore((state) => state.completedLevels);
  const languageName = useLanguageStore((state) => state.languageName);

  const levelTwoUnlocked = completedLevels.includes('level-01');
  const currentLevel = getLevel(currentLevelId);

  useEffect(() => {
    if (currentLevelId === 'level-02' && !levelTwoUnlocked) {
      setCurrentLevelId('level-01');
    }
  }, [currentLevelId, levelTwoUnlocked]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div>
            <div className="brand-name">LVORA</div>
            <div className="brand-tagline">invent your own language</div>
          </div>
        </div>

        <nav className="level-tabs" aria-label="Levels">
          <button
            className={`level-tab ${currentLevelId === 'level-01' ? 'is-active' : ''}`}
            type="button"
            onClick={() => setCurrentLevelId('level-01')}
          >
            <span>01</span>
            第一束光
          </button>
          <button
            className={`level-tab ${currentLevelId === 'level-02' ? 'is-active' : ''}`}
            type="button"
            disabled={!levelTwoUnlocked}
            onClick={() => setCurrentLevelId('level-02')}
          >
            <span>02</span>
            {levelTwoUnlocked ? '长走廊' : '未解锁'}
          </button>
        </nav>

        <div className="header-meta">
          <span className="pill pill-quiet">vertical slice 0.1</span>
          <span className="header-language">{languageName}</span>
        </div>
      </header>

      <main className="app-main">
        <div className="content-column">
          {currentLevel.mode === 'machine-code' ? (
            <MachineCodeLevel
              level={currentLevel}
              onAdvance={() => setCurrentLevelId('level-02')}
            />
          ) : (
            <AssemblyLevel level={currentLevel} />
          )}

          <footer className="app-footer">
            <span>Lvora prototype</span>
            <span>你设计语言，工具写编译器。</span>
            <span>MIT</span>
          </footer>
        </div>

        <div className="sidebar-column">
          <LanguagePanel />

          <section className="panel manifesto-card">
            <p className="eyebrow">Design note</p>
            <h2>你的语言就是存档。</h2>
            <p>
              每个关卡都应该往你的语言里加一个构造，而不是只给你一个谜题答案。MOVE
              是第一张卡；后面还会有词、参数、语言特性和例程。
            </p>
            <p className="muted">
              这一版先验证最小循环：发现一条指令 → 命名它 → 用它写程序。
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
