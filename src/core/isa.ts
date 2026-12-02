export const OPCODES = {
  MOVI: 0x0,
  LOAD: 0x1,
  STORE: 0x2,
  ADD: 0x3,
  SUB: 0x4,
  CMP: 0x5,
  JMP: 0x6,
  JZ: 0x7,
  JNZ: 0x8,
  CALL: 0x9,
  RET: 0xa,
  MOVE: 0xb,
  TURN: 0xc,
  SENSE: 0xd,
  OUT: 0xe,
  HALT: 0xf,
} as const;

export type Opcode = keyof typeof OPCODES;

export const OPCODE_NAMES: Record<number, Opcode> = Object.fromEntries(
  Object.entries(OPCODES).map(([name, value]) => [value, name]),
) as Record<number, Opcode>;

export interface Instruction {
  opcode: Opcode;
  rd?: number;
  rs?: number;
  operand?: number;
}

export interface InstructionFields {
  opcode: number;
  rd: number;
  rs: number;
  operand: number;
}

export function encodeInstruction(instruction: Instruction): number {
  const opcode = OPCODES[instruction.opcode];
  const rd = instruction.rd ?? 0;
  const rs = instruction.rs ?? 0;
  const operand = instruction.operand ?? 0;

  if (rd < 0 || rd > 3) throw new Error(`Invalid rd: ${rd}`);
  if (rs < 0 || rs > 3) throw new Error(`Invalid rs: ${rs}`);
  if (operand < 0 || operand > 0xff) throw new Error(`Invalid operand: ${operand}`);

  return ((opcode & 0xf) << 12) | ((rd & 0x3) << 10) | ((rs & 0x3) << 8) | (operand & 0xff);
}

export function decodeInstruction(word: number): Instruction {
  const fields = splitWord(word);
  const opcode = OPCODE_NAMES[fields.opcode];

  if (!opcode) {
    throw new Error(`Unknown opcode: 0x${fields.opcode.toString(16)}`);
  }

  return {
    opcode,
    rd: fields.rd,
    rs: fields.rs,
    operand: fields.operand,
  };
}

export function splitWord(word: number): InstructionFields {
  const value = word & 0xffff;
  return {
    opcode: (value >>> 12) & 0xf,
    rd: (value >>> 10) & 0x3,
    rs: (value >>> 8) & 0x3,
    operand: value & 0xff,
  };
}

export function joinWord(fields: InstructionFields): number {
  return (
    ((fields.opcode & 0xf) << 12) |
    ((fields.rd & 0x3) << 10) |
    ((fields.rs & 0x3) << 8) |
    (fields.operand & 0xff)
  );
}

export function wordToBits(word: number): string {
  return (word & 0xffff).toString(2).padStart(16, '0');
}

export function bitsToWord(bits: string): number {
  const clean = bits.replace(/[^01]/g, '').padStart(16, '0').slice(-16);
  return Number.parseInt(clean || '0', 2) & 0xffff;
}

export function wordToHex(word: number): string {
  return `0x${(word & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
}

export function parseRegister(token: string): number | null {
  const match = /^r([0-3])$/i.exec(token.trim());
  return match ? Number(match[1]) : null;
}

export function parseImmediate(token: string): number | null {
  const value = token.trim().toLowerCase();

  if (/^0x[0-9a-f]+$/.test(value)) {
    const parsed = Number.parseInt(value.slice(2), 16);
    return parsed >= 0 && parsed <= 0xff ? parsed : null;
  }

  if (/^0b[01]+$/.test(value)) {
    const parsed = Number.parseInt(value.slice(2), 2);
    return parsed >= 0 && parsed <= 0xff ? parsed : null;
  }

  if (/^\d+$/.test(value)) {
    const parsed = Number.parseInt(value, 10);
    return parsed >= 0 && parsed <= 0xff ? parsed : null;
  }

  return null;
}

export function formatInstruction(instruction: Instruction): string {
  const rd = `R${instruction.rd ?? 0}`;
  const rs = `R${instruction.rs ?? 0}`;
  const operand = instruction.operand ?? 0;

  switch (instruction.opcode) {
    case 'MOVI':
      return `MOVI ${rd}, ${operand}`;
    case 'LOAD':
      return `LOAD ${rd}, ${operand}`;
    case 'STORE':
      return `STORE ${rs}, ${operand}`;
    case 'ADD':
      return `ADD ${rd}, ${rs}`;
    case 'SUB':
      return `SUB ${rd}, ${rs}`;
    case 'CMP':
      return `CMP ${rd}, ${rs}`;
    case 'JMP':
      return `JMP ${operand}`;
    case 'JZ':
      return `JZ ${operand}`;
    case 'JNZ':
      return `JNZ ${operand}`;
    case 'CALL':
      return `CALL ${operand}`;
    case 'RET':
      return 'RET';
    case 'MOVE':
      return 'MOVE';
    case 'TURN':
      return 'TURN';
    case 'SENSE':
      return `SENSE ${rd}`;
    case 'OUT':
      return `OUT ${rs}`;
    case 'HALT':
      return 'HALT';
  }
}

export const MOVE_WORD = encodeInstruction({ opcode: 'MOVE' });

export const INSTRUCTION_HELP: Record<Opcode, string> = {
  MOVI: 'R{dst} = immediate',
  LOAD: 'R{dst} = memory[address]',
  STORE: 'memory[address] = R{src}',
  ADD: 'R{dst} += R{src}',
  SUB: 'R{dst} -= R{src}',
  CMP: 'compare R{dst} with R{src}',
  JMP: 'jump to address',
  JZ: 'jump if zero flag',
  JNZ: 'jump if zero flag is clear',
  CALL: 'call a routine',
  RET: 'return from a routine',
  MOVE: 'robot moves forward',
  TURN: 'robot turns clockwise',
  SENSE: 'R{dst} = sensor',
  OUT: 'output R{src}',
  HALT: 'stop the machine',
};
