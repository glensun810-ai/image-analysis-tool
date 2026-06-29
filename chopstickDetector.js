/**
 * 图像棒材计数算法（简化版）
 * 使用Otsu阈值替代自适应阈值，提高可靠性
 */

const CHOPSTICK_CONFIG = {
    BG_THRESHOLD: 200,
    MIN_AREA: 800,
    MAX_AREA: 15000,
    MIN_ASPECT_RATIO: 0.6,
    MAX_ASPECT_RATIO: 1.5,
    DEFECT_GRAY_THRESHOLD: 120,
    DEFECT_RATIO_THRESHOLD: 0.3
};

function rgbToGray(r, g, b) {
    return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

function otsuThreshold(gray, width, height) {
    let hist = new Uint32Array(256).fill(0);
    let nonZeroCount = 0;
    for (let i = 0; i < gray.length; i++) {
        if (gray[i] > 0) {
            hist[gray[i]]++;
            nonZeroCount++;
        }
    }
    
    if (nonZeroCount === 0) return 128;
    
    let total = nonZeroCount;
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * hist[i];
    
    let sumB = 0, wB = 0, maxVar = 0, threshold = 0;
    
    for (let t = 0; t < 256; t++) {
        wB += hist[t];
        if (wB === 0) continue;
        let wF = total - wB;
        if (wF === 0) break;
        
        sumB += t * hist[t];
        let mB = sumB / wB;
        let mF = (sum - sumB) / wF;
        
        let varBetween = wB * wF * (mB - mF) * (mB - mF);
        
        if (varBetween > maxVar) {
            maxVar = varBetween;
            threshold = t;
        }
    }
    
    return threshold;
}

function morphologicalClosing(binary, width, height, kernelSize) {
    const half = Math.floor(kernelSize / 2);
    let temp = new Uint8Array(width * height);
    let result = new Uint8Array(width * height);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let maxVal = 0;
            for (let ky = -half; ky <= half; ky++) {
                for (let kx = -half; kx <= half; kx++) {
                    const nx = x + kx, ny = y + ky;
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        maxVal = Math.max(maxVal, binary[ny * width + nx]);
                    }
                }
            }
            temp[y * width + x] = maxVal;
        }
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let minVal = 255;
            for (let ky = -half; ky <= half; ky++) {
                for (let kx = -half; kx <= half; kx++) {
                    const nx = x + kx, ny = y + ky;
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        minVal = Math.min(minVal, temp[ny * width + nx]);
                    }
                }
            }
            result[y * width + x] = minVal;
        }
    }
    
    return result;
}

function findContours(binary, width, height) {
    const visited = new Uint8Array(width * height);
    const contours = [];
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            if (binary[idx] === 255 && visited[idx] === 0) {
                const contour = [];
                const queue = [[x, y]];
                
                while (queue.length > 0) {
                    const [cx, cy] = queue.shift();
                    const cIdx = cy * width + cx;
                    
                    if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
                    if (visited[cIdx] === 1 || binary[cIdx] !== 255) continue;
                    
                    visited[cIdx] = 1;
                    contour.push({ x: cx, y: cy });
                    
                    queue.push([cx - 1, cy]);
                    queue.push([cx + 1, cy]);
                    queue.push([cx, cy - 1]);
                    queue.push([cx, cy + 1]);
                }
                
                if (contour.length > 0) {
                    contours.push(contour);
                }
            }
        }
    }
    
    return contours;
}

function filterContours(contours) {
    const filtered = [];
    
    for (const contour of contours) {
        const area = contour.length;
        
        if (area < CHOPSTICK_CONFIG.MIN_AREA || area > CHOPSTICK_CONFIG.MAX_AREA) {
            continue;
        }
        
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        
        for (const pt of contour) {
            if (pt.x < minX) minX = pt.x;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.y < minY) minY = pt.y;
            if (pt.y > maxY) maxY = pt.y;
        }
        
        const width = maxX - minX + 1;
        const height = maxY - minY + 1;
        const aspectRatio = height > 0 ? width / height : 0;
        
        if (aspectRatio < CHOPSTICK_CONFIG.MIN_ASPECT_RATIO || 
            aspectRatio > CHOPSTICK_CONFIG.MAX_ASPECT_RATIO) {
            continue;
        }
        
        const sumX = contour.reduce((s, pt) => s + pt.x, 0);
        const sumY = contour.reduce((s, pt) => s + pt.y, 0);
        
        filtered.push({
            contour: contour,
            stats: {
                minX, maxX, minY, maxY,
                width, height,
                area,
                centerX: sumX / contour.length,
                centerY: sumY / contour.length,
                aspectRatio
            }
        });
    }
    
    return filtered;
}

function classifyDefects(filteredContours, gray, width, height) {
    const normalContours = [];
    const defectContours = [];
    
    for (const item of filteredContours) {
        const contour = item.contour;
        
        let sumGray = 0;
        let brightCount = 0;
        const pixelCount = contour.length;
        
        for (const pt of contour) {
            const grayVal = gray[pt.y * width + pt.x];
            sumGray += grayVal;
            if (grayVal > CHOPSTICK_CONFIG.DEFECT_GRAY_THRESHOLD) {
                brightCount++;
            }
        }
        
        const meanGray = pixelCount > 0 ? sumGray / pixelCount : 0;
        const brightRatio = pixelCount > 0 ? brightCount / pixelCount : 0;
        
        const isDefect = meanGray > CHOPSTICK_CONFIG.DEFECT_GRAY_THRESHOLD || 
                         brightRatio > CHOPSTICK_CONFIG.DEFECT_RATIO_THRESHOLD;
        
        const result = {
            contour: contour,
            stats: item.stats,
            meanGray: meanGray,
            brightRatio: brightRatio,
            isDefect: isDefect
        };
        
        if (isDefect) {
            defectContours.push(result);
        } else {
            normalContours.push(result);
        }
    }
    
    return { normalContours, defectContours };
}

function drawChopstickResults(imageData, normalContours, defectContours) {
    const width = imageData.width;
    const height = imageData.height;
    
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(imageData, 0, 0);
    
    let labelNum = 1;
    const allContours = [...normalContours, ...defectContours];
    allContours.sort((a, b) => a.stats.centerY - b.stats.centerY);
    
    for (const item of allContours) {
        const contour = item.contour;
        const isDefect = item.isDefect;
        
        const color = isDefect ? '#ff0000' : '#00ff00';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        if (contour.length > 0) {
            ctx.moveTo(contour[0].x, contour[0].y);
            for (let i = 1; i < contour.length; i++) {
                ctx.lineTo(contour[i].x, contour[i].y);
            }
            ctx.closePath();
        }
        ctx.stroke();
        
        ctx.fillStyle = color;
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelNum.toString(), item.stats.centerX, item.stats.centerY);
        
        labelNum++;
    }
    
    const statsText = `总数: ${allContours.length} | 正常: ${normalContours.length} | 缺陷: ${defectContours.length}`;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.font = '14px Arial';
    ctx.strokeText(statsText, 20, 30);
    ctx.fillText(statsText, 20, 30);
    
    return ctx.getImageData(0, 0, width, height);
}

function detectChopsticks(imageData) {
    console.log('[ChopstickDetector] 开始检测...');
    
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    
    // Step 1: Convert to gray
    const gray = new Uint8Array(width * height);
    for (let i = 0; i < data.length; i += 4) {
        gray[i / 4] = rgbToGray(data[i], data[i + 1], data[i + 2]);
    }
    
    // Step 2: Background removal
    const bgMask = new Uint8Array(width * height);
    for (let i = 0; i < gray.length; i++) {
        bgMask[i] = gray[i] > CHOPSTICK_CONFIG.BG_THRESHOLD ? 0 : 255;
    }
    
    // Step 3: Morphological closing
    const closed = morphologicalClosing(bgMask, width, height, 5);
    
    // Step 4: Apply mask to gray
    const maskedGray = new Uint8Array(width * height);
    for (let i = 0; i < gray.length; i++) {
        maskedGray[i] = closed[i] === 255 ? gray[i] : 0;
    }
    
    // Step 5: Otsu threshold
    const thresh = otsuThreshold(maskedGray, width, height);
    console.log(`  Otsu阈值: ${thresh}`);
    
    const binary = new Uint8Array(width * height);
    for (let i = 0; i < binary.length; i++) {
        binary[i] = maskedGray[i] > 0 && maskedGray[i] < thresh ? 255 : 0;
    }
    
    // Step 6: Morphological closing to fill gaps
    const finalBinary = morphologicalClosing(binary, width, height, 3);
    
    // Step 7: Find contours
    const contours = findContours(finalBinary, width, height);
    console.log(`  原始轮廓: ${contours.length}`);
    
    // Step 8: Filter contours
    const filtered = filterContours(contours);
    console.log(`  过滤后: ${filtered.length}`);
    
    // Step 9: Classify defects
    const classifyResult = classifyDefects(filtered, gray, width, height);
    console.log(`  正常: ${classifyResult.normalContours.length}, 缺陷: ${classifyResult.defectContours.length}`);
    
    // Step 10: Draw results
    const resultImageData = drawChopstickResults(imageData, classifyResult.normalContours, classifyResult.defectContours);
    
    console.log('[ChopstickDetector] 检测完成!');
    
    return {
        totalCount: filtered.length,
        normalCount: classifyResult.normalContours.length,
        defectCount: classifyResult.defectContours.length,
        normalContours: classifyResult.normalContours,
        defectContours: classifyResult.defectContours,
        resultImageData: resultImageData
    };
}

window.ChopstickDetector = {
    detectChopsticks: detectChopsticks,
    config: CHOPSTICK_CONFIG
};