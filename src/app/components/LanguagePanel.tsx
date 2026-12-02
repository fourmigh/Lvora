import { useLanguageStore } from '../store';

const KIND_LABEL: Record<string, string> = {
  instruction: '指令',
  word: '词/构造',
  param: '参数',
  feature: '语言特性',
  routine: '例程',
};

export function LanguagePanel() {
  const languageName = useLanguageStore((state) => state.languageName);
  const constructs = useLanguageStore((state) => state.constructs);
  const completedLevels = useLanguageStore((state) => state.completedLevels);
  const setLanguageName = useLanguageStore((state) => state.setLanguageName);
  const resetLanguage = useLanguageStore((state) => state.resetLanguage);

  const handleReset = () => {
    if (window.confirm('重置语言和关卡进度？这个操作不能撤销。')) {
      resetLanguage();
    }
  };

  return (
    <aside className="panel language-panel" data-tour="language-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Your Language</p>
          <h2 className="panel-title">你的语言</h2>
        </div>
        <span className="pill">{constructs.length} 个构造</span>
      </div>

      <label className="field-label" htmlFor="language-name">
        语言名称
      </label>
      <input
        id="language-name"
        className="text-input"
        value={languageName}
        onChange={(event) => setLanguageName(event.target.value)}
        maxLength={32}
      />

      <div className="language-tree">
        {constructs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-mark">∅</div>
            <p>还没有构造。</p>
            <p className="muted">
              第 1 关：找到让机器人前进的指令，给它命名。它会成为你语言里的第一个词。
            </p>
          </div>
        ) : (
          constructs.map((construct, index) => (
            <article className="construct-card" key={construct.id}>
              <div className="construct-rail">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <span className="construct-line" />
              </div>
              <div className="construct-body">
                <div className="construct-topline">
                  <span className={`kind kind-${construct.kind}`}>
                    {KIND_LABEL[construct.kind] ?? construct.kind}
                  </span>
                  <span className="construct-cost">{construct.cost} 条指令</span>
                </div>
                <h3>{construct.name}</h3>
                <code>{construct.signature}</code>
                <p>{construct.description}</p>
                <div className="construct-meta">
                  <span>使用 {construct.uses}×</span>
                  <span>已保存到本地</span>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="language-footer">
        <div>
          <span className="muted">进度</span>
          <strong>{completedLevels.length} / 2 关</strong>
        </div>
        <button className="btn btn-ghost btn-small" type="button" onClick={handleReset}>
          重置
        </button>
      </div>
    </aside>
  );
}
