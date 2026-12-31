---
layout: post
title: "[Java] HashMap: hash, collision và key bất biến"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Đi theo đường đi của một key trong HashMap và hiểu vì sao equals, hashCode cùng tính bất biến quyết định kết quả tra cứu."
---

`HashMap` thường cho thao tác `get` và `put` O(1) trung bình. Để hiểu giới hạn của giả định đó, hãy nhìn cách map tìm bucket và so sánh key.

## Từ key đến bucket

Khi gọi `put(key, value)` hoặc `get(key)`, `HashMap` dùng `hashCode()` để xác định bucket, sau đó dùng `equals()` để tìm đúng key trong bucket đó. Nhiều key có thể rơi vào cùng bucket; đó là collision và được xử lý bình thường.

```java
Map<String, Integer> counts = new HashMap<>();
counts.put("java", 1);
counts.put("stream", 2);

int javaCount = counts.get("java");
```

Trong triển khai OpenJDK hiện đại, hash được trộn thêm các bit cao trước khi tính index. Bảng thường có capacity là lũy thừa của hai để tính vị trí bằng phép bitmask. Đây là chi tiết triển khai, không nên dựa vào nó như một API contract.

Khi collision nhiều, một bucket có thể chuyển từ danh sách liên kết sang cây nếu các điều kiện nội bộ của JDK được đáp ứng. Tuy nhiên, `HashMap` không thể sửa một `hashCode()` được thiết kế quá kém trong mọi trường hợp.

## Hợp đồng `equals` và `hashCode`

Nếu hai object được xem là bằng nhau theo `equals`, chúng bắt buộc phải có cùng `hashCode`. Chiều ngược lại không bắt buộc: hai object khác nhau vẫn có thể collision.

```java
record UserKey(String username) {}

Map<UserKey, String> users = new HashMap<>();
users.put(new UserKey("an"), "An");

String name = users.get(new UserKey("an")); // "An"
```

`record` tự sinh `equals` và `hashCode` dựa trên các thành phần của record, nên thường phù hợp làm key dạng value. Với class tự viết, hãy override cả hai method dựa trên cùng tập field.

## Vì sao key không nên đổi sau khi được thêm?

`HashMap` lưu key ở bucket ứng với hash tại thời điểm thêm. Nếu field tham gia `hashCode()` bị thay đổi sau đó, map sẽ tìm key ở bucket mới trong khi entry vẫn nằm ở bucket cũ.

```java
List<String> key = new ArrayList<>(List.of("a"));
Map<List<String>, String> map = new HashMap<>();

map.put(key, "value");
key.add("b");                  // hashCode của key thay đổi

String result = map.get(key); // có thể là null
```

Hãy dùng key bất biến như `String`, wrapper, record chỉ chứa giá trị bất biến, hoặc class được thiết kế bất biến. Nếu key gồm collection, hãy tạo defensive copy và không để lộ bản mutable.

## Resize và load factor

Khi số entry vượt ngưỡng được xác định từ capacity và load factor, map resize và phân bố lại entry. Resize tốn O(n), nên nếu biết trước số lượng mapping lớn, có thể cấp capacity phù hợp thay vì để map resize nhiều lần.

Từ Java 19 có `HashMap.newHashMap(expectedMappings)`, biểu đạt trực tiếp số mapping dự kiến:

```java
Map<String, Integer> counts = HashMap.newHashMap(10_000);
```

Không nên tùy tiện tăng load factor để “tiết kiệm bộ nhớ”: nhiều collision hơn có thể làm tra cứu chậm hơn.

## Các method hữu ích và giới hạn thread-safety

```java
Map<String, Integer> counts = new HashMap<>();

counts.merge("java", 1, Integer::sum);
counts.computeIfAbsent("spring", key -> key.length());
int missing = counts.getOrDefault("missing", 0);
```

`HashMap` không thread-safe khi nhiều luồng cùng sửa. Với truy cập đồng thời, chọn `ConcurrentHashMap` hoặc cơ chế đồng bộ phù hợp với workload. `Collections.synchronizedMap` cũng có thể dùng, nhưng cần hiểu cả cách đồng bộ khi duyệt.

Một nguyên tắc thực dụng: key ổn định, hợp đồng `equals`/`hashCode` đúng, và đo workload thật trước khi tối ưu capacity.
