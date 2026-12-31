---
layout: post
title: "[Java] String: immutable, pool và StringBuilder"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Nắm tính bất biến của String, so sánh nội dung đúng cách và tránh nối chuỗi lặp gây tạo nhiều object trung gian."
---

`String` là object bất biến: các method như `toUpperCase()` trả về chuỗi mới thay vì sửa chuỗi hiện tại. Điều này giúp chia sẻ chuỗi an toàn, nhưng dễ gây lỗi nếu quên nhận kết quả.

```java
String name = "java";
name.toUpperCase();
System.out.println(name); // java

name = name.toUpperCase();
System.out.println(name); // JAVA
```

## So sánh nội dung bằng `equals`

String literal giống nhau thường được intern trong string pool, nhưng không nên dựa vào đó để so sánh nội dung:

```java
String first = "Java";
String second = new String("Java");

System.out.println(first == second);      // false: khác object
System.out.println(first.equals(second)); // true: cùng nội dung
```

Dùng `==` chỉ khi thật sự muốn biết hai reference có trỏ cùng object hay không.

## Nối chuỗi trong vòng lặp

Vì `String` bất biến, nối lặp bằng `+` có thể tạo nhiều chuỗi trung gian. Dùng `StringBuilder` cho chuỗi được xây trong một luồng:

```java
StringBuilder result = new StringBuilder();
for (int i = 0; i < 10_000; i++) {
    result.append(i).append(',');
}

String text = result.toString();
```

Nếu ước lượng được kích thước, có thể truyền capacity vào constructor để giảm số lần tăng buffer. `StringBuffer` đồng bộ hóa các method, nhưng thường không cần khi builder chỉ được dùng cục bộ trong một luồng.

## Format và text block

`formatted()` giúp giữ template tách khỏi dữ liệu:

```java
String report = "%s: %,.0f VND".formatted("An", 20_000_000.0);
```

Text block hữu ích với chuỗi nhiều dòng như SQL hoặc JSON:

```java
String query = """
        SELECT id, title
        FROM posts
        WHERE status = 'PUBLISHED'
        ORDER BY published_at DESC
        """;
```

Text block chỉ giúp biểu diễn chuỗi dễ đọc hơn; nó không thay thế parameterized query hay cơ chế escape phù hợp khi đưa dữ liệu vào SQL/HTML.

## Những method thường dùng

- `strip()` xử lý whitespace theo Unicode; `trim()` giữ hành vi cũ.
- `isBlank()` kiểm tra rỗng hoặc chỉ có whitespace; `isEmpty()` chỉ kiểm tra độ dài bằng 0.
- `contains`, `startsWith`, `indexOf`, `substring`, `replace` cho các thao tác cơ bản.
- `split()` nhận regex; nếu cần tách theo ký tự regex như dấu chấm, phải escape hoặc dùng `Pattern.quote`.

Chọn `String` cho giá trị đã hình thành và được chia sẻ; chọn `StringBuilder` cho quá trình dựng chuỗi nhiều bước. So sánh nội dung bằng `equals`, không dựa vào string pool.
