---
layout: post
title: "[Java] LinkedHashMap và TreeMap: thứ tự có chủ đích"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn Map theo thứ tự chèn, thứ tự truy cập hoặc thứ tự khóa; dùng NavigableMap cho truy vấn gần nhất."
---

`HashMap` là lựa chọn mặc định khi chỉ cần tra cứu theo key. Khi thứ tự là một phần của yêu cầu, hãy chọn một implementation thể hiện rõ thứ tự đó.

## LinkedHashMap giữ thứ tự chèn

`LinkedHashMap` duy trì thứ tự iteration theo lúc thêm entry, thường hữu ích khi kết quả cần ổn định hoặc giữ trình tự người dùng nhập:

```java
Map<String, Integer> cart = new LinkedHashMap<>();
cart.put("áo", 2);
cart.put("quần", 1);
cart.put("nón", 3);

System.out.println(cart.keySet()); // [áo, quần, nón]
```

Nó có thể được cấu hình theo **access order**, khi truy cập entry thì entry đó chuyển về cuối:

```java
LinkedHashMap<String, Integer> recent =
        new LinkedHashMap<>(16, 0.75f, true);

recent.put("a", 1);
recent.put("b", 2);
recent.get("a");

System.out.println(recent.keySet()); // [b, a]
```

Với `removeEldestEntry`, có thể giới hạn kích thước và tạo LRU đơn giản cho ví dụ hoặc trường hợp nhỏ. Cách này không tự làm map thread-safe, không có TTL và không thay thế cache production có eviction/metrics/concurrency support.

## TreeMap giữ key theo thứ tự so sánh

`TreeMap` sắp xếp key bằng `Comparable` hoặc `Comparator`. Các thao tác cơ bản thường là O(log n), đổi lại map hỗ trợ truy vấn theo khoảng và key gần nhất:

```java
NavigableMap<Integer, String> taxBands = new TreeMap<>();
taxBands.put(0, "5%");
taxBands.put(10_000_000, "10%");
taxBands.put(18_000_000, "15%");

Map.Entry<Integer, String> band = taxBands.floorEntry(15_000_000);
System.out.println(band); // 10000000=10%
```

Các method thường dùng:

- `floorEntry(k)`: key lớn nhất `<= k`.
- `ceilingEntry(k)`: key nhỏ nhất `>= k`.
- `headMap`, `tailMap`, `subMap`: lấy view theo khoảng.

Các view này liên kết với map gốc; thay đổi qua view cũng có thể thay đổi map.

## Comparator cũng quyết định key có bị xem là trùng

`TreeMap` xác định hai key cùng vị trí khi comparator trả về 0. Comparator không phân biệt chữ hoa/thường có thể khiến `"An"` và `"an"` thành cùng key:

```java
Map<String, Integer> names =
        new TreeMap<>(String.CASE_INSENSITIVE_ORDER);

names.put("An", 1);
names.put("an", 2); // thay value của key tương đương
```

Hãy bảo đảm comparator phù hợp với định nghĩa key trong nghiệp vụ. `TreeMap` cũng cần so sánh được key và thông thường không nhận key null.

## Chọn nhanh

| Nhu cầu | Collection |
| --- | --- |
| Tra cứu theo key, không cần thứ tự | `HashMap` |
| Giữ thứ tự thêm vào hoặc truy cập | `LinkedHashMap` |
| Sắp key và truy vấn theo khoảng/gần nhất | `TreeMap` |

Đừng chọn `TreeMap` chỉ để in kết quả đẹp; nếu chỉ cần hiển thị đã sắp một lần, có thể sắp danh sách kết quả riêng.
