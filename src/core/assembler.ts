import {
  encodeInstruction,
  parseImmediate,
  parseRegister,
  type Instruction,
  type Opcode,
} from './isa';

export interface AssemblyError {
  line: number;
  message: string;
}

export interface AssembleResult {
  words: number[];
  instructions: Instruction[];
  labels: Record<string, number>;
  errors: AssemblyError[];
}

interface Statement {
  line: number;
  label?: string;
  mnemonic?: string;
  operands: string[];
}

const ZERO_OPERAND: Opcode[] = ['RET', 'MOVE', 'TURN', 'HALT'];
const ONE_OPERAND: Opcode[] = ['JMP', 'JZ', 'JNZ', 'CALL', 'SENSE', 'OUT'];
const TWO_OPERAND: Opcode[] = ['MOVI', 'LOAD', 'STORE', 'ADD', 'SUB', 'CMP'];
const ALL_OPCODES = new Set<string>([
  ...ZERO_OPERAND,
  ...ONE_OPERAND,
  ...TWO_OPERAND,
]);

function stripComment(line: string): string {
  const commentIndex = line.search(/[;#]/);
  return commentIndex === -1 ? line : line.slice(0, commentIndex);
}

function splitWords(text: string): string[] {
  return text
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
}

function parseStatements(source: string, errors: AssemblyError[]): Statement[] {
  const statements: Statement[] = [];

  source.split(/\r?\n/).forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = stripComment(rawLine).trim();
    if (!line) return;

    let remainder = line;
    let label: string | undefined = undefined;

    const labelMatch = /^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/.exec(remainder);
    if (labelMatch) {
      label = labelMatch[1];
      remainder = labelMatch[2].trim();
    }

    if (!remainder) {
      statements.push({ line: lineNumber, label, operands: [] });
      return;
    }

    const [first, ...rest] = splitWords(remainder);
    const mnemonic = first.toUpperCase();

    if (!ALL_OPCODES.has(mnemonic)) {
      errors.push({ line: lineNumber, message: `Unknown instruction: ${first}` });
      statements.push({ line: lineNumber, label, mnemonic, operands: rest });
      return;
    }

    statements.push({ line: lineNumber, label, mnemonic, operands: rest });
  });

  return statements;
}

function resolveTarget(
  token: string | undefined,
  labels: Record<string, number>,
  line: number,
  errors: AssemblyError[],
): number | null {
  if (!token) {
    errors.push({ line, message: 'Missing jump target' });
    return null;
  }

  const immediate = parseImmediate(token);
  if (immediate !== null) return immediate;

  if (token in labels) return labels[token];

  errors.push({ line, message: `Unknown label or address: ${token}` });
  return null;
}

function requireRegister(
  token: string | undefined,
  line: number,
  errors: AssemblyError[],
): number | null {
  if (!token) {
    errors.push({ line, message: 'Missing register' });
    return null;
  }

  const register = parseRegister(token);
  if (register === null) {
    errors.push({ line, message: `Invalid register: ${token}` });
    return null;
  }

  return register;
}

function requireImmediate(
  token: string | undefined,
  line: number,
  errors: AssemblyError[],
): number | null {
  if (!token) {
    errors.push({ line, message: 'Missing immediate or address' });
    return null;
  }

  const immediate = parseImmediate(token);
  if (immediate === null) {
    errors.push({ line, message: `Invalid immediate (0..255): ${token}` });
    return null;
  }

  return immediate;
}

function parseInstruction(
  statement: Statement,
  labels: Record<string, number>,
  errors: AssemblyError[],
): Instruction | null {
  const mnemonic = statement.mnemonic as Opcode | undefined;
  if (!mnemonic) return null;

  const operands = statement.operands;

  if (ZERO_OPERAND.includes(mnemonic)) {
    if (operands.length > 0) {
      errors.push({ line: statement.line, message: `${mnemonic} takes no operands` });
    }
    return { opcode: mnemonic };
  }

  if (ONE_OPERAND.includes(mnemonic)) {
    if (operands.length !== 1) {
      errors.push({ line: statement.line, message: `${mnemonic} takes one operand` });
      return null;
    }

    if (mnemonic === 'SENSE' || mnemonic === 'OUT') {
      const register = requireRegister(operands[0], statement.line, errors);
      if (register === null) return null;
      return mnemonic === 'SENSE'
        ? { opcode: mnemonic, rd: register }
        : { opcode: mnemonic, rs: register };
    }

    const target = resolveTarget(operands[0], labels, statement.line, errors);
    return target === null ? null : { opcode: mnemonic, operand: target };
  }

  if (TWO_OPERAND.includes(mnemonic)) {
    if (operands.length !== 2) {
      errors.push({ line: statement.line, message: `${mnemonic} takes two operands` });
      return null;
    }

    if (mnemonic === 'MOVI' || mnemonic === 'LOAD') {
      const rd = requireRegister(operands[0], statement.line, errors);
      const immediate = requireImmediate(operands[1], statement.line, errors);
      if (rd === null || immediate === null) return null;
      return { opcode: mnemonic, rd, operand: immediate };
    }

    if (mnemonic === 'STORE') {
      const rs = requireRegister(operands[0], statement.line, errors);
      const address = requireImmediate(operands[1], statement.line, errors);
      if (rs === null || address === null) return null;
      return { opcode: mnemonic, rs, operand: address };
    }

    const rd = requireRegister(operands[0], statement.line, errors);
    const rs = requireRegister(operands[1], statement.line, errors);
    if (rd === null || rs === null) return null;
    return { opcode: mnemonic, rd, rs };
  }

  return null;
}

export function assemble(source: string): AssembleResult {
  const errors: AssemblyError[] = [];
  const statements = parseStatements(source, errors);
  const labels: Record<string, number> = {};

  let address = 0;
  for (const statement of statements) {
    if (statement.label) {
      if (statement.label in labels) {
        errors.push({ line: statement.line, message: `Duplicate label: ${statement.label}` });
      } else {
        labels[statement.label] = address;
      }
    }

    if (statement.mnemonic) address += 1;
  }

  const words: number[] = [];
  const instructions: Instruction[] = [];

  for (const statement of statements) {
    if (!statement.mnemonic) continue;

    const instruction = parseInstruction(statement, labels, errors);
    if (!instruction) {
      words.push(0);
      continue;
    }

    try {
      words.push(encodeInstruction(instruction));
      instructions.push(instruction);
    } catch (error) {
      errors.push({
        line: statement.line,
        message: error instanceof Error ? error.message : 'Could not encode instruction',
      });
      words.push(0);
    }
  }

  return { words, instructions, labels, errors };
}
