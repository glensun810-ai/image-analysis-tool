#!/bin/bash

echo "========================================="
echo "🥢 筷子计数功能测试验证"
echo "========================================="
echo ""

echo "1. 检查文件是否存在..."
files=("illuminationCorrector.js" "chopstickCounter.js" "app.js" "index-2.html" "styles.css")
all_exist=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file 不存在"
        all_exist=false
    fi
done

echo ""
echo "2. 检查JavaScript语法..."
for file in "${files[@]}"; do
    if [ "${file##*.}" = "js" ]; then
        if node --check "$file" 2>/dev/null; then
            echo "   ✅ $file 语法正确"
        else
            echo "   ❌ $file 语法错误"
            node --check "$file"
            all_exist=false
        fi
    fi
done

echo ""
echo "3. 检查关键函数是否定义..."
functions=(
    "window.normalizeIllumination"
    "window.ChopstickCounter"
    "window.ChopstickCounter.countChopsticks"
    "window.ChopstickCounter.colorSegmentationHSV"
    "window.ChopstickCounter.connectedComponentAnalysis"
)

echo "   注意：需要在浏览器中运行 test-chopstick-counter.html 验证"
echo "   或在浏览器控制台执行: console.log(window.normalizeIllumination)"

echo ""
echo "4. 检查HTML结构..."
if grep -q "chopstickCounterCard" "index-2.html"; then
    echo "   ✅ 筷子计数卡片已添加"
else
    echo "   ❌ 筷子计数卡片未找到"
    all_exist=false
fi

if grep -q "illuminationCorrector.js" "index-2.html"; then
    echo "   ✅ illuminationCorrector.js 已引入"
else
    echo "   ❌ illuminationCorrector.js 未引入"
    all_exist=false
fi

if grep -q "chopstickCounter.js" "index-2.html"; then
    echo "   ✅ chopstickCounter.js 已引入"
else
    echo "   ❌ chopstickCounter.js 未引入"
    all_exist=false
fi

echo ""
echo "5. 检查CSS样式..."
if grep -q "chopstick-counter-container" "styles.css"; then
    echo "   ✅ 筷子计数样式已添加"
else
    echo "   ❌ 筷子计数样式未找到"
    all_exist=false
fi

echo ""
echo "========================================="
if $all_exist; then
    echo "🎉 文件检查通过!"
    echo ""
    echo "🚀 启动测试服务器..."
    echo "   打开: http://localhost:8080/index-2.html"
    echo "   测试页面: http://localhost:8080/test-chopstick-counter.html"
else
    echo "⚠️ 部分文件检查未通过"
fi
echo "========================================="