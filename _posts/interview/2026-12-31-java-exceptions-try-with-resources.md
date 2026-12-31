---
layout: post
title: "[Java] Exception: xử lý lỗi và đóng tài nguyên"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Phân biệt checked và unchecked exception, giữ nguyên nguyên nhân gốc, và dùng try-with-resources thay cho finally thủ công."
---

Exception là một phần của API: nó cho biết thao tác thất bại ra sao và bên gọi có thể làm gì tiếp theo. Bắt lỗi không có nghĩa là code đã xử lý lỗi; chỉ bắt khi có thể phục hồi, bổ sung ngữ cảnh hoặc chuyển lỗi sang tầng phù hợp.

## Checked và unchecked

- **Checked exception** phải được catch hoặc khai báo bằng `throws`. Thường dùng khi caller có thể xử lý tình huống có thể dự kiến, như file không tồn tại.
- **Unchecked exception** kế thừa `RuntimeException`; compiler không buộc caller phải bắt. Thường phù hợp với input hoặc trạng thái không hợp lệ mà code cần sửa.
- **Error** biểu thị vấn đề nghiêm trọng ở JVM/runtime; thường không nên bắt để tiếp tục chạy như bình thường.

Không nên bắt `Exception` rộng rồi bỏ qua. Bắt loại cụ thể mà tầng hiện tại thật sự xử lý được.

## Bọc exception mà không mất cause

Khi chuyển lỗi tầng thấp thành lỗi có ý nghĩa ở tầng hiện tại, truyền exception gốc làm `cause`:

```java
try {
    repository.save(order);
} catch (SQLException e) {
    throw new OrderPersistenceException(
            "Không lưu được đơn hàng " + order.id(), e);
}
```

Nếu bỏ `e`, log mất stack trace và nguyên nhân ban đầu. Khi điều tra sự cố, đọc stack trace từ vị trí đầu tiên trong code ứng dụng và lần theo `Caused by` sâu nhất.

Với lỗi nghiệp vụ, custom exception đáng tạo khi caller cần xử lý riêng loại tình huống đó. Nếu không, exception chuẩn như `IllegalArgumentException` thường dễ hiểu và ít boilerplate hơn.

## `finally` chỉ nên dùng để dọn dẹp cẩn thận

`return` hoặc ném lỗi mới trong `finally` có thể che mất kết quả hay exception gốc. Với tài nguyên như file, stream hoặc JDBC handle, dùng **try-with-resources**:

```java
try (BufferedReader reader = Files.newBufferedReader(path)) {
    return reader.readLine();
}
```

Tài nguyên cần triển khai `AutoCloseable`. Java tự gọi `close()` kể cả khi thân `try` ném exception; nếu cả thân và `close()` cùng lỗi, exception lúc đóng được giữ trong danh sách suppressed thay vì ghi đè exception gốc.

Có thể khai báo nhiều tài nguyên; chúng được đóng theo thứ tự ngược với thứ tự mở:

```java
try (var input = openInput();
     var output = openOutput()) {
    copy(input, output);
}
```

Chỉ đóng tài nguyên mà method đang sở hữu. Nếu một stream hoặc connection được truyền vào từ nơi khác, đừng tự đóng nó trừ khi ownership đã được chuyển giao rõ ràng.

## Phân biệt ném lại và chuyển đổi lỗi

- Nếu tầng hiện tại không thể xử lý, có thể ném lại exception để caller quyết định.
- Nếu đổi abstraction, bọc nó bằng exception phù hợp và giữ cause.
- Nếu đã xử lý xong, ghi nhận đủ ngữ cảnh cần thiết; đừng log cùng một lỗi lặp lại ở mọi tầng.

Với `InterruptedException`, thường cần khôi phục interrupt flag nếu không thể truyền exception lên:

```java
try {
    Thread.sleep(1_000);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
    throw new IllegalStateException("Tác vụ bị yêu cầu dừng", e);
}
```

Interrupt là tín hiệu điều khiển, không nên bị nuốt im lặng. Nguyên tắc chung: xử lý có chủ đích, giữ nguyên cause, và không biến lỗi thành kết quả thành công giả.
