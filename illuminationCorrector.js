/**
 * 光照均匀化校正模块
 * 功能：消除环境光导致的亮度不均匀，确保后续图像处理准确性
 */

/**
 * 将RGB图像转换为灰度图
 */
function convertToGrayscale(imageData) {
    if (!imageData || !imageData.data || !imageData.width || !imageData.height) {
        console.error('convertToGrayscale: imageData 无效');
        throw new Error('无效的图像数据');
    }

    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const gray = new Float32Array(width * height);

    for (let i = 0; i < data.length; i += 4) {
        const idx = i / 4;
        gray[idx] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    return gray;
}

/**
 * 计算图像直方图
 */
function calculateHistogram(grayData, bins = 256) {
    if (!grayData || grayData.length === 0) {
        console.error('calculateHistogram: grayData 无效或长度为0');
        return new Uint32Array(bins).fill(0);
    }
    const hist = new Uint32Array(bins).fill(0);
    for (let i = 0; i < grayData.length; i++) {
        const val = Math.min(bins - 1, Math.max(0, Math.round(grayData[i])));
        hist[val]++;
    }
    return hist;
}

/**
 * 计算累积直方图
 */
function calculateCumulativeHistogram(hist) {
    const cum = new Uint32Array(hist.length);
    cum[0] = hist[0];
    for (let i = 1; i < hist.length; i++) {
        cum[i] = cum[i - 1] + hist[i];
    }
    return cum;
}

/**
 * 直方图均衡化（自适应）
 */
function histogramEqualization(grayData, width, height, clipLimit = 0.03) {
    if (!grayData || grayData.length === 0) {
        console.error('histogramEqualization: grayData 无效或长度为0');
        return new Float32Array(width * height).fill(128);
    }
    
    const bins = 256;
    const hist = calculateHistogram(grayData, bins);
    
    const totalPixels = width * height;
    if (totalPixels <= 0) {
        console.error('histogramEqualization: 图像尺寸无效');
        return new Float32Array(grayData.length).fill(128);
    }
    
    const maxCount = totalPixels * clipLimit;
    
    let clippedSum = 0;
    for (let i = 0; i < bins; i++) {
        if (hist[i] > maxCount) {
            clippedSum += hist[i] - maxCount;
            hist[i] = maxCount;
        }
    }
    
    const avg = clippedSum / bins;
    for (let i = 0; i < bins; i++) {
        hist[i] += avg;
    }
    
    const cum = calculateCumulativeHistogram(hist);
    const minCum = cum.find(v => v > 0) || 0;
    
    const result = new Float32Array(grayData.length);
    for (let i = 0; i < grayData.length; i++) {
        const val = Math.min(bins - 1, Math.max(0, Math.round(grayData[i])));
        result[i] = ((cum[val] - minCum) / (totalPixels - minCum)) * 255;
    }
    
    return result;
}

/**
 * 快速高斯模糊（可分离，优化大半径）
 */
function fastGaussianBlur(gray, width, height, radius) {
    if (!gray || gray.length === 0) {
        console.error('fastGaussianBlur: gray 无效或长度为0');
        return new Float32Array(width * height).fill(128);
    }
    
    if (radius < 1) return gray;

    const radiusInt = Math.max(1, Math.round(radius));
    const kernel = createGaussianKernel(radiusInt);
    const temp = new Float32Array(gray.length);
    const result = new Float32Array(gray.length);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let sum = 0, weightSum = 0;

            for (let kx = -radiusInt; kx <= radiusInt; kx++) {
                const sx = Math.min(Math.max(x + kx, 0), width - 1);
                const weight = kernel[kx + radiusInt];
                sum += gray[y * width + sx] * weight;
                weightSum += weight;
            }

            temp[y * width + x] = sum / weightSum;
        }
    }

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let sum = 0, weightSum = 0;

            for (let ky = -radiusInt; ky <= radiusInt; ky++) {
                const sy = Math.min(Math.max(y + ky, 0), height - 1);
                const weight = kernel[ky + radiusInt];
                sum += temp[sy * width + x] * weight;
                weightSum += weight;
            }

            result[y * width + x] = sum / weightSum;
        }
    }

    return result;
}

/**
 * 创建高斯核
 */
function createGaussianKernel(radius) {
    const size = radius * 2 + 1;
    const kernel = new Float32Array(size);
    const sigma = radius / 3;
    let sum = 0;

    for (let i = 0; i < size; i++) {
        const x = i - radius;
        kernel[i] = Math.exp(-(x * x) / (2 * sigma * sigma));
        sum += kernel[i];
    }

    for (let i = 0; i < size; i++) {
        kernel[i] /= sum;
    }

    return kernel;
}

/**
 * 计算图像平均亮度
 */
function calculateMeanBrightness(grayData) {
    let sum = 0;
    for (let i = 0; i < grayData.length; i++) {
        sum += grayData[i];
    }
    return sum / grayData.length;
}

/**
 * 计算图像亮度统计
 */
function calculateBrightnessStats(grayData) {
    if (!grayData || grayData.length === 0) {
        console.error('calculateBrightnessStats: grayData 无效或长度为0');
        return {
            mean: 128,
            min: 0,
            max: 255,
            variance: 0,
            stdDev: 0,
            range: 255
        };
    }

    let sum = 0;
    let minVal = Infinity;
    let maxVal = -Infinity;
    let count = 0;
    
    for (let i = 0; i < grayData.length; i++) {
        const val = grayData[i];
        sum += val;
        minVal = Math.min(minVal, val);
        maxVal = Math.max(maxVal, val);
        count++;
    }
    
    const mean = count > 0 ? sum / count : 128;
    let variance = 0;
    for (let i = 0; i < grayData.length; i++) {
        variance += Math.pow(grayData[i] - mean, 2);
    }
    variance = count > 0 ? variance / count : 0;
    
    return {
        mean: mean,
        min: minVal === Infinity ? 0 : minVal,
        max: maxVal === -Infinity ? 255 : maxVal,
        variance: variance,
        stdDev: Math.sqrt(variance),
        range: (maxVal === -Infinity ? 255 : maxVal) - (minVal === Infinity ? 0 : minVal)
    };
}

/**
 * 自动计算Gamma值（改进版）
 */
function calculateGamma(grayData) {
    const stats = calculateBrightnessStats(grayData);
    
    const normalizedMean = stats.mean / 255;
    
    if (normalizedMean < 0.01) return 1.0;
    
    const targetMean = 0.5;
    let gamma = Math.log(targetMean) / Math.log(normalizedMean);
    
    gamma = Math.max(0.3, Math.min(3.0, gamma));
    
    return gamma;
}

/**
 * 限制值在0-255范围内
 */
function clamp(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * 光照均匀化校正主函数（改进版）
 * @param {ImageData} imageData - 原始图像数据
 * @param {Object} params - 参数配置
 * @param {boolean} params.enabled - 是否启用光照校正
 * @param {number} params.blurRadius - 背景提取高斯模糊半径
 * @param {number|null} params.gamma - Gamma校正系数（null表示自动计算）
 * @param {boolean} params.equalize - 是否启用直方图均衡化
 * @param {number} params.brightnessTarget - 目标平均亮度（0-255）
 * @returns {ImageData} - 校正后的图像数据
 */
function normalizeIllumination(imageData, params) {
    if (!imageData || !imageData.data || !imageData.width || !imageData.height) {
        console.error('normalizeIllumination: imageData 无效');
        throw new Error('无效的图像数据');
    }

    if (!params.enabled) {
        const result = new ImageData(imageData.width, imageData.height);
        result.data.set(imageData.data);
        return result;
    }

    const width = imageData.width;
    const height = imageData.height;
    const srcData = imageData.data;
    const totalPixels = width * height;
    
    if (totalPixels <= 0) {
        console.error('normalizeIllumination: 图像尺寸无效');
        throw new Error('图像尺寸无效');
    }

    const gray = convertToGrayscale(imageData);

    const blurRadius = params.blurRadius || 51;
    const background = fastGaussianBlur(gray, width, height, blurRadius);

    const normalized = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
        normalized[i] = gray[i] / (background[i] + 0.01);
    }

    const normalizedStats = calculateBrightnessStats(normalized);
    const targetMean = params.brightnessTarget || 128;
    const scaleFactor = targetMean / normalizedStats.mean;

    const scaled = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
        scaled[i] = normalized[i] * scaleFactor;
    }

    let gamma = params.gamma;
    if (gamma === null || gamma === undefined) {
        gamma = calculateGamma(scaled);
    }

    const gammaCorrected = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
        gammaCorrected[i] = Math.pow(Math.max(0, scaled[i] / 255), gamma) * 255;
    }

    let finalGray = gammaCorrected;
    
    if (params.equalize !== false) {
        finalGray = histogramEqualization(gammaCorrected, width, height);
    }

    const result = new ImageData(width, height);
    const dstData = result.data;

    for (let i = 0; i < srcData.length; i += 4) {
        const pixelIdx = i / 4;
        const origGray = 0.299 * srcData[i] + 0.587 * srcData[i + 1] + 0.114 * srcData[i + 2];

        if (origGray > 0) {
            const ratio = finalGray[pixelIdx] / origGray;
            dstData[i] = clamp(srcData[i] * ratio);
            dstData[i + 1] = clamp(srcData[i + 1] * ratio);
            dstData[i + 2] = clamp(srcData[i + 2] * ratio);
        } else {
            dstData[i] = 0;
            dstData[i + 1] = 0;
            dstData[i + 2] = 0;
        }
        dstData[i + 3] = srcData[i + 3];
    }

    return result;
}

/**
 * 导出接口
 */
window.normalizeIllumination = normalizeIllumination;

const IlluminationCorrector = {
    normalizeIllumination: normalizeIllumination,
    convertToGrayscale: convertToGrayscale,
    calculateGamma: calculateGamma,
    calculateBrightnessStats: calculateBrightnessStats,
    calculateHistogram: calculateHistogram,
    histogramEqualization: histogramEqualization,
    fastGaussianBlur: fastGaussianBlur
};