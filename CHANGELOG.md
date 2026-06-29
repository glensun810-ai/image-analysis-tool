# Changelog

## [v1.0.0] - 2026-06-29

### 新增
- **基础图片分析**：上传、预览、基本信息提取（尺寸/格式/大小）、RGB 色彩分析、颜色直方图、通道组合预览、图像特征检测（边缘/亮度/对比度）
- **图像增强**：USM 锐化、拉普拉斯锐化、Sobel 边缘检测、灰度化 + 对比度拉伸、4 种预设方案（通用/强锐化/柔和/边缘检测），前后对比预览 + 下载
- **图像块识别**（`blockDetector.js`）：HSV 颜色空间分割、可分离形态学操作（腐蚀/膨胀/开闭运算）、连通区域分析（泛洪填充）、Otsu 自动阈值、相似度聚簇、结果可视化 + 分组图例
- **智能筷子计数 — 双算法路径**：
  - `chopstickCounter.js`：HSV 分割 + 光照校正 + 连通域分析
  - `chopstickDetector.js`：灰度 Otsu 阈值 + 背景剔除 + 缺陷分类（霉变检测）
- **光照均匀化校正**（`illuminationCorrector.js`）：高斯模糊背景建模、亮度归一化、直方图均衡化（CLAHE）、Gamma 校正（自动/手动）
- **历史记录持久化**：localStorage 存储检测结果，支持查看/删除
- **会话状态持久化**：sessionStorage 存储当前图片，页面刷新后自动恢复图片（v1.0.0 追加）
- **Python 参考实现**（`chopstick_counter.py`）：OpenCV 版筷子检测算法
- **测试系统**（`test_images/`）：6 大类测试图片（正常/缺陷/尺寸/干扰/光照/真实场景），含生成脚本和完整测试指南

### 文档
- `README.md` — 项目概述与快速开始
- `algorithm_doc.md` — 算法步骤详解（Python 版）
- `chopstick-counting-solution.md` — 筷子计数方案设计文档
- `CHANGELOG.md` — 版本变更记录
- `API.md` — JavaScript 模块接口参考
- `DEPLOY.md` — 部署与运行环境指南
- `test_images/test_guide.md` — 测试图片使用说明

### 技术栈
- HTML5 Canvas + 原生 JavaScript（零依赖前端）
- CSS3 响应式设计
- Python 3 + OpenCV（参考实现）
