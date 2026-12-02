import { useEffect, useRef, useState, type ReactNode } from 'react';

interface BeginnerTutorialProps {
  onClose: () => void;
}

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface TourStep {
  eyebrow: string;
  title: string;
  body: ReactNode;
  target: string;
  placement: Placement;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface CalloutPosition {
  top: number;
  left: number;
  placement: Placement;
  arrowOffset: number;
}

const STEPS: TourStep[] = [
  {
    eyebrow: '第 1 步 / 4',
    title: '目标：走到金色 ◎',
    body: (
      <>
        <p>左边是机器人，金色圆圈是出口。</p>
        <p>先不用管 PC、SP、寄存器、标志位；可以边看边点。</p>
      </>
    ),
    target: '[data-tour="robot-grid"]',
    placement: 'top',
  },
  {
    eyebrow: '第 2 步 / 4',
    title: '只看高 4 位',
    body: (
      <>
        <p>
          16 位里，高 4 位决定机器做什么，叫 <strong>opcode（操作码）</strong>。
        </p>
        <div className="tutorial-bits" aria-label="高 4 位示例 1011">
          <span className="tutorial-bit-group">1 0 1 1</span>
          <span className="tutorial-bit-rest">0 0 0 0 0 0 0 0 0 0 0 0</span>
        </div>
        <p>
          把高 4 位改成 <code>1011</code>。
        </p>
      </>
    ),
    target: '[data-tour="opcode-bits"]',
    placement: 'left',
  },
  {
    eyebrow: '第 3 步 / 4',
    title: '点“运行指令”',
    body: (
      <>
        <p>高 4 位是 1011 时，点这个按钮。</p>
        <p>机器人走到出口，就说明你找到了一条指令。</p>
      </>
    ),
    target: '[data-tour="run-button"]',
    placement: 'right',
  },
  {
    eyebrow: '第 4 步 / 4',
    title: '加入你的语言',
    body: (
      <>
        <p>
          成功后点 <strong>“把 MOVE 加入我的语言”</strong>。
        </p>
        <p>MOVE 会进入右侧的 Your Language 面板。</p>
      </>
    ),
    target: '[data-tour="language-panel"]',
    placement: 'left',
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function arrowSide(placement: Placement): Placement {
  switch (placement) {
    case 'top':
      return 'bottom';
    case 'bottom':
      return 'top';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}

function fits(rect: DOMRect, width: number, height: number, placement: Placement): boolean {
  const gap = 16;
  const margin = 12;

  switch (placement) {
    case 'bottom':
      return rect.bottom + gap + height <= window.innerHeight - margin;
    case 'top':
      return rect.top - gap - height >= margin;
    case 'right':
      return rect.right + gap + width <= window.innerWidth - margin;
    case 'left':
      return rect.left - gap - width >= margin;
  }
}

export function BeginnerTutorial({ onClose }: BeginnerTutorialProps) {
  const [step, setStep] = useState(0);
  const [spotlight, setSpotlight] = useState<Box | null>(null);
  const [position, setPosition] = useState<CalloutPosition | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const target = document.querySelector(current.target);
      const card = cardRef.current;
      if (!(target instanceof HTMLElement) || !card) return;

      const rect = target.getBoundingClientRect();
      const cardWidth = card.offsetWidth;
      const cardHeight = card.offsetHeight;
      const gap = 16;
      const margin = 12;
      const maxLeft = Math.max(margin, window.innerWidth - cardWidth - margin);
      const maxTop = Math.max(margin, window.innerHeight - cardHeight - margin);

      let placement = current.placement;
      if (!fits(rect, cardWidth, cardHeight, placement)) {
        const fallbacks: Placement[] = ['bottom', 'top', 'right', 'left'];
        placement = fallbacks.find((candidate) => fits(rect, cardWidth, cardHeight, candidate)) ?? 'bottom';
      }

      let top = 0;
      let left = 0;
      let arrowOffset = 0;

      switch (placement) {
        case 'bottom':
          top = rect.bottom + gap;
          left = rect.left + rect.width / 2 - cardWidth / 2;
          arrowOffset = clamp(rect.left + rect.width / 2 - left, 20, cardWidth - 20);
          break;
        case 'top':
          top = rect.top - cardHeight - gap;
          left = rect.left + rect.width / 2 - cardWidth / 2;
          arrowOffset = clamp(rect.left + rect.width / 2 - left, 20, cardWidth - 20);
          break;
        case 'right':
          top = rect.top + rect.height / 2 - cardHeight / 2;
          left = rect.right + gap;
          arrowOffset = clamp(rect.top + rect.height / 2 - top, 20, cardHeight - 20);
          break;
        case 'left':
          top = rect.top + rect.height / 2 - cardHeight / 2;
          left = rect.left - cardWidth - gap;
          arrowOffset = clamp(rect.top + rect.height / 2 - top, 20, cardHeight - 20);
          break;
      }

      setSpotlight({
        top: rect.top - 6,
        left: rect.left - 6,
        width: rect.width + 12,
        height: rect.height + 12,
      });
      setPosition({
        top: clamp(top, margin, maxTop),
        left: clamp(left, margin, maxLeft),
        placement,
        arrowOffset,
      });
    };

    setPosition(null);
    raf = requestAnimationFrame(update);
    const handleScroll = () => update();
    const handleResize = () => update();
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [current]);

  return (
    <div className="tour-layer">
      {spotlight ? <div className="tour-spotlight" style={spotlight} /> : null}

      <div
        className="tutorial-card tour-card"
        ref={cardRef}
        role="dialog"
        aria-labelledby="tutorial-title"
        style={{
          top: position?.top ?? 0,
          left: position?.left ?? 0,
          visibility: position ? 'visible' : 'hidden',
        }}
      >
        {position ? (
          <span
            className={`tour-arrow tour-arrow-${arrowSide(position.placement)}`}
            style={
              position.placement === 'top' || position.placement === 'bottom'
                ? { left: position.arrowOffset }
                : { top: position.arrowOffset }
            }
          />
        ) : null}

        <div className="tutorial-head">
          <span className="eyebrow">{current.eyebrow}</span>
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            跳过
          </button>
        </div>

        <h2 id="tutorial-title">{current.title}</h2>
        <div className="tutorial-body">{current.body}</div>

        <div className="tutorial-footer">
          <div className="tutorial-dots" aria-hidden="true">
            {STEPS.map((_, index) => (
              <span className={index === step ? 'is-active' : ''} key={index} />
            ))}
          </div>
          <div className="tutorial-actions">
            {step > 0 ? (
              <button className="btn btn-ghost" type="button" onClick={() => setStep(step - 1)}>
                上一步
              </button>
            ) : null}
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                if (isLast) {
                  onClose();
                } else {
                  setStep(step + 1);
                }
              }}
            >
              {isLast ? '开始尝试' : '下一步'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
