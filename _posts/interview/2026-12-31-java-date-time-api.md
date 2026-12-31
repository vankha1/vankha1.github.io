---
layout: post
title: "[Java] Date/Time API: LocalDate, Instant và múi giờ"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn đúng kiểu thời gian trong java.time và tránh lỗi khi xử lý UTC, múi giờ, thời lượng và ngày trên lịch."
---

API `java.time` thay thế phần lớn nhu cầu của `Date`, `Calendar` và `SimpleDateFormat`. Các kiểu mới bất biến, tên rõ nghĩa và phân biệt ngày trên lịch với một thời điểm tuyệt đối.

## Chọn kiểu theo ý nghĩa dữ liệu

- `LocalDate`: ngày không có giờ hoặc múi giờ, như ngày sinh.
- `LocalTime`: giờ trên đồng hồ, chưa xác định múi giờ.
- `LocalDateTime`: ngày và giờ địa phương, vẫn chưa chỉ ra một thời điểm duy nhất.
- `Instant`: thời điểm tuyệt đối trên trục UTC.
- `ZonedDateTime`: thời điểm được biểu diễn theo một `ZoneId`.

```java
LocalDate dueDate = LocalDate.of(2026, 12, 31);
Instant occurredAt = Instant.now();

ZoneId vietnam = ZoneId.of("Asia/Ho_Chi_Minh");
ZonedDateTime localView = occurredAt.atZone(vietnam);
```

Với event cần so sánh hoặc lưu trữ, thường lưu `Instant`/UTC rồi đổi sang múi giờ phù hợp ở tầng hiển thị. Với lịch hẹn theo giờ địa phương, lưu cả thông tin múi giờ nếu nghiệp vụ cần giữ chính xác ý định của người đặt.

## API bất biến trả về giá trị mới

Các phép như `plusDays` không sửa object hiện tại:

```java
LocalDate start = LocalDate.of(2026, 12, 24);
LocalDate deadline = start.plusDays(7);
```

Nếu gọi `start.plusDays(7);` mà không nhận kết quả, ngày ban đầu không đổi.

## `Duration` và `Period`

- `Duration` phù hợp đo khoảng thời gian theo giây/nanosecond, như timeout hoặc thời gian chạy.
- `Period` phù hợp với năm/tháng/ngày theo lịch.

Tháng không có số ngày cố định, nên “một tháng” không đồng nghĩa với một số giây cụ thể.

## Parse và format

`DateTimeFormatter` immutable và thread-safe, có thể dùng lại:

```java
DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

LocalDate date = LocalDate.parse("31/12/2026", formatter);
String display = date.format(formatter);
```

Chuỗi không hợp lệ sẽ gây `DateTimeParseException`. Ở đầu vào người dùng, hãy trả lỗi validation rõ ràng; tránh bắt lỗi rồi thay âm thầm bằng `now()`.

Khi chuyển từ API cũ, khoanh vùng `Date`/`Calendar` ở boundary và đổi sang `Instant`/`java.time` ngay trong phần lõi của ứng dụng.
