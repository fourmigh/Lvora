import { useState } from 'react';
import {
  assemble,
  createVM,
  runVM,
  type AssembleResult,
  type LevelDefinition,
  type VMState,
} from '../../core';
import { useLanguageStore } from '../store';
import { AssemblyEditor } from './AssemblyEditor';
import { RobotGrid } from './RobotGrid';
import { VMInspector } from './VMInspector';

interface AssemblyLevelProps {
  level: LevelDefinition;
}

export function AssemblyLevel({ level }: AssemblyLevelProps) {
  const [source, setSource] = useState(level.initialSource);
  const [vm, setVm] = useState<VMState>(() => createVM([], level.world));
  const [result, setResult] = useState<AssembleResult | null>(null);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const recordUse = useLanguageStore((state) => state.recordUse);
  const completeLevel = useLanguageStore((state) => state.completeLevel);

  const instructionCount = result?.words.length ?? null;
  const overBudget = instructionCount !== null && instructionCount > level.budget;

  const handleRun = () => {
    const assembled = assemble(source);
    setResult(assembled);
    setBudgetError(null);

    if (assembled.errors.length > 0) {
      setVm(createVM([], level.world));
      return;
    }

    if (assembled.words.length > level.budget) {
      setBudgetError(
        `超出预算：${assembled.words.length} 条指令，上限是 ${level.budget} 条。`,
      );
      setVm(createVM([], level.world));
      return;
    }

    const next = runVM(createVM(assembled.words, level.world));
    setVm(next);

    if (next.status === 'success') {
      const moveCount = assembled.instructions.filter(
        (instruction) => instruction.opcode === 'MOVE',
      ).length;
      if (moveCount > 0) recordUse('MOVE', moveCount);
      completeLevel(level.id);
    }
  };

  const handleReset = () => {
    setSource(level.initialSource);
    setVm(createVM([], level.world));
    setResult(null);
    setBudgetError(null);
  };

  return (
    <div className="level-view">
      <header className="level-heading">
        <div>
          <p className="eyebrow">Level {String(level.index).padStart(2, '0')} · assembly</p>
          <h1>{level.title}</h1>
          <p className="level-subtitle">{level.subtitle}</p>
        </div>
        <span className={`pill ${vm.status === 'success' ? 'pill-success' : ''}`}>
          {vm.status === 'success' ? 'clear' : `budget ${level.budget}`}
        </span>
      </header>

      <p className="level-brief">{level.brief}</p>

      <div className="level-columns level-columns-assembly">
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
            <button className="btn btn-primary" type="button" onClick={handleRun}>
              运行程序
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
              <p className="eyebrow">汇编</p>
              <h2 className="panel-title">你的第一段程序</h2>
            </div>
            <span className={`pill ${overBudget ? 'pill-danger' : ''}`}>
              {instructionCount ?? '—'} / {level.budget} 条
            </span>
          </div>

          <AssemblyEditor value={source} onChange={setSource} />

          <div className="control-row control-row-split">
            <button
              className="btn btn-ghost btn-small"
              type="button"
              onClick={() => setShowHint((value) => !value)}
            >
              {showHint ? '收起提示' : '显示提示'}
            </button>
            <span className="muted">MOVE · 前进一格</span>
          </div>

          {showHint ? <p className="hint-text">{level.hint}</p> : null}

          {budgetError ? <p className="error-text">{budgetError}</p> : null}

          {result && result.errors.length > 0 ? (
            <div className="error-list">
              {result.errors.map((error, index) => (
                <p key={`${error.line}-${index}`}>
                  <strong>line {error.line}</strong> {error.message}
                </p>
              ))}
            </div>
          ) : null}

          {vm.status === 'success' ? (
            <div className="success-box">
              <p className="eyebrow">关卡通过</p>
              <h3>{level.successMessage}</h3>
              <p className="muted">
                你刚刚用自己命名的指令写完了第一段汇编。下一步，是把重复的部分变成语言里的构造。
              </p>
              <div className="success-stats">
                <span>{vm.steps} 步</span>
                <span>{vm.output.length} 条输出</span>
                <span>0 个错误</span>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
