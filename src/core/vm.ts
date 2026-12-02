import { decodeInstruction } from './isa';
import type { Direction, LevelWorld, Position, VMState } from './types';

const STACK_BOTTOM = 0xef;
const MEMORY_SIZE = 0x100;

const DIRECTIONS: Array<{ dx: number; dy: number }> = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
];

function directionName(direction: Direction): string {
  return ['up', 'right', 'down', 'left'][direction];
}

function samePosition(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

function isWall(world: LevelWorld, position: Position): boolean {
  if (position.x < 0 || position.y < 0 || position.x >= world.width || position.y >= world.height) {
    return true;
  }
  return world.walls.some((wall) => samePosition(wall, position));
}

function forwardPosition(robot: VMState['robot']): Position {
  const { dx, dy } = DIRECTIONS[robot.dir];
  return { x: robot.x + dx, y: robot.y + dy };
}

function fail(state: VMState, message: string): VMState {
  return { ...state, status: 'error', message };
}

function succeed(state: VMState, message: string): VMState {
  return { ...state, status: 'success', message };
}

function setFlags(state: VMState, value: number): void {
  const normalized = value & 0xff;
  state.flags = { z: normalized === 0, n: (normalized & 0x80) !== 0 };
}

function push(state: VMState, value: number): string | null {
  if (state.sp > 0xff) return 'Stack overflow';
  state.memory[state.sp] = value & 0xff;
  state.sp += 1;
  return null;
}

function pop(state: VMState): { value: number } | { error: string } {
  if (state.sp <= STACK_BOTTOM) return { error: 'Stack underflow' };
  state.sp -= 1;
  return { value: state.memory[state.sp] ?? 0 };
}

export function createVM(program: number[], world: LevelWorld): VMState {
  const memory = new Array<number>(MEMORY_SIZE).fill(0);
  program.slice(0, MEMORY_SIZE).forEach((word, index) => {
    memory[index] = word & 0xffff;
  });

  return {
    world,
    program: [...program],
    memory,
    registers: [0, 0, 0, 0],
    pc: 0,
    sp: STACK_BOTTOM,
    flags: { z: false, n: false },
    robot: { x: world.start.x, y: world.start.y, dir: world.start.dir },
    output: [],
    status: 'idle',
    message: `Ready. Robot is at (${world.start.x}, ${world.start.y}), facing ${directionName(world.start.dir)}.`,
    steps: 0,
  };
}

export function resetVM(state: VMState): VMState {
  return createVM(state.program, state.world);
}

export function stepVM(state: VMState): VMState {
  if (state.status === 'success' || state.status === 'error' || state.status === 'halted') {
    return state;
  }

  if (state.pc >= state.program.length) {
    return { ...state, status: 'halted', message: 'Program ended.' };
  }

  let instruction;
  try {
    instruction = decodeInstruction(state.memory[state.pc] ?? 0);
  } catch (error) {
    return fail(
      state,
      error instanceof Error ? error.message : `Could not decode instruction at ${state.pc}`,
    );
  }

  const next: VMState = {
    ...state,
    memory: [...state.memory],
    registers: [...state.registers],
    flags: { ...state.flags },
    robot: { ...state.robot },
    output: [...state.output],
    status: 'paused',
    message: '',
    steps: state.steps + 1,
  };

  let nextPc = state.pc + 1;

  switch (instruction.opcode) {
    case 'MOVI': {
      const value = instruction.operand ?? 0;
      next.registers[instruction.rd ?? 0] = value & 0xff;
      setFlags(next, value);
      break;
    }

    case 'LOAD': {
      const value = next.memory[instruction.operand ?? 0] ?? 0;
      next.registers[instruction.rd ?? 0] = value & 0xff;
      setFlags(next, value);
      break;
    }

    case 'STORE': {
      next.memory[instruction.operand ?? 0] = next.registers[instruction.rs ?? 0] ?? 0;
      break;
    }

    case 'ADD': {
      const rd = instruction.rd ?? 0;
      const rs = instruction.rs ?? 0;
      const value = (next.registers[rd] ?? 0) + (next.registers[rs] ?? 0);
      next.registers[rd] = value & 0xff;
      setFlags(next, value);
      break;
    }

    case 'SUB': {
      const rd = instruction.rd ?? 0;
      const rs = instruction.rs ?? 0;
      const value = (next.registers[rd] ?? 0) - (next.registers[rs] ?? 0);
      next.registers[rd] = value & 0xff;
      setFlags(next, value);
      break;
    }

    case 'CMP': {
      const rd = instruction.rd ?? 0;
      const rs = instruction.rs ?? 0;
      const value = (next.registers[rd] ?? 0) - (next.registers[rs] ?? 0);
      setFlags(next, value);
      break;
    }

    case 'JMP': {
      nextPc = instruction.operand ?? 0;
      break;
    }

    case 'JZ': {
      if (next.flags.z) nextPc = instruction.operand ?? 0;
      break;
    }

    case 'JNZ': {
      if (!next.flags.z) nextPc = instruction.operand ?? 0;
      break;
    }

    case 'CALL': {
      const stackError = push(next, nextPc);
      if (stackError) return fail(next, stackError);
      nextPc = instruction.operand ?? 0;
      break;
    }

    case 'RET': {
      const result = pop(next);
      if ('error' in result) return fail(next, result.error);
      nextPc = result.value;
      break;
    }

    case 'MOVE': {
      const target = forwardPosition(next.robot);
      if (isWall(next.world, target)) {
        return fail(next, `Robot bumped into a wall at (${target.x}, ${target.y}).`);
      }
      next.robot.x = target.x;
      next.robot.y = target.y;
      if (samePosition(next.robot, next.world.exit)) {
        next.pc = nextPc;
        return succeed(next, 'Robot reached the exit.');
      }
      break;
    }

    case 'TURN': {
      next.robot.dir = ((next.robot.dir + 1) % 4) as Direction;
      break;
    }

    case 'SENSE': {
      const ahead = forwardPosition(next.robot);
      const value = isWall(next.world, ahead) ? 1 : 0;
      next.registers[instruction.rd ?? 0] = value;
      setFlags(next, value);
      break;
    }

    case 'OUT': {
      next.output.push(String(next.registers[instruction.rs ?? 0] ?? 0));
      break;
    }

    case 'HALT': {
      return {
        ...next,
        pc: state.pc,
        status: 'halted',
        message: 'Machine halted.',
      };
    }
  }

  return {
    ...next,
    pc: nextPc,
    message: `Executed ${instruction.opcode} at ${state.pc}.`,
  };
}

export function runVM(state: VMState, maxSteps = 2000): VMState {
  if (state.status === 'success' || state.status === 'error' || state.status === 'halted') {
    return state;
  }

  let current: VMState = { ...state, status: 'running', message: 'Running...' };
  let executed = 0;

  while ((current.status === 'running' || current.status === 'paused') && executed < maxSteps) {
    current = stepVM(current);
    executed += 1;
  }

  if ((current.status === 'running' || current.status === 'paused') && executed >= maxSteps) {
    return {
      ...current,
      status: 'error',
      message: `Step limit reached after ${maxSteps} instructions.`,
    };
  }

  return current;
}
