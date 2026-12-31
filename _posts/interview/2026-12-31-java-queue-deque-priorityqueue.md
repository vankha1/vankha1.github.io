---
layout: post
title: "[Java] Queue, Deque và PriorityQueue"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Chọn FIFO, stack hay hàng đợi ưu tiên trong Java; áp dụng vào undo, top-K và BFS."
---

`Queue` mô tả một hàng đợi: phần tử được thêm vào và lấy ra theo một quy tắc. `Deque` mở rộng ý tưởng đó để thao tác ở cả hai đầu. `PriorityQueue` chọn phần tử theo thứ tự ưu tiên thay vì thứ tự đến.

## Queue: dùng bộ offer, poll, peek

Các method `add`, `remove`, `element` có thể ném exception khi không thể thao tác. Với hàng đợi thông thường, `offer`, `poll`, `peek` thường tiện hơn: chúng báo thất bại bằng giá trị trả về (`false` hoặc `null`).

```java
Queue<String> queue = new ArrayDeque<>();
queue.offer("An");
queue.offer("Bình");

String first = queue.peek(); // xem "An", không lấy ra
String removed = queue.poll(); // lấy "An"
```

`ArrayDeque` không cho phép `null`, phù hợp vì `poll()` và `peek()` dùng `null` để biểu thị hàng rỗng.

## Deque làm queue và stack

`Deque` cho phép thêm/lấy ở đầu và cuối. Dùng `offerLast` cùng `pollFirst` để có FIFO; dùng `push` và `pop` ở cùng một đầu để có LIFO.

```java
Deque<String> undo = new ArrayDeque<>();
undo.push("gõ chữ A");
undo.push("xóa dòng");

String latestAction = undo.pop(); // "xóa dòng"
```

Với stack mới, `ArrayDeque` thường được ưu tiên hơn class cũ `Stack`. `LinkedList` cũng triển khai `Deque`, nhưng không mặc định nhanh hơn: mỗi node có overhead bộ nhớ và các node không liền nhau.

## PriorityQueue: heap chứ không phải danh sách đã sắp

`PriorityQueue` dùng heap. `peek()` lấy phần tử ở đỉnh theo comparator; khi gọi `poll()` nhiều lần, các phần tử lần lượt được lấy theo thứ tự ưu tiên. Nhưng duyệt hoặc in trực tiếp queue **không đảm bảo** thứ tự đã sắp.

```java
PriorityQueue<Integer> smallestFirst = new PriorityQueue<>();
smallestFirst.offer(8);
smallestFirst.offer(3);
smallestFirst.offer(5);

while (!smallestFirst.isEmpty()) {
    System.out.println(smallestFirst.poll()); // 3, 5, 8
}
```

`offer` và `poll` thường là O(log n), còn `peek` là O(1).

### Tìm k giá trị lớn nhất

Giữ một min-heap có tối đa `k` phần tử. Đỉnh heap là phần tử nhỏ nhất trong nhóm hiện tại; nếu gặp giá trị lớn hơn, thay đỉnh bằng giá trị mới.

```java
static List<Integer> topK(int[] values, int k) {
    PriorityQueue<Integer> smallest = new PriorityQueue<>();

    for (int value : values) {
        if (smallest.size() < k) {
            smallest.offer(value);
        } else if (value > smallest.peek()) {
            smallest.poll();
            smallest.offer(value);
        }
    }

    return new ArrayList<>(smallest); // đủ k phần tử, chưa sắp thứ tự
}
```

Độ phức tạp là O(n log k), hữu ích khi `k` nhỏ hơn nhiều so với toàn bộ dữ liệu.

## Cấu trúc dữ liệu quyết định BFS hay DFS

BFS dùng queue để đi theo từng lớp và tìm số cạnh ít nhất trong đồ thị không trọng số. DFS dùng stack để đi sâu trước.

```java
static int bfs(Map<Integer, List<Integer>> graph, int start, int target) {
    Queue<Integer> queue = new ArrayDeque<>();
    Map<Integer, Integer> distance = new HashMap<>();
    queue.offer(start);
    distance.put(start, 0);

    while (!queue.isEmpty()) {
        int current = queue.poll();
        if (current == target) return distance.get(current);

        for (int next : graph.getOrDefault(current, List.of())) {
            if (!distance.containsKey(next)) {
                distance.put(next, distance.get(current) + 1);
                queue.offer(next);
            }
        }
    }
    return -1;
}
```

Tóm lại: FIFO thì `Queue`, hai đầu hoặc stack thì `Deque`, còn lấy theo độ ưu tiên thì `PriorityQueue`. Chọn theo lời hứa cần dùng, không chỉ theo tên class.
