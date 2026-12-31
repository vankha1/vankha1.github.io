---
layout: post
title: "[Java] Nested, Inner, Local Class và Lambda"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Phân biệt static nested class, inner class, local/anonymous class và lambda theo phạm vi, state và outer reference."
---

Java cho phép khai báo class bên trong class hoặc method để gom nhóm implementation. Điểm quan trọng là class đó có giữ tham chiếu ngầm đến object bên ngoài hay không.

## Static nested class và inner class

`static nested class` không gắn với một instance cụ thể của lớp bao ngoài. Member inner class có tham chiếu ngầm đến instance bao ngoài và có thể truy cập state của instance đó:

```java
class Order {
    private final String id;

    Order(String id) {
        this.id = id;
    }

    class Detail {
        String orderId() {
            return id;
        }
    }

    static class Status {
        // Không gắn với một Order instance cụ thể.
    }
}
```

Do inner object giữ outer object, vòng đời outer có thể bị kéo dài nếu inner object được giữ lâu. Mặc định nên chọn static nested; bỏ `static` khi thật sự cần truy cập instance state.

## Local và anonymous class

- **Local class** có tên, chỉ dùng trong một method/block; hữu ích khi cần nhiều method hoặc state riêng.
- **Anonymous class** không có tên, khai báo và tạo instance tại chỗ; có thể implement interface nhiều method hoặc subclass.
- **Lambda** phù hợp với functional interface, không phải thay thế tổng quát cho mọi anonymous class.

Lambda có `this` theo ngữ cảnh bao ngoài; anonymous class tạo scope object riêng. Nếu cần nhiều method hoặc state độc lập, class có tên thường rõ ràng hơn lambda.

## Capture biến local

Local variable được dùng trong lambda/local/anonymous class phải là final hoặc effectively final. Field của object thì không chịu cùng quy tắc đó:

```java
static Runnable createTask() {
    int captured = 10; // effectively final
    return () -> System.out.println(captured);
}
```

Task vẫn chạy sau khi method kết thúc vì giá trị local được capture, không phải vì stack frame vẫn còn sống. Không nên dùng một wrapper mutable để lách quy tắc rồi cập nhật state không an toàn; hãy dùng return value, collector hoặc cơ chế đồng bộ phù hợp.

## Chọn dạng phù hợp

- Dùng static nested class để gom nhóm type mà không cần outer instance.
- Dùng inner class khi cần truy cập instance cụ thể của outer.
- Dùng local class nếu chỉ trong một method nhưng cần tên/nhiều method.
- Dùng anonymous class cho implementation một lần không phải functional interface.
- Dùng lambda cho hành vi ngắn, rõ, có đúng một abstract method.
