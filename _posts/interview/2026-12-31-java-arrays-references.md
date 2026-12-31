---
layout: post
title: "[Java] Mảng: reference, copy và so sánh nội dung"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Phân biệt gán reference với sao chép mảng, so sánh bằng Arrays và đảo mảng tại chỗ."
---

Mảng Java có kích thước cố định sau khi tạo. Biến mảng giữ reference đến object mảng; gán biến này sang biến khác không tự tạo bản sao.

## Gán reference không phải copy

```java
int[] original = {1, 2, 3};
int[] alias = original;

alias[0] = 99;
System.out.println(original[0]); // 99: cả hai cùng trỏ một mảng
```

Muốn mảng độc lập, dùng `clone()` hoặc `Arrays.copyOf`:

```java
int[] copy = Arrays.copyOf(original, original.length);
copy[1] = 42;
System.out.println(original[1]); // vẫn là 2
```

Đây là shallow copy. Với mảng object, các phần tử bên trong vẫn có thể là cùng reference; nếu chúng mutable và cần độc lập, phải copy sâu theo mô hình dữ liệu.

## So sánh mảng bằng nội dung

Mảng không override `equals()` để so sánh từng phần tử. Dùng `Arrays.equals` cho mảng một chiều và `Arrays.deepEquals` cho mảng lồng nhau:

```java
int[] first = {1, 2, 3};
int[] second = {1, 2, 3};

System.out.println(first == second);             // false
System.out.println(Arrays.equals(first, second)); // true
```

`Arrays.toString(array)` hữu ích khi in mảng để debug. Nối mảng vào chuỗi trực tiếp thường chỉ in kiểu và identity của object.

## Đảo mảng tại chỗ

Nếu muốn đảo thứ tự mà không cấp mảng mới, đổi chỗ cặp đầu/cuối và đi dần vào giữa:

```java
static void reverse(int[] values) {
    for (int left = 0, right = values.length - 1;
         left < right;
         left++, right--) {
        int temp = values[left];
        values[left] = values[right];
        values[right] = temp;
    }
}
```

Thời gian O(n), bộ nhớ phụ O(1). Vì method sửa trực tiếp đối số, tên và tài liệu nên thể hiện rõ side effect; nếu caller cần giữ nguyên input, hãy tạo copy trước.

## Khi nào chuyển sang List?

Nếu số phần tử cần thay đổi động hoặc cần API thêm/xóa thuận tiện, dùng `ArrayList`. Mảng hợp khi kích thước cố định, cần biểu diễn dữ liệu primitive gọn hoặc tương tác với API yêu cầu array.
