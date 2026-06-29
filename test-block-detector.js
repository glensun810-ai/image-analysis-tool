/**
 * 图像块识别功能测试脚本
 * 运行方式: 在浏览器控制台中执行或作为单元测试
 */

const TestResults = {
    passed: [],
    failed: [],
    skipped: []
};

function assert(condition, message) {
    if (condition) {
        TestResults.passed.push(message);
        console.log('✅ PASS:', message);
    } else {
        TestResults.failed.push(message);
        console.log('❌ FAIL:', message);
    }
}

function skip(message) {
    TestResults.skipped.push(message);
    console.log('⏭️ SKIP:', message);
}

function generateTestImage(width, height, options = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = options.bgColor || '#f0f0f0';
    ctx.fillRect(0, 0, width, height);
    
    if (options.blocks) {
        options.blocks.forEach(block => {
            ctx.fillStyle = block.color || '#8B4513';
            ctx.fillRect(block.x, block.y, block.width, block.height);
        });
    }
    
    return ctx.getImageData(0, 0, width, height);
}

function runTests() {
    console.log('========================================');
    console.log('🔍 图像块识别功能测试开始');
    console.log('========================================');
    
    const startTime = performance.now();
    
    try {
        testModuleLoading();
        testHSVSegmentation();
        testOtsuThreshold();
        testBlockDetection();
        testSimilarityCalculation();
        testPerformance();
        testEdgeCases();
        
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(2);
        
        console.log('========================================');
        console.log('📊 测试结果汇总');
        console.log('========================================');
        console.log(`✅ 通过: ${TestResults.passed.length}`);
        console.log(`❌ 失败: ${TestResults.failed.length}`);
        console.log(`⏱️ 耗时: ${duration}ms`);
        console.log('========================================');
        
        if (TestResults.failed.length > 0) {
            console.log('❌ 失败的测试用例:');
            TestResults.failed.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
        }
        
        return TestResults.failed.length === 0;
    } catch (error) {
        console.log('💥 测试执行异常:', error.message);
        console.log(error.stack);
        return false;
    }
}

function testModuleLoading() {
    console.log('\n--- 模块加载测试 ---');
    
    assert(window.BlockDetector !== undefined, 'BlockDetector 模块已加载');
    assert(typeof window.BlockDetector.detectBlocks === 'function', 'detectBlocks 函数存在');
    assert(typeof window.BlockDetector.drawBlockResults === 'function', 'drawBlockResults 函数存在');
    assert(typeof window.BlockDetector.otsuThreshold === 'function', 'otsuThreshold 函数存在');
    assert(typeof window.BlockDetector.calculateBlockSimilarity === 'function', 'calculateBlockSimilarity 函数存在');
    assert(typeof window.BlockDetector.MAX_PROCESS_SIZE === 'number', 'MAX_PROCESS_SIZE 常量存在');
    assert(window.BlockDetector.MAX_PROCESS_SIZE === 512, 'MAX_PROCESS_SIZE 值正确');
}

function testHSVSegmentation() {
    console.log('\n--- HSV分割测试 ---');
    
    const imgData = generateTestImage(100, 100, {
        blocks: [
            { x: 10, y: 10, width: 30, height: 30, color: '#8B4513' },
            { x: 60, y: 60, width: 30, height: 30, color: '#A0522D' }
        ]
    });
    
    const result = window.BlockDetector.hsvSegmentation(imgData, 10, 35, 0.15, 1.0, 0.15, 0.9);
    
    assert(result instanceof Uint8Array, '返回类型为 Uint8Array');
    assert(result.length === 100 * 100, '数组长度正确');
    
    const nonZeroCount = result.filter(v => v > 0).length;
    assert(nonZeroCount > 0, '能检测到棕色区域');
    assert(nonZeroCount < 100 * 100, '不是全部像素都被检测');
}

function testOtsuThreshold() {
    console.log('\n--- Otsu阈值测试 ---');
    
    const imgData = generateTestImage(100, 100, {
        blocks: [
            { x: 0, y: 0, width: 50, height: 100, color: '#000000' },
            { x: 50, y: 0, width: 50, height: 100, color: '#FFFFFF' }
        ]
    });
    
    const threshold = window.BlockDetector.otsuThreshold(imgData);
    
    assert(typeof threshold === 'number', '返回类型为数字');
    assert(threshold >= 0 && threshold <= 255, '阈值在有效范围内');
    assert(threshold > 50 && threshold < 200, '阈值能区分黑白区域');
}

function testBlockDetection() {
    console.log('\n--- 块检测测试 ---');
    
    const blocks = [];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
            blocks.push({
                x: 10 + col * 25,
                y: 10 + row * 25,
                width: 20,
                height: 20,
                color: '#8B4513'
            });
        }
    }
    
    const imgData = generateTestImage(150, 150, { blocks });
    
    const result = window.BlockDetector.detectBlocks(imgData, {
        useHSV: true,
        hRange: [10, 35],
        sRange: [0.15, 1.0],
        vRange: [0.15, 0.9],
        minSize: 10,
        maxSize: 1000,
        similarityThreshold: 0.6
    });
    
    assert(result.blocks.length > 0, '检测到图像块');
    assert(result.groups.length > 0, '检测到分组');
    assert(result.scale <= 1, '缩放因子正确');
    assert(result.processingTime !== undefined, '处理时间已记录');
    assert(result.originalWidth === 150, '原始宽度记录正确');
    assert(result.originalHeight === 150, '原始高度记录正确');
    
    const largestGroup = result.groups[0];
    if (largestGroup) {
        assert(largestGroup.blocks.length >= 1, '最大分组至少有1个块');
        assert(largestGroup.avgColor !== undefined, '分组平均颜色已计算');
    }
    
    for (const block of result.blocks) {
        assert(block.minX >= 0 && block.maxX <= 150, 'X坐标在有效范围');
        assert(block.minY >= 0 && block.maxY <= 150, 'Y坐标在有效范围');
        assert(block.width > 0 && block.height > 0, '块尺寸有效');
    }
}

function testSimilarityCalculation() {
    console.log('\n--- 相似度计算测试 ---');
    
    const block1 = {
        avgColor: { r: 139, g: 69, b: 19 },
        area: 400,
        aspectRatio: 1,
        fillRatio: 0.9
    };
    
    const block2 = {
        avgColor: { r: 140, g: 70, b: 20 },
        area: 410,
        aspectRatio: 1.02,
        fillRatio: 0.88
    };
    
    const block3 = {
        avgColor: { r: 255, g: 0, b: 0 },
        area: 1000,
        aspectRatio: 2,
        fillRatio: 0.5
    };
    
    const sim12 = window.BlockDetector.calculateBlockSimilarity(block1, block2);
    const sim13 = window.BlockDetector.calculateBlockSimilarity(block1, block3);
    
    assert(typeof sim12 === 'number', '相似度返回数值');
    assert(sim12 >= 0 && sim12 <= 1, '相似度在0-1范围内');
    assert(sim13 >= 0 && sim13 <= 1, '相似度在0-1范围内');
    assert(sim12 > sim13, '相似块相似度更高');
    assert(sim12 > 0.7, '相似块相似度较高');
    assert(sim13 < 0.3, '不相似块相似度较低');
}

function testPerformance() {
    console.log('\n--- 性能测试 ---');
    
    const blocks = [];
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 10; col++) {
            blocks.push({
                x: 10 + col * 60,
                y: 10 + row * 60,
                width: 50,
                height: 50,
                color: '#8B4513'
            });
        }
    }
    
    const imgData = generateTestImage(640, 512, { blocks });
    
    const start = performance.now();
    const result = window.BlockDetector.detectBlocks(imgData, {
        useHSV: true,
        hRange: [10, 35],
        sRange: [0.15, 1.0],
        vRange: [0.15, 0.9],
        minSize: 10,
        maxSize: 5000,
        similarityThreshold: 0.6
    });
    const end = performance.now();
    const duration = end - start;
    
    console.log(`  检测到 ${result.blocks.length} 个块，${result.groups.length} 个分组`);
    console.log(`  处理时间: ${duration.toFixed(2)}ms`);
    
    assert(duration < 2000, '处理时间小于2秒');
    assert(duration < 1000, '处理时间小于1秒');
    
    const repeatStart = performance.now();
    for (let i = 0; i < 10; i++) {
        window.BlockDetector.detectBlocks(imgData, { useHSV: true });
    }
    const repeatEnd = performance.now();
    const avgDuration = (repeatEnd - repeatStart) / 10;
    
    console.log(`  平均处理时间(10次): ${avgDuration.toFixed(2)}ms`);
    
    assert(avgDuration < 500, '平均处理时间小于500ms');
}

function testEdgeCases() {
    console.log('\n--- 边界条件测试 ---');
    
    const smallImg = generateTestImage(50, 50, {
        blocks: [{ x: 10, y: 10, width: 30, height: 30, color: '#8B4513' }]
    });
    
    const smallResult = window.BlockDetector.detectBlocks(smallImg, { useHSV: true });
    assert(smallResult.scale === 1, '小图像不缩放');
    assert(smallResult.blocks.length >= 1, '小图像能检测到块');
    
    const largeImg = generateTestImage(2000, 2000, {
        blocks: [{ x: 1000, y: 1000, width: 100, height: 100, color: '#8B4513' }]
    });
    
    const largeResult = window.BlockDetector.detectBlocks(largeImg, { useHSV: true });
    assert(largeResult.scale < 1, '大图像被缩放');
    assert(largeResult.processedWidth <= 512, '处理宽度不超过512');
    assert(largeResult.processedHeight <= 512, '处理高度不超过512');
    
    const noMatchImg = generateTestImage(100, 100, {
        blocks: [{ x: 10, y: 10, width: 30, height: 30, color: '#FF0000' }]
    });
    
    const noMatchResult = window.BlockDetector.detectBlocks(noMatchImg, {
        useHSV: true,
        hRange: [10, 35],
        sRange: [0.15, 1.0],
        vRange: [0.15, 0.9]
    });
    
    assert(noMatchResult.blocks.length === 0, '无匹配区域时返回空数组');
    assert(noMatchResult.groups.length === 0, '无匹配区域时分组为空');
}

if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            console.log('\n\n');
            runTests();
        }, 1000);
    });
    
    window.runBlockDetectorTests = runTests;
    window.TestResults = TestResults;
}

if (typeof module !== 'undefined') {
    module.exports = { runTests, TestResults, generateTestImage };
}