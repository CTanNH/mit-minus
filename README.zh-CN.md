# MIT minus — 面向任意公司的 `MITNC-1.0`（元素周期表许可证生成器）

[![在线生成器](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/)
[![示例: MIT minus AGMO](https://img.shields.io/badge/MIT%20minus-AGMO-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![全局禁 AI: MIT minus AI](https://img.shields.io/badge/MIT%20minus-AI-141413?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?noai=1)
[![工具协议: 纯 MIT](https://img.shields.io/badge/Tool%20License-Pure%20MIT-147a42?style=flat-square&labelColor=141413)](./LICENSE)

[English](./README.md) · **简体中文** · [Français](./README.fr.md)

[![MIT minus — 许可证排除元素周期表](./assets/preview.png)](https://ctannh.github.io/mit-minus/)

**将 [`MITNC-1.0`](https://github.com/the-shop/mitnc) 泛化至任意公司与 9 种基础协议（`MIT`、`Apache-2.0` → `Permissive-P`、`BSD-3`、`BSD-2`、`ISC`、`Unlicense`、`MPL-2.0`、`Net-Copyleft` → `Affero-Derived`、`CC-BY-4.0`），支持单公司折叠下拉权限勾选、全局禁 AI 训练以及一键部署与自动同步。**

*(说明：为保证法律条款一致性及 SPDX 生态兼容，工具生成的 `LICENSE` 正文本身始终保持英文。)*

`mit-minus` 将 **40 家主要 AI 实验室、云厂商、芯片巨头、数据爬虫与内容平台** 排布成一张二维**许可证排除元素周期表**：

- **列（`I`–`X`）** 按业务类型严格分族（`AI·US`、`AI·OPEN`、`CN·MEGA`、`CN·CLOUD`、`AI·DATA`、`B2B·SaaS`、`IP·GOV`、`SILICON`、`CLOUD`、`CONSUMER`），底部单列一行 `31–40` 收录开发工具、新兴 AI 与媒体平台。
- **行（`P1`–`P4`）** 按估值与体量从上到下排序（右下角显示类似原子量的体量标注，如 `3.5T`、`300B`、`62B`）。
- **化学元素符号 + 自动前置倍乘化学式（`3AO`、`2A`）：** 单个首字母命中时保留唯一无冲突的 1–2 字符元素符号（`O` OpenAI、`A` Anthropic、`Ap` Apple、`Am` Amazon、`G` Google、`M` Microsoft → **`MIT minus AGMO`** / `LicenseRef-MIT-minus-A-G-M-O`）。只要有 2 家及以上选中公司首字母相同，立刻折叠成不带角标的前置倍乘化学式（如 Anthropic + Alibaba + Apple + OpenAI → **`MIT minus 3AO`**，全选 40 家 → **`MIT minus 6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ`**），并在 SPDX 标识末尾附带确定性 4 位十六进制防冲突指纹，绝不使用具有误导性的 `ALL` 缩写。

**[打开交互式周期表生成器 → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## 核心功能

- **全局禁 AI 训练（`No AI (Any)` / `--no-ai`）：** 不论背后是谁、商业还是开源权重项目，一刀切禁止任何主体将作品用于 AI/ML 模型训练、候选/中间训练语料库、抓取与蒸馏（`MIT minus AI` / `LicenseRef-MIT-minus-AI`），同时明确保护正常人类软件开发、编译运行、代码搜索与非 AI 商业应用。既可独立使用，也可叠加指定公司黑名单（`MIT minus AI + AGMO`）。
- **9 种基础协议（商标合规 + 独立网络 Copyleft）：** 默认打开是零排除的纯 OSI `MIT`。支持 **MIT**、**Apache-2.0**（排除实体时按 ASF 商标指引自动更名为 **`Permissive-P`**，附带完整专利授权、诉讼反制与 `NOTICE` 保留条款）、**BSD-3**、**BSD-2**、**ISC**、**Unlicense**、**MPL-2.0**、**Net-Copyleft**（独立非 FSF 的 **`Affero-Derived`** SaaS/网络传染协议，堵死 GNU AGPLv3 §7 剥离漏洞）以及 **CC-BY-4.0**（适用于文档、画作、论文、数据集与权重）。
- **单公司折叠下拉权限勾选：** 点击任意已排除卡片右上角的角标（`− ▾`）、顶部公式块或右键卡片，即可按公司独立配置快捷预设（`Ban All`、`No AI`、`Non-Comm`、`Custom`）以及 **4 组可折叠下拉菜单**（`AI & Data Restrictions`、`Usage & Endpoints`、`Permitted Carve-Outs`、`Custom Clause`），支持逐项勾选与整组一键全选/清空，实时同步到 `LICENSE` 第 2(d) 节、`AGENTS.md`、`Test It` 模拟器、CLI `--rule id:g:<10bits>`、`mit-minus.json` 与分享链接 `?rules=`。
- **自动同步机器人（`mit-minus sync`）：** 通过声明式 [`mit-minus.json`](./schemas/mit-minus.schema.json) 订阅可审计的官方清单（[`feeds/`](./feeds/index.json)：`frontier-ai`、`ai-scrapers`、`big-tech`、`china-ai`、`ai-coders`、实时 `community-top-5`，或**自托管 HTTPS JSON 清单**），支持个人 `allow` 白名单一票否决，由零第三方依赖的 GitHub Action 定期自动提 PR 更新仓库协议。
- **一键部署（`⚡ Deploy`）：** 支持直接打开 GitHub 网页编辑器预填 `LICENSE` 提交、浏览器本地零依赖打包 `.zip` 仓库套件（含 `LICENSE`、`AGENTS.md`、`.well-known/tdmrep.json`、`robots.txt`、`SETUP.md` 及可选自动同步配置），或直接运行一行 CLI 命令。
- **合规情景模拟器（`Test It`）：** 按目标公司实时验证 6 类常见场景（独立开发者商用、AI 训练管道、内部非 AI 工程师、经由排除方 AI 工具/API 处理代码、受资助第三方安全评测、GitHub 托管）。
- **法务严谨模式（`Concise` / `Hardened`）：** 内置 `Status: Source-Available License` 声明、候选/中间训练语料库封堵、员工下班私下使用边界（个人账号或设备不代表工作任务私有化）、严格端点的纯内容传输限制（无 ZDR 豁免，同时豁免零代码遥测认证及 IDE 内本地模型）、并购与控制权变更自动终止、仅限非排除方首次无意违约的 30 天补救条款以及商标/责任免责。`Hardened` 模式追加正式 `0. DEFINITIONS.` 与跨司法管辖区 TDM 退出声明（欧盟 DSM Art. 4(3)、日本著作权法第 30-4 条但书、新加坡著作权法 ss. 243–244、美国 `17 U.S.C. § 107(4)`、数据库权与 `17 U.S.C. § 1202` 权利管理信息保护）。
- **实时统计与社区自动晋升：** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) 每 6 小时汇总去重后的用户记录（每账号一票）及公开仓库采用情况，任意自定义公司达到 **3 位独立用户** 即自动晋升进入 [`data/community-entities.json`](./data/community-entities.json)。

---

## 快速使用

### 1. 通过网页一键部署或 CLI 生成 `LICENSE`

在[在线生成器](https://ctannh.github.io/mit-minus/)点击 **⚡ Deploy**，或在项目根目录直接运行（需 Node 18+）：

```bash
# 全局禁 AI 训练 -> MIT minus AI
npx github:CTanNH/mit-minus --no-ai --holder "YOUR NAME" --write

# 仅排除 Anthropic（MITNC-1.0 风格）
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# Big 4 AI -> MIT minus AGMO
npx github:CTanNH/mit-minus --preset agmo --holder "YOUR NAME" --write

# 独立网络 Copyleft + Hardened 完整条款
npx github:CTanNH/mit-minus --base agpl-derived --preset agmo --hardened --holder "YOUR NAME" --write

# Apache-2.0 -> Permissive-P（商标合规），闭源模型阵营，仅禁 AI 训练
npx github:CTanNH/mit-minus --base apache-2.0 --preset closed-ai --scope ai-only --holder "YOUR NAME" --write

# 全部 14 家有公开训练爬虫的公司 + 对应 robots.txt
npx github:CTanNH/mit-minus --preset scrapers --robots --holder "YOUR NAME" --write

# 按公司混配规则
npx github:CTanNH/mit-minus --preset agmo --rule google:ai --rule microsoft:nc --rule "openai:custom:No Codex ingestion" --write

# 首字母重复自动合并 -> 4A
npx github:CTanNH/mit-minus --ban anthropic,apple,amazon,alibaba --holder "YOUR NAME" --write
```

### 2. 更新包管理元数据

在严格校验 SPDX 的字段里请填写生成的 `LicenseRef-*` 标识（如 `LicenseRef-MIT-minus-A-G-M-O`）：

- **`package.json`（npm / Node / TypeScript）：**
  ```json
  "license": "SEE LICENSE IN LICENSE"
  ```
- **`Cargo.toml`（Rust）：**
  ```toml
  license-file = "LICENSE"
  ```
  *（请移除原有的 `license = "..."`，Cargo 不允许两者并存。）*
- **`pyproject.toml`（Python, PEP 639）：**
  ```toml
  license = "LicenseRef-MIT-minus-A-G-M-O"
  license-files = ["LICENSE"]
  ```

### 3. 在多个仓库间自动同步协议

订阅官方清单或托管你自己的 JSON 清单，让 GitHub Action 自动发 PR 同步多个仓库：

```bash
# 生成 mit-minus.json 与每周自动提 PR 的工作流
npx github:CTanNH/mit-minus init --subscribe frontier-ai --allow microsoft --holder "YOUR NAME" --workflow

# 本地查看差异或直接写入
npx github:CTanNH/mit-minus sync
npx github:CTanNH/mit-minus sync --write

# 查看内置订阅清单
npx github:CTanNH/mit-minus feeds
```

默认工作流只开 **Pull Request** 而不直接推送到 `main`，合并前可以逐行核对 diff 与来源说明。在 `mit-minus.json` 里写 `"allow": ["company-id"]` 即可永久豁免对应实体。

---

## 路线图

- **已完成 — 40 家公司周期表、9 种基础协议、全局 `No AI (Any)` 与下拉权限勾选：** 包含商标合规的 `Permissive-P` 与非 FSF `Affero-Derived`、单公司细粒度下拉开关、加固法务条款、情景模拟器与一键部署。
- **已完成 — `mit-minus sync` v1（可订阅清单 + PR 机器人）：** 声明式 `mit-minus.json` 与 JSON Schema、6 个可审计清单、个人 `allow` 白名单、自定义 HTTPS 清单与零第三方依赖的 PR 工作流。
- **下一步 — 签名/固定版本清单与锁文件（`mit-minus.lock`）：** 按 commit SHA 或签名清单锁定上游源，CI 提 PR 前先校验完整性。
- **下一步 — 个人/组织清单工作室与多仓同步：** 网页端直接编辑并发布自己的黑名单 JSON 清单，一处维护同步名下所有仓库。
- **规划中 — 社区清单治理与变更 RSS：** 透明的 PR 增删标准、带日期与来源链接的变更记录和 RSS/JSON 订阅。

---

## 注意事项

- **属于源码可用协议（Source-Available），非 OSI 开源或 FSF 自由软件：** 排除特定实体或限制用途不符合 [OSI 开源定义第 5/6 条](https://opensource.org/osd)，GitHub 会将生成的协议识别为 `Other`。点击 **Clear** 可切回纯 OSI 协议。
- **与 GPLv3 不兼容：** 第 1 节向下传递的附加限制与 GPLv3 §7 冲突，切勿混入 GPLv3 作品。
- **第三方与上游代码：** 仅对你拥有完整版权或获授权的代码应用本协议，变更协议仅面向未来生效，切勿剥离上游依赖的原有版权声明。
- **非法律建议：** 本工具按现状提供，不构成正式法律意见；如有严谨合规需求请咨询执业律师。

## 社区认可与致谢

本项目认可并支持 [LINUX DO 社区](https://linux.do/) 的开源分享精神。

## 协议

本生成器、CLI、ZIP 打包器与统计脚本本身采用标准 OSI [**MIT License**](./LICENSE)。
