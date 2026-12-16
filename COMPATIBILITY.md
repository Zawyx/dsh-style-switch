# 兼容性记录

最后测试：2026-12-16（Windows）

插件声明支持：

```text
DSH  ^0.2.0-rc.2 || ^0.3.0-rc.1
Node >= 24
```

DSH 的插件版本检查会按包含预发布版本的 SemVer 规则匹配 `engines.dsh`（有声明时）和 `peerDependencies` 里的 `@deepseek-ai/dsh-*` 范围。

## 实测矩阵

| DSH 版本 | 测试范围 | 结果 |
| --- | --- | --- |
| `0.3.0-rc.2` | 当前桌面环境；7 档风格、正式/正常修饰、短答、自动切回 DSH、设置持久化；从插件页手动启用后的赞助提示；最终改动后复测 Gemini | 通过 |
| `0.3.0-rc.1` | 升级前的基线；7 档风格与重置 | 通过 |
| `0.2.3-alpha.4` | 独立 Web profile；7 档风格、短答、自动切回 DSH | 通过 |
| `0.2.2-rc.5` | 独立 Web profile；修复客户端 portal 兼容后测 7 档风格、短答、自动切回 DSH | 通过 |
| `0.2.1-rc.5` | 独立 Web profile；插件加载、Gemini 风格回复、自动切回 DSH | 通过（冒烟测试） |
| `0.2.0-rc.2` | 独立 Web profile；放宽 peer 范围后测 7 档风格、短答、自动切回 DSH；最终提示词下复测 Gemini | 通过 |

`0.2.0-rc.1` 低于声明的最低版本，未列入支持范围。`0.2.3` 之后的 0.2 系列版本、以及比 `0.3.0-rc.2` 更新的 0.3.x 版本没有逐一实测。

## 为旧版本做的兼容处理

- `client.js` 在 `useDocumentPortal` 不存在时回退到 `ReactDOM.createPortal`，用于部分 0.2.x 客户端。
- `useSessionStatus` 仅在宿主提供时使用；旧版缺少它时不会阻断菜单渲染。
- `engines.dsh` 和 `@deepseek-ai/dsh-*` peer 范围放宽到 `^0.2.0-rc.2 || ^0.3.0-rc.1`；`@deepseek-ai/cordis` 放宽到 `^4.0.5`。
- 赞助提示注册到 `plugins.bundle.activation`，并向旧版可能缺少该槽位的宿主做了失败隔离；0.2.x 不显示该提示，风格切换不受影响。

## 已知边界

- 测试在 Windows 上使用独立 `DSH_HOME` 的 Web profile 完成；0.2.x 的 Desktop 启动器没有单独实测。
- 插件通过本地 profile link 安装测试；npm 包发布、GitHub Release 和插件市场索引安装尚未验证。
- `0.2.1-rc.5` 只做了冒烟测试，没有重复完整 7 档矩阵。
- 赞助提示依赖 DSH 0.3.x 的 `plugins.bundle.activation` 槽位，0.2.x 旧版不会出现这个提示。
- 风格由提示词驱动，偶发少一个口癖属于模型波动，不是版本加载失败；本仓库用每轮隐藏提醒降低概率。
