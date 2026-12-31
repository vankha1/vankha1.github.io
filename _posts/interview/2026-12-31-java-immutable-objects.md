---
layout: post
title: "[Java] Immutable: thiết kế object bất biến"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Thiết kế object không đổi trạng thái, dùng defensive copy đúng cách và phân biệt immutable với unmodifiable."
---

Object mutable có thể bị sửa từ bất kỳ nơi nào đang giữ reference đến nó. Khi cùng một object được chia sẻ qua nhiều class, nơi gây ra thay đổi và nơi phát hiện dữ liệu sai có thể rất xa nhau. Object immutable chốt trạng thái lúc tạo, giúp việc đọc và suy luận về vòng đời đơn giản hơn.

`String`, các kiểu trong `java.time` và `BigDecimal` là những ví dụ quen thuộc. Các method “thay đổi” của chúng trả về kết quả mới:

```java
LocalDate original = LocalDate.of(2026, 12, 31);
LocalDate nextWeek = original.plusDays(7);

System.out.println(original); // 2026-12-31
System.out.println(nextWeek); // 2027-01-07
```

Nếu bỏ qua giá trị trả về như `original.plusDays(7);`, biến `original` không thay đổi.

## Thiết kế class immutable

Một mẫu thường dùng:

1. Class `final` để subclass không thể thêm trạng thái mutable làm hỏng invariant.
2. Field là `private final`.
3. Không cung cấp setter.
4. Kiểm tra dữ liệu trong constructor để object sai không được tạo.
5. Method biểu diễn thay đổi trả về object mới.

```java
public final class PriceRange {
    private final BigDecimal min;
    private final BigDecimal max;

    public PriceRange(BigDecimal min, BigDecimal max) {
        this.min = Objects.requireNonNull(min);
        this.max = Objects.requireNonNull(max);
        if (min.compareTo(max) > 0) {
            throw new IllegalArgumentException("min must not exceed max");
        }
    }

    public BigDecimal min() {
        return min;
    }

    public BigDecimal max() {
        return max;
    }

    public PriceRange withMax(BigDecimal newMax) {
        return new PriceRange(min, newMax);
    }
}
```

Khi kiểu chỉ mang dữ liệu, `record` thường là lựa chọn gọn. Compact constructor có thể dùng để kiểm tra invariant:

```java
record PriceRangeRecord(BigDecimal min, BigDecimal max) {
    PriceRangeRecord {
        Objects.requireNonNull(min);
        Objects.requireNonNull(max);
        if (min.compareTo(max) > 0) {
            throw new IllegalArgumentException("min must not exceed max");
        }
    }
}
```

## `final` không tự làm object bất biến

`final` khóa việc gán lại reference, không khóa object mà reference trỏ tới. Nếu constructor giữ nguyên list do caller truyền vào, caller vẫn có thể thay đổi trạng thái bên trong class. Nếu getter trả list nội bộ, caller cũng có thể sửa từ phía ngược lại.

```java
final class Order {
    private final List<String> products;

    Order(List<String> products) {
        this.products = List.copyOf(products); // copy và chặn sửa qua nguồn
    }

    List<String> products() {
        return products; // an toàn vì list này không sửa được
    }
}
```

Với array, cần clone cả khi nhận lẫn khi trả vì array không có dạng immutable:

```java
final class Scores {
    private final int[] values;

    Scores(int[] values) {
        this.values = values.clone();
    }

    int[] values() {
        return values.clone();
    }
}
```

Record cũng chỉ làm component thành field `final`; nếu component là list hoặc array mutable, vẫn cần defensive copy trong compact constructor.

## Immutable khác unmodifiable view

`Collections.unmodifiableList(source)` chặn sửa thông qua view, nhưng thay đổi trên `source` vẫn xuất hiện trong view. `List.copyOf(source)` tạo snapshot không sửa được, không còn phụ thuộc vào collection gốc:

```java
List<String> source = new ArrayList<>(List.of("a", "b"));

List<String> view = Collections.unmodifiableList(source);
List<String> snapshot = List.copyOf(source);

source.add("c");
System.out.println(view);     // [a, b, c]
System.out.println(snapshot); // [a, b]
```

Các factory `List.of`, `Set.of`, `Map.of` và `copyOf` từ chối `null`. Điều này có thể giúp phát hiện dữ liệu sai ngay tại ranh giới nhận dữ liệu.

## Vì sao nên ưu tiên immutable?

- Object không đổi trạng thái dễ chia sẻ giữa các thành phần; không có thao tác ghi bên trong object để tranh chấp.
- Dùng làm key của `HashMap`/phần tử của `HashSet` an toàn hơn vì dữ liệu tham gia `hashCode()` không đổi.
- Invariant được kiểm tra một lần lúc tạo thay vì lặp lại ở mọi nơi sử dụng.

Đổi lại, mỗi lần “cập nhật” tạo object mới. Hãy ưu tiên immutable ở ranh giới API và dữ liệu được chia sẻ; dùng object mutable cục bộ trong method khi phù hợp, rồi chỉ tối ưu sau khi đo được vấn đề thực tế.
