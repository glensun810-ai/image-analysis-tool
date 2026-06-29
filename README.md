# 🖼️ Image Analysis Tool

> 工业视觉图片分析工具 —— 基于 HTML5 Canvas 的纯前端解决方案，聚焦**筷子端面智能计数与缺陷检测**。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

---

## ✨ 功能特性

### 📊 基础图片分析
- 图片上传（拖拽 / 点击选择），**刷新页面自动恢复**上次打开的图片
- 基本信息提取：尺寸、文件大小、格式
- **RGB 色彩分析**：各通道统计、颜色直方图
- **通道组合预览**：R/G/B 独立开关，实时混合
- **图像特征检测**：边缘强度、亮度 / 对比度

### 🎨 图像增强
- **USM 锐化**（Unsharp Mask）：半径 / 强度 / 阈值可调
- **拉普拉斯锐化** · **Sobel 边缘检测**
- **灰度化 + 对比度拉伸**
- **预设方案**：通用增强 / 强锐化 / 柔和 / 边缘检测
- 前后对比预览，支持下载增强结果

### 🔍 图像块识别
- **HSV 颜色空间分割**：H/S/V 阈值可调
- **预设模式**：筷子检测 / 木色 / 深色 / 浅色 / 自定义
- **高性能形态学操作**：可分离核实现，O(n×k)
- **连通区域分析** + **Otsu 自动阈值**
- **智能聚簇**：基于交并比、长宽比、填充率的分组
- 结果可视化 + 历史记录（localStorage 持久化）

### 🥢 智能筷子计数
- **两套算法路径**：
  - **HSV 分割路径**（`chopstickCounter.js`）—— 光照校正 + 颜色分割 + 连通域
  - **Otsu 路径**（`chopstickDetector.js`）—— 背景剔除 + 自动阈值 + 缺陷分类
- **光照均匀化校正**：高斯模糊背景建模 + 直方图均衡 + Gamma 校正
- **缺陷检测**：基于灰度统计的霉变判别
- 绿色 / 红色标注区分正常与缺陷筷子

### 🐍 Python 参考实现
- OpenCV 版筷子检测参考代码，用于算法快速验证与参数调优

### 🧪 测试系统
- 合成测试图生成脚本
- 分类测试图片：正常 / 缺陷 / 尺寸 / 干扰 / 光照 / 真实场景
- 完整测试指南与预期指标

---

## 📁 项目结构

```
image-analysis-tool/
├── index.html                   # v1 主页面
├── index-2.html                 # v2 主页面（功能完整版）
├── app.js                       # 主应用逻辑（UI + 分析 + 增强 + 计数）
├── styles.css                   # 全部样式
├── blockDetector.js             # 图像块识别引擎
├── chopstickCounter.js          # 筷子计数核心（HSV 路径）
├── chopstickDetector.js         # 筷子检测核心（Otsu 路径）
├── illuminationCorrector.js     # 光照均匀化校正模块
├── chopstick_counter.py         # OpenCV 参考实现
│
├── CHANGELOG.md                 # 版本变更记录
├── API.md                       # JS 模块接口文档
├── DEPLOY.md                    # 部署与运行环境指南
├── algorithm_doc.md             # 算法技术文档（Python 版）
├── chopstick-counting-solution.md  # 筷子计数方案设计文档
├── README.md                    # 本文件
│
├── run-tests.sh                 # 自动化测试脚本
├── test-block-detector.js       # 块检测单元测试
├── test-verify.js               # 验证测试
├── test-chopstick-counter.html  # 筷子计数测试页
├── test-chopstick-simple.html   # 简化版测试页
│
└── test_images/                 # 测试系统
    ├── generate_test_images.py  # 测试图片生成脚本
    ├── generate_synthetic.py    # 合成图生成脚本
    ├── test_guide.md            # 测试指南
    └── output/                  # 生成的测试图片
        ├── normal/              # 正常排列
        ├── defective/           # 含缺陷
        ├── sizes/               # 不同尺寸
        ├── interference/        # 干扰因素
        ├── lighting/            # 光照变化
        └── realistic/           # 真实场景
```

---

## 🚀 快速开始

```bash
# 1. 启动 HTTP 服务器
cd image-analysis-tool
python3 -m http.server 8080

# 2. 浏览器访问
open http://localhost:8080/index-2.html
```

上传图片后即可使用全部功能：
- **"开始分析"** → 获取基础信息、色彩分析、直方图、特征检测
- **"图像块识别"** → HSV 分割 / Otsu 自动阈值 / 聚簇分组
- **"智能筷子计数"** → 筷子端面计数 + 缺陷检测

> 刷新页面后，当前图片和历史记录都会自动恢复。

---

## 📚 文档索引

| 文档 | 说明 |
|---|---|
| [`API.md`](API.md) | JS 模块接口参考（函数签名、参数、返回值） |
| [`DEPLOY.md`](DEPLOY.md) | 部署指南（Nginx / Docker / 性能调优 / 安全） |
| [`CHANGELOG.md`](CHANGELOG.md) | 版本变更记录 |
| [`algorithm_doc.md`](algorithm_doc.md) | 算法步骤详解（Python OpenCV 版） |
| [`chopstick-counting-solution.md`](chopstick-counting-solution.md) | 筷子计数方案设计（JS 版） |
| [`test_images/test_guide.md`](test_images/test_guide.md) | 测试图片说明与测试流程 |

---

## 🛠 技术栈

| 技术 | 用途 |
|---|---|
| HTML5 Canvas | 图片渲染、像素级操作 |
| 原生 JavaScript | 全部算法实现（零依赖） |
| CSS3 | 响应式界面、动画 |
| OpenCV (Python) | 参考算法验证 |

---

## 📐 算法流程

```
输入图片
  ├─ 基础分析 → 尺寸 / 色彩 / 直方图 / 特征
  ├─ 图像增强 → USM锐化 / 拉普拉斯 / Sobel / 对比度
  ├─ 块识别   → HSV分割 → 形态学 → 连通域 → 聚簇
  └─ 筷子计数 → 光照校正 → 颜色分割 / Otsu → 缺陷分类 → 计数
```

---

## 🎯 性能指标

| 指标 | 目标 |
|---|---|
| 正常筷子检测准确率 | ≥ 95% |
| 缺陷筷子检测准确率 | ≥ 90% |
| 分析处理时间 | < 5 秒 |
| 最大支持尺寸 | 4096 × 4096 |

---

## 项目背景

本工具源于工业视觉培训课程的实践项目，从真实筷子生产质检场景出发，实现了从图像采集、预处理、分割分析到缺陷检测的完整计算机视觉流水线。全部算法在手写实现（不依赖 OpenCV.js），展示底层图像处理原理。

---

## 📄 License

MIT
