# 部署指南

## 运行方式

本项目为纯前端应用，只需一个静态文件服务器即可运行。

### 方式一：Python HTTP 服务器（开发调试）

```bash
cd image-analysis-tool
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080/index-2.html
```

### 方式二：Node.js HTTP 服务器

```bash
npx http-server . -p 8080
```

### 方式三：Nginx 生产部署

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/image-analysis-tool;
    index index-2.html;

    # 启用 gzip 压缩 JS/CSS
    gzip on;
    gzip_types text/plain text/css application/javascript image/jpeg image/png;

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # 安全头
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options SAMEORIGIN;
}
```

### 方式四：Docker 部署

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

```bash
docker build -t image-analysis-tool .
docker run -d -p 8080:80 image-analysis-tool
```

---

## 浏览器兼容性

| 浏览器 | 最低版本 | 说明 |
|---|---|---|
| Chrome | 60+ | 完全支持 |
| Firefox | 55+ | 完全支持 |
| Safari | 12+ | 完全支持 |
| Edge | 79+ | 完全支持 |
| IE | 不支持 | 缺少 Canvas 和 ES6 支持 |

**要求**：支持 HTML5 Canvas、`FileReader`、`sessionStorage`、`localStorage`、ES2015+。

---

## 性能调优

### 图片尺寸建议
- 推荐最大尺寸：**4096 × 4096 px**
- 超大图片会自动下采样到 768px 进行处理（`blockDetector.js` 中的 `MAX_PROCESS_SIZE`）

### 内存使用
- 全部处理在浏览器端完成，不占用服务器内存
- 单张 4000×3000 图片约占用 48MB 内存（RGBA）
- 测试图片建议控制在 5MB 以内

### 处理时间
- 基础分析：< 1s
- 图像增强：< 2s
- 块识别：< 5s（768px 上限）
- 筷子计数：< 3s

---

## 安全注意事项

1. **纯客户端处理**：图片不上传服务器，隐私安全
2. **数据存储**：历史记录存储在浏览器 `localStorage`，不清除则永久保留
3. **图片缓存**：`sessionStorage` 保存当前图片（标签页关闭后自动释放）
4. **HTTPS 推荐**：如果部署到公网，建议配置 HTTPS

---

## 测试环境

```bash
# 启动测试服务器
python3 -m http.server 8093

# 运行测试脚本
bash run-tests.sh

# 浏览器访问测试页面
# http://localhost:8093/test-chopstick-counter.html
# http://localhost:8093/test-chopstick-simple.html
```

## 目录结构说明

部署时仅需以下文件，其余为开发/测试资源：

```
# 生产部署最小集
index-2.html       # 主页面
app.js             # 应用逻辑
styles.css         # 样式
blockDetector.js   # 块检测引擎（可选，只用计数可省略）
chopstickCounter.js  # 筷子计数 HSV 路径
chopstickDetector.js  # 筷子计数 Otsu 路径
illuminationCorrector.js  # 光照校正
```
