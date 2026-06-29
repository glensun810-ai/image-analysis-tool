/**
 * 图像块识别模块（高性能版）
 * 针对真实筷子图片优化
 */

const MAX_PROCESS_SIZE = 768;
const MAX_BLOCKS = 200;
const MAX_ITERATIONS = 10000000;

function hsvSegmentationFast(imageData, hMin, hMax, sMin, sMax, vMin, vMax) {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const binary = new Uint8Array(width * height);
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        
        if (d === 0) continue;
        
        let h;
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
        h *= 360;
        
        const s = d / max;
        const v = max / 255;
        
        if (h >= hMin && h <= hMax && s >= sMin && s <= sMax && v >= vMin && v <= vMax) {
            binary[i / 4] = 255;
        }
    }
    return binary;
}

function downscaleImage(imageData, maxSize) {
    const width = imageData.width;
    const height = imageData.height;
    
    if (width <= maxSize && height <= maxSize) {
        return { imageData, scale: 1 };
    }
    
    const scale = maxSize / Math.max(width, height);
    const newWidth = Math.floor(width * scale);
    const newHeight = Math.floor(height * scale);
    
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = width;
    srcCanvas.height = height;
    const srcCtx = srcCanvas.getContext('2d');
    srcCtx.putImageData(imageData, 0, 0);
    
    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = newWidth;
    dstCanvas.height = newHeight;
    const dstCtx = dstCanvas.getContext('2d');
    
    dstCtx.drawImage(srcCanvas, 0, 0, width, height, 0, 0, newWidth, newHeight);
    
    return { imageData: dstCtx.getImageData(0, 0, newWidth, newHeight), scale };
}

function separableErosion(binary, width, height, kernelSize) {
    const halfSize = Math.floor(kernelSize / 2);
    const temp = new Uint8Array(width * height);
    const result = new Uint8Array(width * height);
    
    for (let y = 0; y < height; y++) {
        const rowStart = y * width;
        for (let x = 0; x < width; x++) {
            let minVal = 255;
            const start = Math.max(0, x - halfSize);
            const end = Math.min(width - 1, x + halfSize);
            for (let k = start; k <= end; k++) {
                minVal = Math.min(minVal, binary[rowStart + k]);
            }
            temp[rowStart + x] = minVal;
        }
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let minVal = 255;
            const start = Math.max(0, y - halfSize);
            const end = Math.min(height - 1, y + halfSize);
            for (let k = start; k <= end; k++) {
                minVal = Math.min(minVal, temp[k * width + x]);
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
        const rowStart = y * width;
        for (let x = 0; x < width; x++) {
            let maxVal = 0;
            const start = Math.max(0, x - halfSize);
            const end = Math.min(width - 1, x + halfSize);
            for (let k = start; k <= end; k++) {
                maxVal = Math.max(maxVal, binary[rowStart + k]);
            }
            temp[rowStart + x] = maxVal;
        }
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let maxVal = 0;
            const start = Math.max(0, y - halfSize);
            const end = Math.min(height - 1, y + halfSize);
            for (let k = start; k <= end; k++) {
                maxVal = Math.max(maxVal, temp[k * width + x]);
            }
            result[y * width + x] = maxVal;
        }
    }
    
    return result;
}

function morphologicalOpening(binary, width, height, kernelSize) {
    return separableDilation(separableErosion(binary, width, height, kernelSize), width, height, kernelSize);
}

function morphologicalClosing(binary, width, height, kernelSize) {
    return separableErosion(separableDilation(binary, width, height, kernelSize), width, height, kernelSize);
}

function watershedSegmentation(binary, width, height) {
    const markers = new Int32Array(width * height).fill(0);
    let markerId = 1;
    
    const labels = new Int32Array(width * height).fill(0);
    let numLabels = 0;
    const tempBinary = binary.slice();
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            if (labels[idx] === 0 && tempBinary[idx] === 255) {
                numLabels++;
                const queue = [[x, y]];
                
                while (queue.length > 0) {
                    const [cx, cy] = queue.shift();
                    const cidx = cy * width + cx;
                    
                    if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
                    if (labels[cidx] !== 0 || tempBinary[cidx] !== 255) continue;
                    
                    labels[cidx] = numLabels;
                    
                    queue.push([cx + 1, cy]);
                    queue.push([cx - 1, cy]);
                    queue.push([cx, cy + 1]);
                    queue.push([cx, cy - 1]);
                }
            }
        }
    }
    
    const distance = new Float32Array(width * height).fill(0);
    
    for (let label = 1; label <= numLabels; label++) {
        const mask = new Uint8Array(width * height);
        for (let i = 0; i < width * height; i++) {
            mask[i] = labels[i] === label ? 255 : 0;
        }
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (mask[y * width + x] === 255) {
                    let minDist = Infinity;
                    for (let dy = -5; dy <= 5; dy++) {
                        for (let dx = -5; dx <= 5; dx++) {
                            const nx = x + dx;
                            const ny = y + dy;
                            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                if (mask[ny * width + nx] === 0) {
                                    const dist = Math.sqrt(dx * dx + dy * dy);
                                    minDist = Math.min(minDist, dist);
                                }
                            }
                        }
                    }
                    distance[y * width + x] = Math.max(distance[y * width + x], minDist);
                }
            }
        }
    }
    
    return labels;
}

function floodFillStats(binary, labels, width, height, startX, startY, labelId, targetVal, data) {
    let count = 0;
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let sumR = 0, sumG = 0, sumB = 0;
    
    const queue = [[startX, startY]];
    
    while (queue.length > 0) {
        const [x, y] = queue.shift();
        
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        const idx = y * width + x;
        
        if (labels[idx] !== 0 || binary[idx] !== targetVal) continue;
        
        labels[idx] = labelId;
        count++;
        
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        
        const rgbIdx = idx * 4;
        sumR += data[rgbIdx];
        sumG += data[rgbIdx + 1];
        sumB += data[rgbIdx + 2];
        
        queue.push([x - 1, y]);
        queue.push([x + 1, y]);
        queue.push([x, y - 1]);
        queue.push([x, y + 1]);
    }
    
    const rectWidth = maxX - minX + 1;
    const rectHeight = maxY - minY + 1;
    const rectArea = rectWidth * rectHeight;
    
    return {
        count: count,
        minX: minX,
        maxX: maxX,
        minY: minY,
        maxY: maxY,
        width: rectWidth,
        height: rectHeight,
        area: count,
        rectArea: rectArea,
        aspectRatio: rectWidth / rectHeight,
        fillRatio: count / rectArea,
        avgColor: {
            r: Math.round(sumR / count),
            g: Math.round(sumG / count),
            b: Math.round(sumB / count)
        }
    };
}

function calculateBlockSimilarity(block1, block2) {
    const colorDiff = Math.sqrt(
        Math.pow(block1.avgColor.r - block2.avgColor.r, 2) +
        Math.pow(block1.avgColor.g - block2.avgColor.g, 2) +
        Math.pow(block1.avgColor.b - block2.avgColor.b, 2)
    );
    const colorSimilarity = 1 - Math.min(colorDiff / 441.67, 1);
    
    const areaDiff = Math.abs(block1.area - block2.area);
    const maxArea = Math.max(block1.area, block2.area);
    const sizeSimilarity = 1 - Math.min(areaDiff / maxArea, 1);
    
    const ratioDiff = Math.abs(block1.aspectRatio - block2.aspectRatio);
    const shapeSimilarity = 1 - Math.min(ratioDiff / 2, 1);
    
    const fillDiff = Math.abs(block1.fillRatio - block2.fillRatio);
    const fillSimilarity = 1 - Math.min(fillDiff / 0.5, 1);
    
    return colorSimilarity * 0.35 + sizeSimilarity * 0.25 + shapeSimilarity * 0.25 + fillSimilarity * 0.15;
}

function calculateCircularity(area, width, height) {
    const boundingRadius = Math.min(width, height) / 2;
    const circleArea = Math.PI * boundingRadius * boundingRadius;
    return area / circleArea;
}

function detectBlocksByContour(imageData, params) {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const totalPixels = width * height;
    
    const gray = new Uint8Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
        const idx = i * 4;
        gray[i] = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
    }
    
    let thresh = params.threshold;
    if (!thresh) {
        thresh = otsuThreshold(imageData);
        if (thresh <= 5) {
            let darkCount = 0;
            for (let i = 0; i < totalPixels; i++) {
                if (gray[i] < 128) darkCount++;
            }
            if (darkCount > totalPixels * 0.1) {
                thresh = 128;
            } else {
                thresh = 50;
            }
        }
    }
    
    if (params.detectMode === 'chopstick' && thresh > 120) {
        thresh = 120;
    }
    
    const detectDark = params.detectDark !== false;
    
    const binary = new Uint8Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
        binary[i] = detectDark ? (gray[i] <= thresh ? 255 : 0) : (gray[i] > thresh ? 255 : 0);
    }
    
    // 筷子检测模式：添加形态学操作和更严格的过滤
    if (params.detectMode === 'chopstick') {
        // 开运算去除小噪点
        const opened = morphologicalOpening(binary, width, height, 3);
        // 闭运算填充小缝隙
        const closed = morphologicalClosing(opened, width, height, 5);
        
        // 使用闭运算结果进行连通区域分析
        const labels = new Int32Array(totalPixels).fill(0);
        let numLabels = 0;
        const blocks = [];
        
        // 计算平均面积用于动态阈值
        const avgBlockArea = (width * height) / 25; // 假设约25个块
        const minArea = avgBlockArea * 0.3;
        const maxArea = avgBlockArea * 2.0;
        
        for (let y = 0; y < height && blocks.length < MAX_BLOCKS; y++) {
            for (let x = 0; x < width && blocks.length < MAX_BLOCKS; x++) {
                const idx = y * width + x;
                if (labels[idx] === 0 && closed[idx] === 255) {
                    numLabels++;
                    const result = floodFillStats(closed, labels, width, height, x, y, numLabels, 255, data);
                    
                    // 筷子检测模式：严格的过滤条件
                    if (result.count >= minArea && result.count <= maxArea) {
                        const aspectRatio = result.aspectRatio;
                        const fillRatio = result.fillRatio;
                        
                        // 过滤条件：
                        // 1. 宽高比在 0.7-1.4 之间（近似方形）
                        // 2. 填充率 > 0.55（排除细长的缝隙）
                        // 3. 面积在合理范围内
                        if (aspectRatio >= 0.7 && aspectRatio <= 1.4 && fillRatio > 0.55) {
                            const circularity = calculateCircularity(result.count, result.width, result.height);
                            
                            blocks.push({
                                id: numLabels,
                                regionId: numLabels,
                                centerX: (result.minX + result.maxX) / 2,
                                centerY: (result.minY + result.maxY) / 2,
                                minX: result.minX,
                                maxX: result.maxX,
                                minY: result.minY,
                                maxY: result.maxY,
                                width: result.width,
                                height: result.height,
                                area: result.count,
                                rectArea: result.rectArea,
                                aspectRatio: aspectRatio,
                                fillRatio: fillRatio,
                                circularity: circularity,
                                avgColor: result.avgColor
                            });
                        }
                    }
                }
            }
        }
        
        return blocks;
    }
    
    const labels = new Int32Array(totalPixels).fill(0);
    let numLabels = 0;
    const blocks = [];
    const minSize = params.minSize || 30;
    const maxSize = params.maxSize || 5000;
    
    for (let y = 0; y < height && blocks.length < MAX_BLOCKS; y++) {
        for (let x = 0; x < width && blocks.length < MAX_BLOCKS; x++) {
            const idx = y * width + x;
            if (labels[idx] === 0 && binary[idx] === 255) {
                numLabels++;
                const result = floodFillStats(binary, labels, width, height, x, y, numLabels, 255, data);
                
                if (result.count >= minSize && result.count <= maxSize) {
                    const circularity = calculateCircularity(result.count, result.width, result.height);
                    
                    blocks.push({
                        id: numLabels,
                        regionId: numLabels,
                        centerX: (result.minX + result.maxX) / 2,
                        centerY: (result.minY + result.maxY) / 2,
                        minX: result.minX,
                        maxX: result.maxX,
                        minY: result.minY,
                        maxY: result.maxY,
                        width: result.width,
                        height: result.height,
                        area: result.count,
                        rectArea: result.rectArea,
                        aspectRatio: result.aspectRatio,
                        fillRatio: result.fillRatio,
                        circularity: circularity,
                        avgColor: result.avgColor
                    });
                }
            }
        }
    }
    
    return blocks;
}

function detectBlocks(imageData, params) {
    params = params || {};
    
    const startTime = performance.now();
    
    const { imageData: scaledData, scale } = downscaleImage(imageData, MAX_PROCESS_SIZE);
    const width = scaledData.width;
    const height = scaledData.height;
    const data = scaledData.data;
    const totalPixels = width * height;
    
    const scaledMinSize = Math.floor((params.minSize || 50) * scale);
    const scaledMaxSize = Math.floor((params.maxSize || 10000) * scale);
    
    let blocks = [];
    
    if (params.detectMode === 'contour' || params.detectMode === 'chopstick') {
        blocks = detectBlocksByContour(scaledData, { ...params, minSize: scaledMinSize, maxSize: scaledMaxSize });
    } else {
        let binary;
        const hMin = (params.hRange && params.hRange[0]) || 15;
        const hMax = (params.hRange && params.hRange[1]) || 30;
        const sMin = (params.sRange && params.sRange[0]) || 0.2;
        const sMax = (params.sRange && params.sRange[1]) || 0.8;
        const vMin = (params.vRange && params.vRange[0]) || 0.2;
        const vMax = (params.vRange && params.vRange[1]) || 0.85;
        
        if (params.useHSV === true) {
            binary = hsvSegmentationFast(scaledData, hMin, hMax, sMin, sMax, vMin, vMax);
        } else {
            const thresh = params.threshold || otsuThreshold(scaledData);
            const gray = new Uint8Array(totalPixels);
            for (let i = 0; i < totalPixels; i++) {
                const idx = i * 4;
                gray[i] = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
            }
            binary = new Uint8Array(totalPixels);
            const detectDark = params.detectDark || false;
            for (let i = 0; i < totalPixels; i++) {
                binary[i] = detectDark ? (gray[i] <= thresh ? 255 : 0) : (gray[i] > thresh ? 255 : 0);
            }
        }
        
        if (params.morphology !== false) {
            const openingSize = params.openingSize || 3;
            const closingSize = params.closingSize || 5;
            if (openingSize > 0) binary = morphologicalOpening(binary, width, height, openingSize);
            if (closingSize > 0) binary = morphologicalClosing(binary, width, height, closingSize);
        }
        
        const labels = new Int32Array(totalPixels);
        let numLabels = 0;
        const targetVal = 255;
        const minSize = scaledMinSize;
        const maxSize = scaledMaxSize;
        
        let iterations = 0;
        for (let y = 0; y < height && blocks.length < MAX_BLOCKS; y++) {
            for (let x = 0; x < width && blocks.length < MAX_BLOCKS; x++) {
                iterations++;
                if (iterations > MAX_ITERATIONS) break;
                
                const idx = y * width + x;
                if (labels[idx] === 0 && binary[idx] === targetVal) {
                    numLabels++;
                    const result = floodFillStats(binary, labels, width, height, x, y, numLabels, targetVal, data);
                    
                    if (result.count >= minSize && result.count <= maxSize) {
                        blocks.push({
                            id: numLabels,
                            regionId: numLabels,
                            centerX: (result.minX + result.maxX) / 2,
                            centerY: (result.minY + result.maxY) / 2,
                            minX: result.minX,
                            maxX: result.maxX,
                            minY: result.minY,
                            maxY: result.maxY,
                            width: result.width,
                            height: result.height,
                            area: result.area,
                            rectArea: result.rectArea,
                            aspectRatio: result.aspectRatio,
                            fillRatio: result.fillRatio,
                            avgColor: result.avgColor
                        });
                    }
                }
            }
            if (iterations > MAX_ITERATIONS) break;
        }
    }
    
    for (const block of blocks) {
        block.centerX /= scale;
        block.centerY /= scale;
        block.minX /= scale;
        block.maxX /= scale;
        block.minY /= scale;
        block.maxY /= scale;
        block.width /= scale;
        block.height /= scale;
        block.area /= (scale * scale);
    }
    
    if (params.detectMode === 'chopstick') {
        for (const block of blocks) {
            const avgGray = Math.round(0.299 * block.avgColor.r + 0.587 * block.avgColor.g + 0.114 * block.avgColor.b);
            const isDefect = avgGray > 150;
            block.isDefect = isDefect;
            block.avgGray = avgGray;
        }
    }
    
    const groups = [];
    const used = new Set();
    const simThreshold = params.similarityThreshold || 0.6;
    
    for (let i = 0; i < blocks.length; i++) {
        if (used.has(i)) continue;
        
        const group = {
            id: groups.length + 1,
            blocks: [blocks[i]],
            avgColor: { ...blocks[i].avgColor },
            avgArea: blocks[i].area,
            avgAspectRatio: blocks[i].aspectRatio,
            avgFillRatio: blocks[i].fillRatio
        };
        used.add(i);
        
        for (let j = i + 1; j < blocks.length; j++) {
            if (used.has(j)) continue;
            
            const similarity = calculateBlockSimilarity(blocks[i], blocks[j]);
            if (similarity >= simThreshold) {
                group.blocks.push(blocks[j]);
                used.add(j);
                
                const n = group.blocks.length;
                group.avgColor.r = Math.round((group.avgColor.r * (n - 1) + blocks[j].avgColor.r) / n);
                group.avgColor.g = Math.round((group.avgColor.g * (n - 1) + blocks[j].avgColor.g) / n);
                group.avgColor.b = Math.round((group.avgColor.b * (n - 1) + blocks[j].avgColor.b) / n);
                group.avgArea = Math.round((group.avgArea * (n - 1) + blocks[j].area) / n);
                group.avgAspectRatio = (group.avgAspectRatio * (n - 1) + blocks[j].aspectRatio) / n;
                group.avgFillRatio = (group.avgFillRatio * (n - 1) + blocks[j].fillRatio) / n;
            }
        }
        
        groups.push(group);
    }
    
    groups.sort((a, b) => b.blocks.length - a.blocks.length);
    groups.forEach((g, idx) => g.id = idx + 1);
    
    const endTime = performance.now();
    
    return {
        blocks: blocks,
        groups: groups,
        params: params,
        scale: scale,
        processingTime: (endTime - startTime).toFixed(1),
        originalWidth: imageData.width,
        originalHeight: imageData.height,
        processedWidth: width,
        processedHeight: height
    };
}

function otsuThreshold(imageData) {
    const hist = new Uint32Array(256).fill(0);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        hist[gray]++;
    }
    const totalPixels = imageData.width * imageData.height;
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sumB = 0, weightB = 0, maxVariance = 0, threshold = 128;
    for (let i = 0; i < 256; i++) {
        weightB += hist[i];
        if (weightB === 0) continue;
        const weightF = totalPixels - weightB;
        if (weightF === 0) break;
        sumB += i * hist[i];
        const meanB = sumB / weightB;
        const meanF = (sum - sumB) / weightF;
        const variance = weightB * weightF * Math.pow(meanB - meanF, 2);
        if (variance > maxVariance) {
            maxVariance = variance;
            threshold = i;
        }
    }
    return threshold;
}

function drawBlockResults(imageData, groups, maxPreviewSize) {
    const width = imageData.width;
    const height = imageData.height;
    
    const previewScale = maxPreviewSize ? maxPreviewSize / Math.max(width, height) : 1;
    const drawWidth = Math.floor(width * previewScale);
    const drawHeight = Math.floor(height * previewScale);
    
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = width;
    srcCanvas.height = height;
    const srcCtx = srcCanvas.getContext('2d');
    srcCtx.putImageData(imageData, 0, 0);
    
    const canvas = document.createElement('canvas');
    canvas.width = drawWidth;
    canvas.height = drawHeight;
    const ctx = canvas.getContext('2d');
    
    ctx.drawImage(srcCanvas, 0, 0, drawWidth, drawHeight);
    
    const groupColors = [
        '#e74c3c', '#3498db', '#27ae60', '#f39c12', '#9b59b6',
        '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b'
    ];
    
    for (const group of groups) {
        const color = groupColors[(group.id - 1) % groupColors.length];
        
        for (const block of group.blocks) {
            let strokeColor = color;
            if (block.isDefect !== undefined) {
                strokeColor = block.isDefect ? '#e74c3c' : '#27ae60';
            }
            
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = Math.max(1, Math.round(2 * previewScale));
            ctx.strokeRect(
                block.minX * previewScale, 
                block.minY * previewScale, 
                block.width * previewScale, 
                block.height * previewScale
            );
            
            const fontSize = Math.max(10, Math.min(block.width, block.height) / 4 * previewScale);
            ctx.font = `bold ${fontSize}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            let text = group.id.toString();
            if (block.isDefect) {
                text = '×';
            }
            
            const textMetrics = ctx.measureText(text);
            const padding = Math.max(2, Math.round(4 * previewScale));
            const bgWidth = textMetrics.width + padding * 2;
            const bgHeight = fontSize + padding * 2;
            
            let bgColor = 'rgba(0, 0, 0, 0.7)';
            if (block.isDefect !== undefined) {
                bgColor = block.isDefect ? 'rgba(231, 76, 60, 0.8)' : 'rgba(39, 174, 96, 0.8)';
            }
            
            ctx.fillStyle = bgColor;
            ctx.fillRect(
                block.centerX * previewScale - bgWidth / 2, 
                block.centerY * previewScale - bgHeight / 2, 
                bgWidth, 
                bgHeight
            );
            
            ctx.fillStyle = 'white';
            ctx.fillText(text, block.centerX * previewScale, block.centerY * previewScale);
        }
    }
    
    return ctx.getImageData(0, 0, drawWidth, drawHeight);
}

window.BlockDetector = {
    detectBlocks: detectBlocks,
    drawBlockResults: drawBlockResults,
    hsvSegmentation: hsvSegmentationFast,
    otsuThreshold: otsuThreshold,
    calculateBlockSimilarity: calculateBlockSimilarity,
    MAX_PROCESS_SIZE: MAX_PROCESS_SIZE,
    MAX_BLOCKS: MAX_BLOCKS
};