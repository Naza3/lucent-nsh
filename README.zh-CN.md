<div align="center">

# lucent-nsh

**面向 [Native Shell (`nsh`)](https://github.com/longbridge/nsh) 的悬浮毛玻璃、壁纸动态取色、WCAG 对比度自校准 UI 组件库。**

[![在线交互预览](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E9%A2%84%E8%A7%88-GitHub%20Pages-8B7CF6?style=flat-square)](https://naza3.github.io/lucent-nsh/)
[![NSH](https://img.shields.io/badge/nsh-%3E%3D0.12-6366F1?style=flat-square)](https://github.com/longbridge/nsh)
[![Components](https://img.shields.io/badge/%E7%BB%84%E4%BB%B6-40%2B-4F46E5?style=flat-square)](#组件目录)
[![WCAG AA](https://img.shields.io/badge/WCAG%20AA-360%C2%B0%20%E5%85%A8%E8%89%B2%E7%9B%B8%E9%AA%8C%E8%AF%81-22C55E?style=flat-square)](#动态壁纸取色与主题引擎)
[![Zero Dependencies](https://img.shields.io/badge/%E5%A4%96%E9%83%A8%E4%BE%9D%E8%B5%96-0-0EA5E9?style=flat-square)](#安装)
[![License: MIT](https://img.shields.io/badge/license-MIT-F59E0B?style=flat-square)](./LICENSE)

[**在线交互游乐场 ↗**](https://naza3.github.io/lucent-nsh/) · [English](./README.md) · **简体中文**

</div>

---

**Lucent**（意为“透光微芒”）是一套专为跨平台 [Native Shell (NSH)](https://github.com/longbridge/nsh) 打造的现代毛玻璃设计系统，融合 [Smooth](https://github.com/fursonek/smooth)、Apple Liquid Glass 与 Windows Fluent Acrylic 的视觉语言，原生运行于 **macOS、Windows、iOS、Android、Linux 与 Web**。

它以零外部依赖的标准 `nshm` TSX 包形式交付，内置 **40+ 个基于 `nsh/base` 的无障碍通用业务组件**、**悬浮桌面外壳组件**（独立胶囊任务栏、原生 `sharedBounds` 灵动岛变形、Dock 放大、2D Canvas 硬件遥测）、**360° 动态壁纸取色引擎**与**跨平台 4 档材质自动降级引擎**。

## 效果预览

<p align="center">
  <img src="./docs/assets/uikit-dark.png" alt="lucent-nsh 标准业务 UI Kit 展厅（深色模式）" width="100%" />
</p>

| 悬浮毛玻璃桌面外壳（深色 · 薰衣草紫） | 自适应浅色模式（快速设置 · 马卡龙渐变） |
| :---: | :---: |
| <img src="./docs/assets/home-dark.png" alt="lucent-nsh Home Hub 深色模式" /> | <img src="./docs/assets/quick-light.png" alt="lucent-nsh Quick Settings 浅色模式" /> |

## 核心特性

- **标准 `nshm` TSX 组件包**：在任意 NSH `0.12+` 应用中执行 `nsh add github:Naza3/lucent-nsh` 即可直接引入，提供 **28 个细粒度子路径导出**与自动 Tree-Shaking（典型表单页面打包仅约 `49 KB` JS）。
- **40+ 无障碍通用与桌面外壳组件**：所有交互控件均基于原生 `nsh/base` 封装，完整继承键盘导航、焦点环、屏幕阅读器语义以及「桌面弹窗 / 移动端底部抽屉」自适应形态。
- **360° 动态壁纸取色引擎 + `theme.json`**：仅需一个 `seedHue`（`0–360°`）或任意颜色 `wallpaperTint`，即可实时推导整套深色、浅色、实色与高对比度色板，并执行 WCAG 对比度自动钳位（深色强调色 `≥ 5.0:1`、浅色 `≥ 4.5:1`、按钮前景色自动极性翻转）。同时导出 `lucent-nsh/theme.json`，确保消费方的 Tailwind 工具类零漂移同步。
- **跨平台 4 档原生玻璃材质引擎**：`<GlassSurface>` 按宿主系统与版本自动切换最优材质，避免嵌套双层模糊以及 Windows 11 弹出层残影问题。
- **开放式图标系统（`IconSource`）**：任意按钮、输入框、菜单项、磁贴的 `icon` 属性均统一支持内置线性图标名（`"search"`、`"wifi"` 等）、外部 SVG/资源 URI（`{ src, tint? }`，如 Lucide / Fluent Icons）及任意自定义 `JSX.Element`。
- **静谧 / 减动效优先**：自动响应系统 `reduceMotion()`，内置 `expressive`、`snappy`、`calm` 三档弹簧人格，持续动画统一限制在 24–30 Hz 低功耗帧率。

## 安装

```bash
# 在任意 NSH 0.12+ 项目中直接从 GitHub 安装（自动解析最新版本标签）
nsh add github:Naza3/lucent-nsh

# 或指定版本标签 / 本地开发路径接入
nsh add github:Naza3/lucent-nsh --tag v0.1.0
nsh add --path /path/to/lucent-nsh
```

可选：复制 [`packages/theme/theme.json`](./packages/theme/theme.json)（或通过 `lucent-nsh/theme` 中的 `buildNshThemeJson(seedHue)` 按任意色相生成），并在应用根目录 `nsh.json` 中指向该文件，让 Tailwind 类（`bg-primary`、`text-foreground`、`border-border` 等）与 `LucentProvider` 保持完全同步：

```json
{
  "theme": "./theme.json"
}
```

## 快速上手

`lucent-nsh/ui` 同时导出简洁的无前缀名称（`Button`、`Card`、`Select`、`Dialog`、`ToastHost`）与防冲突前缀名称（`LucentButton`、`LucentCard`、`LucentSelect` 等），按需选用即可。

```tsx
import { mount, signal } from "nsh";
import { GlassSurface, LucentProvider, svgDataUri } from "lucent-nsh/core";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  createToastController,
  Field,
  Select,
  ToastHost,
} from "lucent-nsh/ui";

function App() {
  const toast = createToastController();
  const region = signal<string | null>("tokyo");

  return (
    <LucentProvider seedHue={250} mode="system" surfaceStyle="glass">
      <GlassSurface surfaceRole="floating" padding={20} style={{ gap: 14 }}>
        <ToastHost controller={toast} placement="topRight" />
        <Card>
          <CardHeader>
            <CardTitle>工作区设置</CardTitle>
            <CardDescription>由 Lucent 驱动的悬浮毛玻璃界面</CardDescription>
          </CardHeader>
          <CardContent>
            <Field label="部署区域">
              <Select
                value={region()}
                onChange={(e) => region.set(e.value)}
                items={[
                  { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                  { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                  { value: "oregon", title: "Oregon (us-west-2)" },
                ]}
              />
            </Field>
            <Button
              variant="primary"
              icon={{ src: svgDataUri(`<path d="M5 12h14M12 5l7 7-7 7"/>`) }}
              label="保存配置"
              onPress={() => toast.success(`已保存区域：${region()}`)}
            />
          </CardContent>
        </Card>
      </GlassSurface>
    </LucentProvider>
  );
}

mount(App);
```

## 组件目录

### `lucent-nsh/core` — 基础原语、材质与图标
| 符号 | 说明 |
| --- | --- |
| `LucentProvider`, `useLucent` | 根级响应式主题、色相、材质档位与动效上下文 |
| `GlassSurface`, `ContextTintCard` | 4 档原生毛玻璃表面，自带 1px 顶部镜面描边与柔和悬浮阴影 |
| `LucentWindow` | 首帧即透明就绪的桌面窗口包装（`normal` / `floating` / `overlay`） |
| `Tactile` | 按下弹性缩放（`0.94`）、指针扩散柔光波纹与桌面悬停微浮 |
| `BackdropWallpaper` | 跟随 `seedHue` 与深浅模式联动的多光斑弥散渐变壁纸 |
| `LucentIcon`（`Icon`）, `RenderIcon`, `AppIcon`, `svgDataUri` | 内置线性图标、Fluent 彩色应用图标与可扩展 `IconSource` 渲染器 |

### `lucent-nsh/ui` — 通用业务 UI 套件
| 分类 | 组件列表（`lucent-nsh/ui`，同时提供 `Lucent*` 前缀别名） |
| --- | --- |
| **操作按钮** | `Button`、`IconButton`、`PillChip` |
| **表单与选择** | `Field`、`FieldLabel`、`FieldDescription`、`FieldError`、`Input`、`Textarea`、`SearchBox`、`QuickAddInput`、`Select`、`Combobox`、`RadioGroup`、`Radio`、`Checkbox`、`Switch` |
| **布局与反馈** | `Card`（`CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter`）、`Alert`、`Separator`、`Progress`、`Skeleton`、`Spinner`、`Toast`、`ToastHost`、`createToastController`、`Badge`、`Avatar`、`Kbd` |
| **折叠与数据展示** | `Accordion`、`Collapsible`、`Table`、`SegmentedControl`、`ListItem`、`WeekCalendar`、`AgendaRow` |
| **弹层与对话** | `Dialog`、`ConfirmDialog`、`showNativeAlert`、`Popover`、`Menu`、`MenuItem`、`ContextMenu`、`HoverCard`、`Sheet`、`Tooltip` |

### `lucent-nsh/shell` — 悬浮桌面外壳组件
| 组件 | 说明 |
| --- | --- |
| `IslandBar`, `GlassIsland` | 底部居中独立悬浮玻璃胶囊任务栏（`44pt` 高） |
| `DynamicPill`, `DynamicPillTrigger`, `DynamicPillPanel` | 基于原生 `sharedBounds` 的灵动岛胶囊⇄面板形态变形 |
| `DockBar` | 带运行圆点指示与指针邻近缩放效果的应用坞 |
| `QuickTile`, `PillSlider` | 快速设置大/小控制磁贴与 `38pt` 内嵌图标粗胶囊滑块 |
| `TelemetryRing`, `Sparkline`, `ActivityHeatmap` | 2D Canvas 环形进度、实时折线波形与 7 日热度条 |
| `MediaCard`, `KeycapBar` | 专辑取色音乐播放卡与底部键帽快捷键提示栏 |

### `lucent-nsh/recipes` — 完整参考页面配方
- `HomeHub`：问候语与等宽大时钟、音乐卡、专注计时行、Stash / To-do / Notifications 分段、周历、日程与快速添加。
- `QuickSettingsPanel`：`2×2` 主磁贴、亮度/音量粗胶囊滑块、`2×4` 快捷开关与电量/电源底栏。
- `LauncherPalette`：支持安全内联算术求值（如 `(14 * 24) + 64`）的应用启动器面板。
- `ClipboardSplit`：`Win+V` 左右分栏剪贴板历史（分组筛选、预览区与底部 `KeycapBar`）。

## 跨平台材质矩阵

`<GlassSurface>` 通过 [`resolveMaterialTier`](./packages/core/material-resolver.ts) 自动解析当前运行平台的最优材质：

| 平台与版本 | 材质档位 | 渲染策略 |
| --- | --- | --- |
| **macOS 26+ / iOS 26+** | `liquid` | 原生 Apple Liquid Glass（`backgroundColor: "transparent"` + `glassTintColor`，不叠加 `macos.backdrop`） |
| **macOS 14–15** | `host-blur` / `backdrop-blur` | 悬浮岛采用 `NSVisualEffectView`（`behindWindow`），应用内使用 `backdropFilter` |
| **Windows 11 (22000+)** | `host-blur` / `backdrop-blur` | 悬浮岛使用逐视图 `HostBackdropBrush`；弹出层自动切换为近不透明（`0.95`）以规避局部重绘残影 |
| **Android 13+ (API 33+)** | `liquid` | 折射玻璃 / `backdropFilter` 表面 |
| **Windows 10 / Linux / Web** | `backdrop-blur` / `opaque` | Web 端采用 CSS `backdropFilter`；不支持窗口模糊的系统自动降级为带色相的实色表面 |
| **实色 / 高对比模式** | `opaque` | 全平台强制高对比清晰实色表面 |

## 动态壁纸取色与主题引擎

```tsx
const lucent = useLucent();

lucent.setSeedHue(158);             // 一键将整套设计系统切换为翡翠绿
lucent.setWallpaperTint("#e879f9"); // 或直接从任意 hex/rgb 壁纸色中提取色相
lucent.toggleMode();                // 深色 <-> 浅色切换
lucent.setSurfaceStyle("contrast"); // "glass" | "solid" | "contrast"
lucent.setMotionPreset("calm");     // "expressive" | "snappy" | "calm"
```

全 360° 色相环（每 `15°` 采样 × 深浅模式 × 玻璃/实色/高对比共 **144 组组合**、1,479 条断言）均通过 WCAG 对比度自动化单测验证。

## 可扩展图标体系（`IconSource`）

所有接收 `icon` 属性的组件均无缝兼容三种来源：

```tsx
// 1. 内置 Lucent 线性图标名
<Button icon="search" label="搜索" />

// 2. 外部 SVG Data URI 或资源路径（如 Lucide / Fluent Icons）
<Button icon={{ src: svgDataUri(`<path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 17l-6.5 4 2-7.5L2 9h7z"/>`) }} label="收藏" />

// 3. 任意自定义 JSX 节点
<Button icon={<MyCustomBadge />} label="自定义" />
```

## 目录结构与按需导入

```text
lucent-nsh/
├── nsh.json                    # NSH 包清单与 28 条细粒度子路径导出
├── packages/
│   ├── theme/                  # 360° WCAG 对比度算法、色板推导与 theme.json
│   ├── core/                   # LucentProvider、GlassSurface、LucentWindow、Tactile、图标体系
│   ├── ui/                     # 40+ 个通用 nsh/base 业务组件
│   ├── shell/                  # IslandBar、DynamicPill、DockBar、Telemetry、MediaCard
│   └── recipes/                # HomeHub、QuickSettings、LauncherPalette、ClipboardSplit
├── apps/gallery/               # 实时交互展厅与无头 NSH 测试套件
└── tests/                      # 单元测试（360° WCAG 门禁、theme.json 同步、材质矩阵）
```

可按层级聚合导入（`lucent-nsh/core`、`lucent-nsh/ui`、`lucent-nsh/shell`、`lucent-nsh/theme`、`lucent-nsh/recipes`），也可按单模块子路径精确导入（`lucent-nsh/button`、`lucent-nsh/form`、`lucent-nsh/feedback`、`lucent-nsh/disclosure`、`lucent-nsh/glass-surface`、`lucent-nsh/dynamic-pill` 等）。

## 本地开发与实时展厅

```bash
# 启动实时热更新交互展厅（原生桌面窗口或 Web 预览）
nsh run apps/gallery
nsh run apps/gallery --target web --port 8790 --auto-reload

# 运行完整质量门禁
bun run check        # TypeScript 类型检查（nsh check apps/gallery）
bun run test:unit    # 360° WCAG 对比度 + theme.json 零漂移 + 4 档材质矩阵单测
bun run test:nsh     # NSH 0.12 无头布局、交互与无障碍测试套件
bun run build:gallery
```

## 致谢与协议

- 专为 [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) 构建。
- 视觉语言致敬开源项目 [Smooth (`fursonek/smooth`)](https://github.com/fursonek/smooth)。
- 基于 [MIT License](./LICENSE) 开源。
