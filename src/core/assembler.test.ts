import { describe, expect, it } from 'vitest';
import { assemble } from './assembler';
import { decodeInstruction } from './isa';

describe('assembler', () => {
  it('assembles a simple program', () => {
    const result = assemble('MOVE\nMOVE\nHALT');
    expect(result.errors).toEqual([]);
    expect(result.instructions.map((instruction) => instruction.opcode)).toEqual([
      'MOVE',
      'MOVE',
      'HALT',
    ]);
    expect(result.words).toHaveLength(3);
  });

  it('supports comments and labels', () => {
    const result = assemble(`
      ; a loop
      loop: MOVE
      # jump back
      JMP loop
    `);

    expect(result.errors).toEqual([]);
    expect(result.labels.loop).toBe(0);
    expect(result.words).toHaveLength(2);
    expect(decodeInstruction(result.words[1]).operand).toBe(0);
  });

  it('supports labels on their own line', () => {
    const result = assemble(`
      start:
      MOVE
      JMP start
    `);

    expect(result.errors).toEqual([]);
    expect(result.labels.start).toBe(0);
    expect(result.words).toHaveLength(2);
  });

  it('reports unknown instructions', () => {
    const result = assemble('DANCE');
    expect(result.errors[0]?.message).toContain('Unknown instruction');
  });

  it('reports invalid registers', () => {
    const result = assemble('MOVI R9, 1');
    expect(result.errors[0]?.message).toContain('Invalid register');
  });

  it('reports an unresolved label', () => {
    const result = assemble('JMP nowhere');
    expect(result.errors[0]?.message).toContain('Unknown label');
  });
});
