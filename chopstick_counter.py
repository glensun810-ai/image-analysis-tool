import cv2
import numpy as np
import matplotlib.pyplot as plt


# ==================== 可调参数配置 ====================
# 以下参数可根据实际图像情况调整

# 1. ROI背景剔除参数
BG_THRESHOLD = 200              
BG_MORPH_KERNEL = 5            
BG_MORPH_ITERATIONS = 2        

# 2. 降噪增强参数
GAUSSIAN_KERNEL = (5, 5)       
GAUSSIAN_SIGMA = 1.5           
ERODE_KERNEL = (3, 3)          
ERODE_ITERATIONS = 1           

# 3. 前景分割参数
ADAPTIVE_BLOCK_SIZE = 151      
ADAPTIVE_C = 20                
CLAHE_CLIP_LIMIT = 2.0         
CLAHE_GRID_SIZE = (8, 8)       

# 4. 轮廓过滤参数
MIN_AREA = 800                 
MAX_AREA = 15000               
MIN_CIRCULARITY = 0.6          
MIN_ASPECT_RATIO = 0.6         
MAX_ASPECT_RATIO = 1.5         

# 5. 缺陷判定参数
DEFECT_GRAY_THRESHOLD = 120    
DEFECT_RATIO_THRESHOLD = 0.3   

# 6. 可视化参数
LINE_THICKNESS = 2             
FONT_SCALE = 0.5               
FONT_THICKNESS = 1             


def preprocess_roi(image):
    """
    ROI预处理：掩膜剔除手部浅色背景，消除无关区域干扰
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # 创建背景掩膜：浅色区域（手部、背景）设为0，深色区域（筷子）设为255
    _, bg_mask = cv2.threshold(gray, BG_THRESHOLD, 255, cv2.THRESH_BINARY_INV)
    
    # 形态学处理：去除小噪点，填充孔洞
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (BG_MORPH_KERNEL, BG_MORPH_KERNEL))
    bg_mask = cv2.morphologyEx(bg_mask, cv2.MORPH_CLOSE, kernel, iterations=BG_MORPH_ITERATIONS)
    bg_mask = cv2.morphologyEx(bg_mask, cv2.MORPH_OPEN, kernel, iterations=1)
    
    # 应用掩膜，剔除背景
    masked_image = cv2.bitwise_and(image, image, mask=bg_mask)
    
    return masked_image, bg_mask


def denoise_enhance(image):
    """
    降噪增强：高斯平滑+形态学腐蚀去除表面粉尘噪点
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # 高斯平滑去除高频噪声
    blurred = cv2.GaussianBlur(gray, GAUSSIAN_KERNEL, GAUSSIAN_SIGMA)
    
    # CLAHE对比度增强，提高端面与缝隙的区分度
    clahe = cv2.createCLAHE(clipLimit=CLAHE_CLIP_LIMIT, tileGridSize=CLAHE_GRID_SIZE)
    enhanced = clahe.apply(blurred)
    
    # 形态学腐蚀去除表面粉尘噪点
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, ERODE_KERNEL)
    denoised = cv2.erode(enhanced, kernel, iterations=ERODE_ITERATIONS)
    
    return denoised


def foreground_segmentation(denoised_image):
    """
    前景分割：自适应二值化分离筷子端面与缝隙背景
    """
    # 自适应二值化：邻域内计算阈值，适应不均光照
    binary = cv2.adaptiveThreshold(
        denoised_image,
        maxValue=255,
        adaptiveMethod=cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        thresholdType=cv2.THRESH_BINARY_INV,
        blockSize=ADAPTIVE_BLOCK_SIZE,
        C=ADAPTIVE_C
    )
    
    # 形态学闭运算填充缝隙，连接断开的区域
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    binary = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel, iterations=2)
    
    return binary


def filter_contours(binary_image, original_image):
    """
    轮廓过滤：通过轮廓面积阈值+圆形度/矩形宽高比过滤缝隙、微小杂质
    """
    contours, _ = cv2.findContours(binary_image, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    filtered_contours = []
    
    for contour in contours:
        # 计算轮廓面积
        area = cv2.contourArea(contour)
        
        # 面积过滤：去除过小（杂质）和过大（粘连块）的轮廓
        if area < MIN_AREA or area > MAX_AREA:
            continue
        
        # 计算圆形度（用于识别圆角正方形）
        perimeter = cv2.arcLength(contour, True)
        if perimeter == 0:
            continue
        circularity = 4 * np.pi * area / (perimeter * perimeter)
        
        # 计算矩形宽高比
        x, y, w, h = cv2.boundingRect(contour)
        aspect_ratio = float(w) / h if h > 0 else 0
        
        # 过滤条件：圆形度和宽高比都要满足
        if circularity >= MIN_CIRCULARITY and \
           aspect_ratio >= MIN_ASPECT_RATIO and aspect_ratio <= MAX_ASPECT_RATIO:
            filtered_contours.append(contour)
    
    return filtered_contours


def classify_defects(contours, original_image):
    """
    缺陷分类：对筛选后的每个端面轮廓，提取内部像素灰度平均值，设定阈值区分正常/霉变缺陷筷子
    """
    gray = cv2.cvtColor(original_image, cv2.COLOR_BGR2GRAY)
    
    normal_contours = []
    defect_contours = []
    
    for contour in contours:
        # 创建轮廓掩膜
        mask = np.zeros_like(gray)
        cv2.drawContours(mask, [contour], -1, 255, -1)
        
        # 提取轮廓内部像素
        pixels = gray[mask == 255]
        
        if len(pixels) == 0:
            continue
        
        # 计算内部像素灰度平均值
        mean_gray = np.mean(pixels)
        max_gray = np.max(pixels)
        min_gray = np.min(pixels)
        
        # 计算高灰度像素占比（发白区域）
        bright_pixel_ratio = np.sum(pixels > DEFECT_GRAY_THRESHOLD) / len(pixels)
        
        # 缺陷判定：灰度均值偏高 或 高灰度像素占比过大
        is_defect = mean_gray > DEFECT_GRAY_THRESHOLD or bright_pixel_ratio > DEFECT_RATIO_THRESHOLD
        
        if is_defect:
            defect_contours.append({
                'contour': contour,
                'mean_gray': mean_gray,
                'bright_ratio': bright_pixel_ratio
            })
        else:
            normal_contours.append({
                'contour': contour,
                'mean_gray': mean_gray,
                'bright_ratio': bright_pixel_ratio
            })
    
    return normal_contours, defect_contours


def visualize_results(image, normal_contours, defect_contours):
    """
    统计与可视化：原图上绘制所有筷子轮廓，正常绿色框、霉变红色框，每个端面标注数字编号
    """
    result = image.copy()
    
    all_contours = normal_contours + defect_contours
    all_contours.sort(key=lambda x: cv2.boundingRect(x['contour'])[1])
    
    total_count = len(all_contours)
    defect_count = len(defect_contours)
    normal_count = len(normal_contours)
    
    label_num = 1
    for item in all_contours:
        contour = item['contour']
        is_defect = item in defect_contours
        
        # 获取轮廓中心位置用于标注
        M = cv2.moments(contour)
        if M['m00'] > 0:
            center_x = int(M['m10'] / M['m00'])
            center_y = int(M['m01'] / M['m00'])
        else:
            x, y, w, h = cv2.boundingRect(contour)
            center_x = x + w // 2
            center_y = y + h // 2
        
        # 绘制轮廓
        color = (0, 0, 255) if is_defect else (0, 255, 0)
        cv2.drawContours(result, [contour], -1, color, LINE_THICKNESS)
        
        # 标注数字编号
        cv2.putText(result, str(label_num), (center_x - 10, center_y + 5),
                    cv2.FONT_HERSHEY_SIMPLEX, FONT_SCALE, color, FONT_THICKNESS)
        
        label_num += 1
    
    # 在图像左上角添加统计信息
    stats_text = f"总数量: {total_count} | 正常: {normal_count} | 缺陷: {defect_count}"
    cv2.putText(result, stats_text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
    cv2.putText(result, stats_text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 1)
    
    return result, total_count, normal_count, defect_count


def process_image(image_path):
    """
    完整图像处理流程
    """
    # 读取图像
    image = cv2.imread(image_path)
    if image is None:
        print(f"错误：无法读取图像文件 {image_path}")
        return None
    
    print(f"图像尺寸: {image.shape[1]} x {image.shape[0]}")
    
    # 步骤1：ROI预处理 - 掩膜剔除手部浅色背景
    print("\n[步骤1] ROI预处理 - 掩膜剔除手部浅色背景...")
    masked_image, bg_mask = preprocess_roi(image)
    
    # 步骤2：降噪增强 - 高斯平滑+形态学腐蚀去除表面粉尘噪点
    print("[步骤2] 降噪增强 - 高斯平滑+形态学腐蚀...")
    denoised_image = denoise_enhance(masked_image)
    
    # 步骤3：前景分割 - 自适应二值化分离筷子端面与缝隙背景
    print("[步骤3] 前景分割 - 自适应二值化...")
    binary_image = foreground_segmentation(denoised_image)
    
    # 步骤4：轮廓过滤 - 通过面积阈值+圆形度/宽高比过滤
    print("[步骤4] 轮廓过滤 - 面积+圆形度+宽高比...")
    filtered_contours = filter_contours(binary_image, image)
    print(f"        过滤后轮廓数量: {len(filtered_contours)}")
    
    # 步骤5：缺陷分类 - 灰度均值判定正常/霉变
    print("[步骤5] 缺陷分类 - 灰度均值判定...")
    normal_contours, defect_contours = classify_defects(filtered_contours, image)
    print(f"        正常筷子: {len(normal_contours)} | 缺陷筷子: {len(defect_contours)}")
    
    # 步骤6：统计与可视化
    print("[步骤6] 统计与可视化...")
    result_image, total_count, normal_count, defect_count = visualize_results(
        image, normal_contours, defect_contours
    )
    
    # 输出统计结果
    print("\n" + "="*50)
    print("统计结果")
    print("="*50)
    print(f"总筷子数量: {total_count}")
    print(f"正常筷子数量: {normal_count}")
    print(f"缺陷筷子数量: {defect_count}")
    print(f"缺陷率: {defect_count/total_count*100:.1f}%" if total_count > 0 else "缺陷率: N/A")
    
    # 返回处理结果
    return {
        'original': image,
        'masked': masked_image,
        'denoised': denoised_image,
        'binary': binary_image,
        'result': result_image,
        'total_count': total_count,
        'normal_count': normal_count,
        'defect_count': defect_count,
        'normal_contours': normal_contours,
        'defect_contours': defect_contours
    }


def show_processing_steps(results):
    """
    显示图像处理各步骤的中间结果
    """
    fig, axes = plt.subplots(2, 3, figsize=(15, 10))
    
    axes[0, 0].imshow(cv2.cvtColor(results['original'], cv2.COLOR_BGR2RGB))
    axes[0, 0].set_title('原始图像')
    axes[0, 0].axis('off')
    
    axes[0, 1].imshow(cv2.cvtColor(results['masked'], cv2.COLOR_BGR2RGB))
    axes[0, 1].set_title('ROI预处理（剔除背景）')
    axes[0, 1].axis('off')
    
    axes[0, 2].imshow(results['denoised'], cmap='gray')
    axes[0, 2].set_title('降噪增强')
    axes[0, 2].axis('off')
    
    axes[1, 0].imshow(results['binary'], cmap='gray')
    axes[1, 1].set_title('前景分割（二值化）')
    axes[1, 0].axis('off')
    
    axes[1, 1].imshow(results['result'])
    axes[1, 1].set_title(f'检测结果\n总数: {results["total_count"]} | 正常: {results["normal_count"]} | 缺陷: {results["defect_count"]}')
    axes[1, 1].axis('off')
    
    axes[1, 2].axis('off')
    
    plt.tight_layout()
    plt.show()


if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        print("用法: python chopstick_counter.py <图像文件路径>")
        print("示例: python chopstick_counter.py chopsticks.jpg")
        sys.exit(1)
    
    image_path = sys.argv[1]
    
    # 执行完整处理流程
    results = process_image(image_path)
    
    if results is not None:
        # 保存结果图像
        output_path = image_path.replace('.', '_result.')
        cv2.imwrite(output_path, results['result'])
        print(f"\n结果图像已保存到: {output_path}")
        
        # 显示处理步骤
        show_processing_steps(results)