# API Reference — JavaScript 模块接口文档

本文档描述 `image-analysis-tool` 各 JS 模块的对外导出接口。所有模块均为浏览器端运行，挂载在 `window` 对象上。

---

## 目录

1. [BlockDetector — 图像块识别引擎](#1-blockdetector--图像块识别引擎)
2. [ChopstickCounter — 筷子计数核心（HSV 路径）](#2-chopstickcounter--筷子计数核心hsv-路径)
3. [ChopstickDetector — 筷子检测核心（Otsu 路径）](#3-chopstickdetector--筷子检测核心otsu-路径)
4. [IlluminationCorrector — 光照均匀化校正](#4-illuminationcorrector--光照均匀化校正)
5. [app.js — 全局函数](#5-appjs--全局函数)

---

## 1. BlockDetector — 图像块识别引擎

**来源**：`blockDetector.js`  
**挂载**：`window.BlockDetector`

### `BlockDetector.detectBlocks(imageData, params)`

核心检测函数。对输入图像执行 HSV 分割 → 形态学操作 → 连通区域分析 → 相似度聚簇。

**参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `imageData` | `ImageData` | Canvas 的像素数据对象 |
| `params` | `Object` | 检测参数配置（见下表） |

**`params` 字段**

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `segmentMode` | `string` | `'hsv'` | 分割模式：`'hsv'` / `'auto'` / `'contour'` |
| `detectMode` | `string` | `'chopstick'` | 检测预设：`'chopstick'` / `'wood'` / `'dark'` / `'light'` / `'custom'` |
| `hMin` | `number` | `10` | HSV 色调下限 (0-360) |
| `hMax` | `number` | `35` | HSV 色调上限 (0-360) |
| `sMin` | `number` | `0.15` | HSV 饱和度下限 |
| `sMax` | `number` | `1.0` | HSV 饱和度上限 |
| `vMin` | `number` | `0.15` | HSV 明度下限 |
| `vMax` | `number` | `0.85` | HSV 明度上限 |
| `blockThreshold` | `number` | `128` | 二值化阈值（仅 `auto` 模式） |
| `similarityThreshold` | `number` | `0.7` | 块相似度阈值 (0-1) |
| `minBlockSize` | `number` | `300` | 最小块面积（像素数） |
| `maxBlockSize` | `number` | `30000` | 最大块面积（像素数） |
| `morphOpenSize` | `number` | `3` | 开运算核大小 |
| `morphCloseSize` | `number` | `5` | 闭运算核大小 |

**返回值**

| 字段 | 类型 | 说明 |
|---|---|---|
| `blocks` | `Array<Object>` | 检测到的所有图像块 |
| `groups` | `Array<Object>` | 按相似度聚簇后的分组 |
| `params` | `Object` | 实际使用的参数快照 |
| `scale` | `number` | 下采样缩放比 |
| `processingTime` | `string` | 处理耗时（ms） |
| `originalWidth` | `number` | 原始图片宽度 |
| `originalHeight` | `number` | 原始图片高度 |
| `processedWidth` | `number` | 实际处理宽度 |
| `processedHeight` | `number` | 实际处理高度 |

每个 `block` 对象包含：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 块 ID |
| `pixels` | `Array<{x,y}>` | 像素坐标数组 |
| `count` | `number` | 面积（像素数） |
| `centerX` | `number` | 中心 X |
| `centerY` | `number` | 中心 Y |
| `minX/maxX/minY/maxY` | `number` | 外接矩形边界 |
| `width/height` | `number` | 外接矩形尺寸 |
| `aspectRatio` | `number` | 宽高比 |
| `fillRatio` | `number` | 填充比（面积/外接矩形面积） |
| `isDefect` | `boolean` | 是否标记为缺陷 |

每个 `group` 对象包含：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 分组编号 |
| `blocks` | `Array<Object>` | 该组包含的所有块 |
| `avgColor` | `[r,g,b]` | 组平均颜色 |
| `avgArea` | `number` | 组平均面积 |
| `avgAspectRatio` | `number` | 组平均宽高比 |
| `avgFillRatio` | `number` | 组平均填充比 |

### `BlockDetector.drawBlockResults(imageData, groups, maxPreviewSize)`

将检测结果绘制到画布并返回 ImageData。

**参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `imageData` | `ImageData` | 原始图像数据 |
| `groups` | `Array<Object>` | `detectBlocks` 返回的分组 |
| `maxPreviewSize` | `number` | 预览图最大尺寸（px） |

**返回值**：`ImageData` — 标注后的图像数据（彩色分组框 + 编号标记）

### `BlockDetector.hsvSegmentation(imageData, hMin, hMax, sMin, sMax, vMin, vMax)`

**返回值**：`Uint8Array` — 二值化掩膜（255=前景, 0=背景）

### `BlockDetector.otsuThreshold(imageData)`

**返回值**：`number` — 计算得到的 Otsu 最优阈值

### `BlockDetector.calculateBlockSimilarity(blockA, blockB)`

**返回值**：`number` — 两块之间的相似度 (0-1)

---

## 2. ChopstickCounter — 筷子计数核心（HSV 路径）

**来源**：`chopstickCounter.js`  
**挂载**：`window.ChopstickCounter`

### `ChopstickCounter.countChopsticks(imageData, params)`

筷子计数主函数。先光照校正，再 HSV 分割 → 形态学 → 连通域分析。

**参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `imageData` | `ImageData` | 原始图像数据 |
| `params` | `Object` | 可选，见下表 |

**`params` 字段**

| 字段 | 类型 | 说明 |
|---|---|---|
| `params.illumination` | `Object` | 光照校正参数，传给 `normalizeIllumination` |
| `params.segmentation` | `Object` | HS V 分割参数：`{ hMin, hMax, sMin, sMax, vMin, vMax }` |
| `params.morphology` | `Object` | 形态学参数：`{ openingSize, closingSize }` |
| `params.filter` | `Object` | 过滤参数：`{ minSize, maxSize, minAspectRatio, maxAspectRatio }` |

**返回值**

| 字段 | 类型 | 说明 |
|---|---|---|
| `count` | `number` | 检测到的筷子数量 |
| `regions` | `Array<Object>` | 每个筷子的区域信息（坐标、尺寸、中心） |
| `correctedImage` | `ImageData` | 光照校正后的图像 |
| `resultImage` | `ImageData` | 标注后的结果图像 |
| `processingTime` | `string` | 处理耗时（ms） |
| `confidence` | `number` | 置信度 (0-99) |

### `ChopstickCounter.colorSegmentationHSV(imageData, params)`

**返回值**：`Uint8Array` — HSV 颜色分割二值掩膜

### `ChopstickCounter.connectedComponentAnalysis(binary, width, height, minSize, maxSize)`

**返回值**：`Array<Object>` — 连通区域列表

### `ChopstickCounter.morphologicalOpening(binary, width, height, kernelSize)`

**返回值**：`Uint8Array`

### `ChopstickCounter.morphologicalClosing(binary, width, height, kernelSize)`

**返回值**：`Uint8Array`

---

## 3. ChopstickDetector — 筷子检测核心（Otsu 路径）

**来源**：`chopstickDetector.js`  
**挂载**：`window.ChopstickDetector`

### `ChopstickDetector.detectChopsticks(imageData)`

使用 Otsu 自动阈值 + 背景剔除的筷子检测流程。

**参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `imageData` | `ImageData` | 原始图像数据 |

**返回值**

| 字段 | 类型 | 说明 |
|---|---|---|
| `totalCount` | `number` | 检测总数 |
| `normalCount` | `number` | 正常筷子数 |
| `defectCount` | `number` | 缺陷筷子数 |
| `normalContours` | `Array<Object>` | 正常区域列表 |
| `defectContours` | `Array<Object>` | 缺陷区域列表 |
| `resultImageData` | `ImageData` | 标注结果（绿=正常, 红=缺陷） |

### `ChopstickDetector.config`

**类型**：`Object` — 可调常量配置

| 字段 | 默认值 | 说明 |
|---|---|---|
| `BG_THRESHOLD` | `200` | 背景剔除灰度阈值 |
| `MIN_AREA` | `800` | 最小轮廓面积 |
| `MAX_AREA` | `15000` | 最大轮廓面积 |
| `MIN_ASPECT_RATIO` | `0.6` | 最小宽高比 |
| `MAX_ASPECT_RATIO` | `1.5` | 最大宽高比 |
| `DEFECT_GRAY_THRESHOLD` | `120` | 缺陷灰度判定阈值 |
| `DEFECT_RATIO_THRESHOLD` | `0.3` | 缺陷亮像素比例阈值 |

---

## 4. IlluminationCorrector — 光照均匀化校正

**来源**：`illuminationCorrector.js`  
**挂载**：`window.normalizeIllumination`（顶层函数）  
**别名对象**：`IlluminationCorrector`（含所有工具函数）

### `normalizeIllumination(imageData, params)`

光照均匀化校正主函数。

**参数**

| 参数 | 类型 | 说明 |
|---|---|---|
| `imageData` | `ImageData` | 原始图像数据 |
| `params` | `Object` | 配置参数 |

**`params` 字段**

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `enabled` | `boolean` | `true` | 是否启用校正 |
| `blurRadius` | `number` | `51` | 背景提取高斯模糊半径 |
| `gamma` | `number\|null` | `null` | Gamma 值，`null` 表示自动计算 |
| `equalize` | `boolean` | `true` | 是否直方图均衡化 |
| `brightnessTarget` | `number` | `128` | 目标平均亮度 (0-255) |

**返回值**：`ImageData` — 校正后的图像数据

### `IlluminationCorrector.convertToGrayscale(imageData)`

**返回值**：`Float32Array` — 灰度数据 (0-255)

### `IlluminationCorrector.calculateGamma(grayData)`

**返回值**：`number` — 自动计算的 Gamma 值

### `IlluminationCorrector.calculateBrightnessStats(grayData)`

**返回值**：`{ mean, min, max, variance, stdDev, range }`

### `IlluminationCorrector.calculateHistogram(grayData, bins)`

**返回值**：`Uint32Array`

### `IlluminationCorrector.histogramEqualization(grayData, width, height, clipLimit)`

**返回值**：`Float32Array`

### `IlluminationCorrector.fastGaussianBlur(gray, width, height, radius)`

**返回值**：`Float32Array` — 可分离高斯模糊

---

## 5. app.js — 全局函数

**来源**：`app.js`  
**说明**：以下函数为页面直接使用的顶层工具函数，仅供内部调用或控制台调试。

### `saveSessionState(fileName, dataUrl)`

将当前图片信息保存到 `sessionStorage`，页面刷新后可恢复。  
内部自动压缩图片至 4096px 以内、JPEG 0.85 质量。

### `clearSessionState()`

清除 sessionStorage 中保存的图片数据。

### `restoreSessionState()`

页面加载时自动调用，检测 sessionStorage 中是否有缓存的图片并恢复。

### `loadHistory()`

从 `localStorage` 读取 `blockDetectionHistory` 并渲染历史记录列表。

### `exportBlockStats()`

将当前块检测统计结果导出为文本文件并下载。

### `saveDetectionResult()`

将当前检测结果（含参数、预览图、统计摘要）保存到 localStorage。

### `window.viewHistoryDetail(index)`

查看指定索引的历史记录详情（弹出对话框）。

### `window.deleteHistoryItem(index)`

删除指定索引的历史记录。

---

## 附录：数据流图

```
用户上传图片
    │
    ├──→ processFile() → saveSessionState()
    │
    ├──→ startAnalysis()
    │       ├── loadImageData() → ImageData
    │       ├── extractBasicInfo()
    │       ├── analyzeColors()
    │       ├── detectFeatures()
    │       └── calculateImageHistogram()
    │
    ├──→ applyEnhancement()
    │       ├── applyUSMSharpen()
    │       ├── applyLaplacian()
    │       └── ... 其他增强方法
    │
    ├──→ detectImageBlocks()
    │       └── BlockDetector.detectBlocks()
    │
    └──→ 筷子计数（app.js 内）
            ├── ChopstickCounter.countChopsticks()
            └── ChopstickDetector.detectChopsticks()
```
