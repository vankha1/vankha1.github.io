---
layout: post
title: "[Java] Interface hay Abstract Class?"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn interface cho hợp đồng, abstract class cho trạng thái/hành vi dùng chung và áp dụng Template Method."
---

Interface và abstract class đều hỗ trợ abstraction, nhưng mô tả hai nhu cầu khác nhau. Interface chủ yếu định nghĩa khả năng/hợp đồng; abstract class phù hợp khi các lớp con có quan hệ cùng họ và cần chia sẻ trạng thái hoặc code.

## Interface mô tả khả năng

Một class có thể implement nhiều interface. Interface có thể chứa abstract method, `default` method và static method; field trong interface là hằng số `public static final`.

```java
interface Payable {
    BigDecimal fee();

    default String feeDescription() {
        return "Phí: " + fee();
    }
}
```

`default` method giúp mở rộng interface mà không buộc mọi implementation cũ phải viết ngay method mới. Dùng nó cho hành vi mặc định nhỏ, không biến interface thành nơi chứa nhiều logic nghiệp vụ.

Nếu hai interface cung cấp default method cùng chữ ký, class triển khai phải xử lý xung đột bằng cách override. Method cụ thể từ class cha được ưu tiên hơn default method của interface.

## Abstract class chia sẻ trạng thái và quy trình

Abstract class có constructor, field và method đã cài đặt; không thể khởi tạo trực tiếp. Dùng khi các lớp con cùng một gốc khái niệm và thực sự chia sẻ trạng thái/hành vi:

```java
abstract class Report {
    public final String render() {
        return title() + "\n" + body() + "\n" + footer();
    }

    protected String title() {
        return "Report";
    }

    protected abstract String body();

    protected String footer() {
        return "End";
    }
}
```

## Template Method giữ trình tự ổn định

Trong ví dụ trên, `render()` định nghĩa khung xử lý cố định; subclass cung cấp bước `body()` và có thể tùy biến các bước được thiết kế cho phép override. Đặt `render()` là `final` nếu lớp con không được thay đổi trình tự.

Framework cũng thường giữ một quy trình tổng quát rồi gọi hook do ứng dụng cung cấp. Ưu điểm là trình tự chung nhất quán; nhược điểm là subclass bị ràng buộc vào cấu trúc kế thừa.

## Quy tắc chọn

- Dùng **interface** khi muốn nhiều class không cùng cây kế thừa chia sẻ một hợp đồng.
- Dùng **abstract class** khi cần constructor, trạng thái hoặc code chung cho một họ lớp.
- Nếu chỉ có một biến thể và không cần mở rộng, class cụ thể đơn giản có thể là đủ.

Java chỉ cho kế thừa một class nhưng cho implement nhiều interface. Vì vậy, ưu tiên interface cho abstraction rộng; dùng abstract class khi có lý do rõ ràng để chia sẻ state hoặc template.
