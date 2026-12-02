import { useState } from 'react';
import type { VMState } from '../../core';

interface VMInspectorProps {
  vm: VMState;
}

const STATUS_LABEL: Record<VMState['status'], string> = {
  idle: '就绪',
  running: '运行中',
  paused: '暂停',
  success: '成功',
  error: '错误',
  halted: '停止',
};

function hex(value: number): string {
  return `0x${(value & 0xff).toString(16).toUpperCase().padStart(2, '0')}`;
}

export function VMInspector({ vm }: VMInspectorProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className={`inspector ${expanded ? 'inspector-expanded' : ''}`}>
      <div className="inspector-head">
        <div className="inspector-status">
          <span className={`status status-${vm.status}`}>{STATUS_LABEL[vm.status]}</span>
          <span className="muted">{vm.steps} 步</span>
        </div>
        <button
          className="btn btn-ghost btn-small"
          type="button"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? '收起机器细节' : '查看机器细节'}
        </button>
      </div>

      <p className={vm.status === 'error' ? 'inspector-message error-text' : 'inspector-message'}>
        {vm.message || 'No instruction executed yet.'}
      </p>

      {!expanded ? (
        <p className="inspector-simple">
          现在只需要看两件事：机器人有没有走到出口，以及它执行了几步。
        </p>
      ) : (
        <>
          <div className="register-grid">
            {vm.registers.map((value, index) => (
              <div className="register" key={index}>
                <span title={`寄存器 R${index}`}>R{index}</span>
                <strong>{value}</strong>
                <small>{hex(value)}</small>
              </div>
            ))}
          </div>

          <div className="machine-row">
            <span title="Program Counter：下一条要执行的指令位置">
              PC <code>{vm.pc}</code>
            </span>
            <span title="Stack Pointer：栈顶位置">
              SP <code>{vm.sp}</code>
            </span>
            <span title="Zero flag：上一条运算结果是否为 0">
              Z <code>{vm.flags.z ? '1' : '0'}</code>
            </span>
            <span title="Negative flag：上一条运算结果是否为负数">
              N <code>{vm.flags.n ? '1' : '0'}</code>
            </span>
          </div>

          <div className="output-row">
            <span className="muted">output</span>
            <code>{vm.output.length > 0 ? vm.output.join(' ') : '—'}</code>
          </div>
        </>
      )}
    </section>
  );
}
