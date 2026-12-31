---
layout: post
title: "[Java] Record, Enum và Wrapper: mô hình hóa giá trị"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn record cho value object, enum cho tập trạng thái đóng và primitive/wrapper theo nhu cầu nullability."
---

Ba lựa chọn nhỏ này giúp biểu diễn dữ liệu rõ kiểu hơn: record cho nhóm giá trị, enum cho tập lựa chọn đóng, wrapper khi cần object hoặc biểu diễn `null`.

## Record cho dữ liệu dạng value

Record tự sinh field private final, constructor canonical, accessor, và các method value semantics:

```java
record Employee(String name, int age) {
    Employee {
        name = Objects.requireNonNull(name).trim();
        if (age < 0) {
            throw new IllegalArgumentException("age không được âm");
        }
    }
}
```

Accessor là `name()` chứ không phải `getName()`. Record có thể implement interface và có thêm method/static factory, nhưng không thêm instance field tùy ý. Nếu component chứa collection mutable, defensive copy trong compact constructor.

## Enum thay cho magic number/string

Enum an toàn kiểu hơn hằng số rời rạc, và có thể gắn dữ liệu hoặc hành vi cho từng giá trị:

```java
enum PaymentMethod {
    CASH(0),
    CREDIT_CARD(2.5);

    private final BigDecimal feePercent;

    PaymentMethod(double feePercent) {
        this.feePercent = BigDecimal.valueOf(feePercent);
    }

    BigDecimal feeFor(BigDecimal amount) {
        return amount.multiply(feePercent)
                .movePointLeft(2);
    }
}
```

Không dùng `ordinal()` để lưu database hay trao đổi với hệ thống khác: thêm enum value có thể làm thay đổi vị trí. Dùng tên hoặc mã được quản lý tường minh, chẳng hạn field `code`.

Với key là enum, `EnumMap` và `EnumSet` là collection chuyên dụng, type-safe và thường tiết kiệm hơn collection tổng quát.

## Primitive và wrapper

Collection/generics làm việc với object, vì vậy dùng `List<Integer>` thay vì `List<int>`. Ngoài trường hợp đó, primitive thường phù hợp cho biến tính toán. Wrapper phù hợp khi giá trị có thể vắng mặt, ví dụ một cột database nullable.

```java
Integer optionalScore = null;
int score = optionalScore == null ? 0 : optionalScore;
```

Unboxing một wrapper null gây `NullPointerException`. Hãy kiểm tra null hoặc cung cấp default có ý nghĩa trước khi chuyển sang primitive.

Không so sánh giá trị wrapper bằng `==`: một số giá trị nhỏ có thể được cache nên kết quả phụ thuộc vào identity. Dùng `equals()` hoặc unbox có kiểm tra null.

```java
Integer first = 128;
Integer second = 128;
System.out.println(first.equals(second)); // true
```

Khi parse số từ chuỗi:

- `Integer.parseInt(text)` trả `int`.
- `Integer.valueOf(text)` trả `Integer`.

Cả hai có thể ném `NumberFormatException`; validate/handle input ở ranh giới nhận dữ liệu thay vì âm thầm đổi input sai thành một giá trị mặc định.
