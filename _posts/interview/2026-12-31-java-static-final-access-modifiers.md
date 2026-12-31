---
layout: post
title: "[Java] static, final và access modifier"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Phân biệt member theo instance/class, hiểu giới hạn thật của final và kiểm soát phạm vi truy cập."
---

`static`, `final` và access modifier thay đổi cách một member được chia sẻ, gán và nhìn thấy. Hiểu đúng các modifier giúp tránh state toàn cục khó kiểm soát và API vô tình mở rộng quá mức.

## Instance member và static member

- Instance field/method thuộc về một object cụ thể.
- Static field/method gắn với class và được chia sẻ giữa các instance.
- Static method không có `this`, nên không thể truy cập trực tiếp instance field nếu không có object.

```java
final class Tax {
    static final BigDecimal RATE = new BigDecimal("0.08");

    static BigDecimal calculate(BigDecimal amount) {
        return amount.multiply(RATE);
    }
}
```

`static` phù hợp với constant hoặc utility method thuần không giữ state thay đổi. Mutable static collection là state toàn cục: dễ gây race giữa thread và khiến test phụ thuộc thứ tự chạy. Trong ứng dụng, dependency được truyền tường minh thường dễ quản lý hơn mutable singleton/static state.

Static initializer có thể dựng constant phức tạp khi class được khởi tạo, nhưng không nên dùng để che giấu I/O nặng hoặc lỗi khởi động khó dự đoán.

## `final` có ba cách dùng

- **Final variable:** chỉ gán một lần.
- **Final method:** subclass không override được.
- **Final class:** không thể subclass.

Với reference, `final` khóa việc gán lại biến, không làm object được tham chiếu trở thành immutable:

```java
final List<String> tags = new ArrayList<>();
tags.add("java"); // hợp lệ
// tags = new ArrayList<>(); // không hợp lệ
```

Muốn object immutable cần kiểm soát cả reference đầu vào/đầu ra và trạng thái bên trong, không chỉ thêm `final`.

## Access modifier và phạm vi

- `public`: truy cập từ mọi nơi.
- `protected`: trong cùng package và qua quy tắc kế thừa ở package khác.
- Không ghi modifier: package-private, chỉ trong cùng package.
- `private`: chỉ trong class khai báo.

Nguyên tắc thực dụng: mở phạm vi nhỏ nhất đáp ứng nhu cầu. Field thường là `private`; expose hành vi qua method có contract rõ ràng. Điều đó giúp thay đổi cách lưu dữ liệu mà không buộc mọi caller sửa theo.

## Static nested class

Nested class có thể dùng `static` nếu không cần instance của outer class. Đây là cách gom nhóm type mà tránh giữ tham chiếu ngầm đến object ngoài. Dùng member inner class chỉ khi nó thật sự cần truy cập instance state của outer.

Tóm lại: dùng `static` cho hành vi/state thật sự thuộc class, tránh mutable global state; dùng `final` với đúng kỳ vọng; và giới hạn visibility để giữ API nhỏ, dễ thay đổi.
