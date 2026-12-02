import { describe, expect, it } from 'vitest';
import { assemble } from './assembler';
import { MOVE_WORD } from './isa';
import { createVM, resetVM, runVM, stepVM } from './vm';
import type { LevelWorld } from './types';

const levelOneWorld: LevelWorld = {
  width: 4,
  height: 3,
  start: { x: 0, y: 1, dir: 1 },
  exit: { x: 1, y: 1 },
  walls: [],
};

const levelTwoWorld: LevelWorld = {
  width: 10,
  height: 3,
  start: { x: 0, y: 1, dir: 1 },
  exit: { x: 8, y: 1 },
  walls: [],
};

describe('VM', () => {
  it('moves the robot and succeeds at the exit', () => {
    const state = createVM([MOVE_WORD], levelOneWorld);
    const next = stepVM(state);

    expect(next.robot).toMatchObject({ x: 1, y: 1, dir: 1 });
    expect(next.status).toBe('success');
    expect(next.pc).toBe(1);
  });

  it('runs eight moves to the exit', () => {
    const result = assemble('MOVE\nMOVE\nMOVE\nMOVE\nMOVE\nMOVE\nMOVE\nMOVE');
    expect(result.errors).toEqual([]);

    const state = runVM(createVM(result.words, levelTwoWorld));
    expect(state.status).toBe('success');
    expect(state.robot.x).toBe(8);
    expect(state.steps).toBe(8);
  });

  it('can calculate and output a value', () => {
    const result = assemble(`
      MOVI R0, 5
      MOVI R1, 3
      ADD R0, R1
      OUT R0
      HALT
    `);
    expect(result.errors).toEqual([]);

    const state = runVM(createVM(result.words, levelOneWorld));
    expect(state.status).toBe('halted');
    expect(state.output).toEqual(['8']);
    expect(state.registers[0]).toBe(8);
  });

  it('reports a wall collision', () => {
    const wallWorld: LevelWorld = {
      ...levelOneWorld,
      walls: [{ x: 1, y: 1 }],
    };
    const state = stepVM(createVM([MOVE_WORD], wallWorld));

    expect(state.status).toBe('error');
    expect(state.message).toContain('wall');
  });

  it('supports call and return', () => {
    const result = assemble(`
      CALL routine
      HALT
      routine:
      MOVE
      RET
    `);
    expect(result.errors).toEqual([]);

    const callWorld: LevelWorld = { ...levelOneWorld, exit: { x: 2, y: 1 } };
    const state = runVM(createVM(result.words, callWorld));
    expect(state.status).toBe('halted');
    expect(state.robot.x).toBe(1);
  });

  it('resets to the original program and robot', () => {
    const state = runVM(createVM([MOVE_WORD], levelOneWorld));
    const reset = resetVM(state);

    expect(reset.steps).toBe(0);
    expect(reset.robot.x).toBe(0);
    expect(reset.status).toBe('idle');
  });

  it('stops a runaway program at the step limit', () => {
    const result = assemble('loop: JMP loop');
    expect(result.errors).toEqual([]);

    const state = runVM(createVM(result.words, levelOneWorld), 25);
    expect(state.status).toBe('error');
    expect(state.message).toContain('Step limit');
  });
});
