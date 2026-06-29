import cv2
import numpy as np
import os
import random

def create_background(width, height, bg_type='skin'):
    """创建不同类型的背景"""
    bg = np.zeros((height, width, 3), dtype=np.uint8)
    
    if bg_type == 'skin':
        for y in range(height):
            for x in range(width):
                r = 245 + random.randint(-15, 15)
                g = 222 + random.randint(-15, 15)
                b = 179 + random.randint(-15, 15)
                bg[y, x] = [min(255, max(0, b)), min(255, max(0, g)), min(255, max(0, r))]
    elif bg_type == 'white':
        bg.fill(255)
        for y in range(height):
            for x in range(width):
                val = 255 - random.randint(0, 15)
                bg[y, x] = [val, val, val]
    elif bg_type == 'wood':
        for y in range(height):
            for x in range(width):
                r = 139 + random.randint(-30, 30)
                g = 90 + random.randint(-20, 20)
                b = 43 + random.randint(-15, 15)
                bg[y, x] = [min(255, max(0, b)), min(255, max(0, g)), min(255, max(0, r))]
    
    return bg

def draw_chopstick_section(img, x, y, size, color='normal', rotation=0):
    """绘制单个筷子截面（圆角正方形）"""
    h, w = img.shape[:2]
    
    center_x = x
    center_y = y
    half_size = size // 2
    
    pts = []
    corner_radius = size * 0.2
    
    for angle in np.linspace(0, 2*np.pi, 100):
        if angle < np.pi/4 or angle > 7*np.pi/4:
            cx = center_x + half_size - corner_radius
            cy = center_y - half_size + corner_radius
        elif angle < 3*np.pi/4:
            cx = center_x + half_size - corner_radius
            cy = center_y + half_size - corner_radius
        elif angle < 5*np.pi/4:
            cx = center_x - half_size + corner_radius
            cy = center_y + half_size - corner_radius
        else:
            cx = center_x - half_size + corner_radius
            cy = center_y - half_size + corner_radius
        
        px = cx + corner_radius * np.cos(angle)
        py = cy + corner_radius * np.sin(angle)
        pts.append([int(px), int(py)])
    
    pts = np.array(pts, dtype=np.int32)
    
    if color == 'normal':
        b = 25 + random.randint(0, 20)
        g = 69 + random.randint(0, 30)
        r = 139 + random.randint(0, 40)
    elif color == 'defect':
        defect_type = random.choice(['mold', 'stain', 'crack'])
        if defect_type == 'mold':
            b = 100 + random.randint(20, 80)
            g = 150 + random.randint(20, 60)
            r = 200 + random.randint(20, 55)
        elif defect_type == 'stain':
            b = 60 + random.randint(20, 40)
            g = 100 + random.randint(30, 50)
            r = 150 + random.randint(40, 60)
        else:
            b = 30 + random.randint(10, 30)
            g = 70 + random.randint(20, 40)
            r = 140 + random.randint(30, 50)
    
    cv2.fillPoly(img, [pts], (b, g, r))
    
    cv2.polylines(img, [pts], isClosed=True, color=(max(0, b-30), max(0, g-30), max(0, r-30)), thickness=2)
    
    for i in range(size // 4):
        fx = center_x + random.randint(-half_size + 5, half_size - 5)
        fy = center_y + random.randint(-half_size + 5, half_size - 5)
        if color == 'defect':
            bright_val = random.randint(200, 255)
            cv2.circle(img, (fx, fy), random.randint(1, 3), (bright_val, bright_val, bright_val), -1)
        else:
            dark_val = random.randint(20, 60)
            cv2.circle(img, (fx, fy), random.randint(1, 2), (dark_val, dark_val, dark_val), -1)
    
    return img

def generate_normal_chopsticks(output_dir):
    """生成正常筷子测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 标准25根筷子 - 5x5排列
    img = create_background(600, 500, 'skin')
    count = 0
    for row in range(5):
        for col in range(5):
            x = 100 + col * 100 + random.randint(-10, 10)
            y = 80 + row * 90 + random.randint(-10, 10)
            img = draw_chopstick_section(img, x, y, 60, 'normal')
            count += 1
    cv2.imwrite(os.path.join(output_dir, 'normal_25_standard.jpg'), img)
    print(f"生成: normal_25_standard.jpg ({count}根)")
    
    # 密集排列 - 30根
    img = create_background(600, 500, 'skin')
    positions = []
    for _ in range(30):
        while True:
            x = random.randint(60, 540)
            y = random.randint(60, 440)
            valid = True
            for (px, py) in positions:
                if abs(x - px) < 50 and abs(y - py) < 50:
                    valid = False
                    break
            if valid:
                positions.append((x, y))
                break
    for (x, y) in positions:
        img = draw_chopstick_section(img, x, y, 55 + random.randint(-5, 5), 'normal')
    cv2.imwrite(os.path.join(output_dir, 'normal_30_dense.jpg'), img)
    print(f"生成: normal_30_dense.jpg (30根)")
    
    # 稀疏排列 - 15根
    img = create_background(600, 500, 'white')
    for i in range(15):
        x = 80 + (i % 5) * 110 + random.randint(-5, 5)
        y = 100 + (i // 5) * 140 + random.randint(-5, 5)
        img = draw_chopstick_section(img, x, y, 70, 'normal')
    cv2.imwrite(os.path.join(output_dir, 'normal_15_sparse.jpg'), img)
    print(f"生成: normal_15_sparse.jpg (15根)")

def generate_defective_chopsticks(output_dir):
    """生成含缺陷的筷子测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 25根 - 3根缺陷
    img = create_background(600, 500, 'skin')
    defect_indices = [5, 12, 18]
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        color = 'defect' if i in defect_indices else 'normal'
        img = draw_chopstick_section(img, x, y, 60, color)
    cv2.imwrite(os.path.join(output_dir, 'defect_3_of_25.jpg'), img)
    print(f"生成: defect_3_of_25.jpg (25根，3根缺陷)")
    
    # 20根 - 5根缺陷
    img = create_background(600, 500, 'skin')
    defect_indices = [2, 7, 11, 15, 18]
    for i in range(20):
        x = 90 + (i % 5) * 105 + random.randint(-8, 8)
        y = 70 + (i // 5) * 110 + random.randint(-8, 8)
        color = 'defect' if i in defect_indices else 'normal'
        img = draw_chopstick_section(img, x, y, 65, color)
    cv2.imwrite(os.path.join(output_dir, 'defect_5_of_20.jpg'), img)
    print(f"生成: defect_5_of_20.jpg (20根，5根缺陷)")
    
    # 10根 - 全部缺陷
    img = create_background(500, 400, 'wood')
    for i in range(10):
        x = 70 + (i % 5) * 90 + random.randint(-5, 5)
        y = 60 + (i // 5) * 140 + random.randint(-5, 5)
        img = draw_chopstick_section(img, x, y, 70, 'defect')
    cv2.imwrite(os.path.join(output_dir, 'defect_all_10.jpg'), img)
    print(f"生成: defect_all_10.jpg (10根，全部缺陷)")

def generate_different_sizes(output_dir):
    """生成不同尺寸的筷子测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 小尺寸筷子 - 直径约40px
    img = create_background(600, 500, 'skin')
    for i in range(30):
        x = 70 + (i % 6) * 85 + random.randint(-8, 8)
        y = 70 + (i // 6) * 80 + random.randint(-8, 8)
        img = draw_chopstick_section(img, x, y, 40, 'normal')
    cv2.imwrite(os.path.join(output_dir, 'size_small_40px.jpg'), img)
    print(f"生成: size_small_40px.jpg (30根小尺寸)")
    
    # 大尺寸筷子 - 直径约80px
    img = create_background(600, 500, 'skin')
    for i in range(16):
        x = 100 + (i % 4) * 125 + random.randint(-10, 10)
        y = 90 + (i // 4) * 120 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 80, 'normal')
    cv2.imwrite(os.path.join(output_dir, 'size_large_80px.jpg'), img)
    print(f"生成: size_large_80px.jpg (16根大尺寸)")
    
    # 混合尺寸
    img = create_background(600, 500, 'skin')
    sizes = [40, 50, 60, 70, 80]
    for i in range(20):
        x = 70 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 100 + random.randint(-10, 10)
        size = sizes[i % len(sizes)]
        img = draw_chopstick_section(img, x, y, size, 'normal')
    cv2.imwrite(os.path.join(output_dir, 'size_mixed.jpg'), img)
    print(f"生成: size_mixed.jpg (20根混合尺寸)")

def generate_interference(output_dir):
    """生成含干扰因素的测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 含手指背景干扰
    img = create_background(600, 500, 'skin')
    
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 60, 'normal')
    
    cv2.rectangle(img, (500, 50), (580, 450), (245, 222, 179), -1)
    cv2.rectangle(img, (505, 55), (575, 445), (255, 230, 190), -1)
    
    cv2.circle(img, (540, 150), 30, (250, 235, 200), -1)
    cv2.circle(img, (540, 350), 25, (250, 235, 200), -1)
    
    cv2.imwrite(os.path.join(output_dir, 'interference_finger.jpg'), img)
    print(f"生成: interference_finger.jpg (含手指干扰)")
    
    # 含粉尘噪点干扰
    img = create_background(600, 500, 'skin')
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 60, 'normal')
    
    for _ in range(500):
        fx = random.randint(0, 599)
        fy = random.randint(0, 499)
        size = random.randint(1, 4)
        val = random.randint(200, 255)
        cv2.circle(img, (fx, fy), size, (val, val, val), -1)
    
    for _ in range(200):
        fx = random.randint(0, 599)
        fy = random.randint(0, 499)
        size = random.randint(1, 3)
        val = random.randint(0, 50)
        cv2.circle(img, (fx, fy), size, (val, val, val), -1)
    
    cv2.imwrite(os.path.join(output_dir, 'interference_dust.jpg'), img)
    print(f"生成: interference_dust.jpg (含粉尘干扰)")
    
    # 含粘连干扰
    img = create_background(600, 500, 'skin')
    close_pairs = [(1, 6), (7, 8), (12, 17), (18, 19), (22, 23)]
    
    for i in range(25):
        x = 100 + (i % 5) * 100
        y = 80 + (i // 5) * 90
        
        for (a, b) in close_pairs:
            if i == b and a < b:
                ax = 100 + (a % 5) * 100
                ay = 80 + (a // 5) * 90
                dx = x - ax
                dy = y - ay
                dist = np.sqrt(dx*dx + dy*dy)
                x = ax + dx * 0.6
                y = ay + dy * 0.6
                break
        
        img = draw_chopstick_section(img, int(x), int(y), 60 + random.randint(0, 5), 'normal')
    
    cv2.imwrite(os.path.join(output_dir, 'interference_overlap.jpg'), img)
    print(f"生成: interference_overlap.jpg (含粘连干扰)")

def generate_lighting_variations(output_dir):
    """生成不同光照条件的测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 强光
    img = create_background(600, 500, 'skin')
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 60, 'normal')
    
    for y in range(img.shape[0]):
        for x in range(img.shape[1]):
            for c in range(3):
                img[y, x, c] = min(255, int(img[y, x, c] * 1.3))
    
    cv2.imwrite(os.path.join(output_dir, 'lighting_bright.jpg'), img)
    print(f"生成: lighting_bright.jpg (强光)")
    
    # 弱光
    img = create_background(600, 500, 'skin')
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 60, 'normal')
    
    for y in range(img.shape[0]):
        for x in range(img.shape[1]):
            for c in range(3):
                img[y, x, c] = max(0, int(img[y, x, c] * 0.6))
    
    cv2.imwrite(os.path.join(output_dir, 'lighting_dark.jpg'), img)
    print(f"生成: lighting_dark.jpg (弱光)")
    
    # 不均匀光照
    img = create_background(600, 500, 'skin')
    for i in range(25):
        x = 100 + (i % 5) * 100 + random.randint(-10, 10)
        y = 80 + (i // 5) * 90 + random.randint(-10, 10)
        img = draw_chopstick_section(img, x, y, 60, 'normal')
    
    for y in range(img.shape[0]):
        for x in range(img.shape[1]):
            factor = 0.5 + (x / 600) * 1.0
            for c in range(3):
                img[y, x, c] = min(255, max(0, int(img[y, x, c] * factor)))
    
    cv2.imwrite(os.path.join(output_dir, 'lighting_uneven.jpg'), img)
    print(f"生成: lighting_uneven.jpg (不均匀光照)")

def generate_realistic_images(output_dir):
    """生成更接近真实场景的测试图片"""
    os.makedirs(output_dir, exist_ok=True)
    
    # 真实拍摄模拟
    img = create_background(800, 600, 'skin')
    
    positions = []
    for _ in range(40):
        while True:
            x = random.randint(80, 720)
            y = random.randint(80, 520)
            valid = True
            for (px, py) in positions:
                if abs(x - px) < 55 and abs(y - py) < 55:
                    valid = False
                    break
            if valid:
                positions.append((x, y))
                break
    
    defect_count = 0
    for i, (x, y) in enumerate(positions):
        if i % 7 == 0:
            color = 'defect'
            defect_count += 1
        else:
            color = 'normal'
        size = 50 + random.randint(-8, 12)
        rotation = random.randint(-15, 15)
        img = draw_chopstick_section(img, x, y, size, color)
    
    # 添加阴影效果
    for (x, y) in positions:
        shadow_offset = random.randint(3, 8)
        cv2.circle(img, (x + shadow_offset, y + shadow_offset), 25, (0, 0, 0), 2)
    
    # 添加背景纹理
    for _ in range(300):
        bx = random.randint(0, 799)
        by = random.randint(0, 599)
        cv2.circle(img, (bx, by), random.randint(1, 2), (200, 180, 150), -1)
    
    cv2.imwrite(os.path.join(output_dir, 'realistic_40chopsticks.jpg'), img)
    print(f"生成: realistic_40chopsticks.jpg ({len(positions)}根，{defect_count}根缺陷)")

def main():
    """主函数"""
    base_dir = os.path.dirname(os.path.abspath(__file__))
    output_base = os.path.join(base_dir, 'output')
    
    print("=" * 60)
    print("智能筷子计数测试图片生成器")
    print("=" * 60)
    
    generate_normal_chopsticks(os.path.join(output_base, 'normal'))
    print()
    
    generate_defective_chopsticks(os.path.join(output_base, 'defective'))
    print()
    
    generate_different_sizes(os.path.join(output_base, 'sizes'))
    print()
    
    generate_interference(os.path.join(output_base, 'interference'))
    print()
    
    generate_lighting_variations(os.path.join(output_base, 'lighting'))
    print()
    
    generate_realistic_images(os.path.join(output_base, 'realistic'))
    print()
    
    print("=" * 60)
    print("测试图片生成完成！")
    print(f"输出目录: {output_base}")
    print("=" * 60)
    
    print("\n生成的测试图片清单:")
    for root, dirs, files in os.walk(output_base):
        for file in files:
            if file.endswith('.jpg'):
                rel_path = os.path.relpath(os.path.join(root, file), base_dir)
                print(f"  {rel_path}")

if __name__ == '__main__':
    main()