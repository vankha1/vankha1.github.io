---
layout: interview-post
title: "Java Backend Interview: Spring Tx, Kafka, Architecture & JWT"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Interview notes on Spring transactions and AOP, Kafka, Hexagonal Architecture, Factory Method, and JWT."
---

Tài liệu này tổng hợp toàn bộ nội dung trao đổi chi tiết theo dạng Hỏi – Đáp (Q&A) kèm ví dụ code, phép ẩn dụ thực tế và các tình huống đào sâu khi phỏng vấn, bao gồm 4 chủ đề:

1. Spring Transaction (spring-tx) & AOP (Aspect-Oriented Programming)

1. Apache Kafka (Kiến trúc, Partition, Consumer Group, Lag, Offset & Delivery Semantics)

1. Hexagonal Architecture (Ports & Adapters), Unit Test/Integration Test & Factory Method

1. Bảo mật Java REST API với JWT (Spring Security, HS256 vs RS256, Revocation, Refresh Token)

## Phần 1: Spring Transaction (`spring-tx`) & AOP

### Q1.1: Spring Tx (`spring-tx`) là gì và hoạt động như thế nào?

Trả lời:

Spring Tx (spring-tx) là module quản lý transaction cốt lõi của Spring Framework, cung cấp một lớp trừu tượng thống nhất cho cả declarative (@Transactional) và programmatic transaction trên JDBC, JPA/Hibernate, JTA lẫn reactive.

- Thành phần cốt lõi:

- Transaction Manager (SPI): PlatformTransactionManager cho luồng đồng bộ/thread-bound (JDBC, JPA) và ReactiveTransactionManager cho luồng reactive (Publisher, Kotlin Flow).

- Declarative (`@Transactional`): Dùng AOP proxy và TransactionInterceptor để tự mở, commit hoặc rollback transaction; trong Spring Boot thường tự bật khi có starter data/tx, còn Spring thuần cần @EnableTransactionManagement.

- Programmatic: Dùng TransactionTemplate hoặc gọi trực tiếp PlatformTransactionManager khi cần kiểm soát ranh giới transaction chi tiết ngay trong code.

- Cấu hình hay dùng trên `@Transactional`:

- Propagation: REQUIRED (mặc định—tham gia transaction hiện có hoặc tạo mới), REQUIRES_NEW (transaction vật lý độc lập, dễ tăng áp lực connection pool), NESTED (savepoint trong cùng transaction JDBC).

- Isolation & Read-only: Mặc định ISOLATION_DEFAULT và read-write; readOnly = true giúp tối ưu cho tác vụ đọc.

- Rollback rules: Mặc định rollback khi gặp RuntimeException hoặc Error; checked exception cần cấu hình thêm rollbackFor.

- Lưu ý dễ dính bug:

- Self-invocation: Ở chế độ proxy mặc định, gọi this.helperMethod() bên trong cùng một bean sẽ bỏ qua proxy và không áp dụng @Transactional của method con.

- Rollback-only lan truyền: Với REQUIRED, nếu inner throw và bị outer nuốt lỗi, transaction vẫn có thể bị đánh dấu rollback-only và ném UnexpectedRollbackException khi commit.

- Đa nguồn / Kafka: Đồng bộ nhiều DB hoặc DB + message broker không thể dựa vào ChainedTransactionManager (đã deprecated); thường cần JTA/XA hoặc Transactional Outbox.

### Q1.2: AOP (Aspect-Oriented Programming) là gì?

Trả lời:

AOP (Aspect-Oriented Programming) là mô hình lập trình giúp tách biệt các cross-cutting concerns (như logging, security, transaction, caching) ra khỏi business logic chính thông qua việc chèn hành vi bổ sung tại các điểm thực thi xác định mà không cần sửa code gốc.

- Các khái niệm cốt lõi:

- Aspect: Module đóng gói logic dùng chung xuyên suốt nhiều lớp (ví dụ: class đánh dấu @Aspect trong Spring).

- Join Point: Điểm cụ thể trong quá trình thực thi chương trình nơi có thể áp dụng Aspect (trong Spring AOP, Join Point luôn là lời gọi method).

- Pointcut: Biểu thức định nghĩa những Join Point nào sẽ bị chặn lại (ví dụ: tất cả method trong package service).

- Advice: Hành động cụ thể được thực thi tại Join Point (gồm @Before, @After, @AfterReturning, @AfterThrowing, @Around).

- Target Object & Proxy: Target là bean gốc chứa business logic; Spring tạo một Proxy bọc lấy Target để chặn lời gọi và chạy Advice trước/sau khi gọi Target.

- Weaving: Quá trình gắn Aspect vào Target để tạo ra đối tượng đã được tăng cường (Spring AOP thực hiện ở runtime thông qua Dynamic Proxy).

- Cách Spring AOP hoạt động & Hạn chế cần nhớ:

- JDK Dynamic Proxy vs CGLIB: Nếu bean implement ít nhất một interface, Spring có thể dùng JDK Proxy; ngược lại (hoặc trong Spring Boot mặc định thường ưu tiên CGLIB) sẽ tạo subclass qua CGLIB.

- Chỉ áp dụng cho public method trên Spring Bean: Method private, final hoặc class final không thể bị override bởi CGLIB proxy.

- Self-invocation (Gọi nội bộ): Khi methodA() gọi this.methodB() trong cùng class, lời gọi đi thẳng vào đối tượng thật thay vì đi qua Proxy nên Advice không kích hoạt.

- Spring AOP vs AspectJ: Spring AOP nhẹ, chạy ở runtime và chỉ hỗ trợ method execution trên bean; nếu cần weave vào constructor, field access hoặc class không phải bean thì cần dùng AspectJ (compile-time hoặc load-time weaving).

Ví dụ đo thời gian chạy method với Spring Boot AOP:

```java
@Aspect
@Component
public class ExecutionTimeAspect {

    @Around("execution(* com.example.service.*.*(..))")
    public Object measureTime(ProceedingJoinPoint joinPoint) throws Throwable {
        long start = System.currentTimeMillis();
        try {
            return joinPoint.proceed(); // Gọi method gốc
        } finally {
            long duration = System.currentTimeMillis() - start;
            System.out.println(joinPoint.getSignature() + " took " + duration + "ms");
        }
    }
}
```

### Q1.3: Giải thích AOP theo cách dễ hiểu nhất và mối liên hệ với `@Transactional`?

Trả lời:

Hãy hình dung AOP giống như một người bảo vệ đứng trước cửa phòng làm việc của một nhân viên: thay vì bắt nhân viên tự ghi chép giờ ra vào, kiểm tra thẻ hay dọn dẹp sau mỗi lần tiếp khách, người bảo vệ sẽ tự động làm các việc phụ trợ đó trước và sau khi khách bước vào phòng.

1. Vấn đề nếu không có AOP: Giả sử bạn có 3 hàm nghiệp vụ chính: chuyenTien(), muaHang(), và doiMatKhau(). Nếu viết theo cách thông thường, code phụ trợ bị lặp đi lặp lại rất rối:

```java
public void chuyenTien() {
    System.out.println("Bắt đầu log...");   // Code phụ
    transaction.begin();                    // Code phụ

    // ---> NGHIỆP VỤ CHÍNH: Trừ tiền A, cộng tiền B <---

    transaction.commit();                   // Code phụ
    System.out.println("Kết thúc log...");  // Code phụ
}
```

1. AOP giải quyết bằng cách "bọc" một lớp vỏ (Proxy): Bạn xóa sạch phần code phụ khỏi hàm chuyenTien(), để nó chỉ làm đúng nghiệp vụ chính. Spring tự tạo một đối tượng trung gian (Proxy) bọc bên ngoài class của bạn:

- Khách gọi hàm: service.chuyenTien()

- Proxy chặn lại (Trước): Tự động ghi log, tự động mở Transaction.

- Proxy gọi hàm thật: Chạy code nghiệp vụ bên trong chuyenTien().

- Proxy xử lý (Sau): Nếu chạy êm thì Commit Transaction, nếu lỗi thì Rollback, rồi ghi log kết thúc.

1. Liên hệ lại với `@Transactional`: Khi gắn @Transactional lên một hàm, chính là bạn đang bảo Spring: "Hãy tạo một cái vỏ Proxy bọc quanh hàm này, tự động mở transaction trước khi chạy và tự động commit/rollback sau khi chạy xong giúp tôi". Nếu bên trong hàm A bạn tự gọi this.hamB(), lời gọi đi thẳng nội bộ bên trong phòng chứ không đi qua "cửa chính" nơi người bảo vệ (Proxy) đang đứng, nên @Transactional ở hamB() bị mất tác dụng.

## Phần 2: Apache Kafka

### Q2.1: Mỗi lần consumer ack thì mình sẽ commit offset đúng không?

Trả lời:

Đúng về mặt khái niệm (khi dùng manual acknowledgment), hành động gọi ack.acknowledge() trong Spring Kafka chính là lệnh yêu cầu consumer commit offset (hoặc đánh dấu offset đó sẵn sàng để commit) lên Kafka broker để xác nhận message đã được xử lý xong.

Tuy nhiên, tùy thuộc vào cấu hình `AckMode` trong Spring Kafka mà việc commit lên broker không phải lúc nào cũng xảy ra ngay lập tức ở từng message đơn lẻ:

- Tự động commit theo chu kỳ (`ENABLE_AUTO_COMMIT_CONFIG = true`): Kafka client tự động commit offset sau mỗi khoảng thời gian (mặc định 5 giây) mà không cần bạn gọi ack thủ công. Dễ gây mất dữ liệu hoặc xử lý trùng lặp nếu app crash giữa chừng.

- Spring quản lý tự động theo lô (`AckMode.BATCH` - mặc định trong Spring Boot): Consumer kéo về một lô (poll) nhiều message, xử lý hết cả lô đó trong listener rồi Spring mới tự động commit offset một lần cho cả lô.

- Ack thủ công ngay lập tức (`AckMode.MANUAL_IMMEDIATE`): Khi bạn cấu hình mode này và gọi ack.acknowledge() trong code, consumer sẽ gửi lệnh commit offset lên Kafka ngay lập tức cho message vừa xử lý xong.

- Ack thủ công nhưng gom theo lô (`AckMode.MANUAL`): Bạn vẫn phải gọi ack.acknowledge(), nhưng Spring sẽ gom các lần ack đó lại và chỉ gửi commit thực sự lên broker sau khi vòng lặp xử lý lô hiện tại kết thúc.

Lưu ý quan trọng khi commit offset:

- Offset được commit là `offset hiện tại + 1`: Nếu xử lý xong message ở offset 5 và ack, Kafka sẽ lưu committed offset = 6 (vị trí tiếp theo cần đọc nếu consumer khởi động lại).

- Commit theo thứ tự (Sequential): Kafka chỉ lưu một con số offset cao nhất cho mỗi partition. Nếu xử lý bất đồng bộ (multi-thread) và ack message số 7 trước khi message số 6 xong, hệ thống hiểu cả 6 và 7 đều đã xong — nếu crash lúc đó, message 6 sẽ bị mất.

### Q2.2: Consumer Group là gì?

Trả lời:

Consumer Group trong Kafka là một nhóm gồm một hoặc nhiều Consumer cùng đăng ký (subscribe) vào một hoặc nhiều Topic để chia nhau đọc và xử lý dữ liệu song song, trong đó mỗi Consumer Group được định danh bằng một group.id duy nhất.

- Chia việc trong cùng một nhóm (Load Balancing): Một Partition của Topic tại một thời điểm chỉ được gán cho duy nhất một Consumer bên trong cùng một Consumer Group.

- Độc lập giữa các nhóm khác nhau (Pub/Sub): Các Consumer Group khác nhau (khác group.id) sẽ nhận được toàn bộ bản sao dữ liệu của Topic một cách độc lập, mỗi nhóm tự quản lý vị trí đọc (committed offset) riêng của mình.

- Ví dụ số lượng Consumer vs Partition (Topic `orders` có 4 Partitions `P0, P1, P2, P3`):

- 1 Consumer: Ôm trọn cả 4 partitions.

- 2 Consumers: Mỗi consumer phụ trách 2 partitions (C1: P0, P1; C2: P2, P3).

- 4 Consumers: Độ song song tối đa — mỗi consumer đọc đúng 1 partition.

- 5 Consumers: 4 consumer đầu mỗi người đọc 1 partition, consumer thứ 5 sẽ ngồi chơi (idle).

- Rebalancing: Khi có Consumer mới tham gia nhóm hoặc Consumer cũ bị crash/ngắt kết nối, Kafka kích hoạt Rebalance để chia lại partition cho những thành viên còn sống.

### Q2.3: Kiến trúc Kafka, Partition và Consumer Lag là gì?

Trả lời:

Apache Kafka vận hành theo kiến trúc phân tán dạng distributed commit log:

1. Kiến trúc cốt lõi:

- Producer: Ứng dụng gửi message vào Topic.

- Broker & Cluster: Một máy chủ Kafka gọi là Broker; nhiều Broker hợp thành Cluster.

- Controller / KRaft: Hệ thống điều phối nội bộ quản lý trạng thái cluster, danh sách partition và bầu chọn Leader (Kafka hiện đại dùng KRaft thay thế Zookeeper).

- Topic: Kênh phân loại dữ liệu logic.

- Consumer & Consumer Group: Ứng dụng đọc dữ liệu.

1. Partition (Phân vùng):

- Cấu trúc Append-Only Log: File log chỉ ghi nối tiếp vào cuối; mỗi message có một số thứ tự tăng dần gọi là Offset (0, 1, 2...).

- Đảm bảo thứ tự (Ordering): Kafka chỉ đảm bảo thứ tự message bên trong từng Partition, không đảm bảo thứ tự trên toàn bộ Topic. Muốn các sự kiện của cùng một đối tượng (ví dụ: cùng orderId) đi đúng thứ tự, Producer phải truyền Message Key giống nhau để Kafka hash chúng vào chung một partition.

- Replication: Mỗi partition có 1 Leader (nhận đọc/ghi) và N-1 Follower (đồng bộ dự phòng trong nhóm ISR - In-Sync Replicas).

1. Consumer Lag (Độ trễ tiêu thụ):

- Công thức: Consumer Lag = Log-End-Offset (LEO) - Committed Offset (khoảng cách giữa message mới nhất Producer vừa ghi và message cuối cùng Consumer đã commit).

- Ý nghĩa: Lag = 0 là đang xử lý kịp thời gian thực; Lag tăng liên tục báo hiệu Consumer đang bị nghẽn.

- Nguyên nhân & Cách xử lý: Logic Consumer nặng (gọi API chậm, query DB thiếu index), thiếu Consumer/Partition, hoặc Rebalance liên tục. Xử lý bằng cách tối ưu code Consumer (batch DB), tăng số Consumer (tối đa bằng số Partition) hoặc tăng thêm Partition.

### Q2.4: Ví dụ cụ thể về Message Key giữ thứ tự trong Partition?

Trả lời:

Xét vòng đời của đơn hàng order-123 gồm 3 sự kiện: 1. CREATED → 2. PAID → 3. CANCELLED. Topic order-events có 2 Partitions (P0, P1) và 2 Consumers (Consumer A đọc P0, Consumer B đọc P1).

- Trường hợp 1: KHÔNG truyền Message Key (`key = null`):

- CREATED → P0 (Consumer A)

- PAID → P1 (Consumer B)

- CANCELLED → P0 (Consumer A)

- Hậu quả: Nếu Consumer A chạy chậm hơn Consumer B, PAID sẽ chạy trước CREATED gây lỗi không tìm thấy đơn hàng, hoặc CANCELLED chạy trước PAID làm sai trạng thái đơn hàng.

- Trường hợp 2: CÓ truyền Message Key (`key = "order-123"`):

- Producer băm key: hash("order-123") % 2 = 0. Cả 3 sự kiện đều rơi vào Partition 0 (offset 0, 1, 2) và chỉ do duy nhất `Consumer A` đọc tuần tự từ đầu đến cuối. Trong khi đó order-456 (hash % 2 = 1) đi vào P1 để Consumer B xử lý song song.

- Code Spring Kafka:

```java
kafkaTemplate.send("order-events", orderId, statusPayload); // orderId là Message Key
```

- Lưu ý: Tránh chọn key có độ phân tán thấp (ví dụ "VIETNAM") vì dễ gây Hot Partition (lệch tải vào 1 partition).

### Q2.5: Có Message Key rồi thì tại sao vẫn cần Consumer Group?

Trả lời:

Hai khái niệm này giải quyết hai bài toán khác nhau và bổ trợ cho nhau:

- Message Key quyết định: "Tin nhắn này được ghi vào Partition nào?" (để giữ thứ tự cho cùng 1 đối tượng).

- Consumer Group quyết định: "Ai sẽ đọc và xử lý các Partition đó?"

1. Chia tải (Scaling) trong cùng 1 Service: Nếu bật 2 instance của PaymentService mà không có Consumer Group, cả 2 server sẽ đọc toàn bộ P0 và P1 → trừ tiền 2 lần. Nhờ group.id = "payment-group", Server 1 đọc P0 và Server 2 đọc P1.

1. Nhiều Service khác nhau cùng cần dữ liệu: PaymentService (payment-group), EmailService (email-group) và AnalyticsService (analytics-group) đều nhận được 100% dữ liệu của Topic độc lập nhau.

### Q2.6: Giải thích 3 cơ chế Delivery Semantics (`at-most-once`, `at-least-once`, `exactly-once`) và sự khác biệt giữa Producer Ack vs Commit Offset?

Trả lời:

1. At-most-once (Tối đa 1 lần - Chấp nhận mất tin, không trùng lặp)

- Khi nào dùng: Khi mất một vài message không gây hậu quả nghiêm trọng và thà bỏ qua còn hơn xử lý lại (ví dụ: GPS tài xế công nghệ cập nhật mỗi 2 giây, metrics hệ thống, clickstream analytics, trạng thái "đang gõ phím..."). Không bắt buộc phải là dữ liệu đẩy liên tục, chỉ cần thỏa mãn tiêu chí chấp nhận mất mát.

- Code minh họa Spring Kafka:

```java
// Producer: acks=0, retries=0 (gửi xong quên luôn)
// Consumer (AckMode.MANUAL_IMMEDIATE):
@KafkaListener(topics = "driver-locations", groupId = "map-tracking-group")
public void consumeLocation(String gpsPayload, Acknowledgment ack) {
    ack.acknowledge(); // 1. Commit offset NGAY TRƯỚC khi xử lý
    updateDriverPositionOnMap(gpsPayload); // 2. Nếu crash ở đây -> mất luôn message
}
```

2. At-least-once (Ít nhất 1 lần - Không mất tin, có thể trùng lặp)

- Khi nào dùng: Phổ biến nhất cho các nghiệp vụ quan trọng không được phép mất dữ liệu (đơn hàng, thanh toán, trừ tồn kho).

- Cơ chế: Producer cấu hình acks=all, retries > 0. Consumer xử lý xong nghiệp vụ rồi mới gọi `ack.acknowledge()`.

- Nguyên tắc sống còn — Idempotency (Tính lũy đẳng): Vì có thể xảy ra trùng lặp (ví dụ: Consumer lưu DB xong nhưng crash trước khi kịp ack), code Consumer bắt buộc phải kiểm tra trùng lặp bằng orderId / messageId (unique key) để chạy 1 lần hay 10 lần đều cho cùng một kết quả.

```java
@KafkaListener(topics = "orders", groupId = "order-processor-group")
public void processOrder(OrderEvent event, Acknowledgment ack) {
    if (orderRepository.existsByOrderId(event.getOrderId())) {
        ack.acknowledge(); // Đã xử lý rồi thì ack để bỏ qua
        return;
    }
    orderService.createOrder(event);
    ack.acknowledge(); // Chỉ commit SAU KHI nghiệp vụ thành công
}
```

3. Phân biệt: "Broker xác nhận ghi an toàn" vs "Commit offset thành công"

- Broker xác nhận ghi an toàn (`acks=all` ở Producer): Là giai đoạn Ghi (Producer → Broker), xác nhận message đã lưu vào đĩa các replica trong Topic. Lúc này Consumer chưa đọc nên chưa có commit offset.

- Commit offset thành công (`ack.acknowledge()` ở Consumer): Là giai đoạn Đọc (Broker → Consumer), Consumer báo đã xử lý xong offset này để Broker ghi vào topic nội bộ __consumer_offsets.

4. Exactly-once (Chính xác 1 lần - Không mất, không trùng)

- Ẩn dụ dễ hiểu: Giống như chuyển khoản nội bộ ngân hàng: đọc từ Topic A → xử lý → ghi sang Topic B và commit offset của Topic A được "trói" chung vào một giao dịch nguyên tử (Kafka Transaction). Nếu sập giữa chừng, Kafka hủy bỏ (abort) cả tin nhắn ghi nháp ở Topic B lẫn việc commit offset ở Topic A.

- 3 mảnh ghép của Kafka EOS (Exactly-Once Semantics):

1. enable.idempotence=true: Producer gắn PID + Sequence Number lên từng tin để Broker tự loại bỏ tin trùng nếu mạng lag gửi lại.

1. transactional.id: Gom thao tác ghi ra Topic đích và commit offset Topic nguồn vào chung 1 transaction.

1. isolation.level=read_committed: Consumer phía sau chỉ đọc những tin đã được đóng dấu commit hoàn tất, bỏ qua tin pending/aborted.

- Giới hạn thực tế: Chỉ phát huy tối đa trong nội bộ Kafka-to-Kafka (như Kafka Streams). Khi ghi ra hệ thống bên ngoài (Database MySQL/PostgreSQL), Kafka không quản lý được transaction của DB nên thực tế vẫn dùng At-least-once + Idempotent Consumer (hoặc Transactional Outbox).

## Phần 3: Hexagonal Architecture & Factory Method

### Q3.1: Lợi ích của Hexagonal Architecture (Ports & Adapters) là gì?

Trả lời:

Tách biệt hoàn toàn business logic (Core/Domain) khỏi công nghệ bên ngoài (Database, Spring Framework, Kafka):

- Độc lập với Framework & Hạ tầng: Đổi từ MySQL sang PostgreSQL hay từ REST sang gRPC mà không cần sửa code nghiệp vụ.

- Dễ viết Unit Test: Test logic cốt lõi chạy cực nhanh bằng Java thuần thông qua mock các Port (interface) mà không cần khởi động Spring hay DB.

- Dễ bảo trì, mở rộng & trì hoãn quyết định kỹ thuật: Ranh giới rõ ràng, xây dựng nghiệp vụ trước rồi cắm hạ tầng vào sau.

### Q3.2: Vì sao Hexagonal Architecture dễ viết Unit Test? So sánh với cách viết không có Port/Adapter?

Trả lời:

Vì phần nghiệp vụ (TransferMoneyService) chỉ là POJO Java thuần túy, chỉ phụ thuộc vào interface AccountPort do chính bạn định nghĩa:

- Code Core & Unit Test theo Hexagonal (Chạy mất ~5ms):

```java
// Output Port
public interface AccountPort {
    Account findById(String id);
    void save(Account account);
}

// Unit Test thuần Java với Mockito
class TransferMoneyServiceTest {
    @Test
    void shouldTransferMoneySuccessfully() {
        AccountPort mockPort = Mockito.mock(AccountPort.class);
        TransferMoneyService service = new TransferMoneyService(mockPort);

        Account accA = new Account("A", 1000.0);
        Account accB = new Account("B", 500.0);
        Mockito.when(mockPort.findById("A")).thenReturn(accA);
        Mockito.when(mockPort.findById("B")).thenReturn(accB);

        service.transfer("A", "B", 300.0);

        assertEquals(700.0, accA.getBalance());
        assertEquals(800.0, accB.getBalance());
        Mockito.verify(mockPort).save(accA);
        Mockito.verify(mockPort).save(accB);
    }
}
```

- Nếu KHÔNG có Port & Adapter (Layered Architecture truyền thống):

- Cách 1 (`@SpringBootTest`): Phải khởi động toàn bộ Spring Context, kết nối DB thật/H2/Testcontainers, insert đủ cả các cột không liên quan rồi mới gọi hàm → chậm (vài giây đến chục giây).

- Cách 2 (Mock trực tiếp `JpaRepository` và `KafkaTemplate`): Test bị trói chặt vào @Entity của DB (AccountJpaEntity) và cú pháp thư viện bên ngoài; nếu đổi từ repository.save() sang custom @Query hay đổi sang Kafka/RabbitMQ khác thì unit test nghiệp vụ bị gãy hàng loạt.

### Q3.3: Cách cắm Adapter thật (JPA Repository, Kafka Producer) và tình huống đổi từ DynamoDB sang PostgreSQL?

Trả lời:

1. Cách cắm Adapter thật: Các class ở tầng ngoài (AccountPersistenceAdapter, KafkaTransferEventAdapter) implements các Output Port (AccountPort, TransferEventPort) và dùng @Configuration để lắp ráp Bean cho Core. Chiều phụ thuộc luôn hướng từ ngoài vào Core (Dependency Inversion).

1. Khi đổi từ Amazon DynamoDB sang PostgreSQL:

- Không đổi: AccountPort, TransferMoneyService và toàn bộ TransferMoneyServiceTest (Unit Test) giữ nguyên 100%.

- Thay đổi: Tạo PostgresAccountAdapter implements AccountPort dùng Spring Data JPA/JDBC.

- Viết Integration Test riêng cho Adapter mới (dùng `@DataJpaTest` + Testcontainers):

```java
@DataJpaTest
@Testcontainers
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(PostgresAccountAdapter.class)
class PostgresAccountAdapterTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired
    private PostgresAccountAdapter adapter;

    @Test
    void shouldSaveAndFindAccountInPostgres() {
        adapter.save(new Account("ACC-01", 1500.0));
        Account found = adapter.findById("ACC-01");
        assertEquals(1500.0, found.getBalance());
    }
}
```

- Chiến lược Test: ~80% Unit Test (mock Port test Core siêu nhanh) + ~20% Integration Test (Testcontainers test riêng từng Adapter).

### Q3.4: Factory Method Pattern là gì?

Trả lời:

Factory Method là một Creational Design Pattern định nghĩa một phương thức khởi tạo chung ở lớp cha (hoặc interface), nhưng để các lớp con (subclass) quyết định chính xác kiểu đối tượng cụ thể nào sẽ được tạo ra.

```java
public interface Notification { void send(String message); }
public class EmailNotification implements Notification {
    public void send(String message) { System.out.println("Gửi Email: " + message); }
}

public abstract class NotificationSender {
    protected abstract Notification createNotification(); // Factory Method

    public void notifyUser(String message) {
        Notification notification = createNotification();
        notification.send(message);
    }
}

public class EmailSender extends NotificationSender {
    protected Notification createNotification() { return new EmailNotification(); }
}
```

- Lợi ích: Tuân thủ nguyên tắc Open/Closed (OCP) — thêm loại thông báo mới (SMS, Zalo) chỉ cần tạo class mới kế thừa mà không sửa code cũ hay viết chuỗi if-else / switch-case.

## Phần 4: Bảo Mật Java REST API với JWT (Spring Security)

### Q4.1: Luồng hoạt động chuẩn của JWT trong Java REST API (Đã tinh chỉnh chuẩn phỏng vấn)?

Trả lời:

1. Client gửi username và password lên API /login.

1. Server xác thực thông tin với Database. Nếu hợp lệ, chính Server lấy userId, role từ DB và tự thiết lập thời gian hết hạn (exp) để đóng gói vào Payload, kết hợp với Header (chứa thuật toán ký như HS256 hoặc RS256).

1. Server mã hóa Base64Url cho Header và Payload, sau đó dùng thuật toán ký cùng Secret Key (hoặc Private Key) của Server để tạo ra phần Signature. Ghép 3 phần bằng dấu chấm (Header.Payload.Signature) và trả về cho Client.

1. Ở các request sau, Client đính kèm header: Authorization: Bearer <token>.

1. Tại Backend, lớp `JwtFilter` (kế thừa OncePerRequestFilter trong Spring Security) chặn request lại, đọc Header và Payload từ token, dùng khóa của Server để tính toán/kiểm tra lại chữ ký đối chiếu với Signature trong token và kiểm tra hạn dùng (exp). Nếu hợp lệ, Filter nạp thông tin user vào `SecurityContextHolder` để Controller/Service xử lý tiếp.

(Lưu ý các lỗi diễn đạt hay bị bắt bẻ: Payload do Server tạo chứ không phải client gửi lên; định dạng chuẩn là `Base64Url`; header là `Bearer`; không thể decode Signature ngược ra để lấy Secret Key mà phải tính toán/verify lại chữ ký).

### Q4.2: Cách thu hồi (Revoke) JWT ngay lập tức khi user Logout hoặc bị khóa tài khoản?

Trả lời:

Vì JWT là stateless, Server không thể tự xóa token ở phía Client. Hai cách xử lý chuẩn thực tế:

- Cách 1 — Blacklist trên Redis (Phổ biến nhất): Gắn thêm mã định danh duy nhất `jti` (JWT ID) vào Payload khi tạo JWT. Khi user Logout hoặc Admin khóa tài khoản, lưu jti vào Redis với thời gian sống (TTL) đúng bằng thời gian còn lại của token. Tại JwtFilter, kiểm tra xem jti có nằm trong Redis không — nếu có thì chặn lại (401 Unauthorized).

- Cách 2 — Giảm thời hạn Access Token & dùng `tokenVersion`: Đặt thời hạn Access Token ngắn (5–15 phút) hoặc lưu tokenVersion trong DB/Redis — khi đổi quyền/khóa tài khoản thì tăng tokenVersion lên 1 để vô hiệu hóa toàn bộ token cũ.

### Q4.3: Trong Microservices nên dùng `HS256` hay `RS256`? Cơ chế Verify của Public Key hoạt động như nào?

Trả lời:

Trong kiến trúc Microservices, bắt buộc nên chuyển từ `HS256` sang `RS256` (Asymmetric - Bất đối xứng):

- Nhược điểm của `HS256` (Symmetric): Dùng chung 1 Secret Key duy nhất để vừa ký vừa verify. Nếu chia sẻ Secret Key cho 10 microservices, chỉ cần 1 service phụ bị lộ config là hacker có thể tự đúc ra JWT quyền ADMIN.

- Ưu điểm của `RS256` (Ẩn dụ Con dấu đỏ vs Bản mẫu chữ ký):

- Private Key (Con dấu đỏ): Giống như Secret Key ở khâu tạo token, nhưng chỉ duy nhất Auth Service giữ để ký phát hành JWT. Không bao giờ chia sẻ ra ngoài.

- Public Key (Bản mẫu đối chiếu): Chia sẻ công khai cho 9 Microservices còn lại. Public Key chỉ dùng để kiểm tra, không thể dùng để ký giả token mới.

- Cách Public Key verify chữ ký (`RS256` = RSA + SHA-256):

1. Nhánh 1: Service tách Header.Payload từ token client gửi lên, chạy hàm băm SHA-256 để ra chuỗi `Hash 1`.

1. Nhánh 2: Service lấy Public Key áp dụng thuật toán giải mã RSA lên phần Signature của token để lấy lại chuỗi băm gốc `Hash 2`.

1. Kết luận: So sánh `Hash 1 == Hash 2`. Nếu khớp thì token thật và chưa bị chỉnh sửa.

### Q4.4: Luồng hoạt động của Access Token & Refresh Token, và nơi lưu trữ an toàn trên trình duyệt?

Trả lời:

- Nơi lưu trữ an toàn trên trình duyệt: Tránh lưu trong localStorage hoặc sessionStorage vì dễ bị mã độc đọc trộm qua lỗ hổng XSS. Nên lưu Access Token trong biến RAM/Memory của ứng dụng Frontend, và lưu Refresh Token trong `HttpOnly; Secure; SameSite=Strict` Cookie (giới hạn Path=/api/auth/refresh) để JavaScript không thể truy cập và trình duyệt không gửi thừa ở các API thông thường.

- Luồng chạy thực tế:

1. Đăng nhập (`POST /login`): Server trả về Access Token (hạn ngắn 5–15 phút) trong JSON body và gắn Refresh Token (chuỗi ngẫu nhiên/JWT hạn dài 7–30 ngày, lưu dưới DB/Redis gắn với userId) vào header Set-Cookie.

1. Gọi API nghiệp vụ (`GET /orders`): Client chỉ gửi kèm Authorization: Bearer <access_token>.

1. Khi Access Token hết hạn (nhận lỗi `401`): Frontend interceptor tự động gọi POST /api/auth/refresh. Vì khớp Path, trình duyệt tự động đính kèm Cookie chứa Refresh Token gửi lên (không cần gửi Access Token cũ). Server đối chiếu Refresh Token dưới DB/Redis, nếu hợp lệ thì cấp Access Token mới (và xoay vòng Refresh Token mới nếu áp dụng Refresh Token Rotation).
