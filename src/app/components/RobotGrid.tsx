import type { LevelWorld, RobotState } from '../../core';

interface RobotGridProps {
  world: LevelWorld;
  robot: RobotState;
}

const ARROWS = ['↑', '→', '↓', '←'];

function hasPosition(items: Array<{ x: number; y: number }>, x: number, y: number): boolean {
  return items.some((item) => item.x === x && item.y === y);
}

export function RobotGrid({ world, robot }: RobotGridProps) {
  const cells = [];

  for (let y = 0; y < world.height; y += 1) {
    for (let x = 0; x < world.width; x += 1) {
      const isWall = hasPosition(world.walls, x, y);
      const isExit = world.exit.x === x && world.exit.y === y;
      const isRobot = robot.x === x && robot.y === y;

      cells.push(
        <div
          className={[
            'world-cell',
            isWall ? 'is-wall' : '',
            isExit ? 'is-exit' : '',
            isRobot ? 'is-robot' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          key={`${x}-${y}`}
          aria-label={`cell ${x},${y}${isWall ? ', wall' : ''}${isExit ? ', exit' : ''}${
            isRobot ? ', robot' : ''
          }`}
        >
          {isExit && !isRobot ? <span className="exit-glyph">◎</span> : null}
          {isRobot ? <span className="robot-glyph">{ARROWS[robot.dir]}</span> : null}
        </div>,
      );
    }
  }

  return (
    <div className="robot-stage" data-tour="robot-grid">
      <div
        className="world-grid"
        style={{ gridTemplateColumns: `repeat(${world.width}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>
      <div className="world-legend">
        <span>
          <i className="legend-dot robot-dot" /> 机器人
        </span>
        <span>
          <i className="legend-dot exit-dot" /> 出口
        </span>
        <span>
          <i className="legend-dot wall-dot" /> 墙
        </span>
      </div>
    </div>
  );
}
