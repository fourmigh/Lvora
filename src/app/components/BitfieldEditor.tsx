import { useState } from 'react';
import { wordToBits, wordToHex } from '../../core';

interface BitfieldEditorProps {
  word: number;
  onChange: (word: number) => void;
  decoded?: string;
  guided?: boolean;
}

const BIT_GROUPS = [
  { key: 'opcode', label: 'opcode / 操作码', bits: [15, 14, 13, 12] },
  { key: 'rd', label: 'rd / 目标', bits: [11, 10] },
  { key: 'rs', label: 'rs / 来源', bits: [9, 8] },
  { key: 'operand', label: 'operand / 参数', bits: [7, 6, 5, 4, 3, 2, 1, 0] },
];

export function BitfieldEditor({ word, onChange, decoded, guided = false }: BitfieldEditorProps) {
  const [showExtra, setShowExtra] = useState(false);

  const toggleBit = (bit: number) => {
    onChange((word ^ (1 << bit)) & 0xffff);
  };

  const visibleGroups = guided
    ? BIT_GROUPS.filter((group) => group.key === 'opcode' || showExtra)
    : BIT_GROUPS;

  return (
    <div className="bitfield">
      <div className="bitfield-readout">
        <div>
          <span className="muted">16 位值</span>
          <strong>{wordToHex(word)}</strong>
        </div>
        <div>
          <span className="muted">解码结果</span>
          <code>{decoded ?? '???'}</code>
        </div>
      </div>

      {guided ? (
        <p className="bit-note">
          16 位 = <strong>4 位操作码</strong>（决定做什么）+ 12 位细节（现在不用管）。
          先把高 4 位变成 1011。
        </p>
      ) : null}

      <div className="bit-groups">
        {visibleGroups.map((group) => (
          <div
            className="bit-group"
            key={group.key}
            data-tour={group.key === 'opcode' ? 'opcode-bits' : undefined}
          >
            <div className="bit-group-label">{group.label}</div>
            <div className="bit-row">
              {group.bits.map((bit) => {
                const on = ((word >> bit) & 1) === 1;
                return (
                  <button
                    type="button"
                    className={`bit ${on ? 'bit-on' : ''}`}
                    key={bit}
                    onClick={() => toggleBit(bit)}
                    aria-pressed={on}
                    aria-label={`bit ${bit} ${on ? 'on' : 'off'}`}
                    title={`第 ${bit} 位`}
                  >
                    {on ? '1' : '0'}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {guided ? (
        <button
          className="btn btn-ghost btn-small bit-more"
          type="button"
          aria-expanded={showExtra}
          onClick={() => setShowExtra((value) => !value)}
        >
          {showExtra ? '收起其余 12 位' : '展开其余 12 位（暂时不用管）'}
        </button>
      ) : null}

      <div className="bit-string">{wordToBits(word)}</div>
    </div>
  );
}
