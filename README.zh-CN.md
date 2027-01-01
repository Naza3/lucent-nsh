<div align="center">

# lucent-nsh

**面向 [`nsh-ui`](https://github.com/native-shell/nsh-ui) 与 [Native Shell (`nsh`)](https://github.com/longbridge/nsh) 的原生毛玻璃材质引擎、360° 动态壁纸取色主题、视觉特效与桌面外壳增强套件。**

[![在线交互预览](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E9%A2%84%E8%A7%88-GitHub%20Pages-8B7CF6?style=flat-square)](https://naza3.github.io/lucent-nsh/)
[![NSH](https://img.shields.io/badge/nsh-%3E%3D0.12-6366F1?style=flat-square)](https://github.com/longbridge/nsh)
[![nsh-ui Companion](https://img.shields.io/badge/nsh--ui-%E4%B8%93%E5%B1%9E%E5%A2%9E%E5%BC%BA%E5%A5%97%E4%BB%B6-4F46E5?style=flat-square)](https://github.com/native-shell/nsh-ui)
[![WCAG AA](https://img.shields.io/badge/WCAG%20AA-360%C2%B0%20%E5%85%A8%E8%89%B2%E7%9B%B8%E9%AA%8C%E8%AF%81-22C55E?style=flat-square)](#动态壁纸取色与-nsh-ui-实时同步)
[![Zero Dependencies](https://img.shields.io/badge/%E6%A0%B8%E5%BF%83%E5%B1%82%E5%A4%96%E9%83%A8%E4%BE%9D%E8%B5%96-0-0EA5E9?style=flat-square)](#安装)
[![License: MIT](https://img.shields.io/badge/license-MIT-F59E0B?style=flat-square)](./LICENSE)

[**官方网站 ↗**](https://naza3.github.io/lucent-nsh/) · [**毛玻璃主题工作室 ↗**](https://naza3.github.io/lucent-nsh/customize) · [**组件目录 ↗**](https://naza3.github.io/lucent-nsh/components) · [English](./README.md) · **简体中文**

</div>

---

**Lucent**（意为“透光微芒”，当前实验阶段 `0.0.1`）定位为 [Native Shell (NSH)](https://github.com/longbridge/nsh) 与官方组件库 [`native-shell/nsh-ui`](https://github.com/native-shell/nsh-ui) 的 **专属原生毛玻璃材质引擎、可定制 360° 动态主题工作室、视觉特效层与桌面外壳增强套件**。

我们主动与官方 `nsh-ui` 形成 100% 互补，聚焦中性基础组件库不会覆盖的五大差异化能力：
- **含毛玻璃与特效的自定义主题系统（Unified `theme.json` + `?look=l...` 短码）**：在[主题与毛玻璃工作室](https://naza3.github.io/lucent-nsh/customize)中同时定制色彩、字体、圆角、图标库以及 **模糊半径（`blurPx`）、饱和度、Apple Liquid Glass `regular`/`clear`、透光浓度、1px 顶部高光棱线、嵌套策略与特效组合**；导出的一份 `theme.json` 同时驱动 `nsh-ui` 全部 55 个组件与 Lucent 玻璃特效，或直接 `<LucentProvider look="l..." />` 一行加载。
- **核心四层零外部依赖**：`lucent-nsh/theme`、`lucent-nsh/glass`、`lucent-nsh/effects`、`lucent-nsh/shell` 均为纯 TSX，零 Rust 编译成本、支持即时热更新与 OTA。
- **一键实时驱动 `nsh-ui` 全量 55 个组件**：`LucentProvider` 依据 `seedHue`（`0–360°`）或 Studio `look` 实时生成 170+ 条通过 WCAG 校验的 `nsh-ui` Token，并通过 NSH 原生 `setTheme()` 自动同步到全部 `nsh-ui` 组件与 Tailwind 工具类。
- **跨平台原生玻璃材质 + 自动防嵌套双模糊**：自动切换 Apple Liquid Glass（macOS/iOS 26+）、macOS `NSVisualEffectView`、Win11 `HostBackdropBrush`（弹出层自动规避 Win32 残影）、Android 13+ 折射玻璃与 Web `backdropFilter`；内置 `GlassDepthContext` 自动避免嵌套双模糊；通过 `useGlassStyle()` 直接把玻璃材质注入 `nsh-ui` 的 `DialogContent` / `Popover` / `Card`。
- **完整 AI Agent 生态**：支持 `npx skills add Naza3/lucent-nsh` 安装 Skill、零依赖 `node mcp/server.mjs` 本地 MCP（`list_components` / `get_component` / `create_lucent_theme` / `check_usage`）、shadcn 兼容 `/r/registry.json` 与 `/llms.txt`。

## 效果预览

<p align="center">
  <img src="./docs/assets/uikit-dark.png" alt="lucent-nsh 展厅预览（深色模式）" width="100%" />
</p>

| 悬浮毛玻璃桌面外壳（深色 · 薰衣草紫） | 自适应浅色模式（快速设置 · 马卡龙渐变） |
| :---: | :---: |
| <img src="./docs/assets/home-dark.png" alt="lucent-nsh Home Hub 深色模式" /> | <img src="./docs/assets/quick-light.png" alt="lucent-nsh Quick Settings 浅色模式" /> |

## 安装

```bash
# 安装官方 nsh-ui（NSH 0.12+ 在 0.3.0 发上 crates.io 前使用 GitHub main）+ lucent-nsh 增强套件
nsh add github:native-shell/nsh-ui --rev main
nsh add github:Naza3/lucent-nsh

# 或指定标签 / 本地路径开发接入
nsh add github:Naza3/lucent-nsh --tag v0.0.1
nsh add --path /path/to/lucent-nsh
```

> 仅使用 `lucent-nsh/theme`、`lucent-nsh/glass`、`lucent-nsh/effects`、`lucent-nsh/shell` 时**无需任何外部依赖**（不安装 `nsh-ui` 亦可零 Rust 工具链运行）；`lucent-nsh/recipes` 为 `lucent-nsh` 与 `nsh-ui` 混合示范配方。

可选：将 [`packages/theme/theme.json`](./packages/theme/theme.json)（或通过 `buildNshUiThemeJson({ seedHue })` 生成的 JSON）配置到应用根目录 `nsh.json` 的 `"theme"` 字段，确保首帧渲染即与 `LucentProvider` 零漂移同步：

```json
{
  "theme": "./theme.json"
}
```

## 快速上手（`lucent-nsh` × `nsh-ui` 混用）

```tsx
import { mount, signal } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  Select,
  Toaster,
  toast,
} from "nsh-ui";
import { AuroraBackdrop, BorderBeam, SpotlightCard } from "lucent-nsh/effects";
import { GlassSurface, LucentProvider, useGlassStyle, useLucent } from "lucent-nsh/glass";
import { FloatingToolbar, FloatingToolbarItem, GlassSidebar } from "lucent-nsh/shell";

function WorkspaceScreen() {
  const lucent = useLucent();
  const dialogGlass = useGlassStyle({ role: "floating", radius: "panel" });
  const region = signal<string | null>("tokyo");

  return (
    <AuroraBackdrop style={{ flexDirection: "row", padding: 16, gap: 16 }}>
      <Toaster />

      {/* 1. 桌面毛玻璃侧边栏（lucent-nsh/shell） */}
      <GlassSidebar
        width={220}
        activeId="workspace"
        items={[
          { id: "workspace", icon: "layers", label: "工作台" },
          { id: "effects", icon: "sparkles", label: "视觉特效", badge: "New" },
        ]}
      />

      {/* 2. 主玻璃画布：BorderBeam + SpotlightCard 直接包裹 nsh-ui 表单控件 */}
      <GlassSurface surfaceRole="floating" padding={20} style={{ flex: 1, gap: 16 }}>
        <BorderBeam>
          <SpotlightCard padding={18}>
            <Card class="bg-transparent border-0 shadow-none p-0">
              <CardHeader class="px-0">
                <CardTitle>工作区设置</CardTitle>
                <CardDescription>所有 nsh-ui 控件自动同步 Lucent 360° 动态壁纸色相</CardDescription>
              </CardHeader>
              <CardContent class="px-0 gap-3">
                <Field>
                  <FieldLabel>部署区域</FieldLabel>
                  <Select
                    accessibilityLabel="部署区域"
                    value={region()}
                    onChange={({ value }) => region.set(value)}
                    items={[
                      { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                      { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                    ]}
                  />
                </Field>
                <Button
                  onPress={() => {
                    lucent.setWallpaperTint("#10b981");
                    void toast(`已保存区域：${region()} · 切换翡翠绿主题`, { kind: "success" });
                  }}
                >
                  保存并切换翡翠绿
                </Button>
              </CardContent>
            </Card>
          </SpotlightCard>
        </BorderBeam>

        {/* 3. 直接把跨平台原生玻璃材质注入 nsh-ui DialogContent */}
        <Dialog trigger={<Button variant="outline">打开原生玻璃弹窗</Button>}>
          <DialogContent style={dialogGlass().style}>
            <DialogHeader>
              <DialogTitle>Liquid Glass 弹窗</DialogTitle>
              <DialogDescription>焦点管理与键盘无障碍由 nsh-ui 负责，玻璃材质由 lucent-nsh 跨平台自动降级。</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose>关闭</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <FloatingToolbar>
          <FloatingToolbarItem icon="sparkles" label="增强" active />
          <FloatingToolbarItem icon="pipette" label="玫瑰红" onPress={() => lucent.setWallpaperTint("#ec4899")} />
        </FloatingToolbar>
      </GlassSurface>
    </AuroraBackdrop>
  );
}

mount(() => (
  <LucentProvider seedHue={250} mode="system" surfaceStyle="glass" syncHostTheme>
    <WorkspaceScreen />
  </LucentProvider>
));
```

## 模块目录

### `lucent-nsh/theme` — 360° 动态取色与 `nsh-ui` Token 桥接
| 符号 | 说明 |
| --- | --- |
| `deriveLucentPalette`, `deriveHueAccent`, `deriveBackdropMesh` | 360° 响应式色板、上下文强调色与多光斑弥散背景纯函数推导 |
| `buildNshUiThemeJson`, `toNshUiColorTokens`, `toNshUiScopeTokens` | 生成 170+ 条与 `nsh-ui` (`0.2.1+`) 100% 对齐的 Token（含 `menu-backdrop-blur`、高对比 `destructive-foreground`、`ThemeScope` 映射） |
| `contrastRatio`, `compositeOver`, `solveOnAccent`, `extractHueFromCssColor` | 零依赖 WCAG 2.1 对比度与半透明玻璃叠色校验工具 |

### `lucent-nsh/glass` — 跨平台玻璃材质与局部作用域 *（兼容别名：`lucent-nsh/core`）*
| 符号 | 说明 |
| --- | --- |
| `LucentProvider`, `useLucent` | 根级主题/材质/动效上下文；支持 `syncHostTheme` 自动调用 NSH `setTheme()`、`setWallpaperTint()` 与响应式 `seedHue="system"` |
| `LucentThemeScope`, `useLucentScopeTokens` | 局部子树色相/模式/材质覆盖，与 `nsh-ui` `<ThemeScope>` 无缝配对 |
| `GlassSurface`, `ContextTintCard`, `useGlassStyle`, `useGlassDepth` | 跨平台 4 档玻璃表面 + `nsh-ui` 材质注入助手 + `GlassDepthContext` 自动嵌套防双模糊 |
| `LucentWindow` | 首帧透明 / Win11 Acrylic / `box-none` 点击穿透桌面窗口包装 |
| `BackdropWallpaper` | 真正跟随 `seedHue` 与深浅模式实时联动的多光斑壁纸 |
| `LucentIcon` (`Icon`), `RenderIcon`, `AppIcon`, `svgDataUri` | 全响应式 `IconSource` 渲染器（内置名 \| `{ src, tint? }` \| 任意 `JSX.Element`） |

### `lucent-nsh/effects` — 高辨识度视觉与触感特效
| 组件 | 说明 |
| --- | --- |
| `Tactile` | UI 线程按压缩放（`0.94`）、径向柔光波纹与 Android 原生水波纹 |
| `SpotlightCard` | 桌面端指针追踪聚光灯镜面玻璃卡片（自带嵌套防双模糊与触屏/减动效静默降级） |
| `BorderBeam` | 零 JS 定时器的 UI 线程 30Hz 流光边框容器（减动效与高对比模式自动静止） |
| `AuroraBackdrop` | 跟随 `seedHue` 的动态极光背景与低频呼吸光晕 |

### `lucent-nsh/shell` — 悬浮桌面外壳与 HUD 组件
| 组件 | 说明 |
| --- | --- |
| `IslandBar`, `GlassIsland` | 底部居中独立悬浮玻璃胶囊任务栏（`44pt` 高，空隙点击穿透） |
| `DynamicPill`, `DynamicPillTrigger`, `DynamicPillPanel` | 基于原生 `sharedBounds` 的灵动岛胶囊⇄面板形态变形 |
| `DockBar` | 余弦衰减放大、启动弹簧跳动、键盘无障碍与 `IconSource` 支持的应用坞 |
| `FloatingToolbar`, `FloatingToolbarItem`, `FloatingToolbarSeparator` | 类 macOS / Linear 悬浮毛玻璃上下文工具条 |
| `GlassSidebar` | 可折叠桌面毛玻璃导航栏 / 图标轨（选中胶囊 + 徽标计数 + 嵌套防双模糊） |
| `QuickTile`, `PillSlider` | 快速设置磁贴与 `38pt` 粗胶囊滑块（全面支持 `IconSource` 与小数 `step`） |
| `TelemetryRing`, `Sparkline`, `ActivityHeatmap` | 2D Canvas 双环进度、实时波形与 7 日热度条 |
| `MediaCard`, `KeycapBar`, `WeekCalendar`, `AgendaRow` | 专辑色相联动音乐卡、快捷键底栏与桌面紧凑周历日程条 |

### `lucent-nsh/recipes` — `nsh-ui` × `lucent-nsh` 完整场景配方
- `HomeHub`、`QuickSettingsPanel`、`LauncherPalette`、`ClipboardSplit`：展示 `nsh-ui` 基础控件与 `lucent-nsh` 玻璃/外壳组件深度融合的真实桌面面板。

## 动态壁纸取色与 `nsh-ui` 实时同步

```tsx
const lucent = useLucent();

lucent.setSeedHue(158);             // 一键将 Lucent + nsh-ui + Tailwind 全部切换为翡翠绿
lucent.setSeedHue("system");        // 实时跟随操作系统 accentColor()
lucent.setWallpaperTint("#e879f9"); // 从任意 hex/rgb/rgba 壁纸色提取色相
lucent.toggleMode();                // 深色 <-> 浅色
lucent.setSurfaceStyle("contrast"); // "glass" | "solid" | "contrast"
lucent.setMotionPreset("calm");     // "expressive" | "snappy" | "calm"
```

全 360° 色相环（每 `15°` 采样 × 深浅模式 × 玻璃/实色/高对比共 **144 组组合**）均通过自动化单测校验：
- 正文、主强调色、主按钮前景与 **全部状态按钮前景**（深色 `destructive-foreground` 对比度达 `6.86:1`）；
- 半透明毛玻璃叠色（`compositeOver`）对比度；
- `packages/theme/theme.json` 与 `buildNshUiThemeJson()` 零漂移及 `nsh-ui` 全量 Token 键名校验。

## 旧版导入路径迁移说明

已移除与 `nsh-ui` 重叠的 `lucent-nsh/ui`，聚焦成为 `nsh-ui` 的专属玻璃材质与桌面外壳套件：

| 旧版导入 | 当前替代方案 |
| --- | --- |
| `lucent-nsh/ui` 的 `Button`、`Input`、`Field`、`Select`、`Combobox`、`Checkbox`、`Switch`、`RadioGroup`、`Card`、`Dialog`、`AlertDialog`、`Popover`、`Sheet`、`Tabs`、`Table`、`Alert`、`Badge`、`Avatar`、`Kbd`、`ToastHost` | 改用官方 `nsh-ui`（`nsh add nsh-ui`），并搭配 `LucentProvider`（`syncHostTheme`）与 `useGlassStyle()` |
| `lucent-nsh/core` | `lucent-nsh/glass`（保留 `lucent-nsh/core` 作为过渡别名） |
| `lucent-nsh/core` 的 `Tactile` | `lucent-nsh/effects` |
| `lucent-nsh/ui` 的 `WeekCalendar`、`AgendaRow` | `lucent-nsh/shell` 或 `lucent-nsh/week-strip` |
| `lucent-nsh/theme` 的 `evaluateSimpleArithmetic` | `lucent-nsh/shell` 或 `lucent-nsh/recipes` |

## 本地示例、原生 Token 调试台与验证

`git clone https://github.com/Naza3/lucent-nsh` 后，你可以按需选择以下三种本地入口实时查看、调节并导出全部 `lucent-nsh` 毛玻璃参数与 `nsh-ui` Token —— 三者共用同一个 [`packages/theme/studio.ts`](./packages/theme/studio.ts) 单源引擎，支持 `?look=l...` 短码双向互通：

| 本地入口 | 启动命令 | 适用场景与核心能力 |
| --- | --- | --- |
| **原生展厅 & Token 调试台**（`apps/gallery/`） | `nsh run apps/gallery`<br>或 `nsh run apps/gallery --target web --port 8790 --auto-reload` | 真实桌面/Web 原生 NSH 工作台：点击顶栏 **Studio** 展开 4 标签调试抽屉（预设与 `?look=` 双向载入、毛玻璃模糊/饱和/Liquid Glass/OS 档位模拟、360° 色相与全部 `nsh-ui` Token + 单 Token 实时覆写、WCAG 对比度审计与一键复制 `theme.json`） |
| **极简起步模板**（`examples/minimal/`） | `nsh run examples/minimal` | 仅约 60 行的干净示例，直观展示 `<LucentProvider look="l1-86MFOaIJU" />` + `<AuroraBackdrop>` + `<GlassSurface>` + `useGlassStyle()` 与 `nsh-ui` 联动 |
| **静态文档官网 & Web 工作室**（`website/`） | `bun run dev:website` | 本地运行 Astro 文档与可视化主题工作室（无需 `nsh` CLI），可复制 `?look=l...` 粘回 `apps/gallery` 实机验收 |

```bash
# 1. 启动完整原生展厅与 Token / 毛玻璃实时调试台（无需安装 Bun）
nsh run apps/gallery
nsh run apps/gallery --target web --port 8790 --auto-reload

# 2. 启动极简起步 Example
nsh run examples/minimal

# 3. NSH 类型检查、无头 UI 测试与打包
nsh check apps/gallery
nsh test apps/gallery
nsh build apps/gallery

# 4. 可选：启动 Astro 官网或运行纯 TS 算法单测（需要 Bun）
bun run dev:website
bun test ./tests     # 360° WCAG + compositeOver 玻璃叠色 + nsh-ui Token 桥接 + Studio 编解码 + 材质/嵌套矩阵单测
```

## 协议

基于 [MIT License](./LICENSE) 开源，专为 [Native Shell (`longbridge/nsh`)](https://github.com/longbridge/nsh) 与 [`native-shell/nsh-ui`](https://github.com/native-shell/nsh-ui) 构建。
