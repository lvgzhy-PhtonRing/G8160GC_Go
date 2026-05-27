# G8160GC — SUBARU FORESTER 维修手册 便携服务器

将 2011 款斯巴鲁森林人电子维修手册（原 CD-ROM 版本）改造为**现代浏览器可用的便携程序**。

原始手册使用 2002 年的 Web 技术（frameset、GB2312、IE 专有 API），在新浏览器中直接打开会因 `file://` 跨域限制导致所有导航功能失效。本项目提供一个 Go 编写的单文件 HTTP 服务器，自动处理编码、路径回退，双击即可运行。

## 快速开始

1. 将 `G8160GC_manual.exe` 放入手册数据目录（与 `car_info.ci` 同级）
2. 双击 `G8160GC_manual.exe`
3. 浏览器自动打开 `http://localhost:8080`

**无需安装任何运行时或依赖。**

## 功能

| 功能 | 说明 |
|------|------|
| 编码自动检测 | 自动识别 UTF-8 / GB2312，设置正确的 `Content-Type` |
| 端口自适应 | 从 8080 开始自动寻找可用端口 |
| URL 路径回退 | 旧 JS 生成的错误路径自动映射到正确位置 |
| 自动打开浏览器 | 启动后自动打开默认浏览器 |
| 请求日志 | 终端实时显示非 200 请求 |

## 手动编译

```bash
cd server
go build -o ../G8160GC_manual.exe .
```

要求 Go ≥ 1.21。

## 项目结构

```
G8160GC/
├── index.html               # 新的入口页面（UTF-8, flexbox, iframe）
├── server/
│   ├── main.go              # Go HTTP 服务器源码
│   └── go.mod               # Go 模块定义
├── G8160GC_manual.exe       # 编译后的可执行文件
├── PROJECT_SUMMARY.md       # 详细技术文档
├── README.md                # 本文件
├── LICENSE                  # MIT 许可证（仅限本 repo 中的代码）
└── .gitignore
```

## 手册数据

本仓库**不包含**斯巴鲁维修手册的内容数据。原手册数据（`contents/`、`car_info.ci` 等）需从原始 CD-ROM 获取。

将数据目录与 `G8160GC_manual.exe` 放在同一目录下即可运行。

## 技术栈

- **服务器**：Go 标准库（`net/http`），零外部依赖
- **入口页面**：HTML5 + CSS3 + ES5，iframe 替代 frameset
- **兼容层**：`window.bodyFrame` 代理对象，桥接旧 JS 的 frame 引用

## 许可证

本仓库中的代码（`server/`、`index.html`）使用 [MIT License](LICENSE)。

斯巴鲁维修手册的内容数据（HTML、PDF、PNG）版权归 **SUBARU Corporation** 所有。本仓库不包含、不分发这些内容。

## 已知限制

- 仅 Windows/amd64 编译（可交叉编译至 macOS/Linux）
- `contents/data/top0/transparent.gif` 原 CD 中缺失，不影响功能
