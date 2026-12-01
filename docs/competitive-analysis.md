# Lvora 竞品调研

> 调研日期：2026-12-01  
> 目的：确认“从汇编开始、让玩家一层层发明自己的高级语言”这个方向，在 GitHub 和商业市场中是否已有同类产品，以及 Lvora 的差异化应该落在哪里。  
> 说明：GitHub star 数为调研时快照；商业游戏如果没有公开源码，GitHub 上通常只有攻略、复刻或工具，不能直接代表产品源码。

## 结论摘要

1. **有大量相邻产品，但没有找到完全同类的产品。** 没有发现一个“从汇编开始、玩家自由设计高级语言、语言跨关卡持续成长、以游戏为主要形态”的开源项目。
2. **最接近的是 NandGame。** 它已经从 NAND 做到 CPU、汇编、函数调用，后期还有 Tokenize / Grammar / Code generation 等编译器关卡。但它是线性关卡、固定目标，玩家更像在“实现一个既定编译器”，而不是“设计自己的语言”。
3. **Turing Complete 证明了市场，但停在汇编层。** 它从 NAND 做到 CPU/汇编，允许玩家设计自己的指令集；Steam 英文评测约 94% 好评、70+ 关卡/50+ 小时内容。它没有把“高级语言设计”做成核心玩法。
4. **Nand2Tetris 和 Build a Language 证明了教学需求，但它们是课程。** 两者都使用固定语言（Jack / Sprout），目标是带学习者走完编译器流程，不是让玩家发明自己的语言。
5. **开源空位很薄，但确实存在。** Much-Assembly-Required 是开源汇编游戏，Compile-IT 是小型编译器阶段游戏，Digital Logic Sim 是电路沙盒；没有一个做“玩家自己的语言 + 持久成长 + 结构化构造”。
6. **Lvora 的差异化必须落在“语言设计层”。** 不能只卖“从底层到编译器”，那部分 NandGame / Nand2Tetris 已经覆盖；Lvora 要卖的是“从汇编开始，发明属于你自己的语言，并让它成为可分享的作品”。

## 调研方法

- GitHub 仓库搜索：`nand2tetris`、`mhrd`、`Much-Assembly-Required`、`compiler game`、`language workbench`、`visual programming language design`、`assembly game` 等。
- 官方站点与商店页：NandGame、Turing Complete、Nand2Tetris、Build a Language、Nandsmith、NAND²、MHRD、Human Resource Machine、TIS-100、Shenzhen I/O、Silicon Zeroes。
- 玩家笔记/评测：NandGame 软件关卡的玩家笔记（GoCalf）、Hacker News 讨论、Steam 商店页。
- 局限：GitHub 搜索 API 有速率限制；部分商业游戏没有公开源码；star 数和评测数会随时间变化。

## 开源项目

| 项目 | 数据 | 它是什么 | 与 Lvora 的关系 |
| --- | --- | --- | --- |
| [Much-Assembly-Required](https://github.com/simon987/Much-Assembly-Required) | 963★，GPL-3.0，Java | 开源的 Web 汇编编程游戏：8086-like CPU + 网格世界，可多人游玩 | 可参考 Web 汇编游戏、编辑器和调试器；只做汇编解谜，不构造语言 |
| [Compile-IT](https://github.com/garvit-sharma147/Compile-IT) | 0★，MIT | 编译器设计网页游戏，8 个阶段从 tokenization 到 LL(1) 解析 | 很早期；可参考“把编译器阶段做成关卡”的教学方式，但目标是固定阶段，不是语言发明沙盒 |
| [nand2tetris/web-ide](https://github.com/nand2tetris/web-ide) | 246★，许可证未明确 | Nand2Tetris 官方网页 IDE，支持 HDL / Jack 等课程工具 | 可参考 Web IDE、工具链和课程产品的组织方式；不是游戏，语言固定 |
| [Digital Logic Sim](https://github.com/SebLague/Digital-Logic-Sim) | 4,761★，MIT | 逻辑电路沙盒 | 更底层，不涉及语言；可参考模拟器、画布和可视化交互 |
| [awesome-structure-editors](https://github.com/yairchu/awesome-structure-editors) | 471★，CC0 | 结构化/投影编辑器项目列表 | v1 结构化编辑器的选型参考，不是竞品 |
| NandGame 攻略/复刻 | `simsieg/nandgame-solutions` 64★、`timlg07/NandGame-Solutions` 51★、`speedydelete/nandgame` 6★ | 官方源码未找到；GitHub 上主要是攻略和克隆 | 竞品拆解素材；不能代表官方产品，也不能直接复用 |
| Nand2Tetris 课程仓库 | [woai3c/nand2tetris](https://github.com/woai3c/nand2tetris) 约 2,941★ | 中文课程作业/笔记仓库 | 说明 Nand2Tetris 的学习需求很大；不是产品 |

## 商业/课程类相邻产品

| 产品 | 类型 | 它做到哪 | 与 Lvora 的关系 |
| --- | --- | --- | --- |
| [NandGame](https://nandgame.com/) | 免费浏览器游戏 | NAND → CPU → 汇编 → 函数调用 → 编译器关卡（Tokenize / Grammar / Code generation） | **最接近的竞品**；但线性关卡、固定目标，玩家是在实现既定编译器，不是设计自己的语言 |
| [Turing Complete](https://store.steampowered.com/app/1444480/Turing_Complete/) | Steam 商业游戏 | NAND → CPU/汇编，可设计自己的指令集；70+ 关卡、50+ 小时；英文评测约 94% 好评 | 证明“硬核编程游戏”有市场；重心停在汇编/ISA 层，Lvora 应从这里往上做语言层 |
| [Nand2Tetris](https://www.nand2tetris.org/) | 课程/教材 | NAND → Hack → Jack 编译器 → OS；有官方 Web IDE | 固定语言、课程不是游戏；证明“亲手造语言”的教学价值 |
| [Build a Language](https://selflearn.uk/software/language-engineering/) | 交互课程 | 从 tokenizer → parser → evaluator → compiler，固定语言 Sprout；后期扩展到类型、优化、工具链 | 自上而下的编译器课程，不是从汇编往上的语言发明游戏；可参考“每步都可见”的教学设计 |
| [Nandsmith](https://nandsmith.com/) | 免费浏览器游戏 | NAND → CPU，自己的指令集/汇编器/程序；沙盒、每日挑战、玩家关卡、合作模式 | 邻近赛道；仍以“造计算机/写汇编”为主，不做高级语言层 |
| [NAND²](https://anywaymachines.com/games/nand2/) | 即将发布的 Steam 游戏（2027） | NAND → 16-bit 流水线 CPU，300 个谜题，关卡编辑器 + 创意工坊 | 邻近赛道的未来竞品；同样停在 CPU/汇编 |
| [MHRD](https://store.steampowered.com/app/576030/MHRD/) | Steam 商业游戏 | 用硬件描述语言设计电路，逐步搭出 CPU | 更偏硬件/HDL；不解构高级语言 |
| [Human Resource Machine](https://store.steampowered.com/app/375820/Human_Resource_Machine/) / [TIS-100](https://store.steampowered.com/app/370360/TIS-100/) / [Shenzhen I/O](https://store.steampowered.com/app/504210/SHENZHEN_IO/) / Silicon Zeroes | Steam 商业游戏 | 汇编解谜、电路/电子设计、CPU 解谜 | 证明汇编/底层编程可以做成好玩的游戏；但都不做“语言构造” |

## 逐个分析

### NandGame：最接近，但它是“固定编译器关卡”

- 从 NAND 门开始，逐层搭出逻辑门、ALU、寄存器、CPU、汇编、栈、函数调用，后期进入编译器。
- 据玩家笔记，软件关卡包含 Tokenize、Grammar、Code generation 等编译器阶段；这已经覆盖了 Lvora 路线图的一部分。
- 它的强点是**关卡节奏**：每个关卡只引入一个概念，完成后的部件会成为下一关的工具。
- 它的弱点是**目标和语言固定**：玩家在完成既定任务，而不是决定“我的语言里应该有什么抽象、类型和语义”。
- 它也有 macro、stack、function calls；因此 Lvora 的“宏/函数”关卡本身不构成差异化，必须把 **Your Language 面板/构造卡**放在前面。
- 对 Lvora 的启示：学习它的关卡节奏和“部件复用”，但不要重复它的“固定编译器课程”。

### Turing Complete：市场验证，但停在汇编/ISA

- 从 NAND 到 CPU/汇编，允许玩家设计自己的指令集和汇编语言；内容量大、沙盒自由度高。
- Steam 英文评测约 94% 好评（约 3,130 条），Early Access 页面标注 70+ 关卡、50+ 小时；说明“硬核底层编程游戏”有稳定受众。
- 它的强点是**自由度和内容深度**：玩家真的能造出自己能用的计算机。
- 它的弱点是**没有高级语言层**：玩家设计的是 ISA/汇编，不是类型、表达式、控制结构、函数和语言语义。
- 对 Lvora 的启示：不要和它比 CPU 模拟和内容量；从汇编往上做“语言设计”，并接受更小的内容规模、更高的设计密度。

### Nand2Tetris：课程标杆，但语言固定

- 从 NAND 到 Hack 计算机，再到 Jack 编译器和 OS；有成熟的课程、教材和 Web IDE。
- 它的强点是**教学完整性**：学生真的会走完“硬件 → 汇编 → 编译器 → OS”的路径。
- 它的弱点是**固定语言、固定项目**：Jack 是给定的，学生实现编译器，而不是发明语言；它也不是游戏。
- 对 Lvora 的启示：借用它的概念顺序（硬件 → 汇编 → 编译器），但把“实现固定编译器”换成“设计自己的语言”，并用游戏化降低门槛。

### Build a Language：编译器教学的交互化

- 固定语言 Sprout，从 tokenizer、parser、evaluator 到 compiler 和 VM，一步一步展示每个阶段。
- 它的强点是**每一步都可见**：改一个程序，token、语法树、字节码和结果都会变化。
- 它的弱点是**自上而下、固定语言**：从文本开始，不是从汇编/机器语义开始；也不是以“发明语言”为核心的游戏。
- 对 Lvora 的启示：学习它的“阶段可见”UI，但 Lvora 的起点应更低（汇编），终点应更个人化（玩家自己的语言）。

### Much-Assembly-Required：开源汇编游戏的参考

- 963★，GPL-3.0，Java；Web 汇编游戏，8086-like CPU + 网格世界，可多人游玩。
- 它的强点是**开源、可运行、有真实玩家**：可以研究它怎么做汇编编辑器、执行循环、世界交互和多人。
- 它的弱点是**只做汇编**：没有宏、类型、表达式、控制结构、函数等语言构造层。
- 许可证提醒：GPL-3.0；如果参考代码，注意衍生作品的许可证影响。

### Compile-IT：把编译器阶段做成关卡

- 0★，MIT；网页游戏，8 个阶段从 tokenization 到 LL(1) 解析。
- 它的强点是**关卡化**：把编译器理论拆成可操作的小挑战。
- 它的弱点是**固定阶段、规模很小**：不是语言设计沙盒，也没有“玩家的语言”这个概念。
- 对 Lvora 的启示：可以借鉴“每个阶段一个关卡”的节奏，但 Lvora 的关卡目标应是“发明抽象”，不是“实现某个算法”。

### Nandsmith / NAND²：邻近赛道的未来竞品

- Nandsmith：免费浏览器游戏，NAND → CPU，自己的指令集、汇编器、程序；有沙盒、每日挑战、玩家关卡、合作模式。
- NAND²：计划 2027 年发布，NAND → 16-bit 流水线 CPU，300 个谜题，关卡编辑器 + 创意工坊。
- 两者都在“造计算机/写汇编”赛道，不做高级语言层。
- 对 Lvora 的启示：不要在 NAND/CPU 上重复投入；这个赛道的产品会越来越多，差异化必须来自“语言设计”。

### MHRD / Human Resource Machine / TIS-100 / Shenzhen I/O

- 这些产品证明：汇编、HDL、电路、底层编程都可以做成有商业价值的解谜游戏。
- 它们的共同点是**解谜目标明确、语言/硬件给定**；玩家优化的是程序或电路，不是语言本身。
- 对 Lvora 的启示：游戏化不是问题，“底层”也不是问题；真正稀缺的是“让玩家设计语言”这一层。

## 功能矩阵

| 产品 | 起点 | 终点 | 玩家设计语言？ | 语言持久成长？ | 游戏化？ | 开源？ |
| --- | --- | --- | --- | --- | --- | --- |
| NandGame | NAND | 编译器 | 否，固定关卡目标 | 否 | 是，线性关卡 | 未找到官方源码 |
| Turing Complete | NAND | CPU/汇编/自定义 ISA | 部分，可设计 ISA/汇编 | 部分，自己的计算机 | 是，沙盒+关卡 | 否 |
| Nand2Tetris | NAND | Jack 编译器/OS | 否，固定 Jack | 否 | 否，课程 | 工具部分开源 |
| Build a Language | 文本 | 编译器/VM | 否，固定 Sprout | 否 | 部分，交互课程 | 未找到 |
| Much-Assembly-Required | 汇编 | 汇编程序 | 否 | 否 | 是，多人游戏 | 是，GPL-3.0 |
| Compile-IT | 编译器阶段 | LL(1) 解析 | 否 | 否 | 是，网页关卡 | 是，MIT |
| **Lvora** | **汇编** | **玩家自己的微型语言** | **是** | **是** | **是，关卡+沙盒** | **计划 MIT** |

## Lvora 的差异化定位

可以用这几句话来检验定位：

- **“NandGame 让你实现一个编译器；Lvora 让你发明自己的语言。”**
- **“Turing Complete 结束在汇编；Lvora 从那里开始。”**
- **“Nand2Tetris 是课程；Lvora 是游戏。”**
- **“你设计语言，工具写编译器。”**
- **“你的语言就是存档。”**

关卡级的差异化检查见 [level-design.md](level-design.md)。

具体策略：

1. **从汇编开始，不从 NAND 开始。** 避开 NandGame/Turing Complete 的硬件腹地，也避免把项目变成 CPU 模拟器。
2. **玩家设计语言，不做固定编译器。** 玩家决定有哪些抽象、类型、控制结构和例程；工具保证这些构造能展开、能运行。
3. **语言跨关卡持续成长。** 每个关卡往玩家的语言里加一个构造，旧关卡可以用新语言重玩。
4. **结构化编辑器 + 工具保证编译。** 不在 v1 做任意文本语法；先让玩家用“构造动词”设计抽象。
5. **成本与效率作为游戏深度。** 指令数、周期、寄存器压力、内联 vs 调用，让抽象成为真正的设计选择。
6. **目标用户是硬核编程游戏玩家/学生，不是 DSL 工程师。** 专业语言工作台是另一个产品。

## 风险与观察名单

- **NandGame 的覆盖风险**：它已经做到编译器关卡。如果它未来加入“自由设计语言/沙盒”，会直接侵蚀 Lvora 的差异化。需要持续关注它的更新。
- **表面雷同风险**：机器码序章、机器人网格、汇编关卡容易被拿来和 NandGame / Human Resource Machine / Much-Assembly-Required 比较。必须把 Your Language 面板和展开动画做成第一眼主角。
- **术语雷同风险**：NandGame 也用 macro；游戏内不要把核心构造叫“宏”，用“词/构造/例程”，技术文档里再注明实现是 macro。
- **Turing Complete 的内容壁垒**：70+ 关卡、50+ 小时、成熟沙盒。Lvora 不要在内容量上硬拼，要在“语言设计密度”上取胜。
- **编译器课程的商品化**：Nand2Tetris、Build a Language、Compile-IT 已经把“学编译器阶段”做得很清楚。Lvora 如果只做“编译器课程”，会被直接比较且缺乏优势。
- **开放式语言发明的验证难题**：玩家语言千奇百怪，不能用语法匹配来判定。必须用结构化编辑器 + 行为测试 + 能力徽章。
- **“抽象像官僚”的体验风险**：如果封装只是多一步操作，玩家会觉得麻烦。每个抽象都必须由关卡动机驱动，并带来可见的新能力。
- **许可证风险**：Much-Assembly-Required 是 GPL-3.0；Digital Logic Sim 是 MIT；nand2tetris/web-ide 许可证未明确。参考代码前要确认许可证。

## 下一步行动

1. **玩 NandGame 的 software/compiler 关卡**，记录每一关的任务、玩家自由度和编译器阶段；判断哪些设计可以借鉴、哪些必须避开。
2. **玩 Turing Complete 后期**，重点体验“设计自己的 ISA/汇编”的 UX；记录它如何让玩家感到“这是我造的机器”。
3. **走一遍 Build a Language**，记录它如何把 tokenizer → parser → evaluator → compiler 的每一步可视化。
4. **写一页 Lvora 的竞品拆解**：他们做了什么 / 我们不做什么 / 我们不同的地方，作为后续设计和营销的基准。
5. **做 4–8 周垂直切片**：玩具 VM + 汇编器 + 结构化编辑器 + 展开视图 + 5 关 + 沙盒，找 5–10 个目标玩家测试。
6. **观察 Nandsmith / NAND²**：它们代表“造计算机”赛道的未来竞争；如果它们开始加语言层，需要重新评估差异化。

## 来源

- NandGame: https://nandgame.com/
- NandGame 软件关卡笔记（GoCalf）: https://gocalf.com/notes/the-nand-game-software-levels/
- Turing Complete Steam 页: https://store.steampowered.com/app/1444480/Turing_Complete/
- Nand2Tetris: https://www.nand2tetris.org/
- Build a Language: https://selflearn.uk/software/language-engineering/
- Nandsmith: https://nandsmith.com/
- NAND²: https://anywaymachines.com/games/nand2/
- MHRD: https://store.steampowered.com/app/576030/MHRD/
- Human Resource Machine: https://store.steampowered.com/app/375820/Human_Resource_Machine/
- TIS-100: https://store.steampowered.com/app/370360/TIS-100/
- Shenzhen I/O: https://store.steampowered.com/app/504210/SHENZHEN_IO/
- Much-Assembly-Required: https://github.com/simon987/Much-Assembly-Required
- Compile-IT: https://github.com/garvit-sharma147/Compile-IT
- nand2tetris/web-ide: https://github.com/nand2tetris/web-ide
- Digital Logic Sim: https://github.com/SebLague/Digital-Logic-Sim
- awesome-structure-editors: https://github.com/yairchu/awesome-structure-editors
- NandGame 攻略/复刻: https://github.com/simsieg/nandgame-solutions / https://github.com/timlg07/NandGame-Solutions / https://github.com/speedydelete/nandgame
- Nand2Tetris 中文课程仓库: https://github.com/woai3c/nand2tetris
