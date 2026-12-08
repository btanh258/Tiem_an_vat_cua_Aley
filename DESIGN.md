---
name: "Tiệm ăn vặt của Aley"
description: "Quầy ăn vặt trong hẻm với cảnh pixel art, biển đỏ cà chua và phiếu màu giấy kem."
colors:
  forest: "#1B332B"
  forest-deep: "#152922"
  paper: "#F8EDCF"
  paper-light: "#FFF6DF"
  ink: "#352D20"
  ink-muted: "#6B5B41"
  line: "#D7C49A"
  tomato: "#963B2D"
  tomato-deep: "#682D24"
  green: "#365941"
  gold: "#F3C570"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.32rem, 2.1vw, 2.03rem)"
    fontWeight: 750
    lineHeight: 1.03
    letterSpacing: "-0.038em"
  body:
    fontFamily: "Be Vietnam Pro, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "7px"
  workbench: "11px"
  scene: "12px"
spacing:
  tile: "5px"
  surface: "11px"
  grid: "18px"
components:
  prepare-button:
    backgroundColor: "{colors.green}"
    textColor: "{colors.paper-light}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
    height: "43px"
  serve-button:
    backgroundColor: "{colors.tomato}"
    textColor: "{colors.paper-light}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
    height: "43px"
---

## Overview

Bức tranh quầy là phần lớn nhất trên màn hình. Khách bước đến mép bàn và gọi món trong bong bóng thoại. Khi giao đơn, tiền nổi lên cạnh quầy và vị khách kế tiếp xuất hiện.

Biển đỏ gợi biển tiệm sơn tay. Màu xanh trà làm nền cho khung cảnh, giấy kem dành cho những nơi người chơi cần đọc hoặc thao tác. Tranh, nhân vật và món ăn có cùng nét pixel.

## Colors

Giấy kem sáng dùng cho phiếu, nút nguyên liệu và công thức. Nâu đậm dành cho chữ trên giấy. Xanh lá đánh dấu nút chế biến đang dùng và nguyên liệu đã lấy. Đỏ cà chua dành cho biển tên và nút Phục vụ. Vàng dùng cho tiền, uy tín, tiến độ và vùng thưởng trên thanh canh bếp.

## Typography

Fraunces dùng cho biển tên, tiêu đề ở quầy và giá trên phiếu. Be Vietnam Pro dùng cho nút, chi tiết công thức, kho và lời thoại. Hai họ chữ đi cùng dự án và có bộ ký tự tiếng Việt.

## Layout

Ở màn hình rộng, sân khấu và bàn chuẩn bị nằm bên trái, phiếu và khay phục vụ nằm bên phải. Trên điện thoại dọc, cảnh quầy co giãn theo chiều cao khả dụng để bàn chuẩn bị, khay và nút Phục vụ cùng hiện trên màn hình. Khi xoay ngang, cảnh và khay nằm bên trái, bàn chuẩn bị bên phải. Chạm bong bóng cạnh khách để xem phiếu và lời thoại đầy đủ.

## Elevation & Depth

Biển tên, bong bóng và phiếu dùng bóng đổ ngắn, mềm. Mép giấy, gạch men, tấm gỗ và đồ vật trong cảnh giữ các chất liệu riêng của quầy.

## Shapes

Nút và ô nguyên liệu có góc tròn nhẹ. Phiếu có đường gạch ngắt ở tổng tiền và mép giấy răng cưa. Ảnh đồ ăn và nhân vật giữ biên trong suốt của sprite.

## Components

- Nút nguyên liệu hiển thị tên, lượng còn và trạng thái đã lấy. Chọn ô hết hàng để mở kho đến đúng nguyên liệu.
- Công thức nằm cạnh nút chế biến và đánh dấu từng nguyên liệu đã chọn. Khi chiên, thanh vàng chỉ thời điểm có boa.
- Khay hiện từng món đã hoàn thành. Nút Phục vụ hoạt động khi khay khớp phiếu.
- Khi trình duyệt yêu cầu giảm chuyển động, chỉ báo chiên chuyển thành hướng dẫn tĩnh.

## Do's and Don'ts

Giữ ảnh quầy và món ăn rõ ở mọi kích thước màn hình. Mỗi tín hiệu có chữ hoặc hình kèm màu. Giữ viền lấy tiêu điểm dễ thấy và để điều khiển chạm có đủ chỗ.
