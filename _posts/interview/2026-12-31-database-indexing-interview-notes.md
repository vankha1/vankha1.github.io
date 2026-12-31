---
layout: interview-post
title: "Database Indexing: Interview Notes"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Interview notes on index fundamentals, B-tree, query plans, and indexing trade-offs in PostgreSQL and MySQL."
---

Tài liệu ôn phỏng vấn về index trong cơ sở dữ liệu, theo 7 bước. Ví dụ chủ yếu dùng PostgreSQL và bảng queue trong dự án; có đối chiếu với MySQL InnoDB. Các con số trong ví dụ chỉ để minh họa.

## 1. Index là gì, vì sao cần

Bảng queue có 1 triệu dòng, truy vấn dưới đây không có index thì database phải đọc lần lượt từng dòng (sequential scan, độ phức tạp O(n)).

SELECT * FROM queue WHERE queue_name = 'Support-VIP';

Index là một cấu trúc dữ liệu phụ, lưu giá trị của cột (đã sắp xếp) kèm con trỏ tới dòng thật. Giống mục lục cuối sách: tra mục lục rồi nhảy thẳng tới trang cần. Có index thì tìm trong cỡ O(log n).

### Cái giá của index

- Tốn thêm dung lượng lưu trữ.

- Ghi chậm hơn: mỗi INSERT, UPDATE, DELETE phải cập nhật index.

- Cạnh tranh bộ nhớ (buffer cache) với dữ liệu bảng; thêm công bảo trì (VACUUM, REINDEX).

### Liên hệ với dự án

PRIMARY KEY và UNIQUE (queue_name, dtmf_id) đều tự động tạo index. GSI của DynamoDB trở thành index bên PostgreSQL.

### Bảng chủ yếu đọc, ít ghi thì nên đánh bao nhiêu index?

Số lượng không quan trọng bằng việc mỗi index có phục vụ một truy vấn thật (WHERE, JOIN, ORDER BY thường dùng) hay không. Ghi ít thì chi phí ghi thấp, nên có thể đánh nhiều hơn, nhưng index không ai dùng thì chỉ tốn.

“Với bảng đọc nhiều em sẵn sàng thêm index vì chi phí ghi thấp, nhưng chỉ thêm khi có truy vấn thật cần, vì mỗi index tốn dung lượng, bộ nhớ và làm ghi chậm một chút. Em sẽ kiểm tra mức sử dụng và xóa index không dùng.”

## 2. B-tree và B+tree

### Vì sao dùng cây rộng

- Chi phí thật của truy vấn là số lần đọc page từ đĩa.

- Một node = một page (PostgreSQL 8 KB, MySQL InnoDB mặc định 16 KB). Một lần đọc page mang về cả node với hàng trăm key, rồi tìm trong bộ nhớ.

- Node rộng nên cây rất thấp: hàng triệu dòng chỉ cần khoảng 3 đến 4 tầng. Cây nhị phân (1 key mỗi node) sẽ sâu hơn rất nhiều và mỗi bước là một lần đọc đĩa.

- Node không bao giờ đầy hoàn toàn (PostgreSQL mặc định chừa 10% ở lá) để insert không gây tách page liên tục.

### Khác biệt B-tree và B+tree

|  | B-tree | B+tree |
| --- | --- | --- |
| Dữ liệu (con trỏ dòng) nằm ở | Mọi node | Chỉ ở node lá |
| Node trong | Key + dữ liệu | Chỉ key (để định hướng) |
| Node lá | Không nối với nhau | Nối với nhau theo thứ tự |

Phần lớn database quan hệ dùng biến thể B+tree (InnoDB, và btree mặc định của PostgreSQL gần giống), dù người ta thường gọi chung là “B-tree”.

### Ví dụ với 9 key (tối đa 3 key mỗi node)

B-tree (dấu * nghĩa là key đi kèm con trỏ dòng, nên dữ liệu có ở mọi node):

[ 40*   70* ]

/     |      \

[10* 20* 30*]  [50* 60*]  [80* 90*]

B+tree (node trong chỉ là biển chỉ đường, mọi key thật nằm ở lá, các lá nối với nhau):

[ 40   70 ]

/     |     \

[10 20 30] -> [40 50 60] -> [70 80 90]

| Truy vấn | B-tree | B+tree |
| --- | --- | --- |
| Tìm key 40 | Thấy ngay ở root: 1 node | Root, rồi xuống lá giữa: 2 node |
| Tìm key 60 | Root, rồi node giữa: 2 node | Root, rồi lá giữa: 2 node |
| Khoảng 25 đến 65 | Phải đi lên xuống nhiều lần (duyệt theo thứ tự): 30, lên root lấy 40, xuống lấy 50 và 60, lên root thấy 70 thì dừng | Xuống tìm điểm bắt đầu một lần, rồi đi ngang theo liên kết giữa các lá, gặp 70 thì dừng |

B-tree có thể dừng sớm nên chi phí tìm khác nhau; B+tree luôn xuống tới lá nên chi phí ổn định, và truy vấn khoảng hoặc ORDER BY rất tiện nhờ các lá nối nhau.

### Vì sao B+tree thấp hơn khi dữ liệu lớn (fan-out)

Chiều cao cây phụ thuộc fan-out (số con mỗi node). Fan-out phụ thuộc số entry nhét vừa một page. Node trong của B+tree không mang con trỏ dòng nên mỗi entry nhỏ hơn, nhét được nhiều hơn.

Giả sử page 8 KB, key 8 byte, con trỏ 8 byte, bỏ qua overhead:

|  | Entry ở node trong | Số entry mỗi page |
| --- | --- | --- |
| B+tree | key + con trỏ con = 16 B | khoảng 500 |
| B-tree | key + con trỏ dòng + con trỏ con = 24 B | khoảng 333 |

| Số tầng | B+tree (500) | B-tree (333) |
| --- | --- | --- |
| 2 | 250.000 dòng | 110.000 dòng |
| 3 | 125 triệu | 37 triệu |
| 4 | 62,5 tỷ | 12 tỷ |

Với 100 triệu dòng: B+tree cần 3 tầng, B-tree cần 4 tầng. Thêm một tầng là thêm một lần đọc page mỗi lần tra.

Lưu ý trung thực: các tầng trên cùng thường đã nằm trong cache, nên lợi ích thực tế nhỏ hơn con số lý thuyết. Lợi thế lớn hơn trong thực tế là lá nối nhau cho truy vấn khoảng và chi phí tra ổn định.

Key dài thì sao: key gấp đôi kích thước thì mỗi page chứa ít entry hơn khoảng một nửa, fan-out giảm, cây có thể sâu thêm một tầng. Vì vậy không nên dùng key quá dài (chuỗi dài) cho index.

### Index trên cột ngày

Range query (WHERE date >= x AND date < y): xuống cây một lần tới khóa đầu tiên, rồi đi dọc các lá cho tới khi vượt y thì dừng, không quét cả bảng. ORDER BY: dữ liệu trong index đã có thứ tự nên không cần sort (index tăng dần vẫn dùng được cho DESC bằng cách đi ngược). Lợi nhất khi có LIMIT.

CREATE INDEX idx_queue_created_at ON queue (created_at);

SELECT * FROM queue

WHERE created_at >= '2026-01-01' AND created_at < '2026-03-01'

ORDER BY created_at DESC LIMIT 20;

- Khoảng lọc quá rộng (ví dụ 95% bảng) thì planner sẽ chọn quét tuần tự, và đó là quyết định đúng.

- Đừng bọc hàm quanh cột: viết created_at >= '2026-01-01' AND created_at < '2026-01-02' thay vì DATE(created_at) = '2026-01-01'.

- Thường lọc thêm điều kiện khác nên cần composite index (mục 4).

## 3. Clustered, non-clustered và covering index

Bảng ví dụ (id không theo thứ tự tên):

| id | queue_name | queue_type |
| --- | --- | --- |
| 1 | Sales | main |
| 2 | Support | main |
| 3 | VIP | callback |
| 4 | Billing | main |
| 5 | Collections | callback |

### Clustered index

Bảng chính là cây B+tree theo primary key; lá chứa cả dòng dữ liệu. Không có “hai bản”: không còn một bảng thật nào khác để trỏ tới. Mỗi bảng chỉ có một clustered index.

[ 3 ]                    <- node trong: key định hướng

/     \

Lá 1 (1 page)      Lá 2 (1 page)

1|Sales|main   ->  3|VIP|callback

2|Support|main     4|Billing|main

5|Collections|callback

Chú ý: “1|Sales|main” là một entry (một dòng) nằm trong lá. Một node (page) chứa nhiều entry. Mũi tên nối lá với lá, không nối từng dòng.

### Non-clustered (secondary) index

Một cây B+tree riêng, lá chứa giá trị cột đánh index và con trỏ tới dòng thật. Có thể có nhiều index loại này mỗi bảng.

Index trên queue_name (InnoDB: con trỏ là primary key):

[Billing->4] -> [Collections->5] -> [Sales->1] -> [Support->2] -> [VIP->3]

### MySQL InnoDB so với PostgreSQL

|  | MySQL InnoDB | PostgreSQL |
| --- | --- | --- |
| Bảng được lưu | Là cây B+tree theo primary key (clustered) | Là một heap, không sắp xếp |
| Lá của secondary index chứa | Giá trị primary key | Vị trí vật lý (page, slot) trong heap |
| Tra qua secondary index | Tìm index lấy PK, rồi tìm lần hai trong clustered index | Tìm index, rồi nhảy thẳng tới dòng trong heap |

Trong PostgreSQL mọi index đều là non-clustered, kể cả primary key. Lệnh CLUSTER chỉ sắp xếp lại bảng một lần theo một index và không được duy trì sau các thao tác ghi tiếp theo.

### Vì sao InnoDB cần hai lần tìm

SELECT * FROM queue WHERE queue_name = 'Support';   -- 2 lần tìm

1. Tìm 'Support' trong secondary index -> được id = 2

2. Tìm id = 2 trong clustered index   -> lấy cả dòng

SELECT id FROM queue WHERE queue_name = 'Support';  -- 1 lần tìm

id đã nằm sẵn trong lá của secondary index.

- Lần tìm thứ hai là truy cập ngẫu nhiên tới page khác, nên nhiều kết quả thì chi phí tăng nhanh.

- Lá secondary lưu PK nên PK dài thì mọi secondary index đều to ra (fan-out giảm).

### Truy vấn khoảng

Clustered: id BETWEEN 2 AND 4 cho các dòng nằm cạnh nhau, đọc liền một mạch. Non-clustered: queue_name BETWEEN 'B' AND 'S' cho Billing (4), Collections (5), Sales (1); các dòng thật nằm rải rác nên mỗi kết quả là một lần nhảy riêng.

### Covering index

Index chứa đủ mọi cột truy vấn cần, nên trả kết quả ngay từ index, không quay lại bảng (PostgreSQL gọi là index-only scan).

CREATE INDEX idx_queue_name ON queue (queue_name) INCLUDE (queue_type);

SELECT queue_name, queue_type FROM queue WHERE queue_name = 'Support';

INCLUDE (PostgreSQL 11 trở lên) thêm cột vào lá nhưng không dùng nó để sắp xếp. Cái giá: index to hơn, ghi chậm hơn. Index-only scan còn phụ thuộc bảng được VACUUM đủ thường xuyên.

## 4. Composite index và leftmost prefix

Index trên nhiều cột, sắp xếp theo cột đầu, rồi trong cùng giá trị cột đầu thì sắp theo cột thứ hai, và cứ thế. Giống danh bạ sắp theo họ rồi tên.

CREATE INDEX idx_queue_bu_created ON queue (business_unit, created_at);

business_unit | created_at

Banking       | 2026-01-05

Banking       | 2026-02-10

Banking       | 2026-03-15

Lending       | 2026-01-20

Lending       | 2026-02-25

Wealth        | 2026-01-02

Các ngày chỉ liên tiếp trong phạm vi từng business_unit; nhìn toàn cột thì lộn xộn.

### Quy tắc leftmost prefix

| Truy vấn | Dùng index hiệu quả? | Vì sao |
| --- | --- | --- |
| WHERE business_unit = 'Banking' | Có | Các dòng Banking nằm liền nhau |
| WHERE business_unit = 'Banking' AND created_at > '2026-02-01' | Có, tốt nhất | Nhảy tới khối Banking, trong đó đã sắp theo ngày |
| WHERE created_at > '2026-02-01' | Không | Bỏ cột đầu, các ngày thỏa nằm rải rác ở mọi business_unit |
| WHERE business_unit = 'Banking' ORDER BY created_at | Có | Trong khối Banking đã có thứ tự, không cần sort |

(Một số database mới có kỹ thuật skip scan xử lý được dòng thứ ba trong vài trường hợp, ví dụ PostgreSQL 18, nhưng trong phỏng vấn hãy nêu quy tắc chuẩn trước.)

### Thứ tự cột

- Cột lọc bằng = đặt trước, cột lọc khoảng (>, <, BETWEEN) đặt sau. Cột khoảng làm các cột đứng sau nó mất khả năng thu hẹp.

- “Cột có độ chọn lọc cao nhất lên đầu” không phải quy tắc chung. Thứ tự đúng phụ thuộc vào các truy vấn thật.

- Index (a, b) đã phục vụ truy vấn chỉ lọc theo a, nên index riêng (a) thường thừa.

- Hai index đơn (a) và (b) khác một index ghép (a, b); truy vấn luôn lọc cả hai thường nhanh hơn với index ghép.

### Ví dụ: index (a, b, c) với WHERE a = 1 AND c > 5

a | b | c

1 | 1 | 3

1 | 1 | 8

1 | 2 | 1

1 | 2 | 9

1 | 3 | 4

2 | 1 | 7

- a = 1 thu hẹp vùng đọc: các entry a = 1 nằm liền nhau.

- c > 5 chỉ là bộ lọc: vì bỏ qua b nên trong khối a = 1 các giá trị c thỏa (8, 9) nằm rải rác (3, 8, 1, 9, 4).

- Muốn c cũng thu hẹp được: thêm điều kiện b, hoặc tạo index (a, c) nếu truy vấn này hay chạy và không lọc theo b.

### Index condition pushdown (ICP)

Phần c > 5 tuy không thu hẹp vùng đọc, nhưng vẫn được kiểm tra ngay trên entry của index trước khi quay lại bảng lấy dòng. Với 5 entry trong khối a = 1 và SELECT *:

|  | Số lần quay lại bảng |
| --- | --- |
| Không có ICP | 5 lần (id 10 đến 14), sau đó mới lọc c > 5, 3 dòng bị loại: 3 lần uổng công |
| Có ICP | 2 lần: entry c = 3, 1, 4 bị loại ngay trên index, chỉ 2 entry còn lại mới quay lại bảng |

- ICP không thu hẹp vùng đọc của index, chỉ giảm số lần quay lại bảng. MySQL EXPLAIN hiển thị Using index condition.

- Nếu truy vấn là SELECT a, b, c ... (covering index) thì không có lần quay lại bảng nào, nên ICP không còn ý nghĩa.

## 5. Khi nào index không được dùng

Hai nhóm nguyên nhân: index không dùng được vì thứ tự sắp xếp của nó không khớp điều kiện, và index dùng được nhưng planner chọn không dùng vì quét tuần tự rẻ hơn. Nguyên lý chung: index chỉ giúp khi các dòng cần tìm nằm liền nhau trong thứ tự sắp xếp của nó.

### Nhóm 1: index không dùng được

1. Bọc hàm quanh cột: WHERE LOWER(queue_name) = 'support'. Index sắp xếp theo giá trị gốc, không phải giá trị sau hàm.

Index trên queue_name:  SUPPORT, Sales, Support, support

Sau LOWER:              support, sales, support, support

-> các giá trị thỏa nằm rải rác (vị trí 1, 3, 4), không thành một đoạn liền.

Cách sửa:

- Expression index: CREATE INDEX ON queue (LOWER(queue_name)); (truy vấn phải dùng đúng biểu thức đó, hàm phải immutable).

- Lưu sẵn giá trị đã chuẩn hóa (cột phụ hoặc generated column) rồi đánh index.

- Dùng kiểu hoặc collation không phân biệt hoa thường (ví dụ citext).

- Chuẩn hóa dữ liệu lúc ghi (luôn lưu chữ thường).

2. Sai kiểu dữ liệu: trong MySQL, WHERE phone = 84901234567 với cột VARCHAR ép cột sang số cho từng dòng nên không dùng được index; viết '84901234567'. PostgreSQL chặt hơn, nhưng tham số truyền từ JDBC hoặc JPA sai kiểu vẫn có thể gây chậm.

3. LIKE với % ở đầu:

1. Airport      <- khớp '%port'

2. Billing

3. Collections

4. Sales

5. Support      <- khớp '%port'  (và cũng khớp 'Sup%')

6. Supply       <- khớp 'Sup%'

7. Transport    <- khớp '%port'

- LIKE 'Sup%' dùng được B-tree: các giá trị bắt đầu bằng “Sup” nằm liền nhau (vị trí 5 đến 6).

- LIKE '%port' không dùng được: vị trí do ký tự đầu quyết định, nên các giá trị cùng đuôi nằm rải rác (1, 5, 7).

- Với PostgreSQL và collation không phải C, LIKE 'Sup%' cần index tạo với text_pattern_ops. LIKE '%abc%' cần pg_trgm (GIN) hoặc full-text search.

4. OR giữa các cột khác nhau: WHERE a = 1 OR b = 2 cần index riêng cho cả a và b (PostgreSQL hợp bằng BitmapOr, MySQL gọi là index merge).

### Nhóm 2: dùng được nhưng planner chọn không dùng

Planner chọn plan có chi phí ước tính thấp nhất, chủ yếu là số lần đọc page. Quét tuần tự đọc các page kề nhau (rẻ), còn qua index phải nhảy ngẫu nhiên tới từng dòng (PostgreSQL mặc định tính một lần đọc ngẫu nhiên đắt gấp khoảng 4 lần, random_page_cost = 4).

| Trường hợp | Vì sao | Planner chọn |
| --- | --- | --- |
| Điều kiện chọn quá nhiều dòng (!=, NOT IN, khoảng rộng) | Bảng 1 triệu dòng, 10.000 page: lấy 95% dòng qua index là hàng trăm nghìn lần nhảy, trong khi quét tuần tự chỉ đọc 10.000 page | Đúng, không cần sửa |
| Bảng rất nhỏ | Bảng nằm gọn 1 page thì quét tuần tự tốn 1 lần đọc, qua index tốn từ 2 lần trở lên | Đúng, không cần sửa |
| Thống kê cũ | Planner ước lượng sai số dòng khớp, nên chọn plan sai | Sai, cần ANALYZE |

Trên môi trường dev ít dữ liệu có thể thấy không dùng index, lên production dữ liệu lớn thì có dùng. Khi thấy quét tuần tự trên bảng thật sự lớn, đừng kết luận ngay là thống kê cũ: hãy kiểm chứng bằng EXPLAIN ANALYZE (mục 6).

## 6. Đọc EXPLAIN và EXPLAIN ANALYZE

| Lệnh | Làm gì |
| --- | --- |
| EXPLAIN | Cho xem plan với số ước lượng, không chạy truy vấn |
| EXPLAIN ANALYZE | Chạy thật rồi cho plan kèm số liệu thực tế. Với UPDATE hoặc DELETE hãy bọc trong BEGIN ... ROLLBACK |

Không có index:

Seq Scan on queue  (cost=0.00..27100.00 rows=1 width=120)

(actual time=0.015..95.300 rows=1 loops=1)

Filter: (queue_name = 'Support'::text)

Rows Removed by Filter: 999999

Execution Time: 95.320 ms

Có index trên queue_name:

Index Scan using idx_queue_name on queue

(cost=0.42..8.44 rows=1 width=120)

(actual time=0.031..0.032 rows=1 loops=1)

Index Cond: (queue_name = 'Support'::text)

Execution Time: 0.050 ms

### Đọc từng phần

- Loại node (Seq Scan, Index Scan, ...): cách database đọc dữ liệu. Nhìn đầu tiên.

- cost=a..b: chi phí ước lượng (a là lúc trả dòng đầu, b là lúc xong). Đơn vị tùy ý của planner, không phải mili giây, chỉ để so sánh plan.

- rows trong cost: số dòng ước lượng. actual time và rows trong actual: mili giây và số dòng thực tế. loops: số lần node chạy (số liệu là trung bình mỗi lần).

- Rows Removed by Filter lớn: đọc nhiều mà bỏ gần hết, thường do thiếu index phù hợp.

- Index Cond là điều kiện thu hẹp vùng đọc trong index; Filter là điều kiện lọc sau khi đã đọc dòng.

### Các loại scan hay gặp

| Node | Ý nghĩa |
| --- | --- |
| Seq Scan | Quét tuần tự cả bảng |
| Index Scan | Tra index rồi nhảy sang bảng lấy từng dòng |
| Index Only Scan | Chỉ đọc index (covering index). Có dòng Heap Fetches: N, N càng nhỏ càng tốt |
| Bitmap Index Scan + Bitmap Heap Scan | Dùng khi số dòng ở mức trung bình: lấy danh sách page từ index rồi đọc các page đó theo thứ tự, giảm nhảy ngẫu nhiên |

### Quy trình đọc plan

- Plan là cây thụt lề: node thụt sâu nhất chạy trước, kết quả đi lên node cha.

- Xem loại scan có đúng kỳ vọng (dùng index) không.

- So rows ước lượng với rows thực tế. Lệch nhiều (từ khoảng 10 lần trở lên) nghĩa là thống kê có vấn đề.

- Tìm node tốn thời gian nhất; chú ý Rows Removed by Filter lớn và Sort tốn thời gian mà có thể tránh bằng index.

Thêm tùy chọn BUFFERS (EXPLAIN (ANALYZE, BUFFERS) ...) để xem số page đọc từ cache và từ đĩa.

### MySQL tương đương

- type: ALL là quét cả bảng; range, ref, const là dùng index.

- key: index thực sự được chọn. rows: số dòng ước lượng.

- Extra: Using index (covering), Using index condition (ICP), Using filesort (phải sort thêm).

### Ước lượng lệch nhiều thì làm gì

Ví dụ ước lượng rows=10 nhưng thực tế rows=450.000 (45% bảng). Thống kê cũ là nguyên nhân phổ biến nhất nhưng không phải duy nhất (còn phân bố giá trị lệch mà mẫu thống kê không bắt được, hoặc các cột liên quan nhau).

- Chạy ANALYZE queue;

- Chạy lại EXPLAIN ANALYZE và so lại số dòng.

- Nếu đã gần khớp thì thống kê cũ chính là nguyên nhân.

- Nếu vẫn lệch: tăng độ chi tiết thống kê cho cột (ALTER TABLE ... SET STATISTICS), hoặc dùng extended statistics (CREATE STATISTICS) cho các cột liên quan nhau.

Lưu ý: sửa thống kê chưa chắc đổi plan. Với 45% bảng thỏa điều kiện, planner có thể vẫn chọn Seq Scan, và đó là đúng. Nếu cần nhanh hơn thật sự thì xem partial index, lọc thêm điều kiện, hoặc xem lại truy vấn.

## 7. Các loại index khác và cái giá của index

### Hash index

Chỉ phục vụ so sánh bằng (=). Không dùng cho khoảng, ORDER BY, LIKE tiền tố, và không tạo ràng buộc UNIQUE. B-tree làm được = gần như nhanh ngang và nhiều việc khác nữa, nên thực tế hash index ít khi cần.

### GIN (Generalized Inverted Index)

B-tree xem cả mảng như một giá trị nên các mảng chứa cùng một phần tử nằm rải rác. GIN lưu ngược: map từng phần tử bên trong sang danh sách các dòng chứa nó (inverted index; danh sách gọi là posting list), giống bảng tra từ khóa cuối sách.

Bảng (call_types text[]):        GIN lưu:

dòng 1: {sales, support}         billing -> dòng 2

dòng 2: {billing}                sales   -> dòng 1, 3, 4

dòng 3: {vip, sales}             support -> dòng 1, 5

dòng 4: {sales, vip}             vip     -> dòng 3, 4

dòng 5: {support}

CREATE INDEX idx_dc_call_types ON disposition_codes USING GIN (call_types);

-- Dùng được GIN: tra 'sales' -> {1, 3, 4}

WHERE call_types @> ARRAY['sales']

-- Chứa cả sales và support: lấy giao {1,3,4} và {1,5} -> {1}

WHERE call_types @> ARRAY['sales', 'support']

-- KHÔNG dùng được GIN dù ý nghĩa giống nhau:

WHERE 'sales' = ANY(call_types)

- Dùng cho mảng, JSONB, full-text search, tìm chuỗi con (kèm pg_trgm). Index chỉ được dùng khi điều kiện viết bằng toán tử mà loại index đó hỗ trợ.

- Giống non-clustered index ở chỗ entry là key kèm con trỏ tới bảng chính.

- Khác B-tree: key là từng phần tử (không phải cả giá trị); một entry trỏ tới nhiều dòng; một dòng xuất hiện trong nhiều entry (dòng {sales, support} có mặt ở 2 entry), nên ghi chậm hơn và index to hơn.

- Nếu mảng chỉ đọc cùng dòng cha và không bao giờ tìm ngược theo phần tử thì không cần GIN; đó là tiêu chí chọn text[] thay vì bảng riêng trong schema.

### Partial index

Chỉ đánh index cho một tập con dòng thỏa điều kiện.

CREATE INDEX idx_queue_pending ON queue (created_at) WHERE status = 'pending';

-- Unique có điều kiện (xóa mềm):

CREATE UNIQUE INDEX ON queue (queue_name) WHERE deleted_at IS NULL;

- Index nhỏ hơn nhiều và ghi rẻ hơn (chỉ dòng thỏa điều kiện mới cập nhật index).

- Planner chỉ dùng khi điều kiện truy vấn suy ra được điều kiện của index (truy vấn phải có status = 'pending').

- Hợp với phân bố lệch: ví dụ chỉ 0,1% dòng là pending và truy vấn luôn hỏi đúng nhóm đó.

### Cái giá của index

| Chi phí | Giải thích |
| --- | --- |
| Dung lượng | Mỗi index là một cấu trúc riêng trên đĩa |
| Ghi chậm hơn | INSERT và DELETE cập nhật mọi index; UPDATE một cột có index cũng vậy |
| Bộ nhớ | Index cạnh tranh với dữ liệu bảng trong buffer cache |
| Bảo trì | VACUUM, REINDEX tốn thêm công; index bị phình (bloat) theo thời gian |
| Planner | Nhiều index hơn thì có nhiều plan để cân nhắc (ảnh hưởng nhỏ) |

Trong PostgreSQL, UPDATE chỉ cột không có index có thể nhanh hơn (HOT update, không phải cập nhật index); thêm index lên cột hay bị sửa làm mất lợi thế này.

### Tìm và dọn index thừa

- Chưa từng được dùng: xem idx_scan trong pg_stat_user_indexes. Số 0 qua một thời gian đủ dài là ứng viên xóa. Cẩn thận với index của PRIMARY KEY và UNIQUE (đảm bảo ràng buộc dù không dùng để đọc), và index chỉ dùng ở replica hoặc job chạy hiếm.

- Trùng lặp hoặc thừa: (a) thừa khi đã có (a, b).

- Tạo index trên production: dùng CREATE INDEX CONCURRENTLY để không khóa ghi (đổi lại tốn thời gian hơn).

## 8. Câu hỏi ôn tập và câu trả lời ngắn

Index là gì và cái giá của nó?

Là cấu trúc phụ lưu giá trị cột đã sắp xếp kèm con trỏ tới dòng, giúp tìm kiếm cỡ O(log n) thay vì quét cả bảng. Cái giá là dung lượng, ghi chậm hơn vì mọi index phải cập nhật, tốn bộ nhớ cache và công bảo trì.

Vì sao database dùng B+tree mà không dùng cây nhị phân?

Chi phí chính là đọc page từ đĩa. Mỗi node của B+tree là một page chứa hàng trăm key nên cây chỉ cao khoảng 3 đến 4 tầng cho hàng triệu dòng, còn cây nhị phân cần đọc đĩa ở mỗi bước và sâu hơn nhiều.

B-tree và B+tree khác nhau thế nào?

B-tree lưu dữ liệu ở mọi node; B+tree chỉ lưu ở lá, node trong chỉ chứa key và các lá nối với nhau. Nhờ vậy node trong chứa được nhiều key hơn (cây thấp hơn), chi phí tra ổn định, và truy vấn khoảng chỉ cần đi dọc các lá.

Vì sao range query nhanh với B+tree?

Xuống cây một lần để tìm khóa đầu tiên của khoảng, rồi đi dọc các lá đã nối nhau theo thứ tự cho tới khi vượt khóa cuối thì dừng, không quay lại root.

Clustered và non-clustered index khác nhau thế nào?

Clustered: bảng chính là cây B+tree theo primary key, lá chứa cả dòng, mỗi bảng chỉ có một. Non-clustered: cây riêng, lá chứa giá trị cột và con trỏ (InnoDB: primary key; PostgreSQL: vị trí vật lý). PostgreSQL không có clustered index duy trì được.

Vì sao InnoDB tra qua secondary index cần hai lần tìm?

Lá của secondary index chỉ chứa giá trị cột và primary key, nên với SELECT * phải tìm tiếp trong clustered index theo PK để lấy cả dòng. SELECT chỉ cột đã nằm trong index thì không cần bước hai (covering index).

Covering index là gì?

Index chứa đủ mọi cột truy vấn cần nên trả kết quả từ index mà không quay lại bảng (PostgreSQL: index-only scan, thêm cột bằng INCLUDE). Đổi lại index to hơn và ghi chậm hơn.

Giải thích leftmost prefix. Với index (a, b, c), WHERE a = 1 AND c > 5 dùng index thế nào?

Index sắp theo a, rồi b, rồi c nên chỉ hiệu quả khi lọc từ cột trái sang phải, không bỏ cột giữa. Ở đây a = 1 thu hẹp vùng đọc, còn c > 5 chỉ là bộ lọc vì bỏ qua b nên các giá trị c thỏa nằm rải rác trong khối a = 1.

Index condition pushdown là gì?

Đẩy điều kiện xuống để kiểm tra ngay trên entry của index, loại sớm các entry không thỏa trước khi quay lại bảng. Không thu hẹp vùng đọc, chỉ giảm số lần quay lại bảng; không có ý nghĩa nếu truy vấn là covering.

Vì sao LIKE '%port' không dùng được index còn LIKE 'Sup%' thì được?

Index sắp xếp theo ký tự đầu trước. Các giá trị bắt đầu bằng 'Sup' nằm liền nhau nên là một đoạn trong index, còn các giá trị kết thúc bằng 'port' có ký tự đầu khác nhau nên nằm rải rác.

Có index trên queue_name nhưng WHERE LOWER(queue_name) = 'support' vẫn chậm. Vì sao và sửa thế nào?

Index sắp theo giá trị gốc nên các giá trị cùng kết quả LOWER nằm rải rác và database phải gọi hàm cho từng dòng. Sửa bằng expression index trên LOWER(queue_name), hoặc lưu sẵn giá trị chuẩn hóa, hoặc dùng citext; truy vấn phải dùng đúng biểu thức.

Có index mà planner vẫn quét tuần tự. Có phải lỗi không?

Không nhất thiết. Nếu điều kiện chọn quá nhiều dòng hoặc bảng rất nhỏ thì quét tuần tự rẻ hơn và là quyết định đúng. Nó chỉ sai khi thống kê cũ làm ước lượng sai; kiểm chứng bằng EXPLAIN ANALYZE so rows ước lượng với thực tế rồi chạy ANALYZE.

Ước lượng 10 dòng nhưng thực tế 450.000 cho thấy điều gì?

Gợi ý thống kê đã cũ (nguyên nhân phổ biến nhất). Chạy ANALYZE rồi so lại. Nếu vẫn lệch thì xem phân bố cột hoặc các cột liên quan nhau và dùng extended statistics. Sau khi thống kê đúng, planner vẫn có thể chọn Seq Scan nếu điều kiện chọn nhiều dòng.

GIN là gì và khi nào dùng?

Inverted index: map từng phần tử bên trong giá trị (mảng, JSONB, từ khóa) sang danh sách dòng chứa nó. Dùng khi cần tìm ngược từ phần tử ra dòng, với toán tử như @>. Đổi lại ghi chậm hơn và index to hơn B-tree.

Khi nào dùng partial index?

Khi truy vấn luôn hỏi một tập con nhỏ của bảng (ví dụ chỉ 0,1% dòng pending), hoặc cần unique có điều kiện như xóa mềm. Index nhỏ hơn và ghi rẻ hơn, nhưng chỉ dùng được khi điều kiện truy vấn suy ra được điều kiện của index.

Bảng chủ yếu đọc thì có nên đánh nhiều index không?

Chi phí ghi thấp nên có thể đánh nhiều hơn, nhưng mỗi index phải phục vụ một truy vấn thật. Index không dùng chỉ tốn dung lượng và bộ nhớ, nên cần kiểm tra mức sử dụng và xóa index thừa.

## 9. Những chỗ dễ nhầm (ghi lại từ các câu bạn hỏi lại)

Đây là các điểm bạn đã hỏi lại hoặc diễn đạt chưa chính xác trong lúc học, kèm cách hiểu đúng. Nên đọc lại phần này trước khi phỏng vấn.

| Chỗ dễ nhầm | Hiểu đúng |
| --- | --- |
| Một node và một entry là một? | Một entry là một mục trong node (ở lá của clustered index là một dòng đầy đủ, ở secondary index là key kèm con trỏ). Một node là một page chứa nhiều entry. Mũi tên nối lá với lá, không nối từng dòng với nhau. |
| Một node có thật sự vừa một page trên đĩa? | Có, đó là thiết kế có chủ đích: đĩa đọc theo khối cố định nên một lần đọc page mang về cả node. Node không đầy hoàn toàn (PostgreSQL chừa 10% ở lá) nên fan-out thực tế thấp hơn con số lý thuyết. |
| Cây B-tree hay B+tree có phải “bảng index” không? | Cây là cấu trúc lưu trữ của index, nằm trong các page trên đĩa. Nó không phải một bảng quan hệ mà bạn query trực tiếp, và gọi là “bảng ảo” là không chính xác: nên gọi là secondary index (một cây B+tree riêng). |
| Clustered index có phải một bản sao của bảng không? | Không có hai bản. Bảng chính là cây đó: dòng dữ liệu nằm ngay trong lá nên không còn bảng thật nào khác để trỏ tới. |
| Entry non-clustered chỉ gồm “một cột và một con trỏ”? | Đó chỉ là trường hợp đơn giản. Composite index thì entry chứa nhiều cột; covering index với INCLUDE chứa thêm cột. Con trỏ tùy database: InnoDB lưu primary key, PostgreSQL lưu vị trí vật lý (page, slot). |
| Lần tìm thứ hai trong InnoDB là “lục lại bảng chính”? | Là đi xuống cây clustered index theo primary key (cỡ O(log n)), không phải quét hay lục cả bảng. Vì lá secondary lưu PK nên PK dài làm mọi secondary index to ra. |
| ICP có thu hẹp vùng đọc không? | Không. Vùng đọc vẫn do các cột đầu của index quyết định. ICP chỉ kiểm tra điều kiện ngay trên entry của index để giảm số lần quay lại bảng, và không còn ý nghĩa khi truy vấn là covering. |
| Vì sao LIKE '%port' không dùng được index? | Index sắp xếp theo ký tự đầu trước, nên các giá trị cùng đuôi nhưng khác đầu nằm rải rác (Airport, Support, Transport). Chỉ phần cố định ở đầu chuỗi ('Sup%') mới cho một đoạn liền. |
| LOWER(col) chậm chỉ vì “phải chạy lại hàm”? | Gốc của vấn đề là thứ tự sắp xếp: index sắp theo giá trị gốc, không phải giá trị sau hàm, nên các kết quả khớp nằm rải rác. Chạy hàm cho từng dòng là hệ quả. Sửa bằng expression index trên đúng biểu thức đó. |
| Có index mà vẫn quét tuần tự là lỗi? | Không nhất thiết. Điều kiện chọn quá nhiều dòng hoặc bảng rất nhỏ thì quét tuần tự rẻ hơn và là quyết định đúng. Chỉ khi thống kê cũ (không phải “dữ liệu chưa cập nhật”) làm ước lượng sai thì mới là plan sai. Phải kiểm chứng bằng EXPLAIN ANALYZE, không kết luận chỉ từ việc thấy Seq Scan. |
| Ước lượng lệch rất nhiều thì chắc chắn là thống kê cũ? | Đó là nguyên nhân phổ biến nhất nhưng không phải duy nhất (còn phân bố giá trị lệch và các cột liên quan nhau). Sau khi sửa thống kê, planner vẫn có thể chọn Seq Scan nếu điều kiện khớp quá nhiều dòng. |
| GIN có giống non-clustered index? | Giống ở chỗ entry là key kèm con trỏ tới bảng chính. Khác ở chỗ key là từng phần tử bên trong giá trị, một entry trỏ tới nhiều dòng, và một dòng xuất hiện trong nhiều entry, nên ghi chậm và to hơn B-tree. Chỉ dùng được với toán tử nó hỗ trợ (@>), không dùng với = ANY(...). |
| Bảng chủ yếu đọc thì nên đánh ít index? | Không phải vấn đề số lượng. Chi phí ghi thấp nên có thể đánh nhiều hơn, nhưng mỗi index phải phục vụ một truy vấn thật. Index không dùng chỉ tốn dung lượng và bộ nhớ. |

## 10. Tóm tắt một trang

- Index là bảng tra cứu đã sắp xếp: đổi chi phí ghi, dung lượng và bộ nhớ lấy tốc độ đọc.

- B+tree: node rộng (1 node = 1 page), dữ liệu ở lá, lá nối nhau. Mạnh với =, khoảng và ORDER BY.

- Clustered: bảng là cây. Non-clustered: key và con trỏ (InnoDB: PK; PostgreSQL: vị trí vật lý). Covering index tránh quay lại bảng.

- Composite index: leftmost prefix; cột = trước, cột khoảng sau; cột bị bỏ qua chỉ còn là bộ lọc.

- Index chỉ giúp khi các dòng cần tìm nằm liền nhau trong thứ tự sắp xếp và khi đọc qua index rẻ hơn quét cả bảng. Bẫy: bọc hàm quanh cột, LIKE '%x', sai kiểu, khoảng lọc quá rộng, thống kê cũ.

- Kiểm chứng bằng EXPLAIN ANALYZE: loại scan, so rows ước lượng với thực tế, Index Cond so với Filter.

- GIN cho phần tử trong mảng hoặc JSONB; partial index cho tập con dòng; định kỳ dọn index không dùng.
