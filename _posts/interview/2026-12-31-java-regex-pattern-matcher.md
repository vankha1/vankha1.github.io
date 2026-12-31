---
layout: post
title: "[Java] Regex: Pattern, Matcher và các kiểu khớp"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Biên dịch regex một lần, chọn đúng matches/find/lookingAt và xử lý escape, nhóm thay thế, Unicode."
---

Trong Java, regex thường đi qua hai object:

- `Pattern`: biểu thức đã biên dịch, bất biến và có thể dùng lại.
- `Matcher`: chạy pattern trên input cụ thể và giữ trạng thái vị trí khớp.

```java
private static final Pattern ORDER_ID = Pattern.compile("ORD-\\d{6}");

Matcher matcher = ORDER_ID.matcher("Đơn ORD-240815 đã giao");
while (matcher.find()) {
    System.out.println(matcher.group());
}
```

Trong Java string, dấu `\` phải escape thêm một lần: regex `\d` được viết thành `"\\d"`.

## Phân biệt `matches`, `find` và `lookingAt`

- `matches()` yêu cầu toàn bộ input khớp pattern; hữu ích khi validate định dạng.
- `find()` tìm một hoặc nhiều đoạn khớp bên trong input; hữu ích khi trích xuất.
- `lookingAt()` yêu cầu match bắt đầu từ đầu input, nhưng không cần phủ hết chuỗi.

Nhầm `matches()` với `find()` là nguyên nhân phổ biến khiến regex nhìn đúng nhưng “không match”.

## Nhóm bắt và thay thế

Capture group có thể dùng lại trong chuỗi thay thế:

```java
String date = "2026-12-31";
String display = date.replaceAll(
        "(\\d{4})-(\\d{2})-(\\d{2})",
        "$3/$2/$1");
```

Trong chuỗi thay thế, `$` và `\` có ý nghĩa đặc biệt. Nếu replacement là text nguyên văn từ dữ liệu bên ngoài, dùng `Matcher.quoteReplacement(value)` để tránh hiểu nhầm thành cú pháp group.

`String.replace()` thay text literal; `replaceAll()` và `split()` nhận regex. Ví dụ, dấu chấm trong regex nghĩa là “một ký tự bất kỳ”, nên cần escape nếu muốn tách theo dấu chấm thật.

## Unicode và kiểm tra input

Một số shorthand như `\w` mặc định không bao phủ đầy đủ mọi chữ Unicode. Khi xử lý nội dung tiếng Việt hoặc ngôn ngữ khác, chọn Unicode character class phù hợp và viết test với dữ liệu thật.

Regex kiểm tra hình dạng, không thay thế validation ngữ nghĩa. Ví dụ, match dạng ngày chưa chứng minh ngày đó tồn tại; hãy parse bằng `LocalDate` để kiểm tra giá trị.

Với input không tin cậy, giới hạn độ dài trước khi chạy pattern và ưu tiên biểu thức đơn giản, dễ review. Nếu cần xử lý HTML, JSON hoặc cấu trúc lồng nhau, dùng parser thay vì cố mô tả cấu trúc bằng regex.
