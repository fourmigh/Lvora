import { useState } from 'react';
import {
  createVM,
  decodeInstruction,
  formatInstruction,
  stepVM,
  type LevelDefinition,
  type VMState,
} from '../../core';
import { useLanguageStore } from '../store';
import { BeginnerTutorial } from './BeginnerTutorial';
import { BitfieldEditor } from './BitfieldEditor';
import { RobotGrid } from './RobotGrid';
import { VMInspector } from './VMInspector';

interface MachineCodeLevelProps {
  level: LevelDefinition;
  onAdvance: () => void;
}

export function MachineCodeLevel({ level, onAdvance }: MachineCodeLevelProps) {
  const [word, setWord] = useState(0);
  const [vm, setVm] = useState<VMState>(() => createVM([0], level.world));
  const [showHint, setShowHint] = useState(false);

  const constructs = useLanguageStore((state) => state.constructs);
  const addInstruction = useLanguageStore((state) => state.addInstruction);
  const recordUse = useLanguageStore((state) => state.recordUse);
  const completeLevel = useLanguageStore((state) => state.completeLevel);

  const hasMove = constructs.some(
    (construct) => construct.kind === 'instruction' && construct.signature === 'MOVE',
  );
  const [tutorialOpen, setTutorialOpen] = useState(() => {
    if (hasMove) return false;
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('lvora-tutorial-v1') !== '1';
  });

  const solved = vm.status === 'success';
  const decoded = solved ? formatInstruction(decodeInstruction(word)) : undefined;

  const closeTutorial = () => {
    window.localStorage.setItem('lvora-tutorial-v1', '1');
    setTutorialOpen(false);
  };

  const handleRun = () => {
    const next = stepVM(createVM([word], level.world));
    setVm(next);
    if (next.status === 'success') {
      recordUse('MOVE');
    }
  };

  const handleReset = () => {
    setWord(0);
    setVm(createVM([0], level.world));
  };

  const handleAdd = () => {
    addInstruction('MOVE');
    completeLevel(level.id);
  };

  return (
    <div className="level-view">
      <header className="level-heading">
        <div>
          <p className="eyebrow">
            Level {String(level.index).padStart(2, '0')} · machine code
          </p>
          <h1>{level.title}</h1>
          <p className="level-subtitle">{level.subtitle}</p>
        </div>
        <div className="level-heading-actions">
          <span className={`pill ${solved ? 'pill-success' : ''}`}>
            {solved ? '找到指令' : '探查中'}
          </span>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            onClick={() => setTutorialOpen(true)}
          >
            新手教程
          </button>
        </div>
      </header>

      <p className="level-brief">{level.brief}</p>

      <div className="level-columns">
        <section className="panel stage-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">机器人</p>
              <h2 className="panel-title">测试场</h2>
            </div>
            <span className="muted">目标 · 出口</span>
          </div>
          <RobotGrid world={level.world} robot={vm.robot} />
          <div className="control-row">
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleRun}
              data-tour="run-button"
            >
              运行指令
            </button>
            <button className="btn btn-ghost" type="button" onClick={handleReset}>
              重置
            </button>
          </div>
          <VMInspector vm={vm} />
        </section>

        <section className="panel work-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">机器码</p>
              <h2 className="panel-title">16 位机器码</h2>
            </div>
            <span className="pill">{word.toString(2).padStart(16, '0').slice(0, 4)} / 操作码</span>
          </div>

          <p className="muted">
            翻转开关，运行一条指令。目标不是猜随机数，而是找到“让机器人前进”的那条指令。
          </p>

          <BitfieldEditor word={word} onChange={setWord} decoded={decoded} guided />

          <div className="hint-block">
            <button
              className="btn btn-ghost btn-small"
              type="button"
              onClick={() => setShowHint((value) => !value)}
            >
              {showHint ? '收起提示' : '显示提示'}
            </button>
            {showHint ? <p className="hint-text">{level.hint}</p> : null}
          </div>

          {solved && !hasMove ? (
            <div className="success-box">
              <p className="eyebrow">发现</p>
              <h3>{level.successMessage}</h3>
              <p className="muted">
                这条指令在你的语言里叫 <code>MOVE</code>。确认它，加入 Your Language 面板。
              </p>
              <button className="btn btn-primary" type="button" onClick={handleAdd}>
                把 MOVE 加入我的语言
              </button>
            </div>
          ) : null}

          {hasMove ? (
            <div className="success-box">
              <p className="eyebrow">Your Language</p>
              <h3>MOVE 已经进入你的语言。</h3>
              <p className="muted">
                下一关，你可以用这个词写第一段汇编程序。机器人已经等不及了。
              </p>
              <button className="btn btn-primary" type="button" onClick={onAdvance}>
                进入第 02 关 →
              </button>
            </div>
          ) : null}
        </section>
      </div>

      {tutorialOpen ? <BeginnerTutorial onClose={closeTutorial} /> : null}
    </div>
  );
}
