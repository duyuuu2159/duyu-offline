# 鱼与瑜 · 离线工具箱

[English](README.md)　·　[下载中文离线版](https://github.com/duyuuu2159/duyuuu2159/raw/refs/heads/main/downloads/duyu-offline-zh.zip)

26 个应用装进一个文件夹。把下载的 ZIP 完整解压，打开 **index.html**，按 **/** 搜「分镜」挑几帧画面，或者搜「灯路」玩一局。无需安装或启动服务器。

## 图像与动效

- [snapfolio](apps/snapfolio/README.zh-CN.md) — 离线整理照片并分享轻量选片册，不上传原图。
- [frameport](apps/frameport/README.zh-CN.md) — 为本地视频制作分镜，记录时间码、抽帧与制作备注。
- [inkmotion](apps/inkmotion/README.zh-CN.md) — 逐帧绘制草图动画，让锦鲤动起来。
- [springyard](apps/springyard/README.zh-CN.md) — 调整弹簧物理参数，制作轻快灵动的入场动画。
- [prismpress](apps/prismpress/README.zh-CN.md) — 将照片拆分为印刷色版，并预览油墨叠印效果。
- [gridglyph](apps/gridglyph/README.zh-CN.md) — 绘制像素字形并导出可安装的 TrueType 字体。
- [lorerail](apps/lorerail/README.zh-CN.md) — 创作分支叙事，并导出独立 HTML 阅读器。

## 声音

- [chordharbor](apps/chordharbor/README.zh-CN.md) — 反向检索吉他和弦指型，并组合更顺畅的和弦进行。
- [pulseweft](apps/pulseweft/README.zh-CN.md) — 编排富有表现力的鼓点，并导出 WAV 或 MIDI。
- [timbregrove](apps/timbregrove/README.zh-CN.md) — 在轻量音效工作台中叠加可复现的自然声与合成声。
- [tracklens](apps/tracklens/README.zh-CN.md) — 试听波形切点，并按精确音频帧边界拆分 WAV。

## 制作与地图

- [foliofold](apps/foliofold/README.zh-CN.md) — 排版可双面打印的小册子，并预览 PDF 校样。
- [foldcrate](apps/foldcrate/README.zh-CN.md) — 根据盒型尺寸生成含面板、裁切线和折线的包装展开图。
- [reliefmint](apps/reliefmint/README.zh-CN.md) — 把照片转换为闭合浮雕网格，并导出 STL 或 OBJ 供 3D 打印。
- [topoquilt](apps/topoquilt/README.zh-CN.md) — 从高程网格制作等高线海报，并查看沿线地形剖面。

## 数据与排期

- [branchglass](apps/branchglass/README.zh-CN.md) — 用易读 JSON 差异区分记录移动与内容修改。
- [flowatlas](apps/flowatlas/README.zh-CN.md) — 绘制桑基图并审计流向，定位每个单位的去处与损耗。
- [shelfdelta](apps/shelfdelta/README.zh-CN.md) — 对比目录快照，快速找出文件变大或变小的位置。
- [stackgarden](apps/stackgarden/README.zh-CN.md) — 按完整调用路径比较 CPU 火焰图，拆分自身耗时与子调用耗时。
- [cuebreeze](apps/cuebreeze/README.zh-CN.md) — 用双窗提词器练习定时讲稿，并查看彩排节奏报告。
- [weekwheel](apps/weekwheel/README.zh-CN.md) — 跨时区安排会议，尽量减少所有参与者的深夜工作。

## 游戏与学习

- [driftregatta](apps/driftregatta/README.zh-CN.md) — 根据风向标规划航线，让三艘船穿越交错路径。
- [fridgeflow](apps/fridgeflow/README.zh-CN.md) — 把“优先使用”排序做成离线小游戏，减少食物浪费。
- [lanternloop](apps/lanternloop/README.zh-CN.md) — 一笔画成闭合路径，点亮村庄并走过四季。
- [loomlogic](apps/loomlogic/README.zh-CN.md) — 对照列计数与环的位置，解开织带主题逻辑谜题。
- [recallpier](apps/recallpier/README.zh-CN.md) — 离线复习抽认卡并分享卡组，不分享个人学习记录。

## 开发

使用 Python 3.12+ 与 Node 24。打包时指定新 ZIP 文件名。单个应用的命令要在对应的 apps/ 子目录运行。

    python -B scripts/offline.py check
    python -B scripts/offline.py test
    python -B scripts/offline.py build --out dist/collection.zip

[来源与版本](sources.json) · [MIT](LICENSE)。各应用保留独立许可，图标见 [Lucide 声明](launcher/licenses/lucide.txt)。各子目录的工作流仅为原始记录，合集通过根工作流执行测试和打包。
