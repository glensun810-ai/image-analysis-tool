import cv2
import numpy as np
import os

def generate_chopstick_image(output_path, grid_size=5, chopstick_size=80, gap_range=(5, 20), 
                            background_color=(255, 245, 230), light_variation=True):
    """
    生成逼真的筷子端面图像
    :param output_path: 输出路径
    :param grid_size: 网格大小（5表示5x5）
    :param chopstick_size: 筷子端面大小（像素）
    :param gap_range: 间隙范围（像素）
    :param background_color: 背景颜色
    :param light_variation: 是否添加光照变化
    """
    # 计算图像尺寸
    total_width = grid_size * chopstick_size + (grid_size + 1) * max(gap_range)
    total_height = grid_size * chopstick_size + (grid_size + 1) * max(gap_range)
    
    # 创建背景
    img = np.full((total_height, total_width, 3), background_color, dtype=np.uint8)
    
    # 筷子颜色范围（深棕色）
    min_brown = np.array([10, 20, 30], dtype=np.uint8)
    max_brown = np.array([40, 80, 120], dtype=np.uint8)
    
    # 随机偏移量，模拟不规则排列
    offsets = np.random.uniform(-3, 3, (grid_size, grid_size, 2))
    
    # 生成每个筷子端面
    for row in range(grid_size):
        for col in range(grid_size):
            # 计算位置
            base_x = max(gap_range) + col * (chopstick_size + max(gap_range)) + np.random.uniform(*gap_range)
            base_y = max(gap_range) + row * (chopstick_size + max(gap_range)) + np.random.uniform(*gap_range)
            
            x = int(base_x + offsets[row, col, 0])
            y = int(base_y + offsets[row, col, 1])
            
            # 生成圆角矩形（模拟筷子端面）
            radius = chopstick_size // 4
            rect_img = np.zeros((chopstick_size, chopstick_size), dtype=np.uint8)
            
            # 绘制圆角矩形
            cv2.rectangle(rect_img, (radius, radius), (chopstick_size - radius, chopstick_size - radius), 255, -1)
            cv2.circle(rect_img, (radius, radius), radius, 255, -1)
            cv2.circle(rect_img, (chopstick_size - radius, radius), radius, 255, -1)
            cv2.circle(rect_img, (radius, chopstick_size - radius), radius, 255, -1)
            cv2.circle(rect_img, (chopstick_size - radius, chopstick_size - radius), radius, 255, -1)
            
            # 生成随机棕色
            brown = np.random.randint(min_brown, max_brown)
            
            # 将圆角矩形填充到图像中
            y_end = min(y + chopstick_size, total_height)
            x_end = min(x + chopstick_size, total_width)
            mask = rect_img[:y_end-y, :x_end-x] > 0
            img[y:y_end, x:x_end][mask] = brown
            
            # 添加表面纹理（模拟木纹）
            noise = np.random.normal(0, 8, ((y_end-y), (x_end-x), 3))
            noise_mask = np.expand_dims(mask, axis=2)
            img[y:y_end, x:x_end] = np.clip(
                img[y:y_end, x:x_end] + noise * noise_mask, 0, 255
            )
            
            # 随机添加霉变缺陷（部分筷子）
            if np.random.random() < 0.15:
                defect_mask = np.random.random(((y_end-y), (x_end-x))) < 0.4
                defect_mask = np.logical_and(defect_mask, mask)
                defect_color = np.array([220, 200, 180], dtype=np.uint8)  # 灰白色霉变
                img[y:y_end, x:x_end][defect_mask] = defect_color
    
    # 添加光照变化
    if light_variation:
        light_mask = np.zeros((total_height, total_width), dtype=np.float32)
        cv2.ellipse(light_mask, (total_width//2, total_height//2), 
                    (total_width//3, total_height//3), 0, 0, 360, 1, -1)
        light_mask = cv2.GaussianBlur(light_mask, (51, 51), 0)
        light_mask = (light_mask * 0.3 + 0.7)
        
        img = (img * light_mask[:, :, np.newaxis]).astype(np.uint8)
    
    # 添加整体噪声
    noise = np.random.normal(0, 3, img.shape)
    img = np.clip(img + noise, 0, 255).astype(np.uint8)
    
    # 添加手指背景（模拟真实场景）
    add_finger_background(img, total_width, total_height)
    
    # 保存图像
    cv2.imwrite(output_path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
    print(f"生成图像: {output_path}, 尺寸: {total_width}x{total_height}, 筷子数量: {grid_size*grid_size}")

def add_finger_background(img, width, height):
    """添加手指背景"""
    # 在边缘添加手指区域
    finger_color = (230, 200, 180)
    finger_width = 60
    
    # 右侧手指
    finger_mask = np.zeros((height, width), dtype=np.uint8)
    cv2.ellipse(finger_mask, (width - 30, height // 2), 
                (finger_width, height // 2), 0, 0, 360, 255, -1)
    
    # 底部手指
    cv2.ellipse(finger_mask, (width // 2, height - 30), 
                (width // 2, finger_width), 0, 0, 360, 255, -1)
    
    # 混合手指颜色
    mask = finger_mask > 0
    img[mask] = cv2.addWeighted(img[mask], 0.7, 
                                 np.full(img[mask].shape, finger_color, dtype=np.uint8), 0.3, 0)

def generate_test_images():
    """生成多组测试图像"""
    output_dir = "test_images/synthetic"
    os.makedirs(output_dir, exist_ok=True)
    
    # 生成标准5x5排列
    generate_chopstick_image(f"{output_dir}/test_5x5_standard.jpg", 
                            grid_size=5, chopstick_size=80, gap_range=(5, 15))
    
    # 生成密集排列
    generate_chopstick_image(f"{output_dir}/test_5x5_dense.jpg", 
                            grid_size=5, chopstick_size=85, gap_range=(2, 8))
    
    # 生成稀疏排列
    generate_chopstick_image(f"{output_dir}/test_5x5_sparse.jpg", 
                            grid_size=5, chopstick_size=75, gap_range=(10, 25))
    
    # 生成带缺陷的图像
    generate_chopstick_image(f"{output_dir}/test_5x5_with_defects.jpg", 
                            grid_size=5, chopstick_size=80, gap_range=(5, 15))
    
    # 生成不同尺寸的图像
    generate_chopstick_image(f"{output_dir}/test_4x4.jpg", 
                            grid_size=4, chopstick_size=90, gap_range=(8, 20))
    
    # 生成6x6图像
    generate_chopstick_image(f"{output_dir}/test_6x6.jpg", 
                            grid_size=6, chopstick_size=65, gap_range=(5, 12))
    
    # 生成带光照变化的图像
    generate_chopstick_image(f"{output_dir}/test_5x5_lighting.jpg", 
                            grid_size=5, chopstick_size=80, gap_range=(5, 15), 
                            light_variation=True)
    
    print(f"\n共生成 {len(os.listdir(output_dir))} 张测试图像")

if __name__ == "__main__":
    generate_test_images()