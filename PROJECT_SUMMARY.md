# G8160GC 项目改造总结

## 项目概述

**G8160GC** 是斯巴鲁森林人（SUBARU FORESTER）2011 款中文版电子维修手册，出版物编号 `G8160GC`，原始发布于 2010 年 11 月 16 日，面向中国市场（CN）。

原程序是一个 CD-ROM 光盘形态的静态 HTML 网站，使用 2002 年前后的 Web 技术构建（frameset 框架、GB2312 编码、IE/Netscape 兼容脚本），设计为从光盘直接运行。

## 原始技术参数

### 数据规模

| 资源类型 | 数量 | 存储位置 |
|----------|------|----------|
| HTML 内容页 | 7,126 | `contents/data/` (86 个子目录) + `contents/` |
| PDF 维修文档 | 1,206 | `contents/data/pdf/` |
| PNG 技术图解 | 6,359 | `contents/data/grph_ent/` |
| GIF UI 图标 | 64 | `contents/img/` + `contents/image/` |
| JavaScript | 7 | `contents/` + `localorcd.js` |
| CSS 样式表 | 6 | `contents/` + `contents/data/` |
| 配置文件 | 1 | `car_info.ci` (INI 格式，记录车型/年份/语言) |

### 功能模块

1. **章节导航** — 顶部下拉菜单，11 个系统分类（主要/发动机/悬架/传动/制动/变速器/转向/HVAC/安全/车身电气/电气系统）
2. **树形目录** — 左侧可展开/折叠的层级目录树，对应 86 个章节代码
3. **可视化汽车图解（VC）** — 汽车俯视图带 9 个圆形热点，鼠标悬停弹出子系统菜单
4. **DTC 故障码查询** — 虚拟键盘输入（A-F, P, U, 0-9），支持约 460 个 DTC 故障码检索
5. **线束图索引** — 按字母分组的配线图浏览
6. **关键词索引** — 按字母分组的术语/部件索引
7. **搜索功能** — URL 参数驱动的 DTC 搜索（配合诊断工具使用）

### 页面架构（旧）

```
index.html (frameset rows=75,1*)
├── headFrame → contents/head.html     # 顶部导航栏（下拉菜单 + 5 个功能按钮）
└── bodyFrame → contents/body.html     # 主体区域 (frameset cols=230,1*)
    ├── menuFrame → treedummy.html     # 左侧目录树
    └── mainFrame → top0000000.html    # 右侧内容/首页
```

### 编码与兼容性

- **编码**：所有页面使用 **GB2312**（中文简体）
- **废弃 API**：`document.all`、`document.layers`、`frameset`、`with` 语句、`document.write`
- **浏览器目标**：IE 5/6 + Netscape 4/6 (2002 年)
- **跨 frame 通信**：大量使用 `parent.mainFrame`、`top.bodyFrame`、`parent.menuFrame` 等 frame 间引用

---

## 核心问题分析

### 问题 1：file:// 协议跨域限制

直接用浏览器打开 `file://` 协议的 HTML 文件时，现代浏览器（Chrome/Edge/Firefox）会将每个文件视为独立源（origin: `null`），**禁止不同 frame 之间进行 JavaScript 访问**。

原始程序完全依赖跨 frame 调用（导航栏操作目录树、目录树更新内容区），全部被拦截，导致所有按钮、链接、下拉菜单失效。

### 问题 2：编码不匹配

GB2312 编码的文件在现代浏览器（默认 UTF-8）中直接打开会显示乱码。需要服务器端设置正确的 `Content-Type: text/html; charset=gb2312` HTTP 响应头。

### 问题 3：路径解析错误

旧 JS 代码中的相对路径（如 `goBodyChg('vc.html')`）基于原始 CD-ROM 的目录结构解析，在 HTTP 服务器环境下会生成错误的 URL 路径。

### 问题 4：废弃 API 兼容性

`document.layers`（Netscape 专有）在 Chromium 中不存在，`document.all` 虽保留但行为有差异，部分遗留功能可能受影响。

---

## 解决方案：Go 便携服务器

### 技术选型

| 候选方案 | 体积 | 移植性 | 难度 | 结论 |
|----------|------|--------|------|------|
| Go 单文件 .exe | ~8MB | 极好 | 中 | **采用** |
| Electron 桌面应用 | ~350MB | 好 | 高 | 过大 |
| 嵌入式 Python | ~30MB + runtime | 中 | 低 | 依赖 Python 环境 |

### Go 服务器技术规格

- **语言/版本**：Go 1.26.3
- **编译产物**：`G8160GC_manual.exe`（8.4 MB, Windows/amd64）
- **依赖**：仅 Go 标准库，零外部依赖（无 CGO）
- **运行方式**：双击 .exe 即可启动，无需安装任何运行时

### 服务器核心功能

| 功能 | 实现方式 |
|------|----------|
| **编码自动检测** | 读取每个 .html 文件前 2KB，检测 `charset=utf-8`、`<!DOCTYPE html>` 标记 → UTF-8，其余默认 GB2312 |
| **端口自适应** | 从 8080 开始逐个尝试，自动选择第一个可用端口 |
| **自动打开浏览器** | 调用 Windows `rundll32 url.dll,FileProtocolHandler` |
| **URL 路径回退** | 请求路径不存在时，自动尝试添加 `/contents/` 前缀及其他常见映射 |
| **请求日志** | 终端实时显示非 200 状态码请求和 HTML 页面请求 |
| **浏览器缓存控制** | 开发期间设置 `Cache-Control: no-cache` |

### URL 回退映射规则

```
请求路径                    → 回退路径
----------------------------------------------
/vc.html                   → /contents/vc.html
/sakuin_b.html             → /contents/sakuin_b.html
/dtc.html                  → /contents/dtc.html
/tree0.html ~ /tree9.html  → /contents/treeX.html
/pagefunc.js               → /contents/pagefunc.js
/main.css                  → /contents/main.css
/img/car.gif               → /contents/img/car.gif
/S165/S165001a03.html      → /contents/data/S165/S165001a03.html
/data/top0/...             → /contents/data/top0/...
```

### 入口页面改造（index.html）

| 改造项 | 旧 | 新 |
|--------|-----|-----|
| 布局技术 | `<frameset>` (已废弃) | CSS flexbox + `<iframe>` |
| 编码 | GB2312 | UTF-8 |
| 主题 | 无样式 | 深色主题（#1a1f25 背景） |
| 加载体验 | 无 | 启动画面 + spinner 动画 |
| 目录栏 | 固定 230px | 可拖拽调整（180~500px）+ 可折叠（Ctrl+B） |
| 状态栏 | 无 | 底部显示出版号/车型/当前页面 |
| file:// 检测 | 无 | 检测到 file:// 时显示使用说明 |

### bodyFrame 兼容代理

为兼容旧 JS 对 `parent.bodyFrame` 和 `top.bodyFrame` 的引用，在 index.html 中注入了代理对象：

```javascript
window.bodyFrame = {
  get menuFrame() { return menuFrame.contentWindow; },
  get mainFrame() { return mainFrame.contentWindow; },
  document: { location: { /* 自动解析为 /contents/ 相对路径 */ } }
};
```

---

## 文件变更清单

### 新增文件

| 文件 | 说明 |
|------|------|
| `server/main.go` | Go HTTP 服务器源码 |
| `server/go.mod` | Go 模块定义 |
| `G8160GC_manual.exe` | 编译后的可执行文件（8.4MB） |
| `PROJECT_SUMMARY.md` | 本文档 |

### 备份文件

| 文件 | 说明 |
|------|------|
| `index_old.html` | 原始入口页面（frameset） |
| `contents/body_old.html` | 原始 body 框架页面 |

### 修改文件

| 文件 | 变更内容 |
|------|----------|
| `index.html` | 完全重写：iframe 替代 frameset，CSS flexbox 布局，深色 UI，bodyFrame 代理，file:// 检测与提示 |

### 未修改的文件

所有 `contents/` 目录下的内容页面、PDF、PNG、原始 JS/CSS **保持不变**，确保 100% 内容完整性。

---

## 使用方式

### 启动

1. 将整个 `D:\G8160GC` 目录复制到任意 Windows 电脑
2. 双击 `G8160GC_manual.exe`
3. 浏览器自动打开 `http://localhost:8080`

### 停止

在命令行窗口按 `Ctrl+C`，或直接关闭窗口。

### 重新编译

```bash
cd server
go build -o ../G8160GC_manual.exe .
```

---

## 待优化事项

1. **系统托盘图标** — 当前需要保持命令行窗口打开，可添加 Windows 系统托盘支持（需 CGO + GCC 工具链）
2. **全文搜索** — 当前仅支持 DTC 故障码搜索，可集成 bleve/lunr 等搜索引擎
3. **编码批量转换** — 将所有 GB2312 页面转为 UTF-8，彻底消除乱码风险（但工作量巨大，7,000+ 文件）
4. **响应式布局** — 当前为桌面电脑设计，移动端体验待优化
5. **macOS/Linux 跨平台编译** — 当前仅编译了 Windows 版本，可交叉编译
6. **`transparent.gif` 缺失** — `contents/data/top0/transparent.gif` 不存在，原 CD 中可能未包含或路径有误
