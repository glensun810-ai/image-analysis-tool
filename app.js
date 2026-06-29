/**
 * 图片分析工具 - JavaScript
 * 功能：图片上传、预览、分析、结果展示
 */

// DOM元素引用
const uploadSection = document.getElementById('uploadSection');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const btnSelect = document.getElementById('btnSelect');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const btnAnalyze = document.getElementById('btnAnalyze');
const btnReset = document.getElementById('btnReset');
const progressSection = document.getElementById('progressSection');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const resultsSection = document.getElementById('resultsSection');
const btnNewAnalysis = document.getElementById('btnNewAnalysis');
const originalCanvas = document.getElementById('originalCanvas');
const channelMixCanvas = document.getElementById('channelMixCanvas');
const channelR = document.getElementById('channelR');
const channelG = document.getElementById('channelG');
const channelB = document.getElementById('channelB');
const channelMixInfo = document.getElementById('channelMixInfo');

// 增强功能DOM元素
const enhanceBeforeCanvas = document.getElementById('enhanceBeforeCanvas');
const enhanceAfterCanvas = document.getElementById('enhanceAfterCanvas');
const sharpenRadius = document.getElementById('sharpenRadius');
const sharpenAmount = document.getElementById('sharpenAmount');
const threshold = document.getElementById('threshold');
const sharpenRadiusVal = document.getElementById('sharpenRadiusVal');
const sharpenAmountVal = document.getElementById('sharpenAmountVal');
const thresholdVal = document.getElementById('thresholdVal');
const btnApplyEnhance = document.getElementById('btnApplyEnhance');
const btnResetEnhance = document.getElementById('btnResetEnhance');
const btnDownloadEnhanced = document.getElementById('btnDownloadEnhanced');
const methodBtns = document.querySelectorAll('.method-btn');
const methodDesc = document.getElementById('methodDesc');
const presetBtns = document.querySelectorAll('.preset-btn');

// 图像块识别DOM元素
const blockThreshold = document.getElementById('blockThreshold');
const blockThresholdVal = document.getElementById('blockThresholdVal');
const similarityThreshold = document.getElementById('similarityThreshold');
const similarityThresholdVal = document.getElementById('similarityThresholdVal');

const blockSizePercentMode = document.getElementById('blockSizePercentMode');
const minBlockSizePercent = document.getElementById('minBlockSizePercent');
const minBlockSizePercentVal = document.getElementById('minBlockSizePercentVal');
const minBlockSizePxHint = document.getElementById('minBlockSizePxHint');
const maxBlockSizePercent = document.getElementById('maxBlockSizePercent');
const maxBlockSizePercentVal = document.getElementById('maxBlockSizePercentVal');
const maxBlockSizePxHint = document.getElementById('maxBlockSizePxHint');
const minBlockSizePx = document.getElementById('minBlockSizePx');
const minBlockSizePxVal = document.getElementById('minBlockSizePxVal');
const maxBlockSizePx = document.getElementById('maxBlockSizePx');
const maxBlockSizePxVal = document.getElementById('maxBlockSizePxVal');
const percentModeContainer = document.querySelector('.percent-mode-container');
const pixelModeContainer = document.querySelector('.pixel-mode-container');

const btnDetectBlocks = document.getElementById('btnDetectBlocks');
const btnExportStats = document.getElementById('btnExportStats');
const btnSaveResult = document.getElementById('btnSaveResult');
const btnClearHistory = document.getElementById('btnClearHistory');
const btnRefreshBlocks = document.getElementById('btnRefreshBlocks');
const btnResetBlocks = document.getElementById('btnResetBlocks');
const blockPreviewCanvas = document.getElementById('blockPreviewCanvas');
const blockStats = document.getElementById('blockStats');
const blockLegend = document.getElementById('blockLegend');
const historyList = document.getElementById('historyList');

// 当前图片数据
let currentFile = null;
let currentImageData = null;
let currentOriginalData = null;  // 存储原始图片数据用于通道混合
let currentEnhancedData = null;  // 存储增强后的图片数据
let currentEnhancementMethod = 'usm';

// 图像块识别数据
let detectedBlocks = [];
let blockGroups = [];
let currentDetectionResult = null;

// 基础分析指标（供历史记录保存使用）
let currentGrayAvg = null;
let currentDominantColor = null;
let currentSharpness = null;
let currentEdgeDensity = null;
let currentImageType = null;

// 筷子计数DOM元素
const illuminationEnabled = document.getElementById('illuminationEnabled');
const illuminationEnabledVal = document.getElementById('illuminationEnabledVal');
const blurRadius = document.getElementById('blurRadius');
const blurRadiusVal = document.getElementById('blurRadiusVal');
const gammaValue = document.getElementById('gammaValue');
const gammaValueVal = document.getElementById('gammaValueVal');
const gammaAuto = document.getElementById('gammaAuto');
const hMin = document.getElementById('hMin');
const hMinVal = document.getElementById('hMinVal');
const hMax = document.getElementById('hMax');
const hMaxVal = document.getElementById('hMaxVal');
const sMin = document.getElementById('sMin');
const sMinVal = document.getElementById('sMinVal');
const vMin = document.getElementById('vMin');
const vMinVal = document.getElementById('vMinVal');
const vMax = document.getElementById('vMax');
const vMaxVal = document.getElementById('vMaxVal');
const minArea = document.getElementById('minArea');
const minAreaVal = document.getElementById('minAreaVal');
const maxArea = document.getElementById('maxArea');
const maxAreaVal = document.getElementById('maxAreaVal');


// ==========================================
// 事件绑定
// ==========================================

/**
 * 页面加载完成后初始化
 */
document.addEventListener('DOMContentLoaded', init);

function init() {
    // 点击上传区域触发文件选择
    uploadArea.addEventListener('click', () => fileInput.click());

    // 点击选择按钮触发文件选择
    btnSelect.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    // 文件输入change事件
    fileInput.addEventListener('change', handleFileSelect);

    // 拖拽上传
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);

    // 分析按钮
    btnAnalyze.addEventListener('click', startAnalysis);

    // 重置按钮
    btnReset.addEventListener('click', resetToUpload);

    // 新建分析按钮
    btnNewAnalysis.addEventListener('click', resetToUpload);

    // 通道选择复选框事件
    channelR.addEventListener('change', updateChannelMix);
    channelG.addEventListener('change', updateChannelMix);
    channelB.addEventListener('change', updateChannelMix);

    // 增强功能事件
    sharpenRadius.addEventListener('input', () => {
        sharpenRadiusVal.textContent = sharpenRadius.value;
    });
    sharpenAmount.addEventListener('input', () => {
        sharpenAmountVal.textContent = sharpenAmount.value;
    });
    threshold.addEventListener('input', () => {
        thresholdVal.textContent = threshold.value;
    });

    // 方法选择按钮
    methodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            methodBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentEnhancementMethod = btn.dataset.method;
            updateMethodDescription();
        });
    });

    // 预设按钮
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            applyPreset(btn.dataset.preset);
        });
    });

    // 增强操作按钮
    btnApplyEnhance.addEventListener('click', applyEnhancement);
    btnResetEnhance.addEventListener('click', resetEnhancement);
    btnDownloadEnhanced.addEventListener('click', downloadEnhanced);

    // 图像块识别事件
    blockThreshold.addEventListener('input', () => {
        blockThresholdVal.textContent = blockThreshold.value;
    });
    similarityThreshold.addEventListener('input', () => {
        similarityThresholdVal.textContent = similarityThreshold.value + '%';
    });
    
    function updateBlockSizePxHints() {
        if (!currentImageData) return;
        const totalPixels = currentImageData.width * currentImageData.height;
        const minPercent = parseFloat(minBlockSizePercent.value);
        const maxPercent = parseFloat(maxBlockSizePercent.value);
        const minPx = Math.floor(totalPixels * minPercent / 100);
        const maxPx = Math.floor(totalPixels * maxPercent / 100);
        minBlockSizePxHint.textContent = `(≈ ${minPx}px)`;
        maxBlockSizePxHint.textContent = `(≈ ${maxPx}px)`;
    }
    
    minBlockSizePercent.addEventListener('input', () => {
        minBlockSizePercentVal.textContent = minBlockSizePercent.value + '%';
        const minVal = parseFloat(minBlockSizePercent.value);
        const maxVal = parseFloat(maxBlockSizePercent.value);
        if (minVal > maxVal) {
            maxBlockSizePercent.value = minVal;
            maxBlockSizePercentVal.textContent = minVal + '%';
        }
        updateBlockSizePxHints();
    });
    
    maxBlockSizePercent.addEventListener('input', () => {
        maxBlockSizePercentVal.textContent = maxBlockSizePercent.value + '%';
        const minVal = parseFloat(minBlockSizePercent.value);
        const maxVal = parseFloat(maxBlockSizePercent.value);
        if (maxVal < minVal) {
            minBlockSizePercent.value = maxVal;
            minBlockSizePercentVal.textContent = maxVal + '%';
        }
        updateBlockSizePxHints();
    });
    
    minBlockSizePx.addEventListener('input', () => {
        minBlockSizePxVal.textContent = minBlockSizePx.value + 'px';
        const minVal = parseInt(minBlockSizePx.value);
        const maxVal = parseInt(maxBlockSizePx.value);
        if (minVal > maxVal) {
            maxBlockSizePx.value = minVal;
            maxBlockSizePxVal.textContent = minVal + 'px';
        }
    });
    
    maxBlockSizePx.addEventListener('input', () => {
        maxBlockSizePxVal.textContent = maxBlockSizePx.value + 'px';
        const minVal = parseInt(minBlockSizePx.value);
        const maxVal = parseInt(maxBlockSizePx.value);
        if (maxVal < minVal) {
            minBlockSizePx.value = maxVal;
            minBlockSizePxVal.textContent = maxVal + 'px';
        }
    });
    
    blockSizePercentMode.addEventListener('change', () => {
        if (blockSizePercentMode.checked) {
            percentModeContainer.style.display = 'flex';
            pixelModeContainer.style.display = 'none';
        } else {
            percentModeContainer.style.display = 'none';
            pixelModeContainer.style.display = 'flex';
        }
    });
    
    const segmentMode = document.getElementById('segmentMode');
    const detectMode = document.getElementById('detectMode');
    
    segmentMode.addEventListener('change', () => {
        const thresholdRow = document.getElementById('thresholdRow');
        const detectModeRow = document.getElementById('detectModeRow');
        if (segmentMode.value === 'auto' || segmentMode.value === 'contour') {
            thresholdRow.style.display = 'none';
        } else {
            thresholdRow.style.display = 'flex';
        }
        if (segmentMode.value === 'hsv') {
            detectModeRow.style.display = 'none';
        } else {
            detectModeRow.style.display = 'flex';
        }
    });
    
    console.log('btnDetectBlocks:', btnDetectBlocks);
    console.log('btnRefreshBlocks:', btnRefreshBlocks);
    console.log('btnResetBlocks:', btnResetBlocks);
    
    if (btnDetectBlocks) {
        btnDetectBlocks.addEventListener('click', detectImageBlocks);
        console.log('btnDetectBlocks click listener added');
    } else {
        console.log('Error: btnDetectBlocks is null');
    }
    
    if (btnRefreshBlocks) {
        btnRefreshBlocks.addEventListener('click', detectImageBlocks);
        console.log('btnRefreshBlocks click listener added');
    } else {
        console.log('Error: btnRefreshBlocks is null');
    }
    
    btnExportStats.addEventListener('click', exportBlockStats);
    btnSaveResult.addEventListener('click', saveDetectionResult);
    
    if (btnResetBlocks) {
        btnResetBlocks.addEventListener('click', resetBlockParams);
        console.log('btnResetBlocks click listener added');
    } else {
        console.log('Error: btnResetBlocks is null');
    }
    
    btnClearHistory.addEventListener('click', clearHistory);

    // 筷子计数事件
    illuminationEnabled.addEventListener('change', () => {
        illuminationEnabledVal.textContent = illuminationEnabled.checked ? '开启' : '关闭';
    });
    blurRadius.addEventListener('input', () => {
        blurRadiusVal.textContent = blurRadius.value;
    });
    gammaValue.addEventListener('input', () => {
        if (!gammaAuto.checked) {
            gammaValueVal.textContent = gammaValue.value;
        }
    });
    gammaAuto.addEventListener('change', () => {
        gammaValue.disabled = gammaAuto.checked;
        gammaValueVal.textContent = gammaAuto.checked ? '自动' : gammaValue.value;
    });
    hMin.addEventListener('input', () => {
        hMinVal.textContent = hMin.value;
    });
    hMax.addEventListener('input', () => {
        hMaxVal.textContent = hMax.value;
    });
    sMin.addEventListener('input', () => {
        sMinVal.textContent = sMin.value;
    });
    vMin.addEventListener('input', () => {
        vMinVal.textContent = vMin.value;
    });
    vMax.addEventListener('input', () => {
        vMaxVal.textContent = vMax.value;
    });
    minArea.addEventListener('input', () => {
        minAreaVal.textContent = minArea.value;
    });
    maxArea.addEventListener('input', () => {
        maxAreaVal.textContent = maxArea.value;
    });
    

    // 加载历史记录
    loadHistory();

    // 尝试恢复上次的图片（刷新保持）
    restoreSessionState();
}

// ==========================================
// 文件处理函数
// ==========================================

/**
 * 处理文件选择
 */
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processFile(file);
    }
}

/**
 * 处理拖拽悬停
 */
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.add('dragover');
}

/**
 * 处理拖拽离开
 */
function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.remove('dragover');
}

/**
 * 处理拖拽放下
 */
function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.remove('dragover');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
            processFile(file);
        } else {
            alert('请上传图片文件！');
        }
    }
}

/**
 * 处理文件
 */
function processFile(file) {
    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        alert('不支持的图片格式！请上传 JPG、PNG、GIF、BMP 或 WebP 格式的图片。');
        return;
    }

    // 验证文件大小（限制50MB）
    if (file.size > 50 * 1024 * 1024) {
        alert('图片文件过大！请上传小于 50MB 的图片。');
        return;
    }

    currentFile = file;

    // 读取并显示图片
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        showPreview();
        saveSessionState(file.name, e.target.result);
    };
    reader.readAsDataURL(file);
}

// ==========================================
// 界面切换函数
// ==========================================

function showUpload() {
    uploadSection.style.display = 'block';
    previewSection.style.display = 'none';
    progressSection.style.display = 'none';
    resultsSection.style.display = 'none';
}

function showPreview() {
    uploadSection.style.display = 'none';
    previewSection.style.display = 'block';
    progressSection.style.display = 'none';
    resultsSection.style.display = 'none';
}

function showProgress() {
    uploadSection.style.display = 'none';
    previewSection.style.display = 'none';
    progressSection.style.display = 'block';
    resultsSection.style.display = 'none';
}

function showResults() {
    uploadSection.style.display = 'none';
    previewSection.style.display = 'none';
    progressSection.style.display = 'none';
    resultsSection.style.display = 'block';
}

function resetToUpload() {
    currentFile = null;
    currentImageData = null;
    currentOriginalData = null;
    currentEnhancedData = null;
    currentGrayAvg = null;
    currentDominantColor = null;
    currentSharpness = null;
    currentEdgeDensity = null;
    currentImageType = null;
    fileInput.value = '';
    showUpload();
    clearSessionState();
}

// ==========================================
// 会话状态持久化（刷新保持图片）
// ==========================================

/**
 * 保存当前图片状态到 sessionStorage
 */
function saveSessionState(fileName, dataUrl) {
    try {
        sessionStorage.setItem('iat_image_name', fileName);
        const img = new Image();
        img.onload = function() {
            const maxDim = 4096;
            const canvas = document.createElement('canvas');
            let w = img.naturalWidth;
            let h = img.naturalHeight;
            if (w > maxDim || h > maxDim) {
                const scale = maxDim / Math.max(w, h);
                w = Math.floor(w * scale);
                h = Math.floor(h * scale);
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            sessionStorage.setItem('iat_image_data', canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = dataUrl;
    } catch (e) {
        console.warn('saveSessionState error:', e);
    }
}

/**
 * 清除会话状态
 */
function clearSessionState() {
    try {
        sessionStorage.removeItem('iat_image_name');
        sessionStorage.removeItem('iat_image_data');
    } catch (e) {
        console.warn('clearSessionState error:', e);
    }
}

/**
 * 从 sessionStorage 恢复图片
 */
function restoreSessionState() {
    const imageName = sessionStorage.getItem('iat_image_name');
    const imageDataUrl = sessionStorage.getItem('iat_image_data');
    if (!imageName || !imageDataUrl) return;

    const mimeMatch = imageDataUrl.match(/^data:(image\/\w+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const byteString = atob(imageDataUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeType });
    const restoredFile = new File([blob], imageName, { type: mimeType });
    currentFile = restoredFile;

    previewImage.src = imageDataUrl;
    showPreview();
    console.log('[Session Restore] restored:', imageName);
}

// ==========================================
// 进度更新函数
// ==========================================

function updateProgress(percent, text) {
    progressBar.style.width = percent + '%';
    progressText.textContent = text;
}

function updateStep(stepId, status) {
    const step = document.getElementById(stepId);
    step.className = 'step ' + status;
    const icon = step.querySelector('.step-icon');
    if (status === 'completed') {
        icon.textContent = '✓';
    } else if (status === 'active') {
        icon.textContent = '●';
    } else {
        icon.textContent = '○';
    }
}

// ==========================================
// 图片分析函数
// ==========================================

/**
 * 开始分析图片
 */
async function startAnalysis() {
    showProgress();
    updateProgress(0, '准备中...');

    try {
        // 步骤1: 读取图片
        updateStep('step1', 'active');
        await delay(300);
        updateProgress(10, '正在读取图片...');
        const imageData = await loadImageData(previewImage);
        currentImageData = imageData;
        
        autoSetBlockSizeRange(imageData.width, imageData.height);
        
        updateStep('step1', 'completed');

        // 步骤2: 提取基本信息
        updateStep('step2', 'active');
        await delay(400);
        updateProgress(30, '正在提取基本信息...');
        const basicInfo = extractBasicInfo(currentFile, imageData);
        updateStep('step2', 'completed');

        // 步骤3: 分析色彩数据
        updateStep('step3', 'active');
        await delay(400);
        updateProgress(50, '正在分析色彩数据...');
        const colorInfo = analyzeColors(imageData);
        updateStep('step3', 'completed');

        // 步骤4: 检测图像特征
        updateStep('step4', 'active');
        await delay(400);
        updateProgress(70, '正在检测图像特征...');
        const featureInfo = detectFeatures(imageData);
        updateStep('step4', 'completed');

        // 步骤5: 生成报告
        updateStep('step5', 'active');
        await delay(300);
        updateProgress(85, '正在生成报告...');
        const histogramData = calculateImageHistogram(imageData);
        updateStep('step5', 'completed');

        // 完成
        await delay(200);
        updateProgress(100, '分析完成！');
        updateStep('step5', 'completed');

        // 更新基础分析全局变量（供历史记录使用）
        currentGrayAvg = colorInfo.gray.avg;
        currentDominantColor = colorInfo.dominant;
        currentSharpness = featureInfo.sharpness;
        currentEdgeDensity = featureInfo.edgeDensity;
        currentImageType = featureInfo.imageType;

        // 显示结果
        await delay(300);
        displayResults(basicInfo, colorInfo, featureInfo, histogramData, imageData);

    } catch (error) {
        console.error('分析失败:', error);
        alert('图片分析失败: ' + error.message);
        resetToUpload();
    }
}

/**
 * 延迟函数
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 加载图片数据到Canvas
 */
function loadImageData(img) {
    return new Promise((resolve, reject) => {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            resolve(imageData);
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * 提取基本信息
 */
function extractBasicInfo(file, imageData) {
    const width = imageData.width;
    const height = imageData.height;
    const totalPixels = width * height;

    // 获取文件扩展名
    const fileExtension = file.name.split('.').pop().toUpperCase();

    // 计算文件大小格式化
    let fileSizeFormatted;
    if (file.size < 1024) {
        fileSizeFormatted = file.size + ' B';
    } else if (file.size < 1024 * 1024) {
        fileSizeFormatted = (file.size / 1024).toFixed(2) + ' KB';
    } else {
        fileSizeFormatted = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    }

    // 获取宽高比描述
    const aspectRatio = width / height;
    let aspectRatioText;
    if (aspectRatio > 1.7) {
        aspectRatioText = '宽屏 (16:9 类)';
    } else if (aspectRatio > 1.3) {
        aspectRatioText = '横向 (4:3 类)';
    } else if (aspectRatio > 0.8) {
        aspectRatioText = '接近正方形';
    } else if (aspectRatio > 0.5) {
        aspectRatioText = '纵向 (3:4 类)';
    } else {
        aspectRatioText = '竖向 (9:16 类)';
    }

    return {
        fileName: file.name,
        fileType: file.type.split('/')[1].toUpperCase(),
        fileExtension: fileExtension,
        fileSize: file.size,
        fileSizeFormatted: fileSizeFormatted,
        width: width,
        height: height,
        totalPixels: totalPixels,
        aspectRatio: aspectRatio.toFixed(2),
        aspectRatioText: aspectRatioText,
        megapixels: (totalPixels / 1000000).toFixed(2) + ' MP'
    };
}

/**
 * 分析色彩
 */
function analyzeColors(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    let rSum = 0, gSum = 0, bSum = 0;
    let rMin = 255, rMax = 0;
    let gMin = 255, gMax = 0;
    let bMin = 255, bMax = 0;
    let graySum = 0;
    const pixelCount = data.length / 4;

    // 计算颜色统计
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        rSum += r;
        gSum += g;
        bSum += b;

        if (r < rMin) rMin = r;
        if (r > rMax) rMax = r;
        if (g < gMin) gMin = g;
        if (g > gMax) gMax = g;
        if (b < bMin) bMin = b;
        if (b > bMax) bMax = b;

        // 灰度计算 (ITU-R BT.709)
        graySum += 0.299 * r + 0.587 * g + 0.114 * b;
    }

    const rAvg = Math.round(rSum / pixelCount);
    const gAvg = Math.round(gSum / pixelCount);
    const bAvg = Math.round(bSum / pixelCount);
    const grayAvg = Math.round(graySum / pixelCount);

    // 主导颜色分析（简化版：使用中心区域采样）
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    const sampleSize = Math.min(50, Math.floor(Math.min(width, height) / 4));
    let dominantR = 0, dominantG = 0, dominantB = 0;

    for (let y = centerY - sampleSize; y < centerY + sampleSize; y++) {
        for (let x = centerX - sampleSize; x < centerX + sampleSize; x++) {
            if (x >= 0 && x < width && y >= 0 && y < height) {
                const idx = (y * width + x) * 4;
                dominantR += data[idx];
                dominantG += data[idx + 1];
                dominantB += data[idx + 2];
            }
        }
    }
    const centerSampleCount = (sampleSize * 2) ** 2;
    dominantR = Math.round(dominantR / centerSampleCount);
    dominantG = Math.round(dominantG / centerSampleCount);
    dominantB = Math.round(dominantB / centerSampleCount);

    // 判断图片类型
    const isGrayscale = Math.abs(rAvg - gAvg) < 10 && Math.abs(gAvg - bAvg) < 10 && Math.abs(rAvg - bAvg) < 10;
    const isHighContrast = (rMax - rMin > 200) || (gMax - gMin > 200) || (bMax - bMin > 200);
    const isLowSaturation = (Math.max(rAvg, gAvg, bAvg) - Math.min(rAvg, gAvg, bAvg)) < 30;

    return {
        red: { avg: rAvg, min: rMin, max: rMax },
        green: { avg: gAvg, min: gMin, max: gMax },
        blue: { avg: bAvg, min: bMin, max: bMax },
        gray: { avg: grayAvg },
        dominant: { r: dominantR, g: dominantG, b: dominantB },
        isGrayscale: isGrayscale,
        isHighContrast: isHighContrast,
        isLowSaturation: isLowSaturation
    };
}

/**
 * 检测图像特征
 */
function detectFeatures(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    // 计算图像锐度（使用拉普拉斯算子简化版）
    let sharpness = 0;
    let edgeCount = 0;
    let darkPixels = 0;
    let brightPixels = 0;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = (y * width + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // 计算当前像素与邻域的差异
            const leftIdx = (y * width + (x - 1)) * 4;
            const rightIdx = (y * width + (x + 1)) * 4;
            const upIdx = ((y - 1) * width + x) * 4;
            const downIdx = ((y + 1) * width + x) * 4;

            const diffX = Math.abs(r - data[leftIdx]) + Math.abs(g - data[leftIdx + 1]) + Math.abs(b - data[leftIdx + 2]);
            const diffY = Math.abs(r - data[upIdx]) + Math.abs(g - data[upIdx + 1]) + Math.abs(b - data[upIdx + 2]);

            sharpness += Math.sqrt(diffX * diffX + diffY * diffY);

            if (diffX + diffY > 60) {
                edgeCount++;
            }
        }
    }

    const totalSamplePixels = (width - 2) * (height - 2);
    sharpness = sharpness / totalSamplePixels;
    const edgeDensity = (edgeCount / totalSamplePixels * 100).toFixed(2);

    // 计算亮度分布
    for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        if (gray < 50) darkPixels++;
        if (gray > 200) brightPixels++;
    }

    const pixelCount = data.length / 4;
    const darkRatio = (darkPixels / pixelCount * 100).toFixed(2);
    const brightRatio = (brightPixels / pixelCount * 100).toFixed(2);

    // 判断图片类型
    let imageType = '标准图片';
    if (darkRatio > 30) imageType = '偏暗图片';
    if (brightRatio > 30) imageType = '偏亮图片';
    if (sharpness > 50) imageType = '细节丰富的图片';
    if (edgeDensity > 20) imageType = '边缘明显的图片';

    return {
        sharpness: sharpness.toFixed(2),
        edgeDensity: edgeDensity,
        imageType: imageType,
        darkRatio: darkRatio,
        brightRatio: brightRatio,
        exposure: getExposure(darkRatio, brightRatio)
    };
}

/**
 * 获取曝光描述
 */
function getExposure(darkRatio, brightRatio) {
    const dark = parseFloat(darkRatio);
    const bright = parseFloat(brightRatio);

    if (dark > 40) return '曝光不足';
    if (bright > 40) return '曝光过度';
    if (dark > 25 || bright > 25) return '对比度适中';
    return '曝光正常';
}

/**
 * 计算图像直方图（RGB）
 */
function calculateImageHistogram(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    const rHistogram = new Array(256).fill(0);
    const gHistogram = new Array(256).fill(0);
    const bHistogram = new Array(256).fill(0);
    const grayHistogram = new Array(256).fill(0);

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

        rHistogram[r]++;
        gHistogram[g]++;
        bHistogram[b]++;
        grayHistogram[gray]++;
    }

    const pixelCount = width * height;

    return {
        red: rHistogram,
        green: gHistogram,
        blue: bHistogram,
        gray: grayHistogram,
        pixelCount: pixelCount,
        maxValue: Math.max(...rHistogram, ...gHistogram, ...bHistogram, ...grayHistogram)
    };
}

// ==========================================
// 结果显示函数
// ==========================================

function displayResults(basicInfo, colorInfo, featureInfo, histogramData, imageData) {
    showResults();

    // 初始化原图预览和通道混合画布
    initPreviewCanvases(imageData);

    // 初始化增强预览
    initEnhancementPreview(imageData);

    // 基本信息
    const basicInfoGrid = document.getElementById('basicInfoGrid');
    basicInfoGrid.innerHTML = `
        <div class="info-item">
            <span class="info-label">文件名</span>
            <span class="info-value">${basicInfo.fileName}</span>
        </div>
        <div class="info-item">
            <span class="info-label">文件类型</span>
            <span class="info-value">${basicInfo.fileType}</span>
        </div>
        <div class="info-item">
            <span class="info-label">文件大小</span>
            <span class="info-value">${basicInfo.fileSizeFormatted}</span>
        </div>
        <div class="info-item">
            <span class="info-label">图片格式</span>
            <span class="info-value">${basicInfo.fileExtension}</span>
        </div>
        <div class="info-item">
            <span class="info-label">总像素数</span>
            <span class="info-value highlight">${basicInfo.totalPixels.toLocaleString()}</span>
        </div>
        <div class="info-item">
            <span class="info-label">分辨率</span>
            <span class="info-value">${basicInfo.width} × ${basicInfo.height}</span>
        </div>
        <div class="info-item">
            <span class="info-label">像素密度</span>
            <span class="info-value">${basicInfo.megapixels}</span>
        </div>
        <div class="info-item">
            <span class="info-label">宽高比</span>
            <span class="info-value">${basicInfo.aspectRatio}</span>
        </div>
    `;

    // 尺寸信息
    const dimensionVisual = document.getElementById('dimensionVisual');
    const dimensionDetails = document.getElementById('dimensionDetails');

    // 根据宽高比设置可视化框的大小
    const maxDisplaySize = 150;
    let displayWidth, displayHeight;
    if (basicInfo.width > basicInfo.height) {
        displayWidth = maxDisplaySize;
        displayHeight = Math.round(maxDisplaySize / basicInfo.aspectRatio);
    } else {
        displayHeight = maxDisplaySize;
        displayWidth = Math.round(maxDisplaySize * basicInfo.aspectRatio);
    }

    dimensionVisual.style.width = displayWidth + 'px';
    dimensionVisual.style.height = displayHeight + 'px';
    dimensionVisual.innerHTML = `
        <span class="dimension-label dimension-width">${basicInfo.width}px</span>
        <span class="dimension-label dimension-height">${basicInfo.height}px</span>
    `;

    dimensionDetails.innerHTML = `
        <div class="dimension-row">
            <span class="label">宽度</span>
            <span class="value">${basicInfo.width} 像素</span>
        </div>
        <div class="dimension-row">
            <span class="label">高度</span>
            <span class="value">${basicInfo.height} 像素</span>
        </div>
        <div class="dimension-row">
            <span class="label">宽高比</span>
            <span class="value">${basicInfo.aspectRatio} (${basicInfo.aspectRatioText})</span>
        </div>
        <div class="dimension-row">
            <span class="label">总像素</span>
            <span class="value">${basicInfo.totalPixels.toLocaleString()}</span>
        </div>
    `;

    // 色彩分析
    const colorAnalysisGrid = document.getElementById('colorAnalysisGrid');
    colorAnalysisGrid.innerHTML = `
        <div class="color-box">
            <div class="color-swatch" style="background: rgb(${colorInfo.red.avg}, 0, 0);"></div>
            <div class="color-values">
                <strong>红色通道</strong><br>
                平均: ${colorInfo.red.avg}<br>
                范围: ${colorInfo.red.min} - ${colorInfo.red.max}
            </div>
        </div>
        <div class="color-box">
            <div class="color-swatch" style="background: rgb(0, ${colorInfo.green.avg}, 0);"></div>
            <div class="color-values">
                <strong>绿色通道</strong><br>
                平均: ${colorInfo.green.avg}<br>
                范围: ${colorInfo.green.min} - ${colorInfo.green.max}
            </div>
        </div>
        <div class="color-box">
            <div class="color-swatch" style="background: rgb(0, 0, ${colorInfo.blue.avg});"></div>
            <div class="color-values">
                <strong>蓝色通道</strong><br>
                平均: ${colorInfo.blue.avg}<br>
                范围: ${colorInfo.blue.min} - ${colorInfo.blue.max}
            </div>
        </div>
        <div class="color-box">
            <div class="color-swatch" style="background: rgb(${colorInfo.dominant.r}, ${colorInfo.dominant.g}, ${colorInfo.dominant.b});"></div>
            <div class="color-values">
                <strong>主导颜色</strong><br>
                RGB(${colorInfo.dominant.r}, ${colorInfo.dominant.g}, ${colorInfo.dominant.b})<br>
                #${toHex(colorInfo.dominant.r)}${toHex(colorInfo.dominant.g)}${toHex(colorInfo.dominant.b)}
            </div>
        </div>
    `;

    // 通道信息
    const channelDisplay = document.getElementById('channelDisplay');
    const channelData = extractChannels(imageData);
    channelDisplay.innerHTML = `
        <div class="channel-item">
            <canvas class="channel-preview" id="redChannel" width="120" height="120"></canvas>
            <div class="channel-name">红色通道</div>
            <div class="channel-stats">均值: ${colorInfo.red.avg}</div>
        </div>
        <div class="channel-item">
            <canvas class="channel-preview" id="greenChannel" width="120" height="120"></canvas>
            <div class="channel-name">绿色通道</div>
            <div class="channel-stats">均值: ${colorInfo.green.avg}</div>
        </div>
        <div class="channel-item">
            <canvas class="channel-preview" id="blueChannel" width="120" height="120"></canvas>
            <div class="channel-name">蓝色通道</div>
            <div class="channel-stats">均值: ${colorInfo.blue.avg}</div>
        </div>
    `;

    // 绘制通道预览
    drawChannelPreview('redChannel', channelData.red, imageData.width, imageData.height);
    drawChannelPreview('greenChannel', channelData.green, imageData.width, imageData.height);
    drawChannelPreview('blueChannel', channelData.blue, imageData.width, imageData.height);

    // 图像特征
    const featureGrid = document.getElementById('featureGrid');
    featureGrid.innerHTML = `
        <div class="feature-item">
            <div class="feature-icon">🔆</div>
            <div class="feature-label">图片类型</div>
            <div class="feature-value">${featureInfo.imageType}</div>
        </div>
        <div class="feature-item">
            <div class="feature-icon">⚡</div>
            <div class="feature-label">锐度评分</div>
            <div class="feature-value">${featureInfo.sharpness}</div>
        </div>
        <div class="feature-item">
            <div class="feature-icon">📐</div>
            <div class="feature-label">边缘密度</div>
            <div class="feature-value">${featureInfo.edgeDensity}%</div>
        </div>
        <div class="feature-item">
            <div class="feature-icon">🌗</div>
            <div class="feature-label">曝光状态</div>
            <div class="feature-value">${featureInfo.exposure}</div>
        </div>
        <div class="feature-item">
            <div class="feature-icon">🌑</div>
            <div class="feature-label">暗部比例</div>
            <div class="feature-value">${featureInfo.darkRatio}%</div>
        </div>
        <div class="feature-item">
            <div class="feature-icon">🌞</div>
            <div class="feature-label">亮部比例</div>
            <div class="feature-value">${featureInfo.brightRatio}%</div>
        </div>
    `;

    // 直方图
    const histogramContainer = document.getElementById('histogramContainer');
    histogramContainer.innerHTML = `
        <div class="histogram-item">
            <canvas class="histogram-canvas" id="grayHistogram" width="256" height="100"></canvas>
            <div class="histogram-title">灰度直方图</div>
            <div class="histogram-stats">均值: ${colorInfo.gray.avg}</div>
        </div>
        <div class="histogram-item">
            <canvas class="histogram-canvas" id="rgbHistogram" width="256" height="100"></canvas>
            <div class="histogram-title">RGB叠加直方图</div>
            <div class="histogram-stats">总像素: ${histogramData.pixelCount.toLocaleString()}</div>
        </div>
    `;

    // 绘制直方图
    drawHistogram('grayHistogram', [histogramData.gray], histogramData.maxValue, '#666666');
    drawHistogram('rgbHistogram', [histogramData.red, histogramData.green, histogramData.blue], histogramData.maxValue, null);
}

// ==========================================
// 辅助函数
// ==========================================

/**
 * RGB转十六进制
 */
function toHex(value) {
    const hex = value.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
}

/**
 * 提取通道数据
 */
function extractChannels(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    const red = [];
    const green = [];
    const blue = [];

    for (let i = 0; i < data.length; i += 4) {
        red.push(data[i]);
        green.push(data[i + 1]);
        blue.push(data[i + 2]);
    }

    return { red, green, blue };
}

/**
 * 绘制通道预览
 */
function drawChannelPreview(canvasId, channelData, imgWidth, imgHeight) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');

    // 创建缩略图
    const thumbWidth = 120;
    const thumbHeight = 120;
    const scaleX = thumbWidth / imgWidth;
    const scaleY = thumbHeight / imgHeight;
    const scale = Math.min(scaleX, scaleY);

    const thumbData = ctx.createImageData(thumbWidth, thumbHeight);

    for (let y = 0; y < thumbHeight; y++) {
        for (let x = 0; x < thumbWidth; x++) {
            const srcX = Math.floor(x / scale);
            const srcY = Math.floor(y / scale);
            const srcIdx = (srcY * imgWidth + srcX);
            const thumbIdx = (y * thumbWidth + x) * 4;

            const value = channelData[srcIdx] || 0;

            thumbData.data[thumbIdx] = value;
            thumbData.data[thumbIdx + 1] = value;
            thumbData.data[thumbIdx + 2] = value;
            thumbData.data[thumbIdx + 3] = 255;
        }
    }

    ctx.putImageData(thumbData, 0, 0);
}

/**
 * 绘制直方图
 */
function drawHistogram(canvasId, histograms, maxValue, singleColor) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 背景
    ctx.fillStyle = '#f5f7fa';
    ctx.fillRect(0, 0, width, height);

    // 颜色配置
    const colors = singleColor
        ? [singleColor]
        : ['rgba(255, 0, 0, 0.7)', 'rgba(0, 255, 0, 0.7)', 'rgba(0, 0, 255, 0.7)'];

    // 绘制每个通道的直方图
    histograms.forEach((histogram, index) => {
        ctx.fillStyle = colors[index] || colors[0];
        ctx.strokeStyle = colors[index] || colors[0];
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let i = 0; i < 256; i++) {
            const barHeight = (histogram[i] / maxValue) * height;
            ctx.lineTo(i, height - barHeight);
        }

        ctx.lineTo(255, height);
        ctx.closePath();
        ctx.fill();
    });
}

// ==========================================
// 通道混合与预览函数
// ==========================================

/**
 * 初始化原图预览和通道混合画布
 */
function initPreviewCanvases(imageData) {
    const width = imageData.width;
    const height = imageData.height;

    // 设置原图画布
    originalCanvas.width = width;
    originalCanvas.height = height;
    const origCtx = originalCanvas.getContext('2d');
    origCtx.putImageData(imageData, 0, 0);

    // 存储原始数据用于通道混合
    currentOriginalData = imageData;

    // 设置通道混合画布
    channelMixCanvas.width = width;
    channelMixCanvas.height = height;

    // 初始化时显示原始图片
    updateChannelMix();
}

/**
 * 更新通道混合预览
 */
function updateChannelMix() {
    if (!currentOriginalData) return;

    const width = currentOriginalData.width;
    const height = currentOriginalData.height;
    const srcData = currentOriginalData.data;

    // 获取通道状态
    const showR = channelR.checked;
    const showG = channelG.checked;
    const showB = channelB.checked;

    // 创建新的图像数据
    const mixedData = channelMixCanvas.getContext('2d').createImageData(width, height);
    const dstData = mixedData.data;

    // 混合通道
    for (let i = 0; i < srcData.length; i += 4) {
        dstData[i] = showR ? srcData[i] : 0;           // Red
        dstData[i + 1] = showG ? srcData[i + 1] : 0;   // Green
        dstData[i + 2] = showB ? srcData[i + 2] : 0;   // Blue
        dstData[i + 3] = 255;                          // Alpha
    }

    // 绘制混合结果
    const ctx = channelMixCanvas.getContext('2d');
    ctx.putImageData(mixedData, 0, 0);

    // 更新通道信息文本
    updateChannelMixInfo(showR, showG, showB);
}

/**
 * 更新通道混合信息显示
 */
function updateChannelMixInfo(showR, showG, showB) {
    let channelNames = [];
    let description = '';

    if (showR) channelNames.push('R');
    if (showG) channelNames.push('G');
    if (showB) channelNames.push('B');

    if (channelNames.length === 3) {
        description = '全彩色 (RGB)';
    } else if (channelNames.length === 2) {
        description = `双色 (${channelNames.join('+')})`;
    } else if (channelNames.length === 1) {
        const colors = { 'R': '红色', 'G': '绿色', 'B': '蓝色' };
        description = `单色 (${colors[channelNames[0]]}通道)`;
    } else {
        description = '无通道 (黑色)';
    }

    channelMixInfo.textContent = `通道组合: ${channelNames.join('')} (${description})`;
}

// ==========================================
// 图像清晰化增强函数
// ==========================================

/**
 * 更新方法描述
 */
function updateMethodDescription() {
    const descriptions = {
        'usm': 'USM锐化：经典锐化方法，增强图像边缘和细节',
        'edge': '边缘增强：专注增强图像轮廓和边缘',
        'detail': '细节增强：分离并增强高频细节纹理',
        'smooth': '平滑锐化：先平滑后锐化，减少噪点放大',
        'sharpenEdge': '边缘感知清晰化：多尺度边缘增强，支持二值化阈值控制'
    };
    if (methodDesc) {
        methodDesc.textContent = descriptions[currentEnhancementMethod] || descriptions['usm'];
    }
}

/**
 * 应用预设参数
 */
function applyPreset(preset) {
    const presets = {
        'light': { radius: 1.0, amount: 0.5, threshold: 0 },
        'medium': { radius: 1.5, amount: 0.8, threshold: 0 },
        'strong': { radius: 2.0, amount: 1.2, threshold: 0 },
        'extreme': { radius: 2.5, amount: 1.8, threshold: 0 }
    };

    const p = presets[preset];
    if (p) {
        sharpenRadius.value = p.radius;
        sharpenAmount.value = p.amount;
        threshold.value = p.threshold;
        sharpenRadiusVal.textContent = p.radius;
        sharpenAmountVal.textContent = p.amount;
        thresholdVal.textContent = p.threshold;
    }
}

/**
 * 初始化增强预览画布
 */
function initEnhanceCanvases(imageData) {
    const width = imageData.width;
    const height = imageData.height;

    if (enhanceBeforeCanvas && enhanceAfterCanvas) {
        enhanceBeforeCanvas.width = width;
        enhanceBeforeCanvas.height = height;
        const beforeCtx = enhanceBeforeCanvas.getContext('2d');
        beforeCtx.putImageData(imageData, 0, 0);

        enhanceAfterCanvas.width = width;
        enhanceAfterCanvas.height = height;
        const afterCtx = enhanceAfterCanvas.getContext('2d');
        afterCtx.putImageData(imageData, 0, 0);
    }
}

/**
 * 初始化增强预览（在displayResults中调用）
 */
function initEnhancementPreview(imageData) {
    if (enhanceBeforeCanvas && enhanceAfterCanvas) {
        initEnhanceCanvases(imageData);
        resetEnhancement();
        updateMethodDescription();
    }
}

/**
 * 应用图像增强
 */
function applyEnhancement() {
    if (!currentImageData) {
        alert('请先分析图片');
        return;
    }

    const radius = parseFloat(sharpenRadius.value);
    const amount = parseFloat(sharpenAmount.value);
    const thresh = parseInt(threshold.value);

    // 获取原始图像数据
    const srcData = currentImageData;
    const width = srcData.width;
    const height = srcData.height;
    const srcPixels = srcData.data;

    // 创建目标图像数据
    const dstData = new ImageData(width, height);
    const dstPixels = dstData.data;

    // 根据方法应用增强
    switch (currentEnhancementMethod) {
        case 'usm':
            applyUSMSharpen(srcPixels, dstPixels, width, height, radius, amount, thresh);
            break;
        case 'edge':
            applyEdgeEnhance(srcPixels, dstPixels, width, height, radius, amount);
            break;
        case 'detail':
            applyDetailEnhance(srcPixels, dstPixels, width, height, radius, amount);
            break;
        case 'smooth':
            applySmoothSharpen(srcPixels, dstPixels, width, height, radius, amount);
            break;
        case 'sharpenEdge':
            applySharpenEdge(srcPixels, dstPixels, width, height, radius, amount, thresh);
            break;
    }

    // 存储增强后的数据
    currentEnhancedData = dstData;

    // 显示增强结果
    if (enhanceAfterCanvas) {
        const ctx = enhanceAfterCanvas.getContext('2d');
        ctx.putImageData(dstData, 0, 0);
    }
}

/**
 * USM锐化 (Unsharp Mask)
 */
function applyUSMSharpen(src, dst, width, height, radius, amount, threshold) {
    const blurred = gaussianBlur(src, width, height, radius);

    for (let i = 0; i < src.length; i += 4) {
        const r = src[i];
        const g = src[i + 1];
        const b = src[i + 2];

        const br = blurred[i];
        const bg = blurred[i + 1];
        const bb = blurred[i + 2];

        let diffR = r - br;
        let diffG = g - bg;
        let diffB = b - bb;

        const diffMagnitude = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);
        if (diffMagnitude < threshold) {
            dst[i] = r;
            dst[i + 1] = g;
            dst[i + 2] = b;
            dst[i + 3] = src[i + 3];
            continue;
        }

        dst[i] = clamp(r + diffR * amount);
        dst[i + 1] = clamp(g + diffG * amount);
        dst[i + 2] = clamp(b + diffB * amount);
        dst[i + 3] = src[i + 3];
    }
}

/**
 * 边缘增强
 */
function applyEdgeEnhance(src, dst, width, height, radius, amount) {
    const laplacian = applyLaplacian(src, width, height);

    for (let i = 0; i < src.length; i += 4) {
        const r = src[i];
        const g = src[i + 1];
        const b = src[i + 2];

        const edgeR = laplacian[i];
        const edgeG = laplacian[i + 1];
        const edgeB = laplacian[i + 2];

        dst[i] = clamp(r + edgeR * amount * 2);
        dst[i + 1] = clamp(g + edgeG * amount * 2);
        dst[i + 2] = clamp(b + edgeB * amount * 2);
        dst[i + 3] = src[i + 3];
    }
}

/**
 * 细节增强
 */
function applyDetailEnhance(src, dst, width, height, radius, amount) {
    const blurred = gaussianBlur(src, width, height, radius);

    for (let i = 0; i < src.length; i += 4) {
        const detailR = src[i] - blurred[i];
        const detailG = src[i + 1] - blurred[i + 1];
        const detailB = src[i + 2] - blurred[i + 2];

        dst[i] = clamp(src[i] + detailR * amount * 1.5);
        dst[i + 1] = clamp(src[i + 1] + detailG * amount * 1.5);
        dst[i + 2] = clamp(src[i + 2] + detailB * amount * 1.5);
        dst[i + 3] = src[i + 3];
    }
}

/**
 * 平滑锐化
 */
function applySmoothSharpen(src, dst, width, height, radius, amount) {
    const smoothed = gaussianBlur(src, width, height, radius * 0.5);
    applyUSMSharpen(smoothed, dst, width, height, radius, amount, 0);
}

/**
 * 高斯模糊
 */
function gaussianBlur(src, width, height, radius) {
    if (radius < 0.1) return src;

    const radiusInt = Math.max(1, Math.round(radius * 3));
    const kernel = createGaussianKernel(radiusInt);
    const temp = new Uint8ClampedArray(src.length);
    const result = new Uint8ClampedArray(src.length);

    // 水平卷积
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

            for (let kx = -radiusInt; kx <= radiusInt; kx++) {
                const sx = Math.min(Math.max(x + kx, 0), width - 1);
                const idx = (y * width + sx) * 4;
                const weight = kernel[kx + radiusInt];

                r += src[idx] * weight;
                g += src[idx + 1] * weight;
                b += src[idx + 2] * weight;
                a += src[idx + 3] * weight;
                weightSum += weight;
            }

            const idx = (y * width + x) * 4;
            temp[idx] = r / weightSum;
            temp[idx + 1] = g / weightSum;
            temp[idx + 2] = b / weightSum;
            temp[idx + 3] = a / weightSum;
        }
    }

    // 垂直卷积
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

            for (let ky = -radiusInt; ky <= radiusInt; ky++) {
                const sy = Math.min(Math.max(y + ky, 0), height - 1);
                const idx = (sy * width + x) * 4;
                const weight = kernel[ky + radiusInt];

                r += temp[idx] * weight;
                g += temp[idx + 1] * weight;
                b += temp[idx + 2] * weight;
                a += temp[idx + 3] * weight;
                weightSum += weight;
            }

            const idx = (y * width + x) * 4;
            result[idx] = r / weightSum;
            result[idx + 1] = g / weightSum;
            result[idx + 2] = b / weightSum;
            result[idx + 3] = a / weightSum;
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
 * 应用拉普拉斯算子
 */
function applyLaplacian(src, width, height) {
    const result = new Uint8ClampedArray(src.length);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            for (let c = 0; c < 3; c++) {
                let sum = 0;

                // 拉普拉斯核 (4-邻域)
                sum += src[((y - 1) * width + x) * 4 + c] * -1;
                sum += src[((y + 1) * width + x) * 4 + c] * -1;
                sum += src[(y * width + (x - 1)) * 4 + c] * -1;
                sum += src[(y * width + (x + 1)) * 4 + c] * -1;
                sum += src[(y * width + x) * 4 + c] * 4;

                const idx = (y * width + x) * 4 + c;
                result[idx] = clamp(Math.abs(sum) * 0.5);
            }
            result[(y * width + x) * 4 + 3] = src[(y * width + x) * 4 + 3];
        }
    }

    return result;
}

/**
 * 限制值在0-255范围内
 */
function clamp(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * 重置增强参数和预览
 */
function resetEnhancement() {
    if (!currentImageData) return;

    sharpenRadius.value = 1.5;
    sharpenAmount.value = 0.8;
    threshold.value = 0;
    sharpenRadiusVal.textContent = '1.5';
    sharpenAmountVal.textContent = '0.8';
    thresholdVal.textContent = '0';

    // 重置方法为USM
    if (methodBtns.length > 0) {
        methodBtns.forEach(btn => btn.classList.remove('active'));
        document.getElementById('methodUSM').classList.add('active');
        currentEnhancementMethod = 'usm';
        updateMethodDescription();
    }

    // 恢复原始预览
    if (enhanceBeforeCanvas && currentImageData) {
        const beforeCtx = enhanceBeforeCanvas.getContext('2d');
        beforeCtx.putImageData(currentImageData, 0, 0);
    }

    if (enhanceAfterCanvas && currentImageData) {
        const afterCtx = enhanceAfterCanvas.getContext('2d');
        afterCtx.putImageData(currentImageData, 0, 0);
    }

    currentEnhancedData = null;
}

/**
 * 下载增强后的图片
 */
function downloadEnhanced() {
    if (!currentEnhancedData) {
        alert('请先点击"应用增强"生成增强后的图片');
        return;
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = currentEnhancedData.width;
    tempCanvas.height = currentEnhancedData.height;
    const ctx = tempCanvas.getContext('2d');
    ctx.putImageData(currentEnhancedData, 0, 0);

    let filename = 'enhanced_image.png';
    if (currentFile) {
        const nameParts = currentFile.name.split('.');
        if (nameParts.length > 1) {
            nameParts.pop();
            filename = nameParts.join('.') + '_enhanced.png';
        }
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
}

// ==========================================
// 边缘感知清晰化增强算法
// ==========================================

/**
 * 边缘感知清晰化 - 多尺度边缘增强，清晰黑白边界
 * 核心思想：
 * 1. 多尺度图像分解
 * 2. 边缘检测与强化
 * 3. 非极大值抑制细化边缘
 * 4. 加权融合保留基本特征
 */
function applySharpenEdge(src, dst, width, height, radius, amount, threshold) {
    // 参数调整
    const smoothRadius = Math.max(1, radius);  // 平滑半径
    const sharpenAmount = amount * 2.0;        // 锐化强度
    const contrastBoost = 1.0 + amount * 0.8; // 对比度增强
    const edgeSensitive = 0.3;               // 边缘敏感度

    // ========== 步骤1: 转换为灰度 ==========
    const gray = new Float32Array(width * height);
    for (let i = 0; i < width * height; i++) {
        const idx = i * 4;
        gray[i] = 0.299 * src[idx] + 0.587 * src[idx + 1] + 0.114 * src[idx + 2];
    }

    // ========== 步骤2: 双边滤波 (保边去噪) ==========
    const smoothed = bilateralFilter(gray, width, height, smoothRadius, 50);

    // ========== 步骤3: 计算梯度 ==========
    const gradient = computeSobelGradient(smoothed, width, height);

    // ========== 步骤4: 强边缘检测 (Canny风格) ==========
    const strongEdge = new Uint8Array(width * height);
    const edgeLow = Math.max(10, threshold * 0.5);
    const edgeHigh = Math.max(20, threshold);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            const mag = gradient[idx].magnitude;

            if (mag >= edgeHigh) {
                strongEdge[idx] = 255;  // 强边缘
            } else if (mag >= edgeLow) {
                // 检查是否为相邻强边缘的连接
                let hasStrongNeighbor = false;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (strongEdge[(y + dy) * width + (x + dx)] === 255) {
                            hasStrongNeighbor = true;
                            break;
                        }
                    }
                    if (hasStrongNeighbor) break;
                }
                strongEdge[idx] = hasStrongNeighbor ? 128 : 0;  // 弱连接边缘或非边缘
            }
        }
    }

    // ========== 步骤5: 区域分割与合并 ==========
    // 计算每个像素属于哪个区域
    const regionId = new Int32Array(width * height);
    const regionGray = new Float32Array(width * height);  // 区域平均灰度
    let regionCount = 0;

    // 简单的区域生长
    const visited = new Uint8Array(width * height);
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (visited[idx] || strongEdge[idx] === 255) continue;

            // 从当前点开始生长
            const stack = [[x, y]];
            let sumGray = 0;
            let count = 0;
            const pixels = [];

            while (stack.length > 0) {
                const [px, py] = stack.pop();
                const pIdx = py * width + px;

                if (px < 0 || px >= width || py < 0 || py >= height) continue;
                if (visited[pIdx] || strongEdge[pIdx] === 255) continue;

                const grayDiff = Math.abs(smoothed[pIdx] - smoothed[idx]);
                if (grayDiff < edgeSensitive * 50) {
                    visited[pIdx] = 1;
                    regionId[pIdx] = regionCount;
                    pixels.push(pIdx);
                    sumGray += smoothed[pIdx];
                    count++;

                    // 添加相邻像素
                    stack.push([px - 1, py]);
                    stack.push([px + 1, py]);
                    stack.push([px, py - 1]);
                    stack.push([px, py + 1]);
                }
            }

            if (count > 0) {
                regionGray[regionCount] = sumGray / count;
                regionCount++;
            }
        }
    }

    // ========== 步骤6: 构建锐利区域图 ==========
    const sharpGray = new Float32Array(width * height);

    // 边缘区域：直接使用强边缘像素的原始值
    // 非边缘区域：使用区域平均值 + 对比度增强
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;

            if (strongEdge[idx] === 255) {
                // 强边缘：保持原始灰度
                sharpGray[idx] = smoothed[idx];
            } else if (strongEdge[idx] === 128) {
                // 弱边缘：使用原始值但稍作锐化
                sharpGray[idx] = smoothed[idx];
            } else {
                // 非边缘区域：使用区域平均值
                sharpGray[idx] = regionGray[regionId[idx]];
            }
        }
    }

    // ========== 步骤7: 对比度增强与二值化 ==========
    const binaryThreshold = threshold > 0 ? threshold : 128;

    for (let i = 0; i < src.length; i += 4) {
        const pixelIdx = i / 4;
        const origGray = sharpGray[pixelIdx];

        // 计算原始灰度与区域灰度的差异
        const diff = gray[pixelIdx] - smoothed[pixelIdx];

        // 边缘区域：增强差异 (锐化)
        let enhancedGray = origGray;
        if (strongEdge[pixelIdx] !== 0) {
            enhancedGray = origGray + diff * sharpenAmount;
        }

        // 对比度增强
        enhancedGray = ((enhancedGray - 128) * contrastBoost) + 128;

        // 二值化处理
        if (threshold > 0) {
            if (enhancedGray < binaryThreshold) {
                // 低于阈值 -> 纯黑色 (加深)
                enhancedGray = 0;
            } else {
                // 高于阈值 -> 纯白色 (提亮)
                enhancedGray = 255;
            }
        }

        enhancedGray = clamp(enhancedGray);

        // ========== 步骤8: 色彩还原 ==========
        // 计算原图每个通道与灰度的比例
        const origR = src[i];
        const origG = src[i + 1];
        const origB = src[i + 2];
        const origPixelGray = 0.299 * origR + 0.587 * origG + 0.114 * origB;

        let finalR, finalG, finalB;
        if (origPixelGray > 1) {
            // 保持色彩比例
            const ratio = enhancedGray / origPixelGray;
            finalR = clamp(origR * ratio);
            finalG = clamp(origG * ratio);
            finalB = clamp(origB * ratio);
        } else {
            finalR = enhancedGray;
            finalG = enhancedGray;
            finalB = enhancedGray;
        }

        // 边缘区域减少色彩，保持灰度以增强对比度
        if (strongEdge[pixelIdx] === 255) {
            const edgeGrayFactor = 0.3;
            finalR = finalR * (1 - edgeGrayFactor) + enhancedGray * edgeGrayFactor;
            finalG = finalG * (1 - edgeGrayFactor) + enhancedGray * edgeGrayFactor;
            finalB = finalB * (1 - edgeGrayFactor) + enhancedGray * edgeGrayFactor;
        }

        dst[i] = clamp(finalR);
        dst[i + 1] = clamp(finalG);
        dst[i + 2] = clamp(finalB);
        dst[i + 3] = src[i + 3];
    }

    // ========== 步骤9: 形态学后处理 (去除杂点) ==========
    if (threshold > 0) {
        // 膨胀腐蚀去除小黑点
        const tempDst = new Uint8ClampedArray(dst.length);
        for (let i = 0; i < dst.length; i++) {
            tempDst[i] = dst[i];
        }

        // 小区域去除：统计连通区域，去除过小的白色/黑色区域
        removeSmallRegions(dst, tempDst, width, height, 20);
    }
}

/**
 * 双边滤波 - 保边去噪
 */
function bilateralFilter(gray, width, height, spatialSigma, rangeSigma) {
    const result = new Float32Array(gray.length);
    const radius = Math.ceil(spatialSigma * 2);
    const twoSigmaSpatial2 = 2 * spatialSigma * spatialSigma;
    const twoSigmaRange2 = 2 * rangeSigma * rangeSigma;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const centerIdx = y * width + x;
            const centerVal = gray[centerIdx];

            let weightSum = 0;
            let valueSum = 0;

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = Math.min(Math.max(x + dx, 0), width - 1);
                    const ny = Math.min(Math.max(y + dy, 0), height - 1);
                    const idx = ny * width + nx;
                    const val = gray[idx];

                    const spatialDist = dx * dx + dy * dy;
                    const rangeDist = (val - centerVal) * (val - centerVal);

                    const weight = Math.exp(-spatialDist / twoSigmaSpatial2 - rangeDist / twoSigmaRange2);

                    weightSum += weight;
                    valueSum += val * weight;
                }
            }

            result[centerIdx] = valueSum / weightSum;
        }
    }

    return result;
}

/**
 * 去除小连通区域 (形态学后处理)
 */
function removeSmallRegions(dst, src, width, height, minSize) {
    const visited = new Uint32Array(width * height);
    let regionCount = 0;

    // 遍历所有像素
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            if (visited[idx]) continue;

            const pixelVal = src[idx * 4];  // 使用灰度值判断

            // BFS找连通区域
            const stack = [[x, y]];
            const pixels = [];
            let sumR = 0, sumG = 0, sumB = 0;

            while (stack.length > 0) {
                const [px, py] = stack.pop();
                const pIdx = py * width + px;

                if (px < 0 || px >= width || py < 0 || py >= height) continue;
                if (visited[pIdx]) continue;

                const pVal = src[pIdx * 4];
                if (Math.abs(pVal - pixelVal) > 50) continue;  // 不同区域

                visited[pIdx] = 1;
                pixels.push(pIdx);
                sumR += src[pIdx * 4];
                sumG += src[pIdx * 4 + 1];
                sumB += src[pIdx * 4 + 2];

                stack.push([px - 1, py]);
                stack.push([px + 1, py]);
                stack.push([px, py - 1]);
                stack.push([px, py + 1]);
            }

            // 如果区域太小，用周围的主要颜色填充
            if (pixels.length < minSize && pixels.length > 0) {
                const avgR = sumR / pixels.length;
                const avgG = sumG / pixels.length;
                const avgB = sumB / pixels.length;

                for (const pIdx of pixels) {
                    dst[pIdx * 4] = clamp(avgR);
                    dst[pIdx * 4 + 1] = clamp(avgG);
                    dst[pIdx * 4 + 2] = clamp(avgB);
                }
            }
        }
    }
}

/**
 * 计算Sobel梯度
 */
function computeSobelGradient(gray, width, height) {
    const result = new Array(width * height);

    // Sobel算子
    const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
    const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let gx = 0, gy = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const idx = (y + ky) * width + (x + kx);
                    const kidx = (ky + 1) * 3 + (kx + 1);
                    gx += gray[idx] * sobelX[kidx];
                    gy += gray[idx] * sobelY[kidx];
                }
            }

            const magnitude = Math.sqrt(gx * gx + gy * gy);
            const direction = Math.atan2(gy, gx);

            result[y * width + x] = {
                magnitude: magnitude,
                direction: direction
            };
        }
    }

    // 边界设为0
    for (let x = 0; x < width; x++) {
        result[x] = { magnitude: 0, direction: 0 };
        result[(height - 1) * width + x] = { magnitude: 0, direction: 0 };
    }
    for (let y = 0; y < height; y++) {
        result[y * width] = { magnitude: 0, direction: 0 };
        result[y * width + width - 1] = { magnitude: 0, direction: 0 };
    }

    return result;
}

/**
 * 非极大值抑制 - 细化边缘
 */
function nonMaxSuppression(gradient, width, height) {
    const result = new Float32Array(width * height);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            const g = gradient[idx];

            if (g.magnitude === 0) {
                result[idx] = 0;
                continue;
            }

            // 计算相邻像素位置
            const angle = g.direction;
            const tanAngle = Math.tan(angle);

            let neighbor1, neighbor2;

            if (angle >= -Math.PI / 8 && angle < Math.PI / 8) {
                // 水平边缘
                neighbor1 = gradient[y * width + x - 1].magnitude;
                neighbor2 = gradient[y * width + x + 1].magnitude;
            } else if (angle >= Math.PI / 8 && angle < 3 * Math.PI / 8) {
                // 45度边缘
                neighbor1 = gradient[(y - 1) * width + x + 1].magnitude;
                neighbor2 = gradient[(y + 1) * width + x - 1].magnitude;
            } else if (angle >= -3 * Math.PI / 8 && angle < -Math.PI / 8) {
                // -45度边缘
                neighbor1 = gradient[(y - 1) * width + x - 1].magnitude;
                neighbor2 = gradient[(y + 1) * width + x + 1].magnitude;
            } else {
                // 垂直边缘
                neighbor1 = gradient[(y - 1) * width + x].magnitude;
                neighbor2 = gradient[(y + 1) * width + x].magnitude;
            }

            // 如果当前像素不是极大值，则抑制
            if (g.magnitude >= neighbor1 && g.magnitude >= neighbor2) {
                result[idx] = g.magnitude;
            } else {
                result[idx] = 0;
            }
        }
    }

    return result;
}

/**
 * 双阈值边缘连接 (滞后阈值化)
 */
function hysteresisThreshold(nms, width, height, lowThreshold, highThreshold) {
    const result = new Float32Array(width * height);
    const visited = new Uint8Array(width * height);

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;

            if (nms[idx] >= highThreshold) {
                // 强边缘，确定是边缘
                result[idx] = 1;
                // 广度优先搜索连接弱边缘
                bfsConnect(nms, result, visited, x, y, width, height, lowThreshold);
            }
        }
    }

    return result;
}

/**
 * BFS连接边缘
 */
function bfsConnect(nms, result, visited, startX, startY, width, height, lowThreshold) {
    const queue = [[startX, startY]];
    visited[startY * width + startX] = 1;

    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];

    while (queue.length > 0) {
        const [x, y] = queue.shift();

        for (const [dx, dy] of directions) {
            const nx = x + dx;
            const ny = y + dy;
            const nidx = ny * width + nx;

            if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1 && !visited[nidx]) {
                if (nms[nidx] >= lowThreshold) {
                    result[nidx] = 1;
                    visited[nidx] = 1;
                    queue.push([nx, ny]);
                }
            }
        }
    }
}

/**
 * Float32Array版高斯模糊 (更高效)
 */
function gaussianBlurFloat(gray, width, height, radius) {
    if (radius < 0.5) return gray;

    const radiusInt = Math.max(1, Math.round(radius));
    const kernel = createGaussianKernelFloat(radiusInt);
    const temp = new Float32Array(gray.length);
    const result = new Float32Array(gray.length);

    // 水平卷积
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

    // 垂直卷积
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
 * 创建高斯核 (Float32Array版本)
 */
function createGaussianKernelFloat(radius) {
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

// ==========================================
// 图像块识别与统计
// ==========================================

/**
 * 图像块识别主函数（改进版）
 */
function detectImageBlocks() {
    console.log('=== detectImageBlocks started ===');
    
    let imageData = currentEnhancedData || currentImageData;

    if (!imageData) {
        console.log('Error: No image data available');
        alert('请先上传并分析图片');
        return;
    }
    
    console.log('Image data available:', imageData.width + 'x' + imageData.height);

    const segmentModeEl = document.getElementById('segmentMode');
    const detectModeEl = document.getElementById('detectMode');
    
    console.log('segmentMode element:', segmentModeEl);
    console.log('detectMode element:', detectModeEl);
    
    if (!segmentModeEl || !detectModeEl) {
        console.log('Error: Missing DOM elements');
        alert('无法找到必要的控件，请刷新页面重试');
        return;
    }
    
    const segmentMode = segmentModeEl.value;
    const detectMode = detectModeEl.value;
    const thresh = parseInt(blockThreshold.value);
    const simThresh = parseInt(similarityThreshold.value) / 100;
    
    let minSize, maxSize;
    const totalPixels = imageData.width * imageData.height;
    
    if (blockSizePercentMode.checked) {
        const minPercent = parseFloat(minBlockSizePercent.value);
        const maxPercent = parseFloat(maxBlockSizePercent.value);
        minSize = Math.floor(totalPixels * minPercent / 100);
        maxSize = Math.floor(totalPixels * maxPercent / 100);
    } else {
        minSize = parseInt(minBlockSizePx.value);
        maxSize = parseInt(maxBlockSizePx.value);
    }
    
    console.log('Params:', { segmentMode, detectMode, thresh, simThresh, minSize, maxSize });

    const params = {
        similarityThreshold: simThresh,
        minSize: minSize,
        maxSize: maxSize,
        morphology: false,
        openingSize: 0,
        closingSize: 0,
        detectDark: detectMode === 'dark'
    };

    if (segmentMode === 'contour') {
        params.detectMode = 'contour';
    } else if (segmentMode === 'hsv') {
        params.useHSV = true;
        params.hRange = [0, 50];
        params.sRange = [0.15, 1.0];
        params.vRange = [0.05, 0.9];
    } else if (segmentMode === 'auto') {
        params.threshold = window.BlockDetector.otsuThreshold(imageData);
    } else {
        params.threshold = thresh;
    }
    
    if (detectMode === 'chopstick') {
        console.log('=== 筷子检测模式 ===');
    }

    console.log('BlockDetector:', window.BlockDetector);
    console.log('detectBlocks:', typeof window.BlockDetector?.detectBlocks);
    
    if (!window.BlockDetector || !window.BlockDetector.detectBlocks) {
        console.log('Error: BlockDetector not loaded');
        alert('BlockDetector模块未加载，请检查脚本引用');
        return;
    }
    
    try {
        const startTime = performance.now();
        const result = window.BlockDetector.detectBlocks(imageData, params);
        const endTime = performance.now();
        
        console.log('Detection result:', result);
        console.log('Blocks found:', result.blocks?.length || 0);
        console.log('Groups found:', result.groups?.length || 0);

        detectedBlocks = result.blocks;
        blockGroups = result.groups;

        const resultImage = window.BlockDetector.drawBlockResults(imageData, result.groups, 600);

        blockPreviewCanvas.width = resultImage.width;
        blockPreviewCanvas.height = resultImage.height;
        const ctx = blockPreviewCanvas.getContext('2d');
        ctx.putImageData(resultImage, 0, 0);

        displayBlockStats(result.groups);

        currentDetectionResult = {
            imageData: imageData,
            blocks: result.blocks,
            groups: result.groups,
            params: {
                segmentMode: segmentMode,
                detectMode: detectMode,
                blockThreshold: thresh,
                similarityThreshold: simThresh,
                minBlockSize: minSize,
                maxBlockSize: maxSize,
                processingTime: (endTime - startTime).toFixed(1)
            },
            imageInfo: {
                name: currentFile ? currentFile.name : '未知文件',
                width: imageData.width,
                height: imageData.height,
                size: currentFile ? formatFileSize(currentFile.size) : '未知大小',
                type: currentFile ? currentFile.type : '未知类型'
            },
            enhanceParams: {
                method: currentEnhancementMethod,
                methodName: getMethodDisplayName(currentEnhancementMethod),
                radius: parseFloat(sharpenRadius.value),
                amount: parseFloat(sharpenAmount.value),
                threshold: parseInt(threshold.value)
            },
            timestamp: new Date().toISOString()
        };
        
        console.log('=== detectImageBlocks completed ===');
        
    } catch (error) {
        console.log('Error in detectImageBlocks:', error);
        console.log('Error stack:', error.stack);
        alert('识别过程中发生错误: ' + error.message);
    }
}

/**
 * 根据图像尺寸自动设置块大小范围
 */
function autoSetBlockSizeRange(width, height) {
    const totalPixels = width * height;
    
    if (blockSizePercentMode.checked) {
        const minPercent = 0.1;
        const maxPercent = 10;
        minBlockSizePercent.value = minPercent;
        minBlockSizePercentVal.textContent = minPercent + '%';
        maxBlockSizePercent.value = maxPercent;
        maxBlockSizePercentVal.textContent = maxPercent + '%';
        
        minBlockSizePxHint.textContent = `(≈ ${Math.floor(totalPixels * minPercent / 100)}px)`;
        maxBlockSizePxHint.textContent = `(≈ ${Math.floor(totalPixels * maxPercent / 100)}px)`;
    } else {
        const minSize = Math.max(100, Math.floor(totalPixels * 0.001));
        const maxSize = Math.floor(totalPixels * 0.1);
        minBlockSizePx.value = minSize;
        minBlockSizePxVal.textContent = minSize + 'px';
        maxBlockSizePx.value = maxSize;
        maxBlockSizePxVal.textContent = maxSize + 'px';
    }
}

/**
 * 重置图像块识别参数
 */
function resetBlockParams() {
    document.getElementById('segmentMode').value = 'contour';
    document.getElementById('detectMode').value = 'dark';
    blockThreshold.value = 100;
    blockThresholdVal.textContent = '100';
    similarityThreshold.value = 60;
    similarityThresholdVal.textContent = '60%';
    
    if (currentImageData) {
        autoSetBlockSizeRange(currentImageData.width, currentImageData.height);
    } else {
        minBlockSizePercent.value = 0.1;
        minBlockSizePercentVal.textContent = '0.1%';
        maxBlockSizePercent.value = 10;
        maxBlockSizePercentVal.textContent = '10%';
        minBlockSizePxHint.textContent = '(≈ 300px)';
        maxBlockSizePxHint.textContent = '(≈ 30000px)';
        
        minBlockSizePx.value = 300;
        minBlockSizePxVal.textContent = '300px';
        maxBlockSizePx.value = 30000;
        maxBlockSizePxVal.textContent = '30000px';
    }
    
    document.getElementById('blockStats').innerHTML = '<div class="stats-placeholder">点击"识别图像块"开始分析</div>';
    detectedBlocks = [];
    blockGroups = [];
    currentDetectionResult = null;
}

/**
 * 显示统计信息
 */
function displayChopstickStats(result) {
    const html = `
        <div class="stat-item">
            <span class="stat-label">总筷子数</span>
            <span class="stat-value">${result.totalCount}</span>
        </div>
        <div class="stat-item" style="color: #27ae60;">
            <span class="stat-label">正常筷子</span>
            <span class="stat-value">${result.normalCount}</span>
        </div>
        <div class="stat-item" style="color: #e74c3c;">
            <span class="stat-label">缺陷筷子</span>
            <span class="stat-value">${result.defectCount}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">缺陷率</span>
            <span class="stat-value">${result.totalCount > 0 ? (result.defectCount / result.totalCount * 100).toFixed(1) : 'N/A'}%</span>
        </div>
        <hr style="margin: 10px 0; border: none; border-top: 1px solid var(--border-color);">
        <div style="font-weight: 600; margin-bottom: 10px;">检测结果</div>
        <div style="font-size: 0.85rem; color: var(--text-secondary);">
            <p>正常筷子: <span style="color: #27ae60;">${result.normalCount}</span> 根（绿色标记）</p>
            <p>霉变缺陷: <span style="color: #e74c3c;">${result.defectCount}</span> 根（红色标记）</p>
        </div>
    `;
    
    blockStats.innerHTML = html;
}

function displayBlockStats(groups) {
    const totalBlocks = groups.reduce((sum, g) => sum + g.blocks.length, 0);
    
    let hasDefects = false;
    let normalCount = 0;
    let defectCount = 0;
    
    for (const group of groups) {
        for (const block of group.blocks) {
            if (block.isDefect !== undefined) {
                hasDefects = true;
                if (block.isDefect) {
                    defectCount++;
                } else {
                    normalCount++;
                }
            }
        }
    }

    let html = `
        <div class="stat-item">
            <span class="stat-label">总色块数</span>
            <span class="stat-value">${totalBlocks}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">相似组数</span>
            <span class="stat-value">${groups.length}</span>
        </div>
    `;
    
    if (hasDefects) {
        html += `
            <hr style="margin: 10px 0; border: none; border-top: 1px solid var(--border-color);">
            <div style="font-weight: 600; margin-bottom: 10px;">筷子检测结果</div>
            <div class="stat-item">
                <span class="stat-label">正常筷子</span>
                <span class="stat-value" style="color: #27ae60;">${normalCount}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">缺陷筷子</span>
                <span class="stat-value" style="color: #e74c3c;">${defectCount}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">缺陷率</span>
                <span class="stat-value">${((defectCount / totalBlocks) * 100).toFixed(1)}%</span>
            </div>
        `;
    }
    
    html += `
        <hr style="margin: 10px 0; border: none; border-top: 1px solid var(--border-color);">
        <div style="font-weight: 600; margin-bottom: 10px;">分组详情</div>
    `;

    const groupColors = [
        '#e74c3c', '#3498db', '#27ae60', '#f39c12', '#9b59b6',
        '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b'
    ];

    for (const group of groups) {
        const color = groupColors[(group.id - 1) % groupColors.length];
        html += `
            <div class="group-stat">
                <span class="group-color" style="background: ${color}"></span>
                <span class="group-info">第${group.id}组:</span>
                <span class="group-count">${group.blocks.length}块</span>
            </div>
        `;
    }

    blockStats.innerHTML = html;
}

/**
 * 导出统计数据
 */
function exportBlockStats() {
    if (!currentDetectionResult) {
        alert('请先进行图像块识别');
        return;
    }

    const { groups, params, imageInfo, enhanceParams, blocks } = currentDetectionResult;
    const totalBlocks = groups.reduce((sum, g) => sum + g.blocks.length, 0);

    // 计算缺陷统计（如果有）
    let defectStats = '';
    let normalCount = 0;
    let defectCount = 0;
    for (const group of groups) {
        for (const block of group.blocks) {
            if (block.isDefect !== undefined) {
                if (block.isDefect) {
                    defectCount++;
                } else {
                    normalCount++;
                }
            }
        }
    }
    if (defectCount > 0 || normalCount > 0) {
        defectStats = `   ★ 正常筷子: ${normalCount}\n`;
        defectStats += `   ★ 缺陷筷子: ${defectCount}\n`;
        defectStats += `   ★ 缺陷率: ${((defectCount / totalBlocks) * 100).toFixed(1)}%\n`;
    }

    let report = `══════════════════════════════════════════════════════════════\n`;
    report += `                    图像块识别统计报告\n`;
    report += `══════════════════════════════════════════════════════════════\n\n`;
    
    // 图片基本信息
    report += `【图片基本信息】\n`;
    report += `──────────────────────────────────────────────────────────────\n`;
    report += `   文件名: ${imageInfo?.name || '未知'}\n`;
    report += `   图片尺寸: ${imageInfo?.width || 0} × ${imageInfo?.height || 0} 像素\n`;
    report += `   文件大小: ${imageInfo?.size || '未知'}\n`;
    report += `   文件类型: ${imageInfo?.type || '未知'}\n`;
    report += `   检测时间: ${currentDetectionResult.timestamp || new Date().toISOString()}\n\n`;
    
    // 图像增强参数
    report += `【图像增强参数】\n`;
    report += `──────────────────────────────────────────────────────────────\n`;
    report += `   增强方法: ${enhanceParams?.methodName || '无'}\n`;
    report += `   锐化半径: ${enhanceParams?.radius || 0}\n`;
    report += `   锐化强度: ${enhanceParams?.amount || 0}\n`;
    report += `   锐化阈值: ${enhanceParams?.threshold || 0}\n\n`;
    
    // 检测参数
    report += `【检测参数设置】\n`;
    report += `──────────────────────────────────────────────────────────────\n`;
    report += `   检测模式: ${params?.detectMode || '未知'}\n`;
    report += `   分割模式: ${params?.segmentMode || 'Otsu自动阈值'}\n`;
    report += `   颜色阈值: ${params?.blockThreshold || 0}\n`;
    report += `   相似度阈值: ${Math.round((params?.similarityThreshold || 0.6) * 100)}%\n`;
    report += `   最小块大小: ${params?.minBlockSize || 0} 像素\n`;
    report += `   最大块大小: ${params?.maxBlockSize || 0} 像素\n`;
    report += `   处理耗时: ${params?.processingTime || 0} 毫秒\n\n`;
    
    // 统计结果
    report += `【统计结果汇总】\n`;
    report += `──────────────────────────────────────────────────────────────\n`;
    report += `   ★ 总检测块数: ${totalBlocks}\n`;
    report += `   ★ 相似分组数: ${groups.length}\n`;
    if (defectStats) {
        report += defectStats;
    }
    report += `\n`;
    
    // 分组详情
    report += `【分组详细信息】\n`;
    report += `──────────────────────────────────────────────────────────────\n`;
    report += `共 ${groups.length} 个相似组\n\n`;

    for (const group of groups) {
        report += `━━━ 第${group.id}组 [包含 ${group.blocks.length} 个图像块] ━━━\n`;
        report += `   平均颜色: RGB(${group.avgColor.r}, ${group.avgColor.g}, ${group.avgColor.b})\n`;
        report += `   平均面积: ${Math.round(group.avgArea)} 像素\n`;
        report += `   平均宽高比: ${(group.avgAspectRatio || 1).toFixed(2)}\n`;
        report += `   平均填充率: ${((group.avgFillRatio || 1) * 100).toFixed(1)}%\n`;
        report += `   图像块列表:\n`;
        
        for (let i = 0; i < group.blocks.length; i++) {
            const block = group.blocks[i];
            const blockInfo = `      #${i + 1}: 中心(${Math.round(block.centerX)}, ${Math.round(block.centerY)}), 尺寸(${Math.round(block.width)}×${Math.round(block.height)}), 面积(${Math.round(block.area)}px)`;
            if (block.isDefect !== undefined) {
                report += blockInfo + `, 灰度(${block.avgGray}), ${block.isDefect ? '缺陷' : '正常'}\n`;
            } else {
                report += blockInfo + `\n`;
            }
        }
        report += `\n`;
    }
    
    // 详细块信息（可选）
    if (blocks && blocks.length > 0) {
        report += `【所有图像块坐标信息】\n`;
        report += `──────────────────────────────────────────────────────────────\n`;
        report += `格式: [编号] 中心坐标(X, Y) | 边界范围(minX~maxX, minY~maxY) | 尺寸(W×H)\n\n`;
        
        for (let i = 0; i < blocks.length; i++) {
            const block = blocks[i];
            report += `   [${i + 1}] (${Math.round(block.centerX)}, ${Math.round(block.centerY)}) | (${Math.round(block.minX)}~${Math.round(block.maxX)}, ${Math.round(block.minY)}~${Math.round(block.maxY)}) | (${Math.round(block.width)}×${Math.round(block.height)})\n`;
        }
        report += `\n`;
    }

    report += `══════════════════════════════════════════════════════════════\n`;
    report += `报告生成时间: ${new Date().toLocaleString()}\n`;
    report += `══════════════════════════════════════════════════════════════\n`;

    // 下载报告
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `block_detection_report_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('报告已导出，包含以下内容:');
    console.log('- 图片基本信息');
    console.log('- 图像增强参数');
    console.log('- 检测参数设置');
    console.log('- 统计结果汇总');
    console.log('- 分组详细信息');
    console.log('- 所有图像块坐标信息');
}

/**
 * 保存检测结果
 */
function saveDetectionResult() {
    if (!currentDetectionResult) {
        alert('请先进行图像块识别');
        return;
    }

    try {
        // 获取检测结果的预览图（压缩版本）
        let previewImageBase64 = null;
        try {
            const tempCanvas = document.createElement('canvas');
            const maxSize = 400; // 压缩预览图最大尺寸
            const scale = maxSize / Math.max(blockPreviewCanvas.width, blockPreviewCanvas.height);
            tempCanvas.width = Math.round(blockPreviewCanvas.width * scale);
            tempCanvas.height = Math.round(blockPreviewCanvas.height * scale);
            const ctx = tempCanvas.getContext('2d');
            ctx.drawImage(blockPreviewCanvas, 0, 0, tempCanvas.width, tempCanvas.height);
            previewImageBase64 = tempCanvas.toDataURL('image/jpeg', 0.6); // JPEG压缩，质量0.6
        } catch (e) {
            console.warn('无法生成预览图:', e);
        }

        // 生成原图缩略图（200px 用于详情展示）
        let originalPreviewBase64 = null;
        try {
            const origCanvas = document.createElement('canvas');
            const origImg = document.getElementById('previewImage');
            if (origImg && origImg.naturalWidth > 0) {
                const origMax = 200;
                const origScale = origMax / Math.max(origImg.naturalWidth, origImg.naturalHeight);
                origCanvas.width = Math.round(origImg.naturalWidth * origScale);
                origCanvas.height = Math.round(origImg.naturalHeight * origScale);
                const origCtx = origCanvas.getContext('2d');
                origCtx.drawImage(origImg, 0, 0, origCanvas.width, origCanvas.height);
                originalPreviewBase64 = origCanvas.toDataURL('image/jpeg', 0.7);
            }
        } catch (e) {
            console.warn('无法生成原图缩略图:', e);
        }

        // 生成增强后的缩略图（200px）
        let enhancePreviewBase64 = null;
        try {
            const ehCanvas = document.createElement('canvas');
            if (enhanceAfterCanvas && enhanceAfterCanvas.width > 0) {
                const ehMax = 200;
                const ehScale = ehMax / Math.max(enhanceAfterCanvas.width, enhanceAfterCanvas.height);
                ehCanvas.width = Math.round(enhanceAfterCanvas.width * ehScale);
                ehCanvas.height = Math.round(enhanceAfterCanvas.height * ehScale);
                const ehCtx = ehCanvas.getContext('2d');
                ehCtx.drawImage(enhanceAfterCanvas, 0, 0, ehCanvas.width, ehCanvas.height);
                enhancePreviewBase64 = ehCanvas.toDataURL('image/jpeg', 0.7);
            }
        } catch (e) {
            console.warn('无法生成增强缩略图:', e);
        }

        // 生成块识别标注结果缩略图（200px）
        let blockPreviewBase64 = null;
        try {
            const blCanvas = document.createElement('canvas');
            if (blockPreviewCanvas && blockPreviewCanvas.width > 0) {
                const blMax = 200;
                const blScale = blMax / Math.max(blockPreviewCanvas.width, blockPreviewCanvas.height);
                blCanvas.width = Math.round(blockPreviewCanvas.width * blScale);
                blCanvas.height = Math.round(blockPreviewCanvas.height * blScale);
                const blCtx = blCanvas.getContext('2d');
                blCtx.drawImage(blockPreviewCanvas, 0, 0, blCanvas.width, blCanvas.height);
                blockPreviewBase64 = blCanvas.toDataURL('image/jpeg', 0.7);
            }
        } catch (e) {
            console.warn('无法生成块识别缩略图:', e);
        }

        const result = {
            // 图片基本信息
            imageInfo: currentDetectionResult.imageInfo,
            
            // 检测参数
            params: currentDetectionResult.params,
            
            // 增强参数
            enhanceParams: currentDetectionResult.enhanceParams,
            
            // 原图缩略图
            originalPreview: originalPreviewBase64,
            
            // 增强后缩略图
            enhancePreview: enhancePreviewBase64,
            
            // 块识别标注结果缩略图
            blockPreview: blockPreviewBase64,
            
            // 统计摘要
            summary: {
                totalBlocks: currentDetectionResult.groups.reduce((sum, g) => sum + g.blocks.length, 0),
                totalGroups: currentDetectionResult.groups.length,
                groupStats: currentDetectionResult.groups.map(g => ({
                    id: g.id,
                    count: g.blocks.length,
                    avgColor: g.avgColor,
                    avgArea: Math.round(g.avgArea),
                    avgAspectRatio: g.avgAspectRatio,
                    avgFillRatio: g.avgFillRatio,
                    // 只保存每个块的位置信息，不保存完整数据
                    blocks: g.blocks.map(b => ({
                        centerX: Math.round(b.centerX),
                        centerY: Math.round(b.centerY),
                        width: Math.round(b.width),
                        height: Math.round(b.height),
                        area: Math.round(b.area),
                        isDefect: b.isDefect,
                        avgGray: b.avgGray
                    }))
                }))
            },
            
            // 基础分析指标（从 colorInfo / featureInfo 提取关键指标）
            analysis: {
                avgBrightness: typeof currentGrayAvg !== 'undefined' ? currentGrayAvg : null,
                dominantColor: typeof currentDominantColor !== 'undefined' ? currentDominantColor : null,
                sharpness: typeof currentSharpness !== 'undefined' ? currentSharpness : null,
                edgeDensity: typeof currentEdgeDensity !== 'undefined' ? currentEdgeDensity : null,
                imageType: typeof currentImageType !== 'undefined' ? currentImageType : null
            },
            
            // 检测时间
            timestamp: currentDetectionResult.timestamp,
            savedAt: new Date().toISOString(),
            
            // 预览图（压缩版本）
            previewImage: previewImageBase64
        };

        // 保存到本地存储
        let history = [];
        try {
            history = JSON.parse(localStorage.getItem('blockDetectionHistory') || '[]');
        } catch (e) {
            console.warn('无法读取历史记录，将重新创建:', e);
            history = [];
        }
        
        history.unshift(result);

        // 只保留最近10条（减少存储压力）
        while (history.length > 10) {
            history.pop();
        }

        try {
            localStorage.setItem('blockDetectionHistory', JSON.stringify(history));
            alert('结果已保存到历史记录');
            loadHistory();
            console.log('检测结果已保存:', result);
        } catch (storageError) {
            // 如果仍然超出限制，清理旧记录
            console.warn('存储超出限制，清理旧记录...');
            while (history.length > 1) {
                history.pop();
                try {
                    localStorage.setItem('blockDetectionHistory', JSON.stringify(history));
                    break;
                } catch (e) {
                    continue;
                }
            }
            
            // 再次尝试保存
            try {
                localStorage.setItem('blockDetectionHistory', JSON.stringify([result]));
                alert('结果已保存（已清理旧历史记录）');
                loadHistory();
            } catch (finalError) {
                alert('存储空间不足，无法保存结果。\n建议：导出统计报告后手动保存到文件。');
            }
        }
    } catch (e) {
        console.error('保存结果失败:', e);
        alert('保存结果失败: ' + e.message);
    }
}

/**
 * 获取方法显示名称
 */
function getMethodDisplayName(method) {
    const names = {
        'usm': 'USM锐化',
        'edge': '边缘增强',
        'detail': '细节增强',
        'smooth': '平滑锐化',
        'sharpenEdge': '边缘感知清晰化'
    };
    return names[method] || method;
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/**
 * 加载历史记录
 */
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('blockDetectionHistory') || '[]');

    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-placeholder">暂无保存的记录</div>';
        return;
    }

    historyList.innerHTML = history.map((item, index) => {
        // 兼容新旧格式
        const totalBlocks = item.summary?.totalBlocks || (item.groups ? item.groups.reduce((sum, g) => sum + g.blocks.length, 0) : 0);
        const totalGroups = item.summary?.totalGroups || (item.groups ? item.groups.length : 0);
        
        // 缺陷统计（如果有）
        let defectInfo = '';
        if (item.summary?.groupStats) {
            let normalCount = 0;
            let defectCount = 0;
            for (const g of item.summary.groupStats) {
                for (const b of g.blocks) {
                    if (b.isDefect !== undefined) {
                        if (b.isDefect) defectCount++;
                        else normalCount++;
                    }
                }
            }
            if (defectCount > 0 || normalCount > 0) {
                defectInfo = `<span style="color: #27ae60; margin-left: 4px;">✅${normalCount}</span><span style="color: #e74c3c; margin-left: 4px;">❌${defectCount}</span>`;
            }
        }
        
        return `
        <div class="history-item" data-index="${index}" style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: var(--card-bg); border-radius: 8px; margin-bottom: 6px; cursor: pointer; transition: background 0.2s;" onclick="viewHistoryDetail(${index})">
            <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
                ${item.previewImage ? `
                <img src="${item.previewImage}" alt="预览" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border-color);">
                ` : '<div style="width: 50px; height: 50px; background: var(--border-color); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: var(--text-secondary);">📷</div>'}
                
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; font-size: 0.9rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${item.imageInfo?.name || '未知文件'}
                    </div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 2px;">
                        ${item.imageInfo?.width}×${item.imageInfo?.height} | 检测: <span style="color: var(--primary-color); font-weight: 600;">${totalBlocks}</span>块 ${defectInfo}
                    </div>
                </div>
            </div>
            
            <div style="display: flex; align-items: center; gap: 8px; margin-left: 12px;">
                <span style="font-size: 0.75rem; color: var(--text-secondary); white-space: nowrap;">${new Date(item.savedAt).toLocaleTimeString()}</span>
                <button onclick="event.stopPropagation(); deleteHistoryItem(${index})" style="background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px; hover: color: var(--error-color);" title="删除">🗑️</button>
            </div>
        </div>
    `;
    }).join('');
}

/**
 * 查看历史记录详情（模态框版）
 */
window.viewHistoryDetail = function(index) {
    const history = JSON.parse(localStorage.getItem('blockDetectionHistory') || '[]');
    const item = history[index];
    if (!item) { alert('历史记录不存在'); return; }

    renderHistoryDetailModal(item);
};

/**
 * 关闭历史记录模态框
 */
window.closeHistoryModal = function() {
    const modal = document.getElementById('historyModal');
    if (modal) modal.style.display = 'none';
};

/**
 * 渲染历史记录详情模态框
 */
function renderHistoryDetailModal(item) {
    const modal = document.getElementById('historyModal');
    const body = document.getElementById('historyModalBody');
    if (!modal || !body) return;

    const totalBlocks = item.summary?.totalBlocks || (item.groups ? item.groups.reduce((sum, g) => sum + g.blocks.length, 0) : 0);
    const totalGroups = item.summary?.totalGroups || (item.groups ? item.groups.length : 0);
    
    // 计算缺陷统计
    let normalCount = 0, defectCount = 0;
    if (item.summary?.groupStats) {
        for (const g of item.summary.groupStats) {
            for (const b of g.blocks) {
                if (b.isDefect !== undefined) {
                    if (b.isDefect) defectCount++; else normalCount++;
                }
            }
        }
    }
    const hasDefectData = normalCount > 0 || defectCount > 0;

    // 三张缩略图
    const origPreview = item.originalPreview || null;
    const ehPreview = item.enhancePreview || null;
    const blPreview = item.blockPreview || null;

    // 分组表格行
    let groupRows = '';
    if (item.summary?.groupStats) {
        for (const g of item.summary.groupStats) {
            let groupColor = '#999';
            if (g.avgColor) {
                const r = g.avgColor.r || g.avgColor[0] || 128;
                const gv = g.avgColor.g || g.avgColor[1] || 128;
                const bv = g.avgColor.b || g.avgColor[2] || 128;
                groupColor = `rgb(${r},${gv},${bv})`;
            }
            const gc = `background:${groupColor}`;
            groupRows += `<tr>
                <td><span class="color-dot" style="${gc}"></span>第${g.id}组</td>
                <td>${g.count}块</td>
                <td>rgb(${g.avgColor ? ((g.avgColor.r||g.avgColor[0])+','+(g.avgColor.g||g.avgColor[1])+','+(g.avgColor.b||g.avgColor[2])) : 'N/A'})</td>
                <td>${g.avgArea || '-'}px</td>
                <td>${g.avgAspectRatio ? g.avgAspectRatio.toFixed(2) : '-'}</td>
            </tr>`;
        }
    }

    // 分析指标
    const analysis = item.summary?.analysis || {};
    let metricsHtml = '';
    if (analysis.avgBrightness || analysis.sharpness) {
        metricsHtml = `<div class="detail-section-title">📊 基础分析指标</div>
        <div class="detail-metrics">
            ${analysis.avgBrightness ? `<div class="detail-metric-card"><div class="detail-metric-value">${analysis.avgBrightness}</div><div class="detail-metric-label">平均亮度</div></div>` : ''}
            ${analysis.sharpness ? `<div class="detail-metric-card"><div class="detail-metric-value">${analysis.sharpness}</div><div class="detail-metric-label">锐度</div></div>` : ''}
            ${analysis.edgeDensity ? `<div class="detail-metric-card"><div class="detail-metric-value">${analysis.edgeDensity}%</div><div class="detail-metric-label">边缘密度</div></div>` : ''}
            ${analysis.imageType ? `<div class="detail-metric-card"><div class="detail-metric-value" style="font-size:1rem">${analysis.imageType}</div><div class="detail-metric-label">图片类型</div></div>` : ''}
        </div>`;
    }

    // 参数面板
    const p = item.params || {};
    const ep = item.enhanceParams || {};
    const savedTime = item.savedAt ? new Date(item.savedAt).toLocaleString() : '未知';

    // 增强参数详细面板
    let enhanceParamsHtml = '';
    if (ep && ep.method) {
        enhanceParamsHtml = `<div class="detail-section-title">🎨 图像增强参数</div>
        <div class="detail-params">
            <div class="detail-param-item"><span class="detail-param-label">增强方法</span><span class="detail-param-value">${ep.methodName || ep.method || '无'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">锐化半径</span><span class="detail-param-value">${ep.radius != null ? ep.radius : '-'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">锐化强度</span><span class="detail-param-value">${ep.amount != null ? ep.amount : '-'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">锐化阈值</span><span class="detail-param-value">${ep.threshold != null ? ep.threshold : '-'}</span></div>
        </div>`;
    }

    // 缩略图三列布局
    let thumbsHtml = '';
    const thumbItems = [
        { src: origPreview, label: '原图', cls: '' },
        { src: ehPreview, label: '增强后', cls: '' },
        { src: blPreview, label: '块识别标注', cls: '' },
    ];
    const hasAnyThumb = thumbItems.some(t => t.src);
    if (hasAnyThumb) {
        thumbsHtml = `<div class="detail-section-title">🖼️ 图像预览</div>
        <div class="detail-thumb-grid">`;
        for (const t of thumbItems) {
            if (t.src) {
                thumbsHtml += `<div class="detail-thumb-item">
                    <img src="${t.src}" alt="${t.label}">
                    <span class="detail-thumb-label">${t.label}</span>
                </div>`;
            }
        }
        thumbsHtml += `</div>`;
    }

    body.innerHTML = `
        <div class="history-detail-grid">
            <div class="history-detail-summary">
                <div class="detail-info-row"><span class="detail-info-label">文件名</span><span class="detail-info-value">${item.imageInfo?.name || '未知'}</span></div>
                <div class="detail-info-row"><span class="detail-info-label">尺寸</span><span class="detail-info-value">${item.imageInfo?.width || '?'} × ${item.imageInfo?.height || '?'}</span></div>
                <div class="detail-info-row"><span class="detail-info-label">文件大小</span><span class="detail-info-value">${item.imageInfo?.size || '未知'}</span></div>
                <div class="detail-info-row"><span class="detail-info-label">类型</span><span class="detail-info-value">${item.imageInfo?.type || '未知'}</span></div>
                <div class="detail-info-row"><span class="detail-info-label">保存时间</span><span class="detail-info-value">${savedTime}</span></div>
                <div class="detail-info-row"><span class="detail-info-label">检测时间</span><span class="detail-info-value">${item.timestamp ? new Date(item.timestamp).toLocaleString() : '未知'}</span></div>
            </div>
        </div>

        ${thumbsHtml}

        <div class="detail-section-title">📊 检测结果</div>
        <div class="detail-metrics">
            <div class="detail-metric-card"><div class="detail-metric-value">${totalBlocks}</div><div class="detail-metric-label">总检测块</div></div>
            <div class="detail-metric-card"><div class="detail-metric-value">${totalGroups}</div><div class="detail-metric-label">分组数</div></div>
            ${hasDefectData ? `
            <div class="detail-metric-card"><div class="detail-metric-value" style="color:#27ae60">${normalCount}</div><div class="detail-metric-label">正常 \u2705</div></div>
            <div class="detail-metric-card"><div class="detail-metric-value" style="color:#e74c3c">${defectCount}</div><div class="detail-metric-label">缺陷 \u274c</div></div>
            <div class="detail-metric-card"><div class="detail-metric-value" style="color:#e67e22">${totalBlocks > 0 ? ((defectCount/totalBlocks)*100).toFixed(1) : 'N/A'}%</div><div class="detail-metric-label">缺陷率</div></div>
            ` : ''}
        </div>

        ${groupRows ? `
        <div class="detail-section-title">📋 分组详情</div>
        <div class="detail-table-wrap">
            <table class="detail-table">
                <thead><tr><th>分组</th><th>块数</th><th>平均颜色</th><th>平均面积</th><th>宽高比</th></tr></thead>
                <tbody>${groupRows}</tbody>
            </table>
        </div>` : '<div class="detail-empty">无分组数据</div>'}

        ${metricsHtml}

        ${enhanceParamsHtml}

        <div class="detail-section-title">⚙️ 检测参数</div>
        <div class="detail-params">
            <div class="detail-param-item"><span class="detail-param-label">检测模式</span><span class="detail-param-value">${p.detectMode || '未知'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">分割模式</span><span class="detail-param-value">${p.segmentMode || '未知'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">相似度</span><span class="detail-param-value">${p.similarityThreshold ? Math.round(p.similarityThreshold*100) + '%' : '未知'}</span></div>
            <div class="detail-param-item"><span class="detail-param-label">块大小范围</span><span class="detail-param-value">${p.minBlockSize || '?'}~${p.maxBlockSize || '?'}px</span></div>
            <div class="detail-param-item"><span class="detail-param-label">处理耗时</span><span class="detail-param-value">${p.processingTime || '?'}ms</span></div>
        </div>

        ${hasDefectData ? `
        <div class="detail-section-title">🥢 筷子缺陷明细</div>
        <div class="detail-table-wrap">
            <table class="detail-table">
                <thead><tr><th>编号</th><th>位置</th><th>尺寸</th><th>面积</th><th>状态</th></tr></thead>
                <tbody>
                    ${(() => {
                        let rows = '', idx = 1;
                        if (item.summary?.groupStats) {
                            for (const g of item.summary.groupStats) {
                                for (const b of g.blocks) {
                                    if (b.isDefect !== undefined) {
                                        const status = b.isDefect ? '<span style="color:#e74c3c;font-weight:600">缺陷 ❌</span>' : '<span style="color:#27ae60;font-weight:600">正常 ✅</span>';
                                        rows += `<tr><td>#${idx}</td><td>(${b.centerX||'?'}, ${b.centerY||'?'})</td><td>${b.width||'?'}×${b.height||'?'}</td><td>${b.area||'?'}px</td><td>${status}</td></tr>`;
                                        idx++;
                                    }
                                }
                            }
                        }
                        return rows || '<tr><td colspan="5" class="detail-empty">无明细数据</td></tr>';
                    })()}
                </tbody>
            </table>
        </div>` : ''}
    `;

    modal.style.display = 'flex';
}

/**
 * 查看历史记录
 */
window.viewHistoryItem = function(index) {
    const history = JSON.parse(localStorage.getItem('blockDetectionHistory') || '[]');
    const item = history[index];

    if (!item) return;

    // 恢复增强方法
    currentEnhancementMethod = item.enhanceParams.method;
    if (methodBtns.length > 0) {
        methodBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.method === currentEnhancementMethod) {
                btn.classList.add('active');
            }
        });
    }
    updateMethodDescription();

    // 恢复增强参数
    sharpenRadius.value = item.enhanceParams.radius;
    sharpenAmount.value = item.enhanceParams.amount;
    threshold.value = item.enhanceParams.threshold;
    sharpenRadiusVal.textContent = item.enhanceParams.radius;
    sharpenAmountVal.textContent = item.enhanceParams.amount;
    thresholdVal.textContent = item.enhanceParams.threshold;

    // 恢复识别参数
    blockThreshold.value = item.params.blockThreshold;
    similarityThreshold.value = item.params.similarityThreshold * 100;
    blockThresholdVal.textContent = item.params.blockThreshold;
    similarityThresholdVal.textContent = Math.round(item.params.similarityThreshold * 100);
    
    if (currentImageData) {
        const totalPixels = currentImageData.width * currentImageData.height;
        if (blockSizePercentMode.checked) {
            const minPercent = (item.params.minBlockSize / totalPixels * 100).toFixed(2);
            const maxPercent = (item.params.maxBlockSize / totalPixels * 100).toFixed(1);
            minBlockSizePercent.value = minPercent;
            minBlockSizePercentVal.textContent = minPercent + '%';
            maxBlockSizePercent.value = maxPercent;
            maxBlockSizePercentVal.textContent = maxPercent + '%';
            minBlockSizePxHint.textContent = `(≈ ${item.params.minBlockSize}px)`;
            maxBlockSizePxHint.textContent = `(≈ ${item.params.maxBlockSize}px)`;
        } else {
            minBlockSizePx.value = item.params.minBlockSize;
            minBlockSizePxVal.textContent = item.params.minBlockSize + 'px';
            maxBlockSizePx.value = item.params.maxBlockSize;
            maxBlockSizePxVal.textContent = item.params.maxBlockSize + 'px';
        }
    }

    // 设置图像数据
    currentEnhancedData = item.imageData;

    // 绘制结果
    detectedBlocks = item.blocks;
    blockGroups = item.groups;
    currentDetectionResult = item;

    window.BlockDetector.drawBlockResults(item.imageData, item.groups, 600);
    displayBlockStats(item.groups);

    // 更新预览画布（如果原图数据存在）
    if (item.imageData && enhanceAfterCanvas) {
        const afterCtx = enhanceAfterCanvas.getContext('2d');
        enhanceAfterCanvas.width = item.imageData.width;
        enhanceAfterCanvas.height = item.imageData.height;
        afterCtx.putImageData(item.imageData, 0, 0);
    }

    // 滚动到视图
    document.getElementById('blockDetectCard').scrollIntoView({ behavior: 'smooth' });

    alert(`已应用参数：${item.enhanceParams.methodName}\n半径: ${item.enhanceParams.radius}\n强度: ${item.enhanceParams.amount}\n阈值: ${item.enhanceParams.threshold}`);
};

/**
 * 删除历史记录
 */
window.deleteHistoryItem = function(index) {
    if (!confirm('确定要删除这条记录吗？')) return;

    const history = JSON.parse(localStorage.getItem('blockDetectionHistory') || '[]');
    history.splice(index, 1);
    localStorage.setItem('blockDetectionHistory', JSON.stringify(history));
    loadHistory();
};

/**
 * 清空历史记录
 */
function clearHistory() {
    if (!confirm('确定要清空所有历史记录吗？')) return;

    localStorage.removeItem('blockDetectionHistory');
    loadHistory();
}

// ==========================================
// 筷子计数功能
// ==========================================

/**
 * 筷子计数主函数
 */

