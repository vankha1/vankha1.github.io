---
layout: post
title: "[Java] Comparable và Comparator: sắp xếp đúng"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn thứ tự tự nhiên hay Comparator, tránh tràn số khi so sánh và hiểu vì sao TreeSet có thể xem hai object là trùng."
---

Java có hai cách chính để xác định thứ tự cho object:

- `Comparable<T>` đặt thứ tự tự nhiên bên trong class.
- `Comparator<T>` định nghĩa thứ tự từ bên ngoài, có thể tạo nhiều cách sắp xếp khác nhau.

## Comparable cho một thứ tự tự nhiên

Chỉ nên dùng `Comparable` khi class có một thứ tự mặc định thực sự hợp lý, chẳng hạn số tăng dần hoặc ngày theo thời gian.

```java
record Employee(String name, int age) implements Comparable<Employee> {
    @Override
    public int compareTo(Employee other) {
        return Integer.compare(age, other.age);
    }
}
```

Hợp đồng của `compareTo` quan tâm đến dấu: âm nghĩa là đứng trước, 0 là cùng thứ tự, dương là đứng sau.

## Comparator cho nhiều cách sắp xếp

Với entity như nhân viên, có thể cần sắp theo tuổi, tên hoặc mức lương tùy màn hình. `Comparator` giữ quy tắc bên ngoài class:

```java
Comparator<Employee> byAgeThenName =
        Comparator.comparingInt(Employee::age)
                .thenComparing(Employee::name);

employees.sort(byAgeThenName);
```

Để sắp theo số, tránh tự trừ hai giá trị:

```java
// Không nên: phép trừ có thể overflow.
// return this.age - other.age;

return Integer.compare(this.age, other.age);
```

Khi cần sắp giảm dần, `reversed()` đảo toàn bộ comparator mà nó được gọi trên. Nếu chỉ muốn đảo tiêu chí đầu, hãy đảo riêng tiêu chí đó rồi nối tiêu chí phụ:

```java
Comparator<Employee> byAgeDescendingThenName =
        Comparator.comparingInt(Employee::age)
                .reversed()
                .thenComparing(Employee::name);
```

## Comparator quyết định tính “trùng” trong TreeSet

`TreeSet` dùng comparator để đặt phần tử và xem `compare(a, b) == 0` là cùng một vị trí. Vì vậy, comparator không phân biệt hai object có thể khiến một object không được thêm, dù `equals` trả `false`.

```java
record Employee(String name, int age) {}

Set<Employee> byAge = new TreeSet<>(Comparator.comparingInt(Employee::age));
byAge.add(new Employee("An", 30));
byAge.add(new Employee("Bình", 30));

System.out.println(byAge.size()); // 1: comparator xem hai nhân viên là cùng thứ tự
```

Nếu muốn giữ cả hai, thêm tie-breaker:

```java
Set<Employee> byAgeThenName = new TreeSet<>(
        Comparator.comparingInt(Employee::age)
                .thenComparing(Employee::name));
```

Lý tưởng nhất là `compareTo` nhất quán với `equals`, nhưng đây không phải yêu cầu bắt buộc của interface. Với `TreeSet`/`TreeMap`, hãy đặc biệt chú ý ý nghĩa của kết quả bằng 0.

## Null và bản sao đã sắp xếp

Nếu collection có thể chứa null, quy định vị trí của null một cách tường minh:

```java
Comparator<String> nullsLast =
        Comparator.nullsLast(Comparator.naturalOrder());
```

`list.sort(comparator)` sắp xếp list hiện tại; nếu cần kết quả mới, dùng Stream:

```java
List<Employee> sorted = employees.stream()
        .sorted(byAgeThenName)
        .toList();
```

Chọn `Comparable` cho một thứ tự tự nhiên; chọn `Comparator` khi quy tắc thay đổi theo ngữ cảnh. Với collection có thứ tự như `TreeSet`, comparator không chỉ ảnh hưởng cách hiển thị mà còn ảnh hưởng việc phần tử nào được giữ lại.
