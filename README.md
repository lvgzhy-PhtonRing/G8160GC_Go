# G8160GC — SUBARU FORESTER 维修手册 便携服务器

将 2011 款斯巴鲁森林人电子维修手册（原 CD-ROM 版本）改造为**现代浏览器可用的便携程序**。

原始手册使用 2002 年的 Web 技术（frameset、GB2312、IE 专有 API），在新浏览器中直接打开会因 `file://` 跨域限制导致所有导航功能失效。本项目提供一个 Go 编写的单文件 HTTP 服务器，自动处理编码、路径回退，双击即可运行。

## 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/lvgzhy-PhtonRing/G8160GC_Go.git
cd G8160GC_Go

# 2. 双击运行
G8160GC_manual.exe
```

浏览器自动打开 `http://localhost:8080`，**无需安装任何运行时或依赖。**

如需重新编译：

```bash
cd server
go build -o ../G8160GC_manual.exe .
```

要求 Go ≥ 1.21。

## 功能

| 功能 | 说明 |
|------|------|
| 编码自动检测 | 自动识别 UTF-8 / GB2312，设置正确的 `Content-Type` |
| 端口自适应 | 从 8080 开始自动寻找可用端口 |
| URL 路径回退 | 旧 JS 生成的错误路径自动映射到正确位置 |
| 自动打开浏览器 | 启动后自动打开默认浏览器 |
| 请求日志 | 终端实时显示非 200 请求 |

## 项目结构

```
G8160GC_Go/
├── index.html               # 新的入口页面（UTF-8, flexbox, iframe 布局）
├── server/
│   ├── main.go              # Go HTTP 服务器源码（零依赖）
│   └── go.mod               # Go 模块定义
├── G8160GC_manual.exe       # 编译后的可执行文件（8.4 MB）
├── contents/                # 斯巴鲁原始手册数据
│   ├── head.html            # 顶部导航栏
│   ├── body.html            # 主体框架
│   ├── tree0~tree9.html     # 11 个系统分类目录树
│   ├── vc.html              # 可视化汽车图解
│   ├── dtc.html             # DTC 故障码查询
│   ├── sakuin_*.html        # 关键词索引
│   ├── wiring_*.html        # 线束图索引
│   ├── *.css / *.js         # 原始样式和脚本
│   ├── img/ / image/        # UI 图标（64 个 GIF）
│   └── data/                # 内容数据
│       ├── {Sxxx}/           # 86 个章节子目录（7,126 个 HTML）
│       ├── pdf/              # 1,206 个 PDF 维修文档
│       └── grph_ent/         # 6,359 个 PNG 技术图解
├── car_info.ci              # 车辆信息（车型/年份/地区）
├── localorcd.js             # CD-ROM 检测脚本
├── PROJECT_SUMMARY.md       # 详细技术文档
├── README.md                # 本文件
├── LICENSE                  # MIT 许可证
└── .gitignore
```

## 技术栈

- **服务器**：Go 标准库（`net/http`），零外部依赖
- **入口页面**：HTML5 + CSS3 + ES5，iframe 替代 frameset
- **兼容层**：`window.bodyFrame` 代理对象，桥接旧 JS 的 frame 引用

## 许可证

本仓库中的原创代码（`server/`、`index.html`）使用 [MIT License](LICENSE)。

## 版权声明

> **斯巴鲁（SUBARU）维修手册的内容数据（`contents/` 目录下的所有 HTML、PDF、PNG、GIF 及 `car_info.ci` 等文件）版权归 SUBARU Corporation 所有。**
>
> 本仓库上传上述内容**仅为方便斯巴鲁老车主查阅和修理自己的汽车**，无任何商业目的。
>
> 如果存在侵权行为，请联系博主下架。
> 邮箱：lvgzhy@gmail.com

## 已知限制

- 仅提供 Windows/amd64 编译版本（可交叉编译至 macOS/Linux）
- `contents/data/top0/transparent.gif` 原 CD 中缺失，不影响功能
