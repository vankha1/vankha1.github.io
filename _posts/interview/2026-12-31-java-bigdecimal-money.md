---
layout: post
title: "[Java] BigDecimal: tính tiền và so sánh chính xác"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Tránh sai số số thực khi xử lý tiền, hiểu scale và chọn đúng cách so sánh BigDecimal."
---

`double` biểu diễn số thực nhị phân, nên nhiều giá trị thập phân quen thuộc không thể biểu diễn chính xác. Với tiền hoặc phép tính cần độ chính xác thập phân, `BigDecimal` thường phù hợp hơn.

## Tạo giá trị từ biểu diễn thập phân chính xác

Tránh khởi tạo từ `double`, vì sai số nhị phân đã có thể xuất hiện trước khi giá trị vào `BigDecimal`:

```java
BigDecimal unsafe = new BigDecimal(0.1);
BigDecimal safe = new BigDecimal("0.1");

System.out.println(unsafe); // biểu diễn dài do chuyển giá trị double
System.out.println(safe);   // 0.1
```

Có thể dùng `BigDecimal.valueOf(0.1)` khi đầu vào bắt buộc là `double`; cách này dùng biểu diễn chuỗi chuẩn của giá trị double. Với dữ liệu tiền từ input hoặc database, tạo từ chuỗi vẫn rõ ràng nhất.

## `BigDecimal` immutable

Các phép tính trả về object mới; không sửa giá trị ban đầu:

```java
BigDecimal price = new BigDecimal("19.95");
BigDecimal total = price.multiply(BigDecimal.valueOf(3));

System.out.println(price); // 19.95
System.out.println(total); // 59.85
```

Luôn gán hoặc return kết quả của phép toán. Việc gọi `price.add(...)` mà không dùng giá trị trả về không cập nhật `price`.

## Chọn quy tắc scale và rounding

Chia có thể tạo kết quả thập phân vô hạn, vì vậy cần chỉ rõ scale và chính sách làm tròn khi nghiệp vụ yêu cầu:

```java
BigDecimal amount = new BigDecimal("10.00");
BigDecimal parts = amount.divide(
        BigDecimal.valueOf(3),
        2,
        RoundingMode.HALF_UP);

System.out.println(parts); // 3.33
```

Không có một rounding mode phù hợp cho mọi nghiệp vụ. Chính sách cần theo quy định sản phẩm/kế toán; tránh làm tròn ở từng bước nếu nghiệp vụ yêu cầu giữ độ chính xác nội bộ rồi chỉ làm tròn khi hiển thị hoặc ghi nhận.

## `equals()` khác `compareTo()`

Scale là một phần của equality theo `equals`, nhưng không quyết định thứ tự số học theo `compareTo`:

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("1.00");

System.out.println(a.equals(b));         // false: scale khác
System.out.println(a.compareTo(b) == 0); // true: giá trị số bằng nhau
```

Điều này ảnh hưởng tới collection:

- `HashSet`/`HashMap` dựa trên `equals` và `hashCode`, nên có thể giữ cả hai giá trị trên.
- `TreeSet`/`TreeMap` dựa trên so sánh; `compareTo` bằng 0 khiến chúng được xem là cùng vị trí.

Hãy dùng `compareTo` khi muốn so sánh giá trị số. Nếu domain cần chuẩn hóa equality, hãy thống nhất scale ở ranh giới dữ liệu thay vì giả định `equals` là phép so sánh số học.

## Lưu ý khi đưa tiền vào model

- Dùng `BigDecimal` nhất quán trong các phép tính; không chuyển qua `double` giữa chừng.
- Chốt scale và rounding mode theo quy tắc nghiệp vụ, không dựa vào mặc định không rõ ràng.
- Có thể dùng `compareTo` để kiểm tra nhỏ hơn/lớn hơn/bằng về mặt số học.
- Với immutable object, giữ nguyên `BigDecimal` an toàn; các phép cộng/nhân vẫn trả về giá trị mới.

Độ chính xác không chỉ là chọn đúng kiểu dữ liệu: quy tắc làm tròn và định nghĩa equality cũng là một phần của mô hình tiền tệ.
