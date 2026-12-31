---
layout: post
title: "[Java] Stream nâng cao: flatMap, collectors và short-circuit"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Làm phẳng dữ liệu lồng nhau, gom nhóm bằng Collectors và chọn terminal operation diễn đạt đúng ý định."
---

Sau khi nắm pipeline cơ bản, ba nhóm thao tác hữu ích tiếp theo là biến đổi dữ liệu lồng nhau, gom kết quả và dừng sớm khi đã có câu trả lời.

## `map` và `flatMap`

`map` biến mỗi phần tử thành một giá trị. `flatMap` biến mỗi phần tử thành một Stream rồi nối các Stream con thành một luồng phẳng:

```java
record Order(String id, List<String> products) {}

List<Order> orders = List.of(
        new Order("D1", List.of("áo", "quần")),
        new Order("D2", List.of("áo", "nón")));

List<List<String>> nested =
        orders.stream().map(Order::products).toList();

List<String> products =
        orders.stream()
                .flatMap(order -> order.products().stream())
                .distinct()
                .toList();
```

Kết quả của `map` là list lồng; `flatMap` làm phẳng thành một danh sách sản phẩm. `Optional.stream()` cũng có thể kết hợp với `flatMap` để bỏ qua Optional rỗng.

## Gom nhóm bằng Collectors

`groupingBy` nhóm phần tử theo key; overload có downstream collector cho phép đếm hoặc tính toán trong từng nhóm:

```java
Map<String, Long> countByDepartment =
        employees.stream()
                .collect(Collectors.groupingBy(
                        Employee::department,
                        Collectors.counting()));
```

`Collectors.joining(", ")` thường phù hợp để ghép chuỗi hơn `reduce` tạo String mới ở mỗi bước. Với dữ liệu số, dùng stream nguyên thủy như `mapToInt(...).sum()` để diễn đạt phép tính và tránh boxing không cần thiết.

## Terminal operation nói rõ câu hỏi

- `anyMatch`, `allMatch`, `noneMatch`: trả lời câu hỏi điều kiện.
- `findFirst`, `findAny`: lấy một phần tử có thể không tồn tại, nên kết quả là `Optional`.
- `count`, `sum`, `min`, `max`: rút về kết quả tổng hợp.
- `toList`, `collect`: gom kết quả.

Trên stream rỗng, `anyMatch` là false; `allMatch` và `noneMatch` là true theo logic mệnh đề. Nếu nghiệp vụ yêu cầu “có ít nhất một phần tử và tất cả đều hợp lệ”, hãy kiểm tra collection rỗng riêng.

## `distinct`, `sorted` và `peek`

`distinct()` dựa trên `equals()`/`hashCode()`. Nếu class không định nghĩa value equality, hai object mang cùng dữ liệu vẫn có thể được giữ thành hai phần tử.

`sorted()` cần nhận đủ dữ liệu trước khi phát phần tử đầu tiên. Khi lọc rồi sắp xếp, lọc trước thường giảm số phần tử cần sort:

```java
List<String> result =
        names.stream()
                .filter(name -> name.length() > 2)
                .sorted()
                .toList();
```

Dùng `peek()` chủ yếu để quan sát khi debug, không làm thay đổi dữ liệu hoặc phụ thuộc vào nó để tạo side effect. Tối ưu hóa pipeline có thể khiến một số intermediate operation không cần thiết bị bỏ qua.

## `limit`, `skip`, `takeWhile`

`limit` và `skip` hữu ích với dữ liệu đã nằm trong bộ nhớ. Đừng dùng `skip` như cách phân trang database: nó vẫn có thể phải đọc và bỏ qua nhiều phần tử; hãy để database thực hiện pagination.

`takeWhile(predicate)` lấy prefix cho đến phần tử đầu tiên không thỏa. Khác với `filter`, nó không tiếp tục kiểm tra phần còn lại, nên chỉ dùng khi điều kiện “prefix liên tiếp” đúng với ý nghĩa dữ liệu.

Tóm lại: để kiểu dữ liệu đầu ra quyết định chọn `map` hay `flatMap`; dùng collector chuyên biệt để gom; và chọn terminal operation theo đúng câu hỏi nghiệp vụ.
