---
layout: post
title: "[Java] Iterator và ConcurrentModificationException"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Vì sao sửa collection trong for-each dễ gây lỗi, và cách xóa phần tử an toàn bằng removeIf hoặc Iterator."
---

`for-each` là cú pháp dễ đọc, nhưng khi cần xóa phần tử trong lúc duyệt, cần hiểu `Iterator` đang quản lý con trỏ như thế nào.

## For-each dựa trên Iterator

Với một collection triển khai `Iterable`, vòng lặp:

```java
for (String name : names) {
    System.out.println(name);
}
```

về ý tưởng tương đương với:

```java
Iterator<String> iterator = names.iterator();
while (iterator.hasNext()) {
    String name = iterator.next();
    System.out.println(name);
}
```

`Iterator` cung cấp `hasNext()`, `next()` và, với iterator có hỗ trợ xóa, `remove()`. `ListIterator` bổ sung khả năng đi lùi, thay phần tử và chèn tại vị trí con trỏ.

## Vì sao xóa trực tiếp trong for-each có thể lỗi?

Iterator của nhiều collection chuẩn có cơ chế **fail-fast**: nếu collection bị thay đổi cấu trúc ngoài iterator trong lúc duyệt, lần kiểm tra tiếp theo có thể ném `ConcurrentModificationException`.

```java
List<String> names = new ArrayList<>(List.of("An", "Bình", "Chi"));

for (String name : names) {
    if (name.startsWith("B")) {
        names.remove(name); // sửa list bên ngoài iterator
    }
}
```

Fail-fast là tín hiệu phát hiện lỗi lập trình, không phải cơ chế đồng bộ. Không nên dựa vào việc lần nào cũng có exception: hành vi cụ thể phụ thuộc collection và vị trí sửa.

## Cách đơn giản: removeIf

Nếu điều kiện xóa diễn đạt được bằng predicate, `removeIf` thường là cách rõ nhất:

```java
List<String> names = new ArrayList<>(List.of("An", "Bình", "Chi"));
names.removeIf(name -> name.startsWith("B"));
```

Collection tự xử lý việc duyệt và xóa. Với `List.of(...)`, collection bất biến nên thao tác xóa sẽ ném `UnsupportedOperationException`; hãy tạo collection mutable nếu cần thay đổi.

## Khi cần Iterator.remove

Khi logic phức tạp cần trạng thái trong lúc duyệt, xóa qua chính iterator:

```java
Iterator<String> iterator = names.iterator();
while (iterator.hasNext()) {
    String name = iterator.next();
    if (shouldRemove(name)) {
        iterator.remove();
    }
}
```

Không gọi `remove()` trước `next()` hoặc gọi lặp nhiều lần cho cùng một phần tử; iterator có quy tắc riêng về thời điểm được phép xóa.

## Nếu thật sự có nhiều luồng

Fail-fast không làm collection trở nên thread-safe. Nếu nhiều luồng cùng đọc/ghi, cần đồng bộ hóa hoặc dùng collection phù hợp, chẳng hạn:

- `CopyOnWriteArrayList` cho trường hợp đọc nhiều, ghi ít; iterator nhìn vào snapshot.
- `ConcurrentHashMap` cho truy cập đồng thời vào map; iterator là weakly consistent.
- Các lớp `BlockingQueue` cho giao tiếp producer-consumer cần chờ khi đầy/rỗng.

Phân biệt hai việc: sửa collection an toàn trong một luồng bằng API của iterator, và đồng bộ truy cập giữa nhiều luồng bằng cấu trúc hoặc lock thích hợp.
