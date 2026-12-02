import { z } from 'zod';
import type { LevelDefinition } from './types';

const positionSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
});

const directionSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);

const worldSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  start: positionSchema.extend({ dir: directionSchema }),
  exit: positionSchema,
  walls: z.array(positionSchema),
  keys: z.array(positionSchema).optional(),
});

const levelSchema = z.object({
  id: z.string(),
  index: z.number().int().positive(),
  title: z.string(),
  subtitle: z.string(),
  mode: z.union([z.literal('machine-code'), z.literal('assembly')]),
  budget: z.number().int().positive(),
  world: worldSchema,
  initialSource: z.string(),
  brief: z.string(),
  hint: z.string(),
  successMessage: z.string(),
});

const rawLevels: LevelDefinition[] = [
  {
    id: 'level-01',
    index: 1,
    title: '第一束光',
    subtitle: '给机器指令起个名字',
    mode: 'machine-code',
    budget: 1,
    world: {
      width: 4,
      height: 3,
      start: { x: 0, y: 1, dir: 1 },
      exit: { x: 1, y: 1 },
      walls: [],
    },
    initialSource: '',
    brief:
      '目标：让机器人走到金色出口。先只改高 4 位；其他位、寄存器、PC、SP 现在都不用管。',
    hint: '高 4 位是 opcode。试着让高 4 位变成 1011，然后运行。',
    successMessage: '机器人动了。你刚刚发现了 MOVE。',
  },
  {
    id: 'level-02',
    index: 2,
    title: '长走廊',
    subtitle: '用汇编走完 8 格',
    mode: 'assembly',
    budget: 12,
    world: {
      width: 10,
      height: 3,
      start: { x: 0, y: 1, dir: 1 },
      exit: { x: 8, y: 1 },
      walls: [],
    },
    initialSource: '; 用 MOVE 走到终点\nMOVE\nMOVE\nMOVE\nMOVE\n',
    brief:
      '这是你第一次写汇编。机器人需要走 8 格，已经有 4 条 MOVE 了；补上剩下的，然后运行。',
    hint: '还差 4 格。MOVE 会让机器人向前走一格。',
    successMessage: '你写的第一段汇编程序跑通了。',
  },
];

levelSchema.array().parse(rawLevels);

export const LEVELS = rawLevels;

export function getLevel(id: string): LevelDefinition {
  const level = LEVELS.find((candidate) => candidate.id === id);
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}
