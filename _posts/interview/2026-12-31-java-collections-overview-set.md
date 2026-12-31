---
layout: post
title: "[Java] Collections: chọn List, Set, Queue và Map"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Nắm hierarchy của Collections, chọn cấu trúc theo yêu cầu và dùng Set để xử lý dữ liệu duy nhất."
---

Java Collections Framework cung cấp các cấu trúc dữ liệu với những lời hứa khác nhau. Chọn đúng interface giúp code thể hiện ý định thay vì phải tự xử lý thứ tự, phần tử trùng hay cách tra cứu.

## Hai nhánh chính: Collection và Map

`Iterable` cho phép duyệt bằng enhanced `for`. `Collection` là nhóm chứa các phần tử; `List`, `Set` và `Queue` là những nhánh quen thuộc. `Map` lưu cặp key-value và là một nhánh riêng, không kế thừa `Collection`:

```text
Iterable
└── Collection
    ├── List
    ├── Set
    └── Queue / Deque

Map (key → value, nhánh riêng)
```

Chọn theo ý nghĩa dữ liệu:

| Nhu cầu | Interface thường dùng | Implementation hay gặp |
| --- | --- | --- |
| Có thứ tự, cho phép trùng, truy cập theo vị trí | `List` | `ArrayList` |
| Phần tử duy nhất | `Set` | `HashSet`, `LinkedHashSet`, `TreeSet` |
| Xử lý phần tử theo lượt | `Queue` / `Deque` | `ArrayDeque`, `PriorityQueue` |
| Tra cứu theo key | `Map` | `HashMap`, `LinkedHashMap`, `TreeMap` |

Khai báo biến và tham số bằng interface khi có thể:

```java
List<String> names = new ArrayList<>();
Set<String> visited = new HashSet<>();
Map<String, Integer> counts = new HashMap<>();
```

Nhờ vậy, implementation có thể đổi mà không cần sửa phần lớn code sử dụng.

## Set giữ lời hứa không trùng

`Set.add` trả `true` nếu phần tử được thêm, `false` nếu Set đã có phần tử tương đương. Đây là cách gọn để vừa thêm vừa phát hiện trùng:

```java
Set<String> readArticles = new HashSet<>();

if (!readArticles.add("java-collections")) {
    System.out.println("Bài viết đã được đọc");
}

Set<String> uniqueEmails =
        new HashSet<>(List.of("a@example.com", "b@example.com", "a@example.com"));
```

`HashSet` xác định trùng dựa trên `equals()` và `hashCode()`. Nếu phần tử là class tự viết, cần cài hai method đúng contract; nếu không, hai object mang cùng dữ liệu có thể vẫn được xem là khác nhau. Phần tử tham gia `equals`/`hashCode` cũng không nên bị thay đổi sau khi thêm vào Set.

## Ba implementation Set phổ biến

- **`HashSet`**: lựa chọn mặc định khi cần kiểm tra tồn tại hoặc khử trùng; thứ tự duyệt không được đảm bảo.
- **`LinkedHashSet`**: giữ thứ tự chèn, tiện khi kết quả cần ổn định.
- **`TreeSet`**: giữ phần tử theo thứ tự so sánh, thường có thao tác O(log n), đồng thời hỗ trợ lấy phần tử đầu/cuối và truy vấn theo khoảng.

`TreeSet` cần phần tử có `Comparable` hoặc nhận `Comparator`. Nó xem hai phần tử là cùng vị trí khi phép so sánh trả về 0, nên comparator cũng ảnh hưởng phần tử nào được giữ:

```java
record Employee(String name, int salary) {}

Set<Employee> bySalary =
        new TreeSet<>(Comparator.comparingInt(Employee::salary));

bySalary.add(new Employee("An", 1_000));
bySalary.add(new Employee("Bình", 1_000)); // compare bằng 0; phần tử này không được thêm
```

Nếu cần giữ cả hai nhân viên có cùng lương, hãy thêm tiêu chí phụ như tên vào comparator.

## Phép toán tập hợp

`addAll`, `retainAll` và `removeAll` lần lượt biểu diễn hợp, giao và hiệu. Các method này sửa Set nhận lời gọi, vì vậy hãy tạo bản sao nếu cần giữ nguyên dữ liệu gốc:

```java
Set<String> java = new HashSet<>(List.of("An", "Bình", "Chi"));
Set<String> spring = new HashSet<>(List.of("Bình", "Chi", "Dũng"));

Set<String> union = new HashSet<>(java);
union.addAll(spring); // An, Bình, Chi, Dũng

Set<String> intersection = new HashSet<>(java);
intersection.retainAll(spring); // Bình, Chi

Set<String> difference = new HashSet<>(java);
difference.removeAll(spring); // An
```

Với enum, `EnumSet` là lựa chọn chuyên biệt gọn và hiệu quả:

```java
enum Status { NEW, PROCESSING, DONE }

Set<Status> active = EnumSet.of(Status.NEW, Status.PROCESSING);
```

## Tạo và chuyển đổi collection

`List.of`, `Set.of`, `Map.of` tạo collection không sửa được. Nếu cần bản mutable, tạo implementation mới; `Arrays.asList` chỉ tạo list kích thước cố định gắn với array:

```java
List<Integer> fixedSize = Arrays.asList(1, 2, 3);
fixedSize.set(0, 9); // được
// fixedSize.add(4); // UnsupportedOperationException

List<Integer> mutable = new ArrayList<>(fixedSize);
mutable.add(4);
```

`Collections` có các helper như `sort`, `min`, `max`, `shuffle` và `frequency`. Chúng tiện cho thao tác trên collection có sẵn; riêng `Collections.emptyList()` trả một list rỗng không sửa được, hữu ích hơn trả `null` khi kết quả hợp lệ là “không có phần tử”.

## Một vài quy tắc hiệu năng và an toàn

- `HashSet.contains` trung bình O(1); `List.contains` O(n). Nếu chỉ cần kiểm tra thành viên lặp lại nhiều lần, Set thường phù hợp hơn.
- Tránh vòng lặp O(n) lồng với `List.contains` O(n), vì tổng chi phí có thể thành O(n²).
- `Set.of(...)` tạo Set không sửa được và từ chối phần tử trùng lẫn `null`.
- Dùng `Set.copyOf(...)` khi cần snapshot không sửa được từ một collection khác.
- Không dựa vào thứ tự của `HashSet` trong logic hoặc test.

Tóm lại, chọn collection theo lời hứa cần có: thứ tự và vị trí với `List`, tính duy nhất với `Set`, xử lý theo lượt với `Queue`/`Deque`, hoặc tra cứu key với `Map`.
