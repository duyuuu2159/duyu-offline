<img src="./docs/duyu-cover.webp" width="100%" alt="风帆航线">

# 风帆小径 · Drift Regatta

[English](README.md)　·　**[双击就能玩](#start-here)**　·　[合集源码 ZIP](https://github.com/duyuuu2159/duyu-offline/archive/refs/heads/main.zip)　·　[项目目录](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.zh-CN.md)

在合集的 **apps/driftregatta/** 目录中运行下文命令。

在七乘七的海图上转动风标，让一至三艘帆船同时抵达各自的灯塔。航线可以交叉，**相遇的时刻不能相同**。

![初照：第一个港口](docs/first-light.png)

[规则与数据结构](docs/rules.md) · [MIT](LICENSE)

<a name="start-here"></a>

## 双击就能玩

源码目录打开 **index.html**；便携版只需 **driftregatta.html**。无须安装、联网或注册。右上角可切换中英文及音效。

1. 看清小船旁白色三角形的初始方向。点击金色风标，每次顺时针旋转 90°；右键或 Shift + 点击反向转动。
2. 第一关把箭头从向左转到向上，按「扬帆出发」。船每拍走一格，在风标处按箭头转向，碰到同色、同形状标记的灯塔就靠岸。
3. 全部归港即可过关，途中收集全部海星则记满星。岛礁、越界、走错港口、相撞、迎面换位或陷入循环都会结束本次航行。拖动回放条或点两侧箭头逐拍查看。下方会列出每艘船的坐标、航向、转弯、拾星和靠岸状态。例如第一关满星航线第 3 拍在 D5 拾到海星，第 5 拍转向上方。
4. 提示只调整一枚参考航线需要的风标，也能撤销。全部 18 张海图都可以直接选，另有按本机日期生成的每日航线。

「航线码」可跨设备恢复海图和风标，不含进度、分数或设备信息。试试 `L01:3`。关闭页面前可复制当前航线码；重新打开从第一关开始，浏览器允许时保留完成记录、语言、音效和速度。禁止本地存储仍可游玩。

**键盘与触摸**：Tab 选择风标，空格或回车操作焦点按钮；焦点不在输入控件或按钮时，空格出发或停止。Z 撤销，H 提示，R 重置，Esc 停止或关闭对话框。航行速度可切换为 1 倍、2 倍或即时，系统偏好减少动态时默认即时。

<img src="docs/touch.png" width="300" alt="触摸设备完成第一关后回放航迹">

## 本地开发

需要 Node 20 或更新版本；引擎测试和构建不需要安装依赖。

```sh
npm test
node tools/inline.cjs driftregatta.html
```

只创建新文件，不覆盖已有 HTML。可选的浏览器回归检查需要 Node 能加载 `playwright-core`，并用环境变量 `BROWSER_EXE` 指定 Chromium 系浏览器路径。运行 `node tests/browser.cjs`，用 `STUDIO_PATH` 指定便携版，用 `QA_OUT` 指定截图目录。测试在离线状态完成全部 18 张海图，还会检查回放、键盘、触屏和无存储模式。

本项目是格子逻辑游戏，不模拟真实风力。每日航线围绕 18 组原创路线变换，不保证每天拓扑完全不同。插画、逻辑、音效合成代码均在仓库中。

---

接着逛　·　[LanternLoop](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/lanternloop) — 灯火回路　·　[26 款中文离线工具与游戏](https://github.com/duyuuu2159/duyuuu2159/blob/main/README.zh-CN.md#offline)
