---
layout: post
title: "[Java] Lambda và Functional Interface"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Hiểu lambda qua functional interface, bốn interface chuẩn, method reference và quy tắc effectively final."
---

Lambda cho phép truyền hành vi vào method, ví dụ truyền điều kiện lọc hoặc cách sắp xếp. Lambda không đứng riêng lẻ: compiler cần biết functional interface mà nó triển khai.

## Functional interface là gì?

Đây là interface có đúng một abstract method (SAM). Có thể có default/static method khác; annotation `@FunctionalInterface` giúp compiler báo lỗi nếu vô tình thêm abstract method thứ hai.

```java
@FunctionalInterface
interface PriceRule {
    BigDecimal discount(Order order);
}

PriceRule tenPercent = order ->
        order.total().multiply(new BigDecimal("0.10"));
```

Đặt tên interface theo nghiệp vụ khi tên đó giúp code dễ hiểu hơn một `Function<A, B>` chung chung.

## Bốn interface phổ biến trong `java.util.function`

| Interface | Method | Ý nghĩa |
| --- | --- | --- |
| `Function<T, R>` | `apply(T)` | Biến đổi T thành R |
| `Predicate<T>` | `test(T)` | Kiểm tra điều kiện |
| `Consumer<T>` | `accept(T)` | Nhận dữ liệu và thực hiện hành động |
| `Supplier<T>` | `get()` | Cung cấp một giá trị |

```java
Predicate<String> nonEmpty = value -> !value.isEmpty();
Function<String, String> normalize = String::trim;
Consumer<String> print = System.out::println;
Supplier<LocalDate> today = LocalDate::now;
```

Với kiểu nguyên thủy, các biến thể như `IntPredicate` hay `IntUnaryOperator` tránh boxing/unboxing không cần thiết trong đường chạy nóng.

## Ghép hành vi có tên

`Function.andThen` áp dụng function hiện tại trước, rồi đến function sau. `Predicate` có `and`, `or`, `negate`; chúng hữu ích khi đặt tên cho quy tắc nghiệp vụ:

```java
Predicate<Order> paid = Order::isPaid;
Predicate<Order> highValue = order -> order.total().compareTo(limit) > 0;

Predicate<Order> paidHighValue = paid.and(highValue);
```

Đặt tên cho điều kiện thường giúp đọc và tái sử dụng tốt hơn một biểu thức dài lặp ở nhiều nơi.

## Method reference: lambda chỉ chuyển tiếp lời gọi

Method reference là cách viết gọn khi lambda chỉ gọi một method:

```java
names.stream()
        .map(String::trim)
        .forEach(System.out::println);
```

Các dạng thường gặp:

- `Integer::parseInt`: method static.
- `printer::print`: method trên object cụ thể.
- `String::toUpperCase`: method instance được gọi trên tham số.
- `ArrayList::new`: constructor.

Không dùng method reference chỉ vì nó ngắn hơn; nếu lambda làm rõ tham số hoặc chuyển đổi, giữ lambda có thể dễ đọc hơn.

## Vì sao biến local phải effectively final?

Lambda có thể sống lâu hơn method tạo nó hoặc được chạy ở thread khác. Vì vậy, local variable được capture phải là `final` hoặc effectively final (không bị gán lại sau khi khởi tạo).

```java
int taxPercent = 10;
Function<Integer, Integer> addTax = amount -> amount * taxPercent / 100;
```

Quy tắc áp dụng cho việc **gán lại biến**, không cấm thay đổi object mà biến đang tham chiếu. Tuy nhiên, sửa object mutable từ lambda vẫn có thể tạo side effect, race condition hoặc kết quả khó đoán; đặc biệt tránh khi dùng parallel stream.

Ưu tiên lambda thuần: nhận input, trả output, không sửa state bên ngoài. Nếu cần checked exception, hãy chọn API/luồng xử lý biểu đạt rõ việc chuyển lỗi; đừng bọc mọi exception một cách máy móc.
