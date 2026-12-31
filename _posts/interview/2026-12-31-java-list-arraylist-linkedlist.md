---
layout: post
title: "[Java] List: ArrayList hay LinkedList?"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn List đúng bằng cách nhìn vào cách lưu trữ, chi phí thao tác và hành vi thật của ArrayList, LinkedList."
---

`ArrayList` và `LinkedList` đều triển khai `List`, nhưng cách lưu trữ khác nhau dẫn đến hiệu năng khác nhau. Mặc định, `ArrayList` thường là lựa chọn phù hợp; `LinkedList` chỉ có lợi trong một số tình huống cụ thể.

## ArrayList là mảng động

`ArrayList` lưu phần tử trong một mảng bên trong. Hai khái niệm cần phân biệt:

- `size`: số phần tử đang có.
- `capacity`: số ô mảng đã cấp phát.

Truy cập theo chỉ số nhanh vì Java tính vị trí trực tiếp trong mảng. Khi mảng đầy, `ArrayList` tạo mảng lớn hơn rồi chép dữ liệu cũ sang.

```java
List<Integer> scores = new ArrayList<>();
scores.add(80);
scores.add(95);

int second = scores.get(1);       // O(1)
scores.add(0, 70);                // O(n): dịch các phần tử sang phải
scores.remove(Integer.valueOf(80)); // xóa theo giá trị
```

Thêm cuối thường được gọi là **amortized O(1)**: phần lớn lần thêm rất rẻ, nhưng lần làm mảng tăng kích thước có thể tốn O(n). Tính trung bình trên nhiều lần thêm, chi phí mỗi lần vẫn là O(1).

Nếu biết trước dữ liệu có kích thước lớn, cấp capacity ban đầu giúp giảm số lần resize:

```java
List<String> records = new ArrayList<>(100_000);
```

## LinkedList không làm mọi thao tác chèn thành O(1)

`LinkedList` gồm các node liên kết với nhau. Thêm hoặc xóa ở đầu/cuối có thể là O(1), nhưng tìm một vị trí theo index cần đi qua các node, tức O(n).

Vì vậy, thao tác “chèn giữa O(1)” chỉ đúng khi đã có sẵn node cần chèn cạnh đó. Tìm đến vị trí giữa vẫn tốn O(n).

Ngoài Big-O, mỗi node còn cần bộ nhớ cho object và các liên kết; các node cũng không nằm liền nhau như phần tử trong mảng. Vì thế, duyệt `LinkedList` thường kém thân thiện với CPU cache hơn.

| Thao tác | ArrayList | LinkedList |
| --- | --- | --- |
| `get(index)` | O(1) | O(n) |
| Thêm cuối | Amortized O(1) | O(1) |
| Thêm đầu | O(n) | O(1) |
| Thêm giữa theo index | O(n) | O(n) để tìm vị trí |

## Xóa phần tử mà không nhầm index với value

Với `List<Integer>`, `remove(1)` chọn overload nhận `int` và xóa phần tử tại index 1. Muốn xóa giá trị `1`, truyền `Integer`:

```java
List<Integer> values = new ArrayList<>(List.of(10, 20, 30));

values.remove(1);                    // xóa phần tử ở index 1: 20
values.remove(Integer.valueOf(30));  // xóa phần tử có giá trị 30
```

Khi xóa theo điều kiện, `removeIf` diễn đạt ý định rõ ràng và tránh lỗi bỏ sót phần tử khi tự tăng index:

```java
List<String> names = new ArrayList<>(List.of("An", "Bình", "Chi"));
names.removeIf(name -> name.startsWith("B"));
```

## Chọn cấu trúc theo thao tác chính

- Dùng `ArrayList` cho danh sách thông thường, truy cập theo index và duyệt nhiều.
- Dùng `ArrayDeque` khi cần hàng đợi hoặc stack hai đầu; thường hợp lý hơn `LinkedList` cho mục đích đó.
- Chỉ chọn `LinkedList` khi workload thực sự cần thao tác ở hai đầu và đã đo được lợi ích.

Đừng chọn collection chỉ dựa vào một thao tác riêng lẻ. Hãy xem cả cách tìm vị trí, tần suất đọc/ghi, bộ nhớ và kết quả benchmark trên workload gần với ứng dụng.
