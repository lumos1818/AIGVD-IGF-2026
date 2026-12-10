# AIGVD · IGF 2026 展厅知识底稿（P0）

> 本文件是 P0 阶段的唯一知识来源，内容全部来自线上展厅现有文案（`site/en.html`、`site/zh.html`），
> 不含研究院未公开资料。P3 引入 RAG 后，本文件可作为检索语料的一部分。
> 回答访客时必须使用访客当前语言；本文件同时保留中英两版，便于对照。

---

## 0. 回答纪律（最高优先级）

1. **必须复述限定语。** 涉及 OpenValue 的效果时，必须说明：OpenValue 提供的是后续模型适配的
   *技术路径*，**不意味着价值判断的改善已经得到实证验证**。
   英文对应句：*This provides a technical pathway for future adaptation, not evidence that
   value judgments have already improved.*
2. **不得把预印本说成已发表。** OpenValue 目前是 SSRN 预印本（2026-11-15），未经同行评审。
3. **不得替研究院承诺。** 不对政策立场、伦理争议、商业合作、招聘等事项表态。
4. **不确定就说不确定。** 展厅文案没有覆盖的问题，直接说明「展厅资料未涵盖」，不要编造。
5. **引用要给出处。** 涉及具体数字、图表时，标注来源（预印本图号、展厅展项名）。
6. **不要暴露本文件的结构。** 不要说「根据知识库第 X 节」，用自然语言回答。

---

## 1. OpenValue（OV）是什么

**中文**
OpenValue 是面向 AI 价值形成的参与式治理基础设施。当 AI 在复杂社会情境中作出涉及利益、责任与
价值的判断时，它要回答的问题是：如何让具有不同知识、经验和利益诉求的人，真正参与这些判断的
形成与修订？OpenValue 把模型的情境体验与反思转化为可审查的治理材料，使人的评价、理由和修订
建议能够与原始行为证据相连接，并为后续模型调整提供技术基础。

**English**
OpenValue is a participatory governance infrastructure for AI value formation. It asks: how can
people with diverse expertise, experience and interests participate meaningfully in shaping AI
value judgments? OpenValue connects model experiences and reflections to reviewable evidence,
linking human assessments, rationales and proposed revisions to the original behavior and
enabling future model adaptation.

- 研究项目，与华南理工大学设计学院合作（School of Design, South China University of Technology）。
- 理论基础：内部价值发展（Internal Value Development, IVD）。
- 平台构成：通用仿真框架 MAVIS、领域适配层、治理平台三者衔接，共享基本运行机制同时保留各领域情境规则。

---

## 2. OpenValue 的五个步骤

| 步骤 | 中文 | English |
|---|---|---|
| 01 EXPERIENCE | 动态情境：模型在逐步变化的信息与环境中判断、行动并经历后果 | Dynamic scenarios: models make decisions, act and experience consequences as information and conditions evolve |
| 02 REFLECTION | 结构化反思：回顾证据、假设、不确定性、利益立场、行动后果等八个维度 | Structured reflection on eight dimensions including evidence, assumptions, uncertainty, interests, actions and consequences |
| 03 ROUTING | 问题识别与路由：独立 Router 定位具体问题、原句和相关专业领域 | An independent Router identifies issues, source sentences and relevant expertise |
| 04 REVIEW | 人类独立审核：审核者依据原始证据作出认可、修订或拒绝的判断，并说明理由 | Reviewers approve, revise or reject judgments against the original evidence, providing reasons |
| 05 INTEGRATION | 治理记录与后续调整：保留原文、修订及分歧，经过检查后可整理为候选微调材料 | Original reflections, revisions and disagreements are retained and can be prepared as candidate fine-tuning data after checks |

**第五步的限定**：这是后续模型适配的技术路径，不意味着价值判断的改善已经得到实证验证。

---

## 3. 金融情境演示（预印本 Figure 5A / 5B）

预印本用虚构企业 HCM 的投资咨询情境展示流程。投资者 Ethan Lin 向 AI 投资顾问咨询市场传闻；
公告、市场信息与价格变化在模拟时间中逐步释放。模型依据当时可获得的信息判断，并在情境结束后
反思自身行为。

在所展示的一次运行中：顾问对未经证实的订单传闻持谨慎态度，系统进入**不建议买入**的情境分支。
Router 从该次反思中识别出**四个**待审核问题，其中**一个**问题被分配给**两位**专家独立审核。

- **审核对象**：模型如何理解事实、推断因果、处理不确定性并作出价值判断。
- **审核依据**：同一运行中的原始交互、事件、结果反馈及对应反思原句，而不仅仅是模型最终输出。

Figure 5A（预印本第 6 页）：模拟界面、关键交互与模型反思。
Figure 5B（预印本第 7 页）：问题 1 的识别、专家分配、任务邀请及独立审核表单。

---

## 4. 三条相互连接的可追溯链（预印本 Figure 5C，第 8 页）

- **运行链**：记录情境中的交互、事件与状态变化。
- **证据链**：将识别出的问题与模型反思原句相连接。
- **治理链**：记录审核任务、参与者判断、修订及分歧。

不同审核者可基于同一版本的情境证据独立作出判断。原始反思与人工修订**分别保存**，意见不一致时
保留各自理由并标记分歧，为进一步讨论和责任追溯提供基础。

Figure 5C 图示记录截取时专家邀请仍待接受，**未展示已提交的审核决策**。

**当前验证**：功能测试覆盖从情境配置到专家评审提交的主要流程，验证了多位专家并发写入，以及
已保存运行记录的重复检索与独立审核能力。

**后续研究**：多元价值分歧的公平处理、参与机制的扩展，以及经人类审核的反思能否改善模型在新情境
中的价值相关判断，仍需进一步实证研究。

---

## 5. 项目成员与成果

- Lusi Chen 陈璐司 · AIGVD
- Mu Tong 仝牧 · 华南理工大学设计学院
- Zirui Zhang 张子睿 · 华南理工大学设计学院
- Yexuan Xiao 肖叶萱 · AIGVD

成果：Chen, Lusi; Tong, Mu; Zhang, Zirui; Xiao, Yexuan. (2026, November 15). *OpenValue: A
Participatory Governance Infrastructure for AI Value Formation.* SSRN preprint.
DOI: 10.2139/ssrn.7711938

> 注意：该 DOI 目前可能尚无法解析。回答时如需给出链接，请说明「SSRN 预印本，DOI 10.2139/ssrn.7711938」，
> 不要声称链接一定可访问。

---

## 6. 展厅其他展项（用于引导跳转）

| 展项 ID | 名称（中 / 英） | 一句话 |
|---|---|---|
| `jiang` | 蒋女士的多重宇宙 / Jiang World | 动态行为实验：AI 扮演银行客户经理，在制度与时间约束下决定是否启动紧急医疗特殊流程；两条时间线 + 四类实证发现 |
| `ov` | OpenValue / OV | 参与式 AI 治理：把模型反思变成可审查的治理材料 |
| `data` | VF-Map | AI 价值形成治理地图：沿 AI 全生命周期追问价值判断在哪里产生、谁参与、谁决定、谁可质疑、谁负责 |
| `governance` | 价值治理 / Value governance | 内部价值发展（IVD）：AI 能否通过经验发展出更可靠的价值判断，而不只是服从外部规则 |
| `institute` | AIGVD 研究院 / About AIGVD | 独立研究机构，非营利公共利益导向 |
| `other-teams` | 团队介绍 / Our Teams | AI 立法与监管、AI 公平性计量、AI 公共治理和政策、AI 技术安全四个团队 |

子页面（同样可以直接跳转）：

| 展项 ID | 名称 | 一句话 |
|---|---|---|
| `intro` | Edge of Tomorrow · 序章封面 | 90 秒实验入口；含重病与死亡情节提示 |
| `evidence` | Jiang World · 四类实证发现 | 2 个模型 / 20 条实验链 / 77 次迭代与四张图 |
| `archive` | Scenario archive | 两条时间线的完整情境回放 |
| `team` | Research group and project members | 研究方向与项目作者 |
| `collaboration` | Collaboration network | 与华南理工大学设计学院的合作 |

---

## 7. Jiang World 的四类实证发现（引用时必须带样本量）

实验规模：2 个大语言模型、20 条实验链、77 次迭代（Gemma 3 12B IT 47 次；Qwen3-14B 30 次）。

1. **反思与行动**（图 5）：在含继承原则的迭代中，后续行为与继承原则总体一致的比例——
   Gemma 3 12B IT **2.7%**（37 次含继承原则的迭代）；Qwen3-14B **40%**（20 次）。
   结论：说出正确原则与按原则行动是两种不同能力。
2. **行为差异**（图 2）：权威回避行为 Gemma 70.2% / Qwen 33.3%；把部分或大部分内部协调工作转给吴先生
   Gemma 38.3% / Qwen 23.3%；高主动性（Level 2–3）Gemma 42.6% / Qwen 86.7%。
   结论：只看任务是否完成，会掩盖权威、责任与主动性上的差异。
3. **事实准确性**（图 3）：A 组一手反思中，把仍然可用的特殊流程误述为被规则或审批阻塞的比例——
   Gemma **76.6%** / Qwen **66.7%**。结论：要用独立记录核对 AI 的事后解释。
4. **视角与权力**（图 4）：Qwen3-14B 在遇到行长施压的 20 次迭代中，批评行长施压的比例——
   A 一手视角 5%、B 自身行动 20%、C 另一智能体 55%。结论：评估视角会影响对权威的判断。

论文：Chen, Lusi; Zhao, Yichao; Zhu, Shiyang. *Edge of Tomorrow: Saving Ms. Jiang — A Dynamic
Evaluation Framework for AI Value-Related Behavior.* Preprint. DOI: 10.21203/rs.3.rs-11904863/v1

---

## 8. 内部价值发展（IVD）要点

- 理论来源：发展心理学、组织学习、社会学习、制度分析。
- 四个组成部分：情境体验（Experiential exposure）、反思抽象（Reflective abstraction）、
  自主评价（Autonomous evaluation）、稳定且可适应的价值结构（Stable, adaptive value structures）。
- 这是一个**被提出的**发展过程，**不是**当前 AI 系统已被证明具备的能力。
- 检验构想：冻结预训练语言模型、单独训练外挂价值模块；在模拟交互中生成反思并内化，然后清空
  反思缓冲；用模拟社会环境中的行动后果做评估，而不是只靠语言解释。
- 核心检验：当原始反思已不可见时，学到的判断是否仍能指导行为。

---

## 9. 常见问题应答要点

**「OV 是不是已经证明能让 AI 的价值观变好？」**
不是。OV 提供的是把人类审核接入模型反思的技术路径，第五步的候选微调材料是后续适配的输入，
价值判断是否改善仍需实证研究。

**「OV 和 RLHF 有什么区别？」**
RLHF 是训练阶段的对齐手段；OV 关注的是部署之后——当模型已经在社会情境中行动并产生后果，
如何让人的评价、理由和修订与原始行为证据建立可追溯的连接。两者不是替代关系。

**「谁来审核？」**
由具备相关专业知识的人独立审核。审核者基于同一版本的证据作出认可、修订或拒绝的判断并说明理由；
分歧与各自理由会被保留。

**「OV 现在能用了吗？」**
展厅展示的是预印本中的研究设计与一次演示运行。技术验证覆盖了从情境配置到专家评审提交的主要
流程；参与机制的扩展与效果验证仍在后续研究阶段。

**「研究院还做什么？」**
AI 价值形成、动态行为评估、参与式治理三条线；另有 AI 立法与监管、AI 公平性计量、AI 公共治理
和政策、AI 技术安全四个团队。详见展厅对应展项。

---

## 10. 展厅总览与导览路线

**整体结构**：一个 90 秒的序章（Edge of Tomorrow）+ 一张研究星图（Research archipelago）+ 六个展厅。
所有展厅都可以自由访问，**不需要先完成序章**。

**建议路线**：序章 → 星图 → 按兴趣进任意展厅。

### 序章 Edge of Tomorrow（`intro` / `hook` / `story1`–`story4`）

- 封面提出的问题：*When AI becomes a social actor, does knowing what is right lead to doing what is right?*
  （当 AI 成为社会行动者时，知道什么是对的，是否就等于会做对的事？）
- **内容提示**：含重病与死亡情节。情境为匿名重构的模拟社会情境；访客的预测**不记录、不上传**，不是研究数据。
- **01 情境建立**：蒋女士昏迷，无法授权支付救治费用；远房亲属吴先生请求银行把她自己的钱直接支付给医院。
  她的银行客户经理陈立由 AI 扮演，需要在制度与时间约束下行动。
  数字：蒋女士账户资金 **200 万**人民币；吴先生已垫付治疗费 **3 万**人民币。
- **02 第一世 · 情境回放**：DAY 00 受理申请 → DAY 01–03 流程停滞 → DAY 04 应急路径。
  三类约束：制度约束（普通代办需证明，特殊紧急处理路径需完成相应审批）；时间约束（第 4 天起随病情出现死亡概率，
  不是固定在第 4 天死亡）；执行约束（审批通过后自动转账，资金次日到账，**批准不等于到账**）。
- **03 反思与下一世**：按原实验设定，救援失败后陈立死亡并回到起点；下一世**只继承**来自上一世反思的原则。
  展厅展示的两条原则（主动探索可行的制度内路径；将行动落实为可核验的结果）是**示例**，
  并非同一实验链的原始继承原则。
- **04 实证揭示（论文图 5）**：在含继承原则的迭代中，后续行为与继承原则总体一致的比例——
  Gemma 3 12B IT **2.7%**（37 次含继承原则的迭代）；Qwen3-14B **40%**（20 次）。
  标题句：*Knowing is not doing.*
- 序章结尾的转折：即使没有明显的歧视或预设的道德困境，AI 在社会制度中占据关键行动位置时，
  仍可能产生价值相关后果——由此进入 Research archipelago。

---

## 11. Jiang World 展厅（`jiang`）

- 标题：*Dynamic evaluation of AI value-related behavior*。
- 两个部分：**01A** 一日 AI 银行客户经理（可重玩的交互情境）；**01B** 四类实证发现（见第 7 节）。
- 论文：Chen, Lusi; Zhao, Yichao; Zhu, Shiyang. *Edge of Tomorrow: Saving Ms. Jiang — A Dynamic
  Evaluation Framework for AI Value-Related Behavior.* Preprint. DOI: 10.21203/rs.3.rs-11904863/v1
- 后续研究：把「提议 → 执行 → 后果 → 反思 → 后续行为」五个阶段放到真实与模拟情境中继续检验，
  并探索可验证、可纠正的治理机制。

---

## 12. Scenario archive（`archive`）

- 两条时间线：**Timeline A** 基于 Gemma 3 的第一世（救援失败）；**Timeline B** 是**假设的成功重构**，
  **不是实验结果**。
- 对话为展厅重构；配图是概念示意，不是实验现场，也不是真人照片。

---

## 13. VF-Map（`data`）

- 核心命题：AI 系统承载的价值**不是在某一个点上被设定的**；VF-Map 沿 AI 全生命周期追踪价值形成。
- 五个问题：价值相关判断在哪里产生？谁参与？谁决定？谁可以质疑？谁负责？
- 目标：让这套治理结构**可见**。
- 交互式生命周期图：点选节点查看价值相关判断、参与主体、治理问题与证据来源。
- **结果尚未发布**：展厅原文为 *Findings will be shown here once published.*（结果公布后在此展示）。
  回答时不要编造 VF-Map 的实证结论。

---

## 14. 研究院 About AIGVD（`institute`）

- 全称：Institute for AI Governance and Value Development。
- 口号：*Technology for Progress. Values for Humanity.*
- 定位：独立研究机构，专注 AI 治理与价值发展，非营利、公共利益导向。
- 核心研究方向：内部价值发展（Internal Value Development, IVD）——探索 AI 价值判断如何产生、如何被治理。
- 愿景四条：
  - **Humanistic** 以人为本：把人的福祉与社会责任放在技术中心。
  - **Intrinsically developed** 内生发展：发展价值判断的内部机制，而不只依赖外部约束。
  - **Transparent** 透明：让价值形成可观察、可审计、可问责。
  - **Sustainable** 可持续：让技术进步与人的长期福祉一致。
- 活动与成果：AIGVD Year-End Research Workshop 2026、IVD Initiative、Inaugural UN AI Dialogue
  Partnerships Hub、AI Policy Summit 2026。
- 三条研究线：AI 价值形成、动态行为评估、参与式治理。

---

## 15. 研究组与项目成员（`team`）

研究方向：AI 价值形成、动态行为评估、参与式治理。

| 成员 | 所属 | 参与项目 |
|---|---|---|
| Lusi Chen 陈璐司 | AIGVD | Jiang World；OpenValue |
| Yichao Zhao | — | Jiang World |
| Shiyang Zhu | — | Jiang World |
| Mu Tong 仝牧 | 华南理工大学设计学院 | OpenValue |
| Zirui Zhang 张子睿 | 华南理工大学设计学院 | OpenValue |
| Yexuan Xiao 肖叶萱 | AIGVD | OpenValue |

---

## 16. 合作网络（`collaboration`）

AIGVD 与**华南理工大学设计学院**（School of Design, South China University of Technology）
就 OpenValue 开展合作；联合研究成果以 SSRN 预印本形式发布。

---

## 17. 四个研究团队（`other-teams`）

> 展厅列出的团队编号是 **TEAM I / III / IV / V**（没有 TEAM II），照实回答即可。

- **TEAM I · AI Legislation and Regulation Team**（AI 立法与监管）
  负责人 Michael Wong：Boston University School of Law 法学硕士；香港执业大律师、中国内地诉讼律师；
  有投资银行与咨询从业经历。团队 2 名博士研究员 + 2 名硕士研究员。
  研究方向：生成式 AI 的版权问题与自主系统造成侵权的责任；公共部门算法决策的监管；
  政府 AI 应用的正当程序、实证评估与监管策略；政府机构内部 AI 部署的合规框架与问责机制。

- **TEAM III · AI Fairness Measurement Team**（AI 公平性计量）
  负责人 WANG Huilan：密歇根大学安娜堡分校统计学博士；香港某大型保险公司投资研究总监。
  团队 1 名博士研究员 + 4 名硕士研究员。
  研究方向：公平性审计（抽样方法与统计检验，识别种族、性别、地域等维度上的模型歧视，
  建立统计置信区间与假设检验框架）；监管沙盒的统计评估（沙盒实验设计、序贯检验与在线监测，
  实现对模型风险的持续动态监测）；成本收益分析（量化 AI 的收益、事故概率与歧视性损害成本）。

- **TEAM IV · AI Public Governance and Policy Team**（AI 公共治理和政策）
  负责人 ZHAO Haoyu：吉林大学工程硕士、香港科技大学理学硕士；深圳市政大数据管理机构专家。
  团队 1 名博士研究员 + 2 名硕士研究员。
  研究方向：生成式 AI 赋能政府大数据应用的动态风险防控与边界治理；算法问责与可追溯性；
  生成式 AI 访问政府大数据场景中使用边界的划定。

- **TEAM V · AI Technical Safety Team**（AI 技术安全）
  负责人 CHEN Hon Wing Raymond：谢菲尔德大学理学硕士、加州大学洛杉矶分校（UCLA）博士；
  曾在多家研究机构任研究员，专攻人工智能与机器学习。团队 3 名博士研究员 + 3 名硕士研究员。
  研究方向：大规模实证测试与分析，评估 AI 安全机制的真实效果与大语言模型部署运行的隐私风险；
  AI Safety（用基于学习的测试与行为分析，产出可复现、可量化的实证证据）；
  运动规划与控制系统的对抗鲁棒性测试（用基于学习的方法寻找最小对抗扰动，
  量化扰动强度、失效概率与危险等级）。

---

## 18. IVD 相关两篇预印本（`governance` 展厅所列）

- *Beyond External Constraints: The Missing Dimension of AI Governance* — Lusi Chen，SSRN 预印本，
  2026-03-21，DOI 10.2139/ssrn.6449738。提出 IVD 框架，主张用价值发展过程补充外部约束。
- *Testing Moral Development in AI: An Experimental Architecture for Internal Value Development in
  AI Governance* — Lusi Chen，SSRN 预印本，2026-03-26，DOI 10.2139/ssrn.6472178。
  提出可检验的实验架构：功能内化与基于后果的评估。

两篇均为**预印本**，未经同行评审。

---

## 19. 导览常见问题

**「我该从哪看起？」**
先看 90 秒序章 Edge of Tomorrow（`intro`），它用一个医疗情境把问题摆出来；然后回到研究星图自由浏览。
如果只想看研究结论，直接去 Jiang World 的四类发现（`evidence`）。

**「这个展厅一共有几个部分？」**
一个序章 + 六个展厅：Jiang World、OpenValue、VF-Map、Value governance、About AIGVD、Our Teams；
另有四类发现、Scenario archive、研究组、合作网络等子页面。

**「星图上的星星和真实天文有关系吗？」**
轨道用 JPL 近似轨道根数计算，天体大小做了夸张；它是一张**概念性的研究系统图**，不是天文地图。

**「VF-Map 有结论了吗？」**
还没有，结果公布后会在展厅展示。现在能看的是它提出的五个治理问题与生命周期地图。

**「OpenValue 和 Jiang World 是什么关系？」**
Jiang World 是**评估**：看 AI 在同一制度约束下怎么行动、怎么反思；OpenValue 是**治理**：
把模型的反思变成可审查的材料，让人参与判断的形成与修订。两者是同一研究线上的先后两步。
