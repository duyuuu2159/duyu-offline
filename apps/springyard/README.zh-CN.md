<img src="./docs/duyu-cover.webp" width="100%" alt="弹簧动效">

# Springyard 弹簧动效编辑器

[English](README.md)　·　**[让火箭飞一次](#start-here)**　·　[合集源码 ZIP](https://github.com/duyuuu2159/duyu-offline/archive/refs/heads/main.zip)　·　[项目目录](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.zh-CN.md)

在合集的 **apps/springyard/** 目录中运行下文命令。

拖动起点和终点，调出想要的回弹，再把动画导出成不用 JavaScript 就能播放的网页。编辑器和素材都在本地，支持中文和英文。

![火箭竞速场景：下方有四条时间轨道，右侧显示火箭的终点参数和弹簧曲线](docs/cover.zh-CN.png)

**指定启动语言。** 讲解弹簧参数时，可以让团队打开同一语言的编辑器。要发给只看结果的人，请导出播放页。 在浏览器地址栏给文件名加 `?lang=zh-CN`（例如 `springyard.html?lang=zh-CN`）或 `?lang=en`。不带参数时沿用原来的选择方式，打开后仍可切换。

[工程示例](examples) · [MIT 许可](LICENSE)

<a name="start-here"></a>

## 让火箭飞一次

下载并解压源码，保留同级的 `src/` 文件夹，双击 [index.html](index.html)。如果拿到的是打包好的 **Springyard.html** 编辑器，直接打开这一个文件即可。不需要服务器、账号或安装步骤。

1. 在「火箭竞速」里选中「火箭」，点「起点」后将火箭拖到发射处，再切到「终点」调整落点。打开「运动路径」能直接拖动两端的圆点；按住 Shift 拖动火箭可平移整条路径。
2. 把弹簧预设从「弹跳」切到「临界」，拖动曲线观察火箭如何逐渐靠近终点而不再冲过头。把「阻尼」调低，回弹就回来了。
3. 拖动时间轴上的色块可调整延迟，拖动两端可裁剪时长。修改播放键旁的总时长，各图层的时间会按比例伸缩。选好「循环」「往返」或「单次」，按空格播放。
4. 关页前点「保存」下载 JSON。**工程只保存在内存里，不会自动存盘。** 修改后刷新或关闭页面时，浏览器会提醒你先保存。下次点「打开」，或把 JSON 拖进编辑器继续改。

想试试错峰入场，可以打开[寻蜜之旅](examples/meadow.json)；想调旋转，试试[扭矩测试](examples/workshop.json)。「场景」里的整套预设会替换工程，操作可以撤销；「仅替换背景」会保留所有图层。叠加到其他画面时可以选透明背景。[手机触控界面](docs/mobile.zh-CN.png)。

## 该发哪种文件？

| 文件 | 用途 |
| --- | --- |
| JSON | 可重新编辑的 v1 工程，包含隐藏图层。 |
| 独立 HTML | 单文件内嵌矢量画面和动画样式，不含脚本。它是播放页，**不是编辑器**。 |
| 内联 SVG 标记 + 动画 CSS | 在网页头部引入样式表，把 SVG 源码粘贴到正文。用 `<img>` 引入时，页面样式无法驱动内部动画。 |

导出按原速播放，预览倍速不写入文件。系统开启「减少动态效果」时，播放页显示终点姿态。给父元素设置 `--sy-play-state: paused` 可暂停内嵌动画。多个导出作品请分别放进独立页面或 iframe，避免 SVG ID 和关键帧名称冲突。

**快捷键**（焦点不在输入框中时）：空格播放或暂停，←/→ 步进 16 毫秒（按住 Shift 为 100 毫秒），Home/End 跳转首尾，F 专注预览，? 打开指南。Ctrl/Cmd + Z 撤销，加 Shift 重做；Ctrl/Cmd + D 复制图层，Ctrl/Cmd + S / O 保存或打开。

## 技术细节与边界

- 画布尺寸为 960 × 540，支持 1–16 层内置矢量图形，最上方的轨道显示在最前。每层的起点和终点均可设置横纵坐标、旋转角度、缩放百分比和透明度。工程总长 250–12,000 毫秒，单个片段至少 100 毫秒，导入上限为 128 KiB。
- [弹簧求解器](src/core.js)根据刚度、阻尼、质量直接计算指定时刻的零初速阶跃响应，拖动播放头无需逐帧重算。片段最后 20% 会平滑过渡到终点，即使阻尼为零也能准时停下。
- [导出器](src/export.js)先以 24 Hz 为基础采样，再对弯曲明显的部分细分。浏览器通过 CSS 关键帧近似还原运动，不需要加载求解器。时间较长且阻尼较低的片段可能生成较大的样式表。
- 当前可选 16 种内置图形，不导入任意 SVG，也不导出视频。

## 本地开发和验收

只有开发时需要 Node.js 20 或以上版本。单测和打包无需第三方依赖。以下为 PowerShell 命令：

```powershell
npm.cmd test
node tools/inline.cjs "$PWD\dist\Springyard.html"
```

请指定**尚不存在的绝对路径**；打包时会嵌入 MIT 许可证，不会覆盖已有文件。

在仓库根目录也可以直接用 Node 调用模型：

```js
const model = require('.');
const output = require('./src/export.js');
const scene = model.validate(require('./examples/orbit.json'));
console.log(model.sample(scene.tracks[0], 680)); // 时间单位：毫秒
const html = output.html(scene); // 返回独立播放页字符串
```

可选的浏览器验收需要单独提供 Chromium 内核浏览器和 Playwright Core。将下方路径改成你本机的浏览器路径：

```powershell
npm.cmd install --prefix "$PWD\.qa\driver" --no-save --ignore-scripts playwright-core@1.66.1
$env:NODE_PATH = "$PWD\.qa\driver\node_modules"
$env:BROWSER_EXE = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
npm.cmd run test:browser
$env:STUDIO_PATH = "$PWD\dist\Springyard.html"
$env:QA_OUT = "$PWD\.qa\bundle"
npm.cmd run test:browser
```

[浏览器验收脚本](tests/browser.cjs)在离线环境中检查 11 种窗口宽度、触控、中英文切换、JSON 往返导入，在 33 个时刻比较编辑器与导出页实际渲染的变换矩阵及透明度。截图、下载文件和 `summary.json` 保存在 `.qa/browser/` 或由 `QA_OUT` 指定的绝对目录。

[MIT 许可证](LICENSE) · npm 包标记为 private，防止误发布到软件仓库。

---

接着逛　·　[Inkmotion](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/inkmotion) — 逐帧动画　·　[26 款中文离线工具与游戏](https://github.com/duyuuu2159/duyuuu2159/blob/main/README.zh-CN.md#offline)
