---
layout: post
title: "[Java] equals() và hashCode(): so sánh object cho đúng"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Phân biệt identity với value equality, giữ đúng contract của equals/hashCode và dùng record cho kiểu dữ liệu phù hợp."
---

Trong Java, hai biến có thể chứa cùng nội dung nhưng vẫn tham chiếu đến hai object khác nhau. Muốn collection hiểu hai object là “bằng nhau” theo nghiệp vụ, cần hiểu `equals()` và `hashCode()`.

## `==` và `equals()` trả lời hai câu hỏi khác nhau

- Với object, `==` kiểm tra hai tham chiếu có trỏ đến cùng một object không.
- `equals()` kiểm tra hai giá trị có được xem là bằng nhau không; mặc định của `Object.equals()` cũng chỉ kiểm tra identity.

Các kiểu như `String`, wrapper và collection đã định nghĩa `equals()` theo giá trị. Mảng thì không:

```java
String a = new String("java");
String b = new String("java");

System.out.println(a == b);      // false: hai object khác nhau
System.out.println(a.equals(b)); // true: nội dung bằng nhau

int[] first = {1, 2, 3};
int[] second = {1, 2, 3};
System.out.println(first.equals(second)); // false
System.out.println(Arrays.equals(first, second)); // true
```

Với mảng nhiều chiều, dùng `Arrays.deepEquals`.

## Contract của `equals`

Một `equals()` đúng cần nhất quán và có các tính chất cơ bản:

1. **Phản xạ:** `x.equals(x)` là `true`.
2. **Đối xứng:** nếu `x.equals(y)` là `true`, thì `y.equals(x)` cũng `true`.
3. **Bắc cầu:** nếu `x.equals(y)` và `y.equals(z)`, thì `x.equals(z)`.
4. **Nhất quán:** nếu trạng thái so sánh không đổi, kết quả không tự thay đổi.
5. **So với null:** `x.equals(null)` là `false`.

Nếu class dùng một mã định danh nghiệp vụ để xác định equality, hãy dùng đúng mã đó nhất quán:

```java
final class EmployeeId {
    private final String value;

    EmployeeId(String value) {
        this.value = Objects.requireNonNull(value);
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof EmployeeId id)) return false;
        return value.equals(id.value);
    }

    @Override
    public int hashCode() {
        return Objects.hash(value);
    }
}
```

## `hashCode()` là một phần của cùng contract

Quy tắc bắt buộc là: nếu `a.equals(b)` đúng thì `a.hashCode() == b.hashCode()` phải đúng. Hai object không bằng nhau vẫn có thể có cùng hash code; đó là collision và collection sẽ dùng `equals()` để phân biệt.

Vì vậy, khi override `equals()`, thường phải override luôn `hashCode()` và dựa trên cùng dữ liệu. Nếu không, `HashMap`/`HashSet` có thể không tìm thấy object vốn được xem là bằng nhau.

Các key dùng trong hash collection cũng nên bất biến. Nếu field tham gia `hashCode()` thay đổi sau khi object được thêm vào map, entry vẫn nằm ở bucket cũ nhưng phép tra cứu dùng hash mới.

## Khi nào dùng record?

`record` phù hợp với kiểu dữ liệu chủ yếu mang giá trị. Java tự sinh constructor, accessor, `equals()`, `hashCode()` và `toString()` từ các component:

```java
record Point(int x, int y) {}

Point p1 = new Point(2, 4);
Point p2 = new Point(2, 4);

System.out.println(p1.equals(p2)); // true
System.out.println(p1 == p2);      // false
```

Record là bất biến ở mức component, nhưng component vẫn có thể tham chiếu đến object mutable. Nếu nhận `List`, array hoặc kiểu mutable khác, cần defensive copy trong compact constructor; `final` reference không làm object bên trong tự bất biến.

## `toString()` hỗ trợ debug, không phải nơi chứa bí mật

Một `toString()` dễ đọc giúp log và debugger hữu ích hơn. Tránh đưa password, token hoặc dữ liệu nhạy cảm vào chuỗi này vì nó có thể bị ghi log ngoài ý muốn.

Tóm lại: dùng `==` cho câu hỏi identity, `equals()` cho equality theo giá trị, và giữ contract `equals`/`hashCode` đồng bộ. Với value object đơn giản, record thường là lựa chọn gọn và an toàn.
