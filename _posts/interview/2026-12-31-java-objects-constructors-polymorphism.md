---
layout: post
title: "[Java] Object-Oriented Basics: constructor và đa hình"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Từ class/object và constructor đến pass-by-value, upcasting và dynamic dispatch."
---

Class định nghĩa dữ liệu và hành vi; object là một instance cụ thể của class. Mỗi object có state riêng, nhưng các object cùng class chia sẻ cùng định nghĩa method.

## Constructor bảo đảm object được khởi tạo có chủ đích

Nếu class không khai báo constructor nào, compiler tạo constructor không tham số. Khi đã khai báo constructor có tham số, constructor mặc định không còn được tự sinh:

```java
class Student {
    private final String name;

    Student(String name) {
        this.name = Objects.requireNonNull(name);
    }
}
```

Class này chỉ có constructor nhận `name`; nếu framework hoặc caller cần constructor không tham số thì phải khai báo riêng và xác định cách object được hoàn thiện sau đó.

Field instance có giá trị mặc định theo kiểu; biến local phải được gán trước khi đọc. Giữ field private và đưa hành vi qua method giúp kiểm soát invariant tốt hơn việc public field.

## Java luôn pass-by-value

Java luôn truyền bản sao của giá trị đối số. Với object, giá trị được copy là reference; hai reference có thể cùng trỏ tới object, nên sửa nội dung object sẽ thấy từ cả hai phía. Nhưng gán lại parameter chỉ đổi bản sao reference:

```java
static void changeFirst(int[] values) {
    values[0] = 99; // thay đổi object mà cả hai reference đang trỏ tới
}

static void reassign(int[] values) {
    values = new int[] {7}; // chỉ gán lại bản sao reference
}
```

Điều này giải thích vì sao method có thể sửa phần tử mảng của caller nhưng không thể thay biến mảng của caller bằng một mảng khác chỉ bằng cách gán lại parameter.

## Scope và khởi tạo biến

Parameter là biến local của method. Biến local chỉ tồn tại trong block khai báo và phải được gán trước khi đọc; chúng không tự nhận giá trị mặc định như field hoặc phần tử mảng:

```java
static void showScope(int score) {
    if (score >= 5) {
        String result = "pass";
        System.out.println(result);
    }

    // result không còn trong scope tại đây

    int uninitialized;
    // System.out.println(uninitialized); // compile error
}
```

Field instance và phần tử mảng được khởi tạo bằng giá trị mặc định theo kiểu (`0`, `false` hoặc `null`). Đừng dựa vào khác biệt này để bỏ khởi tạo rõ ràng cho biến local; compiler buộc gán trước khi dùng để tránh đọc trạng thái chưa xác định.

## Upcasting và dynamic dispatch

Biến kiểu cha có thể tham chiếu object kiểu con. Khi gọi method instance đã override, JVM chọn implementation dựa trên kiểu object thực tế lúc chạy:

```java
abstract class Employee {
    abstract double salary();
}

final class Developer extends Employee {
    @Override
    double salary() {
        return 20_000_000;
    }
}

Employee employee = new Developer(); // upcasting
double salary = employee.salary();   // gọi Developer.salary()
```

Đây là nền tảng của polymorphism: một method nhận `Employee` có thể làm việc với nhiều implementation mà không cần overload cho từng class con.

## Downcasting cần kiểm tra

Ép từ kiểu cha xuống kiểu con không tự động an toàn. Nếu object thực tế thuộc class khác, runtime ném `ClassCastException`. Khi cần hành vi riêng của subtype, dùng `instanceof` rồi mới truy cập:

```java
if (employee instanceof Developer developer) {
    developer.salary();
}
```

Nếu phải downcast thường xuyên, có thể abstraction đang thiếu method/hợp đồng cần thiết hoặc logic subtype nên được đặt ở vị trí khác.

Method instance có dynamic dispatch; field và static method không hoạt động theo cùng quy tắc override. Thiết kế API nên dựa vào method hợp đồng, không dựa vào field của subtype.
