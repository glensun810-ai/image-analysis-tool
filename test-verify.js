/**
 * 筷子计数功能验证脚本
 * 在浏览器控制台运行此脚本验证核心功能
 */

(function() {
    console.log('=========================================');
    console.log('🥢 筷子计数功能验证开始');
    console.log('=========================================');

    let allPassed = true;

    function assert(condition, message) {
        if (condition) {
            console.log(`✅ ${message}`);
        } else {
            console.log(`❌ ${message}`);
            allPassed = false;
        }
    }

    function logSection(title) {
        console.log('\n--- ' + title + ' ---');
    }

    logSection('1. 模块加载验证');
    
    try {
        assert(typeof window.normalizeIllumination === 'function', 'normalizeIllumination 函数已定义');
        assert(typeof window.ChopstickCounter === 'object', 'ChopstickCounter 对象已定义');
        assert(typeof window.ChopstickCounter.countChopsticks === 'function', 'countChopsticks 方法已定义');
        assert(typeof window.ChopstickCounter.colorSegmentationHSV === 'function', 'colorSegmentationHSV 方法已定义');
        assert(typeof window.ChopstickCounter.connectedComponentAnalysis === 'function', 'connectedComponentAnalysis 方法已定义');
        console.log('✅ 所有模块加载成功');
    } catch (e) {
        console.log(`❌ 模块加载失败: ${e.message}`);
        allPassed = false;
    }

    logSection('2. 光照校正算法验证');
    
    try {
        const width = 200;
        const height = 150;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(20, 20, 50, 50);
        ctx.fillRect(80, 20, 50, 50);
        ctx.fillRect(140, 20, 50, 50);
        ctx.fillRect(20, 80, 50, 50);
        ctx.fillRect(80, 80, 50, 50);
        ctx.fillRect(140, 80, 50, 50);
        
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, 'rgba(50,50,50,0.5)');
        gradient.addColorStop(1, 'rgba(100,100,100,0.5)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        const imageData = ctx.getImageData(0, 0, width, height);
        
        const params = { enabled: true, blurRadius: 31, gamma: null };
        const corrected = window.normalizeIllumination(imageData, params);
        
        assert(corrected.width === width, `输出宽度正确: ${corrected.width}`);
        assert(corrected.height === height, `输出高度正确: ${corrected.height}`);
        assert(corrected.data.length === imageData.data.length, '输出数据长度正确');
        console.log('✅ 光照校正算法验证通过');
    } catch (e) {
        console.log(`❌ 光照校正算法验证失败: ${e.message}`);
        allPassed = false;
    }

    logSection('3. 颜色分割算法验证');
    
    try {
        const width = 200;
        const height = 150;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(20, 20, 50, 50);
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(80, 20, 50, 50);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(140, 20, 50, 50);
        
        const imageData = ctx.getImageData(0, 0, width, height);
        
        const params = { hMin: 10, hMax: 35, sMin: 0.2, sMax: 1.0, vMin: 0.2, vMax: 0.8 };
        const binary = window.ChopstickCounter.colorSegmentationHSV(imageData, params);
        
        assert(binary.length === width * height, `二值图像长度正确: ${binary.length}`);
        
        let whiteCount = 0;
        for (let i = 0; i < binary.length; i++) {
            if (binary[i] === 255) whiteCount++;
        }
        
        const expectedMin = 50 * 50 * 2;
        const expectedMax = 50 * 50 * 3;
        assert(whiteCount >= expectedMin && whiteCount <= expectedMax, 
            `白色像素数正确: ${whiteCount} (预期: ${expectedMin}-${expectedMax})`);
        console.log('✅ 颜色分割算法验证通过');
    } catch (e) {
        console.log(`❌ 颜色分割算法验证失败: ${e.message}`);
        allPassed = false;
    }

    logSection('4. 连通区域分析验证');
    
    try {
        const width = 200;
        const height = 150;
        const binary = new Uint8Array(width * height);
        
        for (let y = 20; y < 70; y++) {
            for (let x = 20; x < 70; x++) {
                binary[y * width + x] = 255;
            }
        }
        for (let y = 20; y < 70; y++) {
            for (let x = 80; x < 130; x++) {
                binary[y * width + x] = 255;
            }
        }
        
        const regions = window.ChopstickCounter.connectedComponentAnalysis(binary, width, height, 50, 10000);
        
        assert(Array.isArray(regions), '返回结果是数组');
        assert(regions.length >= 2, `检测到区域数: ${regions.length}`);
        console.log('✅ 连通区域分析验证通过');
    } catch (e) {
        console.log(`❌ 连通区域分析验证失败: ${e.message}`);
        allPassed = false;
    }

    logSection('5. 完整流程验证');
    
    try {
        const width = 200;
        const height = 150;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, width, height);
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(20, 20, 50, 50);
        ctx.fillRect(80, 20, 50, 50);
        ctx.fillRect(140, 20, 50, 50);
        ctx.fillRect(20, 80, 50, 50);
        ctx.fillRect(80, 80, 50, 50);
        ctx.fillRect(140, 80, 50, 50);
        
        const imageData = ctx.getImageData(0, 0, width, height);
        
        const result = window.ChopstickCounter.countChopsticks(imageData, {
            illumination: { enabled: true, blurRadius: 31, gamma: null },
            segmentation: { hMin: 10, hMax: 35, sMin: 0.15, sMax: 1.0, vMin: 0.15, vMax: 0.9 },
            morphology: { openingSize: 3, closingSize: 5 },
            filter: { minSize: 100, maxSize: 10000, minAspectRatio: 0.3, maxAspectRatio: 3.0 }
        });
        
        assert(typeof result === 'object', '返回结果是对象');
        assert(typeof result.count === 'number', `计数结果是数字: ${result.count}`);
        assert(typeof result.processingTime === 'string', `处理时间已记录: ${result.processingTime}ms`);
        assert(typeof result.confidence === 'number', `置信度已计算: ${result.confidence}%`);
        assert(result.correctedImage instanceof ImageData, '校正后图像有效');
        assert(result.resultImage instanceof ImageData, '结果图像有效');
        assert(result.count >= 4 && result.count <= 8, `检测数量合理: ${result.count} (预期: 6)`);
        
        console.log(`📊 检测数量: ${result.count}`);
        console.log(`⏱️ 处理时间: ${result.processingTime}ms`);
        console.log(`📈 置信度: ${result.confidence}%`);
        console.log('✅ 完整流程验证通过');
    } catch (e) {
        console.log(`❌ 完整流程验证失败: ${e.message}`);
        console.log(e.stack);
        allPassed = false;
    }

    console.log('\n=========================================');
    if (allPassed) {
        console.log('🎉 所有验证通过!');
        console.log('✅ 筷子计数功能可以正常使用');
    } else {
        console.log('⚠️ 部分验证未通过，请检查代码');
    }
    console.log('=========================================');
})();