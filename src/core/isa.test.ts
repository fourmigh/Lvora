import { describe, expect, it } from 'vitest';
import {
  MOVE_WORD,
  bitsToWord,
  decodeInstruction,
  encodeInstruction,
  parseImmediate,
  parseRegister,
  splitWord,
  wordToBits,
  wordToHex,
} from './isa';

describe('ISA encoding', () => {
  it('encodes and decodes MOVE', () => {
    expect(MOVE_WORD).toBe(0xb000);
    expect(wordToHex(MOVE_WORD)).toBe('0xB000');
    expect(wordToBits(MOVE_WORD)).toBe('1011000000000000');
    expect(decodeInstruction(MOVE_WORD)).toEqual({
      opcode: 'MOVE',
      rd: 0,
      rs: 0,
      operand: 0,
    });
  });

  it('encodes and decodes MOVI with register and immediate', () => {
    const word = encodeInstruction({ opcode: 'MOVI', rd: 2, operand: 42 });
    expect(decodeInstruction(word)).toEqual({
      opcode: 'MOVI',
      rd: 2,
      rs: 0,
      operand: 42,
    });
  });

  it('splits fields', () => {
    expect(splitWord(0xb000)).toEqual({ opcode: 0xb, rd: 0, rs: 0, operand: 0 });
  });

  it('converts bits and words', () => {
    expect(bitsToWord('1011000000000000')).toBe(0xb000);
    expect(wordToBits(0x00ff)).toBe('0000000011111111');
  });
});

describe('ISA parsing', () => {
  it('parses registers', () => {
    expect(parseRegister('R0')).toBe(0);
    expect(parseRegister('r3')).toBe(3);
    expect(parseRegister('r4')).toBeNull();
  });

  it('parses immediates', () => {
    expect(parseImmediate('42')).toBe(42);
    expect(parseImmediate('0x2A')).toBe(42);
    expect(parseImmediate('0b101010')).toBe(42);
    expect(parseImmediate('256')).toBeNull();
  });
});
