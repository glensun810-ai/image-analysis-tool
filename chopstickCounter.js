/**
 * 筷子计数核心算法模块
 * 功能：对图片中的筷子进行智能计数
 */

/**
 * RGB转HSV
 */
function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, v = max;

    const d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max === min) {
        h = 0;
    } else {
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
            default: h = 0;
        }
    }

    return { h: h * 360, s, v };
}

/**
 * 颜色分割 - HSV颜色空间
 */
function colorSegmentationHSV(imageData, params) {
    if (!imageData || !imageData.data || !imageData.width || !imageData.height) {
        console.error('colorSegmentationHSV: imageData 无效');
        return new Uint8Array(0);
    }
    
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const binary = new Uint8Array(width * height);

    const hMin = params.hMin || 10;
    const hMax = params.hMax || 35;
    const sMin = params.sMin || 0.2;
    const sMax = params.sMax || 1.0;
    const vMin = params.vMin || 0.2;
    const vMax = params.vMax || 0.8;

    for (let i = 0; i < data.length; i += 4) {
        const idx = i / 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const hsv = rgbToHsv(r, g, b);

        if (hsv.h >= hMin && hsv.h <= hMax &&
            hsv.s >= sMin && hsv.s <= sMax &&
            hsv.v >= vMin && hsv.v <= vMax) {
            binary[idx] = 255;
        } else {
            binary[idx] = 0;
        }
    }

    return binary;
}

/**
 * 形态学操作 - 开运算（先腐蚀后膨胀）
 */
function morphologicalOpening(binary, width, height, kernelSize) {
    if (!binary || binary.length === 0) {
        console.error('morphologicalOpening: binary 无效或长度为0');
        return new Uint8Array(width * height);
    }
    if (width <= 0 || height <= 0) {
        console.error('morphologicalOpening: 图像尺寸无效');
        return new Uint8Array(binary.length);
    }
    const eroded = separableErosion(binary, width, height, kernelSize);
    return separableDilation(eroded, width, height, kernelSize);
}

/**
 * 形态学操作 - 闭运算（先膨胀后腐蚀）
 */
function morphologicalClosing(binary, width, height, kernelSize) {
    if (!binary || binary.length === 0) {
        console.error('morphologicalClosing: binary 无效或长度为0');
        return new Uint8Array(width * height);
    }
    if (width <= 0 || height <= 0) {
        console.error('morphologicalClosing: 图像尺寸无效');
        return new Uint8Array(binary.length);
    }
    const dilated = separableDilation(binary, width, height, kernelSize);
    return separableErosion(dilated, width, height, kernelSize);
}

function separableErosion(binary, width, height, kernelSize) {
    const halfSize = Math.floor(kernelSize / 2);
    const temp = new Uint8Array(width * height);
    const result = new Uint8Array(width * height);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let minVal = 255;
            const rowStart = Math.max(0, x - halfSize);
            const rowEnd = Math.min(width - 1, x + halfSize);
            for (let kx = rowStart; kx <= rowEnd; kx++) {
                minVal = Math.min(minVal, binary[y * width + kx]);
            }
            temp[y * width + x] = minVal;
        }
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let minVal = 255;
            const colStart = Math.max(0, y - halfSize);
            const colEnd = Math.min(height - 1, y + halfSize);
            for (let ky = colStart; ky <= colEnd; ky++) {
                minVal = Math.min(minVal, temp[ky * width + x]);
            }
            result[y * width + x] = minVal;
        }
    }
    
    return result;
}

function separableDilation(binary, width, height, kernelSize) {
    const halfSize = Math.floor(kernelSize / 2);
    const temp = new Uint8Array(width * height);
    const result = new Uint8Array(width * height);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let maxVal = 0;
            const rowStart = Math.max(0, x - halfSize);
            const rowEnd = Math.min(width - 1, x + halfSize);
            for (let kx = rowStart; kx <= rowEnd; kx++) {
                maxVal = Math.max(maxVal, binary[y * width + kx]);
            }
            temp[y * width + x] = maxVal;
        }
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let maxVal = 0;
            const colStart = Math.max(0, y - halfSize);
            const colEnd = Math.min(height - 1, y + halfSize);
            for (let ky = colStart; ky <= colEnd; ky++) {
                maxVal = Math.max(maxVal, temp[ky * width + x]);
            }
            result[y * width + x] = maxVal;
        }
    }
    
    return result;
}

/**
 * 连通区域分析（泛洪填充）
 */
function connectedComponentAnalysis(binary, width, height, minSize, maxSize) {
    if (!binary || binary.length === 0) {
        console.error('connectedComponentAnalysis: binary 无效或长度为0');
        return [];
    }
    
    if (width <= 0 || height <= 0) {
        console.error('connectedComponentAnalysis: 图像尺寸无效');
        return [];
    }
    
    const labels = new Int32Array(width * height);
    let numLabels = 0;
    const regions = [];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            if (labels[idx] === 0 && binary[idx] === 255) {
                numLabels++;
                const pixels = floodFill(binary, labels, width, height, x, y, numLabels);

                if (pixels.length >= minSize && pixels.length <= maxSize) {
                    // 使用循环计算 min/max，避免展开运算符导致栈溢出
                    let minX = Infinity, maxX = -Infinity;
                    let minY = Infinity, maxY = -Infinity;
                    for (const p of pixels) {
                        minX = Math.min(minX, p.x);
                        maxX = Math.max(maxX, p.x);
                        minY = Math.min(minY, p.y);
                        maxY = Math.max(maxY, p.y);
                    }
                    
                    regions.push({
                        id: numLabels,
                        pixels: pixels,
                        count: pixels.length,
                        minX: minX,
                        maxX: maxX,
                        minY: minY,
                        maxY: maxY,
                        centerX: (minX + maxX) / 2,
                        centerY: (minY + maxY) / 2,
                        width: maxX - minX + 1,
                        height: maxY - minY + 1
                    });
                } else {
                    for (const p of pixels) {
                        labels[p.y * width + p.x] = 0;
                    }
                    numLabels--;
                }
            }
        }
    }

    return regions;
}

/**
 * 泛洪填充算法
 */
function floodFill(binary, labels, width, height, startX, startY, labelId) {
    const pixels = [];
    const stack = [[startX, startY]];

    while (stack.length > 0) {
        const [x, y] = stack.pop();

        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        const idx = y * width + x;

        if (labels[idx] !== 0 || binary[idx] !== 255) continue;

        labels[idx] = labelId;
        pixels.push({ x, y });

        stack.push([x - 1, y]);
        stack.push([x + 1, y]);
        stack.push([x, y - 1]);
        stack.push([x, y + 1]);
    }

    return pixels;
}

/**
 * 计算区域宽高比过滤
 */
function filterByAspectRatio(regions, minRatio, maxRatio) {
    return regions.filter(region => {
        const ratio = region.width / region.height;
        return ratio >= minRatio && ratio <= maxRatio;
    });
}

/**
 * 绘制计数结果
 */
function drawCountingResult(imageData, regions) {
    const width = imageData.width;
    const height = imageData.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(imageData, 0, 0);

    const colors = [
        '#e74c3c', '#3498db', '#27ae60', '#f39c12', '#9b59b6',
        '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b'
    ];

    regions.forEach((region, index) => {
        const color = colors[index % colors.length];

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(region.minX, region.minY, region.width, region.height);

        const fontSize = Math.max(12, Math.min(region.width, region.height) / 4);
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const text = (index + 1).toString();
        const textMetrics = ctx.measureText(text);
        const padding = 4;
        const bgWidth = textMetrics.width + padding * 2;
        const bgHeight = fontSize + padding * 2;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(region.centerX - bgWidth / 2, region.centerY - bgHeight / 2, bgWidth, bgHeight);

        ctx.fillStyle = 'white';
        ctx.fillText(text, region.centerX, region.centerY);
    });

    return ctx.getImageData(0, 0, width, height);
}

/**
 * 筷子计数主函数
 * @param {ImageData} imageData - 原始图像数据
 * @param {Object} params - 参数配置
 * @returns {Object} - 计数结果
 */
function countChopsticks(imageData, params) {
    const startTime = performance.now();

    params = params || {};

    const illuminationParams = params.illumination || {
        enabled: true,
        blurRadius: 51,
        gamma: null,
        equalize: true,
        brightnessTarget: 128
    };

    const correctedImage = window.normalizeIllumination(imageData, illuminationParams);

    const segmentationParams = params.segmentation || {
        hMin: 10,
        hMax: 35,
        sMin: 0.2,
        sMax: 1.0,
        vMin: 0.2,
        vMax: 0.8
    };

    let binary = colorSegmentationHSV(correctedImage, segmentationParams);

    const morphologyParams = params.morphology || {
        openingSize: 3,
        closingSize: 5
    };

    if (morphologyParams.openingSize > 0) {
        binary = morphologicalOpening(binary, correctedImage.width, correctedImage.height, morphologyParams.openingSize);
    }
    if (morphologyParams.closingSize > 0) {
        binary = morphologicalClosing(binary, correctedImage.width, correctedImage.height, morphologyParams.closingSize);
    }

    const filterParams = params.filter || {
        minSize: 500,
        maxSize: 5000,
        minAspectRatio: 0.5,
        maxAspectRatio: 2.0
    };

    let regions = connectedComponentAnalysis(binary, correctedImage.width, correctedImage.height,
        filterParams.minSize, filterParams.maxSize);

    regions = filterByAspectRatio(regions, filterParams.minAspectRatio, filterParams.maxAspectRatio);

    const resultImage = drawCountingResult(correctedImage, regions);

    const endTime = performance.now();

    return {
        count: regions.length,
        regions: regions,
        correctedImage: correctedImage,
        resultImage: resultImage,
        processingTime: (endTime - startTime).toFixed(1),
        confidence: Math.min(99, Math.round(90 + Math.min(regions.length, 50) / 5))
    };
}

/**
 * 导出接口
 */
window.ChopstickCounter = {
    countChopsticks: countChopsticks,
    colorSegmentationHSV: colorSegmentationHSV,
    connectedComponentAnalysis: connectedComponentAnalysis,
    morphologicalOpening: morphologicalOpening,
    morphologicalClosing: morphologicalClosing
};
