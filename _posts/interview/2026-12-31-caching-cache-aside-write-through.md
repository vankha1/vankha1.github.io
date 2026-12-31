---
layout: interview-post
title: "Caching Interview Notes: Cache-Aside & Write-Through"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "A practical comparison of local and distributed caches, cache-aside, and write-through strategies."
---

In-memory vs Distributed cache, Cache-aside và Write-through

## 1. In-memory cache vs Distributed cache

In-memory (local) cache: nằm trong heap/process của ứng dụng (Caffeine, Guava, ConcurrentHashMap, Spring ConcurrentMapCache).

Distributed cache: nằm ở cluster riêng, nhiều instance dùng chung qua network (Redis, Memcached, Hazelcast).

| Tiêu chí | In-memory (local) | Distributed |
| --- | --- | --- |
| Latency | Rất thấp (ns–µs), không qua network | Cao hơn (~0.5–2ms), có network + serialize |
| Consistency | Mỗi instance một bản riêng, dễ lệch nhau | Một nguồn chung, nhất quán hơn |
| Dung lượng | Giới hạn bởi heap của app, ảnh hưởng GC | Scale ngang, dung lượng lớn |
| Mất dữ liệu | Mất khi restart app | Sống độc lập với app (có thể persist/replicate) |
| Độ phức tạp | Đơn giản, không cần hạ tầng thêm | Cần vận hành cluster, xử lý network failure, serialization |
| Scale | Mỗi instance tốn RAM riêng, trùng lặp data | Chia sẻ, không trùng lặp |

### Khi nào dùng

- Local: data nhỏ, ít thay đổi, đọc rất nhiều (config, reference data, feature flags), chấp nhận stale ngắn hạn.

- Distributed: nhiều instance cần thấy cùng dữ liệu (session, rate limiting, giá/tồn kho), dataset lớn, cần invalidate đồng bộ.

### Multi-level cache (kết hợp)

L1 là local (Caffeine) với TTL ngắn, L2 là Redis. Đọc L1 trước, miss thì sang L2, miss nữa mới xuống DB. Cách này giảm tải cho Redis và giữ latency thấp, nhưng phải xử lý invalidation (ví dụ Redis pub/sub để báo các instance xoá L1).

Phỏng vấn: Local cache nhanh nhất nhưng mỗi instance giữ một bản riêng nên dễ inconsistent và mất khi restart. Distributed cache chậm hơn một chút do network nhưng dùng chung, nhất quán và scale được. Trong thực tế mình thường dùng cả hai: Caffeine làm L1, Redis làm L2.

## 2. Nguyên tắc chung

- Cache là bản sao, DB mới là nguồn sự thật.

- Luôn có TTL để lỡ lệch thì tự hết hạn.

- Khi data đổi, mặc định chọn xoá cache thay vì set (an toàn hơn).

- Không có strategy "tốt nhất", chọn theo đánh đổi: tươi vs nhanh vs an toàn.

Mỗi strategy trả lời một câu hỏi: "ai chịu trách nhiệm đưa data từ DB vào cache, và vào lúc nào?"

## 3. Strategy 1: Cache-aside

App tự quản lý cache, cache và DB không biết nhau. Đây là strategy mặc định.

### Flow

Đọc:

- App hỏi cache.

- Có (hit) → trả về.

- Không có (miss) → đọc DB → set cache (kèm TTL) → trả về.

Ghi:

- Update DB.

- Xoá cache (lần đọc sau sẽ tự nạp lại).

### Vì sao sync lúc đọc, không phải lúc ghi?

Cache-aside chỉ cache những gì thực sự có người đọc. Nếu mỗi lần ghi đều đẩy vào cache, sẽ tốn RAM cho nhiều data không ai đọc lại. Đánh đổi: lần đọc đầu tiên (hoặc ngay sau khi bị xoá) chậm vì phải xuống DB.

### Vì sao khi ghi thì xoá cache, không set cache?

Ví dụ với set: hai request update cùng một record gần như đồng thời.

| Thời điểm | Request A (giá = 100) | Request B (giá = 200) |
| --- | --- | --- |
| 1 | Ghi DB = 100 |  |
| 2 |  | Ghi DB = 200 |
| 3 |  | Set cache = 200 |
| 4 | Set cache = 100 |  |

Kết quả: DB = 200 nhưng cache = 100, sai đến khi hết TTL. Với xoá, dù thứ tự nào cả hai đều chỉ xoá key; lần đọc sau miss, đọc DB thấy 200 và set cache = 200. Đúng.

Lý do gốc: xoá là thao tác không mang giá trị, nên không thể ghi sai giá trị vào cache. Tệ nhất chỉ là một lần miss. Ngoài ra giá trị cache nhiều khi là kết quả tổng hợp từ nhiều bảng, để lần đọc sau tự tính lại thì đơn giản hơn.

### Vì sao update DB trước, rồi mới xoá cache?

Thử đảo ngược (xoá cache trước, update DB sau):

| Thời điểm | Writer | Reader |
| --- | --- | --- |
| 1 | Xoá cache |  |
| 2 |  | Đọc cache → miss |
| 3 |  | Đọc DB → thấy giá trị cũ (writer chưa update) |
| 4 | Update DB = giá trị mới |  |
| 5 |  | Set cache = giá trị cũ |

Kết quả: cache giữ giá trị cũ đến khi hết TTL, và vì writer đã xoá xong rồi nên không ai xoá lại. Cửa sổ lỗi bằng thời gian update DB, thường không ngắn.

### Vì sao vẫn còn race hiếm, và vì sao nó hiếm?

Ngay cả thứ tự đúng vẫn có một kịch bản:

- Reader đọc cache → miss.

- Reader đọc DB → thấy giá trị cũ.

- Writer update DB → xoá cache.

- Reader set cache = giá trị cũ.

Reader phải bị chậm đúng khoảng giữa bước 2 và 4 trong khi writer chạy xong cả update lẫn xoá. Đọc DB thường nhanh hơn ghi DB nên điều kiện này rất khó thoả. Ta chấp nhận nó và dùng TTL làm lưới an toàn (có thể thêm "delayed double delete": xoá lần nữa sau vài trăm ms).

### Vì sao luôn phải có TTL?

Cache-aside không đảm bảo tuyệt đối nhất quán (race ở trên, hoặc bước xoá cache bị lỗi mạng). TTL giới hạn thiệt hại: dù sai, data cũ chỉ tồn tại tối đa bằng TTL. Không có TTL thì một lần sai có thể sai vĩnh viễn.

### Vì sao là strategy mặc định?

- Cache chết thì app vẫn chạy (chỉ chậm hơn, đọc thẳng DB).

- Đơn giản, dễ hiểu, dễ debug.

- Chỉ cache data được đọc thật.

- Chấp nhận stale ngắn hạn, hợp với đa số ứng dụng.

Không hợp khi cần data luôn đúng tuyệt đối ngay sau khi ghi (ví dụ số dư tài khoản): lúc đó nên cân nhắc không cache hoặc dùng strategy khác.

Phỏng vấn: Mình dùng cache-aside: đọc miss thì load DB rồi set cache kèm TTL, ghi thì update DB rồi xoá cache. Mình ưu tiên xoá hơn set vì set dễ gây race làm cache giữ dữ liệu cũ.

## 4. Strategy 2: Write-through

Mọi lần ghi đều đi qua cache, và thao tác ghi chỉ hoàn tất khi cả cache lẫn DB đã được ghi (đồng bộ). Khác cache-aside ở chỗ cache nằm trên đường ghi: app coi cache layer như cửa ngõ để ghi, layer này lo việc ghi xuống DB.

### Flow

- Ghi: app gọi cache layer → DB và cache đều được ghi → xong cả hai mới trả về.

- Đọc: đọc từ cache (thường luôn có sẵn).

### Vì sao sync lúc ghi?

Mục tiêu là cache luôn mới ngay sau khi ghi. Ghi vào cache ngay lúc ghi DB thì lần đọc tiếp theo chắc chắn thấy giá trị mới và không bao giờ miss với data vừa ghi. Đánh đổi: cache chứa cả data ít ai đọc, tốn RAM hơn.

### Vì sao set cache được, trong khi cache-aside bảo set dễ sai?

Vì ghi cache và ghi DB được gộp thành một thao tác tuần tự, đi qua một cửa duy nhất. Cache layer xử lý ghi theo thứ tự (thường khoá theo key) nên không có chuyện hai writer chen nhau như bảng race ở cache-aside. Nếu tự set cache từ nhiều chỗ trong app mà không có lớp điều phối thì race vẫn xảy ra: write-through an toàn nhờ cấu trúc, không phải nhờ thao tác set.

### Vì sao ghi cả hai đồng bộ, xong mới trả về?

Để cache và DB không lệch nhau. Nếu trả về sau khi ghi cache mà DB chưa ghi xong, đó là write-behind (rủi ro mất data). Điểm cốt lõi của write-through là chỉ trả về thành công sau khi cả hai nơi đã ghi xong.

### Thứ tự ghi bên trong: DB trước hay cache trước?

Ở mức app nhìn thấy, cache là cửa vào (app gọi cache layer). Còn thứ tự thực thi bên trong thì có hai biến thể:

| Biến thể | Thứ tự | Bước đầu lỗi | Bước sau lỗi |
| --- | --- | --- | --- |
| A. DB trước | DB → cache → trả về | DB lỗi: dừng, cache sạch | DB ok, cache lỗi: cache cũ (stale) |
| B. Cache trước | Cache → DB → trả về | Cache lỗi: dừng, hai bên vẫn khớp | Cache ok, DB lỗi: cache sai (phantom), phải rollback |

### Vì sao biến thể B (cache trước) rủi ro hơn?

- Cache không có transaction. "Rollback" thực chất là một lần ghi/xoá nữa, và lần đó cũng có thể lỗi (Redis timeout, mạng đứt).

- Reader thấy giá trị ma. Giữa lúc cache đã ghi và DB lỗi, reader có thể đã đọc giá trị chưa từng tồn tại trong DB. Rollback sau đó không thu hồi được.

- Rollback cũng lỗi thì cache giữ giá trị sai đến hết TTL và không ai biết.

Stale vs phantom: biến thể A sai kiểu stale (cũ nhưng từng đúng, TTL tự sửa). Biến thể B sai kiểu phantom (chưa từng đúng, nguy hiểm hơn nhiều). DB commit thì giá trị đó mới "có thật", nên chỉ đưa vào cache thứ đã có thật.

### Nếu DB ghi xong mà ghi cache lỗi (biến thể A)?

Không rollback DB đơn giản được vì transaction DB đã commit, và cache với DB là hai hệ thống riêng, không có transaction chung (2PC quá nặng cho cache). Cách xử lý thực tế:

| Cách | Ý tưởng |
| --- | --- |
| Xoá cache khi ghi cache lỗi | Thay vì cố set, invalidate key. Lần đọc sau miss rồi nạp lại từ DB (về bản chất giống cache-aside). |
| Retry | Thử ghi cache lại vài lần. |
| Chấp nhận lệch, dựa vào TTL | Cache cũ tồn tại tối đa bằng TTL rồi tự hết hạn. |
| Trả lỗi cho caller | DB đã ghi rồi nên caller retry sẽ ghi DB lần nữa: thao tác ghi phải idempotent. |

Biến thể B vẫn chấp nhận được khi cache provider có sẵn write-through (tự lo rollback và khoá key), hoặc data không nhạy cảm. Khi tự code, chọn A.

### Vì sao ghi chậm hơn cache-aside?

Mỗi lần ghi phải đợi hai nơi xong (DB + cache), trong khi cache-aside chỉ đợi DB rồi xoá cache (rất nhẹ). Đây là cái giá đổi lấy tính nhất quán.

### Vì sao vẫn cần TTL?

- Có data được ghi nhưng không bao giờ được đọc: TTL giúp dọn bớt, tránh phình RAM.

- Nếu ai đó sửa DB trực tiếp (script, service khác) mà không đi qua cache, cache sẽ lệch: TTL là lưới an toàn.

### Vì sao write-through không phải mặc định?

- Ghi chậm hơn.

- Tốn RAM cho data không ai đọc.

- Cần lớp điều phối ghi (cache provider hỗ trợ hoặc tự viết wrapper), phức tạp hơn.

- Chỉ đúng khi mọi lần ghi đều đi qua cache; có nguồn khác ghi thẳng DB thì cache lệch.

- Cache chết thì ghi bị ảnh hưởng vì cache nằm trên đường ghi.

### Khi nào chọn write-through?

- Data đọc ngay sau khi ghi và miss rất tốn kém.

- Cần cache luôn mới, chấp nhận ghi chậm hơn.

- Tỉ lệ đọc/ghi cao, data ghi ra hầu hết sẽ được đọc lại.

Phỏng vấn: Write-through là ghi vào cache và DB đồng bộ trong cùng một thao tác, nên cache luôn nhất quán với DB và đọc không bao giờ miss. Đổi lại ghi chậm hơn và tốn RAM cho data ít đọc, nên mình mặc định dùng cache-aside và chỉ dùng write-through khi cần đọc ngay sau khi ghi. Về thứ tự, mình ghi DB trước vì DB là nguồn sự thật: DB lỗi thì cache không bị bẩn.

## 5. So sánh Cache-aside và Write-through

| Tiêu chí | Cache-aside | Write-through |
| --- | --- | --- |
| Khi ghi | Update DB, xoá cache | Ghi DB + set cache (đồng bộ) |
| Sau khi ghi, đọc lại | Miss, phải xuống DB | Hit ngay |
| Tốc độ ghi | Nhanh hơn | Chậm hơn |
| Cache chứa | Chỉ data được đọc | Cả data ít đọc |
| Race condition | Hiếm, TTL cứu | Ít, nhờ ghi đi qua một cửa |
| Ai chịu trách nhiệm | App | Cache layer / wrapper |
| Cache chết thì sao | App vẫn chạy bằng DB | Ghi bị ảnh hưởng |
| Lỗi xấu nhất | Stale ngắn hạn | Stale (nếu DB trước) hoặc phantom (nếu cache trước) |

### Chọn nhanh

| Tình huống | Chọn |
| --- | --- |
| Đa số ứng dụng CRUD | Cache-aside |
| Cần cache luôn mới, đọc ngay sau ghi | Write-through |
| Data cần đúng tuyệt đối sau khi ghi (số dư) | Cân nhắc không cache |
| Nhiều instance dùng L1 local | Cache-aside + invalidate qua Redis pub/sub |
