export type Direction = 0 | 1 | 2 | 3;

export interface Position {
  x: number;
  y: number;
}

export interface LevelWorld {
  width: number;
  height: number;
  start: Position & { dir: Direction };
  exit: Position;
  walls: Position[];
  keys?: Position[];
}

export type VMStatus = 'idle' | 'running' | 'paused' | 'success' | 'error' | 'halted';

export interface VMFlags {
  z: boolean;
  n: boolean;
}

export interface RobotState extends Position {
  dir: Direction;
}

export interface VMState {
  world: LevelWorld;
  program: number[];
  memory: number[];
  registers: number[];
  pc: number;
  sp: number;
  flags: VMFlags;
  robot: RobotState;
  output: string[];
  status: VMStatus;
  message: string;
  steps: number;
}

export type ConstructKind = 'instruction' | 'word' | 'param' | 'feature' | 'routine';

export interface ConstructCard {
  id: string;
  name: string;
  kind: ConstructKind;
  signature: string;
  cost: number;
  uses: number;
  description: string;
  createdAt: number;
}

export type LevelMode = 'machine-code' | 'assembly';

export interface LevelDefinition {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  mode: LevelMode;
  budget: number;
  world: LevelWorld;
  initialSource: string;
  brief: string;
  hint: string;
  successMessage: string;
}
