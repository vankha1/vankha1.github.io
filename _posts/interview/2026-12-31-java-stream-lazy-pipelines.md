---
layout: post
title: "[Java] Stream: pipeline lười, short-circuit và side effect"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Hiểu nguồn, intermediate operations và terminal operation để viết Stream dễ đọc, đúng và không chạy thừa."
---

Stream không phải collection mới; nó mô tả một pipeline xử lý dữ liệu từ nguồn. Một pipeline thường có nguồn, không hoặc nhiều phép trung gian, rồi một phép kết thúc.

## Intermediate operation chưa chạy ngay

Các phép như `filter`, `map` và `sorted` tạo pipeline mới nhưng thường chưa xử lý phần tử. Terminal operation như `toList`, `count`, `forEach` mới kích hoạt pipeline.

```java
List<String> names = List.of("An", "Bình", "Chi");

List<String> result = names.stream()
        .filter(name -> name.length() > 2)
        .map(String::toUpperCase)
        .toList();
```

Việc xử lý lười giúp Stream dừng sớm khi terminal operation không cần đọc hết nguồn:

```java
Optional<String> first = names.stream()
        .filter(name -> name.length() > 2)
        .map(String::toUpperCase)
        .findFirst();
```

`findFirst`, `findAny`, `anyMatch`, `allMatch`, `noneMatch` và `limit` là các ví dụ có thể short-circuit.

## Thứ tự phép toán có thể ảnh hưởng hiệu năng

Nếu mục tiêu là lọc rồi sắp xếp, hãy lọc trước để giảm số phần tử cần sort:

```java
List<String> result = names.stream()
        .filter(name -> name.length() > 2)
        .sorted()
        .toList();
```

`sorted()` cần nhìn toàn bộ phần tử đầu vào trước khi trả kết quả, trong khi `filter` có thể loại phần tử ngay trên đường đi.

## Mỗi Stream chỉ dùng một lần

Sau terminal operation, không tái sử dụng cùng một Stream. Nếu cần chạy một pipeline khác, tạo Stream mới từ nguồn:

```java
List<String> names = List.of("An", "Bình");
long count = names.stream().count();
List<String> upper = names.stream().map(String::toUpperCase).toList();
```

## Giữ lambda ít side effect

Lambda trong pipeline nên chủ yếu nhận đầu vào và trả kết quả, thay vì sửa collection nguồn hoặc cập nhật biến dùng chung:

```java
List<Integer> numbers = new ArrayList<>(List.of(1, 2, 3));

List<Integer> doubled = numbers.stream()
        .map(number -> number * 2)
        .toList();
```

Không xóa khỏi nguồn trong lúc Stream đang duyệt nguồn đó. Đây là lỗi cấu trúc và có thể gây `ConcurrentModificationException` hoặc kết quả không mong muốn.

## Khi nào không nên dùng parallelStream?

Parallel stream không phải nút tăng tốc miễn phí. Nó có chi phí chia việc/gom kết quả và dùng chung `ForkJoinPool.commonPool`. Chỉ cân nhắc khi:

- dữ liệu đủ lớn;
- mỗi phần tử có phép tính đủ tốn kém;
- các phép tính độc lập, không sửa state dùng chung;
- benchmark cho thấy nhanh hơn trên workload thực.

Nếu cần index, `break` phức tạp, checked exception hoặc từng bước debug, vòng lặp thường dễ hiểu hơn. Hãy chọn cách biểu đạt rõ nhất thay vì cố biến mọi xử lý thành Stream.
