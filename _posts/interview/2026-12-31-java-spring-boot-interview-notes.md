---
layout: post
title: "Java & Spring Boot Interview Notes"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Consolidated interview notes on Java Core, collections, JVM garbage collection, and Spring Boot."
---

Gộp từ ba file ghi chú: Java Interview Notes (buổi học 12/11/2026), Tổng hợp Java Generics, Streams, Strings & hashCode/equals (14/11/2026) và Spring Boot – Ghi chú ôn phỏng vấn. Nội dung trùng nhau (functional interface, HashMap, hashCode/equals) đã được gộp vào một chỗ. Khung màu cam là phần giải thích lại cho dễ hiểu; khung màu xanh là câu trả lời mẫu cho phỏng vấn.

## Phần A – Java Core

### A1. Varargs

```java
static int sum(int... numbers) {
    int total = 0;
    for (int n : numbers) total += n;
    return total;
}

sum();                    // numbers là mảng rỗng, KHÔNG phải null
sum(1, 2, 3);
sum(new int[]{1, 2, 3});  // truyền mảng trực tiếp cũng được
```

- Type... name cho phép nhận 0 hoặc nhiều đối số cùng kiểu; thực chất là cú pháp tiện lợi cho tham số kiểu mảng.

- Rule 1: tối đa một tham số varargs trong một method (nếu có hai, compiler không biết chia đối số thế nào).

- Rule 2: varargs phải là tham số cuối cùng, vì nó “hút” hết các đối số còn lại. Ví dụ log(String prefix, int... numbers) hợp lệ, còn log(int... numbers, String prefix) thì lỗi biên dịch.

### A2. Generics và Type Erasure

- Generics chuyển lỗi kiểu từ runtime (ClassCastException) về compile time.

- Type erasure: kiểu generic bị xóa sau khi compile, runtime chỉ còn raw type. Vì vậy List<String>.getClass() == List<Integer>.getClass().

- Erasure giải thích các hạn chế:

- Không tạo được mảng generic (new List<String>[10]), vì mảng là reified còn generics thì không.

- Không overload chỉ khác tham số generic (process(List<String>) và process(List<Integer>) đều thành process(List)).

- Cần bridge method để dispatch đa hình vẫn đúng.

- PECS: đọc ra thì ? extends T, ghi vào thì ? super T.

- Raw type: tắt kiểm tra kiểu, chỉ tồn tại vì tương thích ngược. Dùng List<?> nếu chưa biết kiểu.

### A3. String, immutability và Record

- == so sánh tham chiếu, .equals() so sánh nội dung.

- String immutable vì: an toàn cho string pool, an toàn luồng, cache được hashCode, và bảo mật.

- new String("x") bỏ qua pool; .intern() trả về instance trong pool.

- Nối chuỗi trong vòng lặp bằng + là O(n²), nên dùng StringBuilder (StringBuffer thì synchronized, chậm hơn).

- Record (Java 16+): tự sinh constructor, accessor, equals/hashCode/toString, và immutable mặc định.

#### Cái bẫy của effective immutability

- final chỉ khóa biến (không gán lại được), không khóa object mà biến trỏ tới.

- Hai lỗi kinh điển: constructor lưu thẳng tham chiếu từ ngoài, và getter trả thẳng field mutable nội bộ.

- Cách sửa là defensive copying: copy lúc vào (List.copyOf(tags)) và lúc ra nếu field còn mutable.

- Class immutable thật sự cần: field private final, constructor copy, getter không lộ object mutable.

### A4. Functional interface, Lambda, Stream và Optional

#### Functional interface

- Là interface có đúng một abstract method (SAM), nên dùng được lambda hoặc method reference thay cho anonymous class. Lambda là cú pháp rút gọn của nó.

- @FunctionalInterface là tùy chọn nhưng nên dùng: nếu ai đó thêm abstract method thứ hai, compiler báo lỗi ngay.

- Vẫn được có default method, static method và các method của Object (như equals).

| Interface | Method | Nhận → Trả về |
| --- | --- | --- |
| Predicate<T> | test(T) | T → boolean |
| Function<T,R> | apply(T) | T → R |
| Consumer<T> | accept(T) | T → void |
| Supplier<T> | get() | không nhận → T |
| BiFunction<T,U,R> | apply(T,U) | (T, U) → R |
| UnaryOperator<T> | apply(T) | T → T |
| BinaryOperator<T> | apply(T,T) | (T, T) → T |

Cách nhớ: Predicate = kiểm tra, Function = biến đổi, Consumer = tiêu thụ, Supplier = cung cấp.

```java
names.stream()
    .filter(s -> !s.isEmpty())       // Predicate
    .map(String::toUpperCase)        // Function
    .forEach(System.out::println);   // Consumer
```

#### Stream

- Intermediate (filter, map…) là lazy; terminal (collect, count…) mới kích hoạt chạy. Lazy cho phép short-circuit (findFirst, limit) và xử lý nguồn vô hạn.

- groupingBy ≈ SQL GROUP BY; partitioningBy chia hai nhóm theo boolean; toMap ném lỗi khi key trùng nếu không có merge function; flatMap làm phẳng Stream<Stream<T>>.

- Method reference có ba loại: static/bound, unbound instance, constructor.

- Stream chỉ dùng một lần, dùng lại sẽ ném IllegalStateException.

#### Optional

- Optional là kiểu trả về, không dùng làm field/tham số; tránh .get() trần.

### A5. Runnable, Callable, Comparable

| Interface | Method | Dùng để |
| --- | --- | --- |
| Runnable | void run() | Một việc cần chạy, không trả về gì, không ném checked exception |
| Callable<V> | V call() throws Exception | Chạy và trả về kết quả, được ném checked exception |
| Comparable<T> | int compareTo(T other) | Thứ tự tự nhiên để so sánh/sắp xếp |

- Dùng Callable khi cần kết quả hoặc cần ném checked exception; thường đi với ExecutorService và Future. Exception trong call() được bọc trong ExecutionException khi gọi future.get().

- compareTo trả về số âm (this nhỏ hơn), 0 (bằng), số dương (this lớn hơn).

- Comparable chỉ định nghĩa một thứ tự tự nhiên. Muốn sắp xếp theo tiêu chí khác thì dùng Comparator, ví dụ list.sort(Comparator.comparing(e -> e.name)).

### A6. Exception: checked vs unchecked, exception chaining

#### Checked vs Unchecked

|  | Checked | Unchecked |
| --- | --- | --- |
| Kế thừa | Exception (không phải RuntimeException) | RuntimeException, Error |
| Compiler ép xử lý | Có (try/catch hoặc throws) | Không |
| Dùng cho | Tình huống dự kiến, có thể khắc phục | Lỗi lập trình hoặc lỗi không khắc phục được |
| Ví dụ | IOException, InsufficientFundsException | NullPointerException, IllegalArgumentException |

- Chọn loại nào là quyết định thiết kế API: có muốn buộc người gọi phải nghĩ về lỗi này không?

- Checked exception đi qua nhiều tầng sẽ làm signature bị “ô nhiễm” bởi các throws không ai xử lý. Nhiều codebase hiện đại (như Spring) ưu tiên unchecked, hoặc dùng kiểu trả về Result/Either.

#### Exception chaining

```java
try {
    repository.save(order);
} catch (SQLException e) {
    throw new OrderPersistenceException("Failed to save order " + order.getId(), e); // e là cause
}
```

- Khi dịch exception giữa các tầng, luôn truyền exception gốc làm cause để giữ root cause và stack trace gốc (thấy ở phần Caused by: trong log).

- Có 2 cách: constructor (String, Throwable) hoặc initCause(). Class exception tự định nghĩa phải có constructor nhận Throwable cause và gọi super(message, cause).

- Lấy lại nguyên nhân bằng getCause(); đi ngược chuỗi đến khi gặp null để tìm root cause.

### A7. HashMap, hashCode/equals và HashMap vs Hashtable

#### HashMap hoạt động như thế nào

HashMap là mảng các bucket. Với mỗi key:

- Tính hash: h = key.hashCode(); hash = h ^ (h >>> 16); XOR với 16 bit cao để trộn thông tin xuống bit thấp, giúp phân tán tốt hơn khi hashCode() viết kém.

- Tìm bucket: index = hash & (table.length - 1). Phép bitmask nhanh hơn %, và chỉ tương đương modulo khi table.length luôn là lũy thừa của 2.

- Lưu entry: nếu bucket đã có entry (collision) thì nối thành chuỗi (linked list). Từ Java 8, chuỗi quá dài được chuyển thành cây đỏ-đen. Trong bucket, so hash rồi == hoặc equals().

#### Hợp đồng equals() / hashCode()

- Mọi object đều có hashCode() (kế thừa từ Object, mặc định dựa trên identity).

- hashCode() dùng để định vị bucket nhanh (O(1) trung bình); equals() dùng để xác nhận đúng key trong bucket. Nó không giúp gì cho việc iterate.

- Nếu a.equals(b) là true thì a.hashCode() == b.hashCode() bắt buộc đúng. Chiều ngược lại không cần.

- Hai object khác nhau vẫn có thể trùng hash (collision). Hash khác nhau thì chắc chắn không bằng nhau, không cần gọi equals.

- Lỗi kinh điển: override equals() mà quên hashCode() thì map.get(new User("alice")) có thể trả về null (tìm sai bucket); HashMap/HashSet tra cứu sai.

- Hash code phải ổn định khi các field dùng trong equals không đổi, nên không dùng object mutable làm key. Giữa các lần chạy chương trình thì không cần giống nhau.

- Các collection dùng cơ chế này: HashMap, HashSet, LinkedHashMap, LinkedHashSet, Hashtable, ConcurrentHashMap, WeakHashMap. Ngoại lệ: IdentityHashMap.

#### HashMap vs Hashtable

|  | HashMap | Hashtable |
| --- | --- | --- |
| Đồng bộ | Không synchronized, nhanh hơn | synchronized |
| Null | Cho 1 key null và value null | Không cho key/value null |
| Tuổi | Hiện đại | Class cũ (Java 1.0) |

Đa luồng thực tế: dùng ConcurrentHashMap hoặc Collections.synchronizedMap(...), không phải Hashtable.

## Phần B – JVM: Garbage Collection

### B1. Generational Garbage Collection

Weak generational hypothesis: hầu hết object chết rất sớm, nên JVM chia heap theo thế hệ.

| Vùng | Chứa gì | GC |
| --- | --- | --- |
| Young (Eden + 2 Survivor) | Object mới tạo | Minor GC: thường xuyên, nhanh |
| Old (Tenured) | Object sống sót qua nhiều lần minor GC | Major GC: hiếm, tốn kém |

Vòng đời object: Eden → Survivor → Old (promote).

- Minor GC rẻ vì lúc chạy, Eden gần như toàn rác; chỉ cần copy số ít object còn sống. Chi phí tỉ lệ với số object sống, không phải số object chết.

- Chia thế hệ để không phải quét lại các object sống lâu (cache, singleton, connection pool) ở mỗi lần GC.

#### Minor / Major / Full GC

- Minor: chỉ Young. Major: chỉ Old. Full: toàn bộ heap (thường cả Metaspace), stop-the-world đủ lâu để người dùng nhận thấy.

- Full GC xuất hiện nhiều trong production thường do object bị promote lên Old nhanh hơn dự kiến, hoặc Old quá nhỏ so với dữ liệu đang sống.

#### Các collector phổ biến

| Collector | Đặc điểm | Phù hợp |
| --- | --- | --- |
| Serial (-XX:+UseSerialGC) | 1 thread, dừng toàn bộ app | Heap nhỏ, máy 1 CPU |
| Parallel (mặc định đến Java 8) | Nhiều thread GC, vẫn stop-the-world | Batch job, ưu tiên throughput |
| G1 (mặc định từ Java 9) | Chia heap thành nhiều region bằng nhau, thu gom region nhiều rác nhất trước | Heap lớn, cần pause ổn định, có giới hạn |
| ZGC / Shenandoah | Làm gần như mọi việc song song với app | Pause dưới 1ms kể cả heap hàng TB, đổi lại tốn CPU hơn |

G1 khác mô hình cổ điển: không chia 2 khối liền kề Young/Old mà chia nhiều region, mỗi region có thể là Eden, Survivor hoặc Old tùy lúc.

### B2. Eden

- Eden là vùng trong Young generation nơi object mới được cấp phát lần đầu (new). Cấp phát rất nhanh, gần như chỉ dịch con trỏ.

- Khi Eden đầy: minor GC chạy, object còn sống được copy sang Survivor (S0 hoặc S1), phần còn lại bị bỏ đi hàng loạt, Eden trống hoàn toàn.

## Phần C – Spring Boot

### C1. Embedded server và executable JAR

#### C1.1 Vì sao dùng embedded server?

Cách truyền thống: cài một Tomcat riêng trên máy chủ, build app thành file WAR rồi thả vào Tomcat. Thường một Tomcat chạy nhiều app cùng lúc.

Cách của Spring Boot: Tomcat (hoặc Jetty/Undertow) được đóng gói bên trong ứng dụng; app tự khởi động server của chính nó.

- Tự chứa (self-contained): mỗi service mang theo đúng phiên bản server nó cần. Với Tomcat dùng chung, nâng cấp hoặc đổi cấu hình cho app A có thể làm app B hỏng (phiên bản bị “trôi” – drift).

- Hợp với container/cloud-native: chỉ cần một file JAR rồi docker run. Không còn bước “cài Tomcat X, cấu hình, deploy WAR”. Mỗi service là một đơn vị deploy độc lập, đúng tinh thần microservices.

#### C1.2 Executable JAR (fat/uber JAR) là gì?

Một file JAR chứa tất cả: class đã biên dịch của code bạn, class của mọi thư viện phụ thuộc, và server nhúng.

```text
app.jar
├── META-INF/MANIFEST.MF                  (trỏ tới JarLauncher)
├── org/springframework/boot/loader/...   (JarLauncher)
├── BOOT-INF/classes/                     (code của bạn)
└── BOOT-INF/lib/                         (các JAR phụ thuộc, lồng bên trong)
├── spring-core.jar
├── tomcat-embed-core.jar
└── ...
```

#### C1.3 Vì sao cần JarLauncher?

- Dependency nằm dạng JAR lồng trong JAR (BOOT-INF/lib/*.jar).

- Classloader chuẩn của JVM không hiểu cấu trúc JAR-trong-JAR, nên java -jar thẳng sẽ không tìm thấy các class đó.

- Spring Boot đặt JarLauncher làm Main-Class trong manifest. Nó tạo classloader riêng đọc được JAR lồng nhau, nạp class, rồi mới gọi main() thật của app (class có @SpringBootApplication).

Luồng chạy: java -jar app.jar → JarLauncher → dựng classloader → gọi main() của app → khởi động Tomcat nhúng.

CÂU TRẢ LỜI PHỎNG VẤN

Embedded server giúp app độc lập và nhất quán giữa các môi trường, phù hợp với Docker/cloud; executable JAR gói toàn bộ dependency và server, được khởi chạy qua JarLauncher vì classloader mặc định không hỗ trợ nested JAR.

### C2. Inversion of Control (IoC) và Dependency Injection (DI)

#### C2.1 IoC là gì?

Java thuần: object tự tạo collaborator của mình, nên bị gắn chặt vào implementation cụ thể, khó test và khó thay thế.

```java
public class OrderService {
    private PaymentGateway gateway = new PaymentGateway(); // tự tạo
}
```

Với IoC: một container bên ngoài tạo object và đưa dependency vào. Object chỉ khai báo mình cần gì.

```java
@Service
public class OrderService {
    private final PaymentGateway gateway;

    public OrderService(PaymentGateway gateway) { // container tự truyền vào
        this.gateway = gateway;
    }
}
```

#### C2.2 IoC và DI khác nhau thế nào?

- IoC là nguyên lý chung: đảo ngược quyền kiểm soát việc tạo và quản lý object.

- DI là kỹ thuật cụ thể Spring dùng để thực hiện IoC, qua 3 cách: constructor (nên dùng), setter (dependency tùy chọn), field (@Autowired trên field, nên tránh).

#### C2.3 Container: ApplicationContext và BeanFactory

|  | BeanFactory | ApplicationContext |
| --- | --- | --- |
| Vai trò | Interface container nguyên thủy | Kế thừa BeanFactory, bản đầy đủ |
| Khởi tạo bean | Lazy (khi cần mới tạo) | Eager với singleton (tạo hết lúc khởi động) |
| Tính năng thêm | Tối thiểu | Event publishing, i18n, tự tích hợp BeanPostProcessor/BeanFactoryPostProcessor |
| Dùng thực tế | Hầu như không dùng trực tiếp | Mọi Spring Boot app chạy trên nó |

Eager singleton = fail fast: cấu hình sai (thiếu bean, vòng phụ thuộc…) thì app crash ngay lúc start thay vì lỗi lúc đang chạy.

- BeanFactoryPostProcessor: chỉnh sửa định nghĩa bean trước khi bean được tạo.

- BeanPostProcessor: xử lý instance bean sau khi tạo (xử lý @Autowired, tạo proxy cho @Transactional…).

CÂU TRẢ LỜI PHỎNG VẤN

IoC đảo ngược quyền tạo object từ code sang container. Spring hiện thực bằng DI qua constructor, setter hoặc field. Container là ApplicationContext, mở rộng BeanFactory với eager singleton, event, i18n và hỗ trợ BeanPostProcessor, nên app fail fast khi cấu hình sai.

GHI CHÚ – PHẦN GIẢI THÍCH LẠI: Field injection – vì sao “khó test, nên tránh”

Field injection là gắn @Autowired trực tiếp lên field private. Gọn, nhưng có 4 vấn đề:

Vấn đề 1 – khó test nếu không có Spring. Không có cách bình thường để truyền mock vào, nên new OrderService() rồi gọi sẽ bị NullPointerException. Phải dùng @SpringBootTest (chậm) hoặc @InjectMocks (dùng reflection).

Vấn đề 2 – không dùng được {{final}}. Object có thể ở trạng thái “chưa đủ dependency”. Constructor injection dùng được final, nên object luôn hợp lệ ngay khi tạo.

Vấn đề 3 – dependency bị ẩn. Thêm 10 dependency vẫn không thấy gì bất thường, che giấu việc class làm quá nhiều việc (vi phạm Single Responsibility). Constructor 10 tham số thì “chướng mắt” ngay.

Vấn đề 4 – phụ thuộc vào Spring. Class gắn chặt với @Autowired, không dùng được ngoài container.

So sánh test: field injection cần Spring/reflection; constructor injection chỉ là Java thuần:

```java
// Constructor injection - test không cần Spring
class OrderServiceTest {
    @Test
    void pay() {
        PaymentGateway mock = Mockito.mock(PaymentGateway.class);
        OrderService service = new OrderService(mock);
        service.pay(order);
        Mockito.verify(mock).charge(order.getAmount());
    }
}
```

Ba kiểu inject (Spring 4.3+: chỉ có 1 constructor thì không cần @Autowired):

```java
@Service
class A { // Constructor: khuyến nghị
    private final Dep dep;
    public A(Dep dep) { this.dep = dep; }
}

@Service
class B { // Setter: dependency tùy chọn
    private Dep dep;
    @Autowired(required = false)
    public void setDep(Dep dep) { this.dep = dep; }
}

@Service
class C { // Field: nên tránh
    @Autowired private Dep dep;
}
```

GHI CHÚ – PHẦN GIẢI THÍCH LẠI: BeanFactory vs ApplicationContext bằng code

Lazy vs Eager. Bean có log trong constructor để thấy khi nào nó được tạo:

```java
@Component
public class MyBean {
    public MyBean() {
        System.out.println(">>> MyBean được tạo!");
    }
}
```

```java
// ApplicationContext (eager): tạo ngay lúc khởi động
ApplicationContext ctx = new AnnotationConfigApplicationContext(AppConfig.class);
System.out.println("Context đã khởi động xong");
// Output: ">>> MyBean được tạo!"  rồi  "Context đã khởi động xong"
// BeanFactory (lazy): chỉ tạo khi gọi getBean()
DefaultListableBeanFactory factory = new DefaultListableBeanFactory();
new AnnotatedBeanDefinitionReader(factory).register(MyBean.class);
System.out.println("Factory đã sẵn sàng");
MyBean bean = factory.getBean(MyBean.class);   // lúc này mới tạo
// Output: "Factory đã sẵn sàng"  rồi  ">>> MyBean được tạo!"
```

Vì sao eager là fail fast. Thiếu bean PaymentGateway thì ApplicationContext crash ngay lúc start (NoSuchBeanDefinitionException); BeanFactory lazy chỉ nổ khi có request đầu tiên cần OrderService, thường là trên production. Muốn lazy cho từng bean: dùng @Lazy.

Event publishing (ApplicationContext có, BeanFactory không): hai class giao tiếp mà không phụ thuộc trực tiếp.

```java
@Service
public class OrderService {
    private final ApplicationEventPublisher publisher;

    public OrderService(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    public void createOrder() {
        publisher.publishEvent(new OrderCreatedEvent(1L));
    }
}

@Component
public class EmailListener {
    @EventListener
    public void onOrderCreated(OrderCreatedEvent e) {
        System.out.println("Gửi email cho order " + e.getOrderId());
    }
}
```

BeanPostProcessor tự đăng ký: với ApplicationContext, class implement BeanPostProcessor tự động được áp dụng cho mọi bean. Với BeanFactory thuần phải tự gọi factory.addBeanPostProcessor(...).

### C3. Bẫy phỏng vấn: prototype bean trong singleton bean

#### C3.1 Nhắc nhanh về scope

- singleton (mặc định): cả container chỉ có 1 instance.

- prototype: mỗi lần container được yêu cầu bean (getBean hoặc lúc inject) thì tạo 1 instance mới.

#### C3.2 Cái bẫy

Inject prototype vào singleton thì prototype chỉ được resolve một lần, lúc singleton được tạo. Bạn giữ mãi cùng một instance, không phải instance mới mỗi lần dùng.

```java
@Component
@Scope("prototype")
public class ShoppingCart {
    private final List<String> items = new ArrayList<>();
    public void add(String item) { items.add(item); }
}

@Service // singleton
public class OrderService {
    private final ShoppingCart cart;

    public OrderService(ShoppingCart cart) { this.cart = cart; } // inject đúng 1 lần
    public void addItem(String item) { cart.add(item); }
}

// addItem("A"); addItem("B"); -> cùng một giỏ hàng [A, B]
```

Trong web app đây là bug nguy hiểm: dữ liệu user này lẫn sang user khác, thêm cả vấn đề thread-safety.

#### C3.3 Cách sửa

##### Cách 1: ObjectProvider<T> (khuyến nghị)

```java
@Service
public class OrderService {
    private final ObjectProvider<ShoppingCart> cartProvider;

    public OrderService(ObjectProvider<ShoppingCart> cartProvider) {
        this.cartProvider = cartProvider;
    }

    public void addItem(String item) {
        ShoppingCart cart = cartProvider.getObject(); // mỗi lần = instance mới
        cart.add(item);
    }
}
```

Provider<T> của JSR-330 hoạt động tương tự nhưng method là .get(). ObjectProvider tiện hơn vì có getIfAvailable(), getIfUnique(), stream().

##### Cách 2: Scoped proxy

```java
@Component
@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)
public class ShoppingCart { ... }
```

Spring inject một proxy (CGLIB). Mỗi lời gọi method proxy lấy instance prototype mới từ container. Lưu ý: cart.add("A") rồi cart.getItems() thao tác trên hai instance khác nhau, nên chỉ hợp với bean stateless hoặc mỗi lời gọi độc lập. Class không được final. Scoped proxy phổ biến hơn với scope request/session.

##### Cách 3 (ít dùng): ctx.getBean()

Chạy được nhưng là Service Locator, gắn code vào Spring, ngược tinh thần IoC.

| Cách | Mỗi lần được gì | Khi nào dùng |
| --- | --- | --- |
| Inject trực tiếp | 1 instance duy nhất (cái bẫy) | Không dùng cho mục đích “mỗi lần một cái mới” |
| ObjectProvider / Provider | Instance mới mỗi lần getObject()/get() | Mặc định nên dùng |
| Scoped proxy | Instance mới mỗi lần gọi method | Bean stateless, hoặc scope request/session |
| ctx.getBean() | Instance mới mỗi lần gọi | Tránh (Service Locator) |

CÂU TRẢ LỜI PHỎNG VẤN

Singleton chỉ được wire một lần lúc khởi tạo, nên inject prototype vào singleton thì prototype cũng chỉ được tạo một lần và giữ mãi. Để lấy instance mới mỗi lần dùng, tôi inject ObjectProvider<T> và gọi getObject() mỗi lần cần, hoặc dùng scoped proxy với ScopedProxyMode.TARGET_CLASS, khi đó Spring inject một proxy và mỗi lần gọi method sẽ resolve instance mới từ container.

### C4. Bean lifecycle

#### C4.1 Tổng quan 7 bước

| Bước | Việc xảy ra | Ghi chú |
| --- | --- | --- |
| 1 | Instantiate (gọi constructor) | Setter/field injection chưa chạy |
| 2 | Populate properties | Tiêm dependency qua setter/field |
| 3 | Aware callbacks | BeanNameAware, ApplicationContextAware… (ít dùng) |
| 4 | BeanPostProcessor.postProcessBeforeInitialization() |  |
| 5 | @PostConstruct → afterPropertiesSet() → init-method | Dependency đã đủ, nơi khởi tạo tài nguyên |
| 6 | BeanPostProcessor.postProcessAfterInitialization() | Có thể trả về proxy thay cho bean gốc |
|  | Bean sẵn sàng sử dụng |  |
| 7 | @PreDestroy → destroy() → destroy-method | Chỉ singleton, khi context đóng |

#### C4.2 Code chứng minh thứ tự

```java
@Component
public class DemoBean implements BeanNameAware, ApplicationContextAware,
        InitializingBean, DisposableBean {

    public DemoBean() { System.out.println("1. Constructor"); }

    @Autowired
    public void setDep(Dependency dep) {
        System.out.println("2. Populate properties");
    }

    public void setBeanName(String name) {
        System.out.println("3a. BeanNameAware: " + name);
    }

    public void setApplicationContext(ApplicationContext c) {
        System.out.println("3b. ApplicationContextAware");
    }

    @PostConstruct
    void postConstruct() { System.out.println("5a. @PostConstruct"); }

    public void afterPropertiesSet() {
        System.out.println("5b. afterPropertiesSet()");
    }

    public void customInit() {
        System.out.println("5c. init-method");
    } // @Bean(initMethod=...)

    @PreDestroy
    void preDestroy() { System.out.println("7a. @PreDestroy"); }

    public void destroy() {
        System.out.println("7b. DisposableBean.destroy()");
    }
}
```

#### C4.3 BeanPostProcessor – điểm mở rộng cốt lõi

| Tính năng | BPP thực hiện |
| --- | --- |
| @Autowired, @Value | AutowiredAnnotationBeanPostProcessor |
| @PostConstruct, @PreDestroy | CommonAnnotationBeanPostProcessor |
| @Transactional, AOP | AbstractAutoProxyCreator (bọc bean thành proxy) |
| @Async | AsyncAnnotationBeanPostProcessor |

@PostConstruct là lựa chọn nên dùng hơn InitializingBean vì là annotation chuẩn (jakarta.annotation), không ép class implement interface của Spring.

#### C4.4 Prototype chỉ đi qua bước 1–6

Container tạo prototype rồi giao hẳn cho bên gọi, không giữ tham chiếu, nên @PreDestroy không bao giờ được gọi. Nếu prototype giữ tài nguyên (connection, thread pool), bạn phải tự dọn. (Muốn container dọn hộ phải tự gọi ConfigurableBeanFactory.destroyBean(bean).)

#### C4.5 Bẫy hay gặp

- Dùng dependency trong constructor khi dùng field injection → NullPointerException (bước 2 chưa chạy). Chuyển logic sang @PostConstruct hoặc dùng constructor injection.

- @PostConstruct ném exception → bean tạo thất bại; với singleton thì cả app fail khi khởi động.

- Gọi method @Transactional trong @PostConstruct → transaction chưa hoạt động, vì proxy chỉ được tạo ở bước 6 (sau bước 5). Chờ ApplicationReadyEvent hoặc SmartInitializingSingleton.

- Self-invocation: gọi this.method() có @Transactional trong cùng bean sẽ bỏ qua proxy, annotation không có tác dụng.

CÂU TRẢ LỜI PHỎNG VẤN

Vòng đời bean gồm: instantiate bằng constructor, populate properties, Aware callbacks, postProcessBeforeInitialization, các init callback (@PostConstruct, afterPropertiesSet, init-method), postProcessAfterInitialization, rồi bean sẵn sàng; khi context đóng thì gọi destroy callback. BeanPostProcessor là điểm mở rộng cốt lõi: AOP proxy, @Transactional, @Async, @Autowired đều cài qua nó, và ở bước after-init nó có thể trả về proxy thay cho bean gốc. Tôi ưu tiên @PostConstruct hơn InitializingBean vì không gắn class vào interface Spring. Prototype bean chỉ đi qua bước 1-6, container không quản lý destroy nên @PreDestroy không bao giờ được gọi.

GHI CHÚ – PHẦN GIẢI THÍCH LẠI: Bean lifecycle – giải thích đơn giản bằng ví dụ quán cà phê

Mỗi bean giống một nhân viên, Spring là chủ quán. Chỉ cần nhớ thứ tự: tạo → đưa đồ nghề → chuẩn bị → làm việc → dọn dẹp.

Bước 1: tuyển người (chưa có đồ nghề) = constructor. Bước 2: phát tạp dề, máy pha cà phê = tiêm dependency. Bước 3: nói tên quán, địa chỉ = Aware (bỏ qua cũng được). Bước 4: kiểm tra đồ nghề lần cuối = BPP before. Bước 5: tự lau bàn, bật máy = @PostConstruct. Bước 6: chủ quán có thể phát thêm “vỏ bọc” = BPP after (proxy). Cuối ngày: tắt máy, khóa cửa = @PreDestroy.

Phần quan trọng nhất chỉ gồm 4 bước:

```java
@Component
public class MyService {
    private final Repo repo;

    public MyService(Repo repo) { // 1. tạo + nhận dependency
        this.repo = repo;
    }

    @PostConstruct void init() { } // 2. chuẩn bị (dependency đã đủ)
    public void work() { } // 3. làm việc
    @PreDestroy void cleanup() { } // 4. dọn dẹp khi app tắt
}
```

BeanPostProcessor hiểu đơn giản: một “trạm kiểm tra” mà mọi bean đều phải đi qua, có thể sửa hoặc thay bean bằng một bản bọc bên ngoài (proxy).

Ví dụ @Transactional: bạn viết pay() không hề có code mở transaction. Ở bước 6, BPP thấy @Transactional nên bọc PaymentService trong proxy. Ai inject PaymentService thực ra nhận cái vỏ bọc:

```text
Người khác gọi pay()
|
[Proxy bọc ngoài]
1. Mở transaction
2. Gọi pay() thật   <- code của bạn
3. Thành công thì commit, lỗi thì rollback
|
PaymentService thật
```

Đó là toàn bộ “phép màu” của @Transactional, @Async và AOP.

GHI CHÚ – PHẦN GIẢI THÍCH LẠI: Vì sao prototype không có bước 7 (@PreDestroy)

Ý chính: container chỉ gọi @PreDestroy cho những bean mà nó còn giữ trong tay. Prototype thì container tạo xong là buông tay, nên không còn gì để gọi.

Singleton: container cất bean vào một “cái kho” (một Map bên trong). Khi app tắt, nó duyệt kho và gọi @PreDestroy cho từng bean.

Prototype: container tạo xong đưa luôn cho bạn, không cất vào kho:

```java
ProtoBean a = provider.getObject();  // container tạo mới, đưa cho bạn
ProtoBean b = provider.getObject();  // tạo thêm cái nữa, đưa cho bạn
```

```text
Kho của container: (không có ProtoBean nào)
Trong tay bạn:     a -> [ProtoBean #1],  b -> [ProtoBean #2]
```

Container không nhớ đã tạo bao nhiêu cái hay chúng đang ở đâu (có thể còn dùng, đã bỏ, hoặc đã bị Java dọn rác), nên khi app tắt không có danh sách để gọi @PreDestroy. Chạy thử: in ra “init” hai lần, không có “destroy”.

Hậu quả: nếu prototype mở tài nguyên thì không ai đóng hộ, bạn phải tự đóng:

```java
FileWriterBean bean = provider.getObject();
try {
    bean.write("hello");
} finally {
    bean.close(); // tự gọi, vì container sẽ không gọi
}
```

Câu nhớ nhanh: “Container chỉ dọn những gì nó còn giữ.”

### C5. Circular dependency (phụ thuộc vòng)

#### C5.1 Vấn đề

A cần B, B lại cần A. Để tạo A cần B hoàn chỉnh, để tạo B cần A hoàn chỉnh, nên không ai tạo được trước (gà và trứng).

```java
@Service
public class OrderService {
    public OrderService(InventoryService inventoryService) { }
}

@Service
public class InventoryService {
    public InventoryService(OrderService orderService) { } // vòng tròn!
}
```

#### C5.2 Constructor injection: không giải được

Constructor cần object đã tạo xong để làm tham số, mà không có object nào xong trước. Spring báo lỗi ngay lúc khởi động (BeanCurrentlyInCreationException): đây là fail fast, và được xem là feature chứ không phải limitation vì vòng phụ thuộc gần như luôn là lỗi thiết kế.

#### C5.3 Field/Setter injection: Spring “lách” được

Vì field/setter cho phép tạo object rỗng trước, gán dependency sau. Cơ chế là three-level cache (singletonObjects, earlySingletonObjects, singletonFactories):

1. Tạo OrderService bằng constructor rỗng     -> object tồn tại, field còn null

2. Cất "bản nháp" OrderService vào cache sớm

3. Điền property của OrderService -> cần InventoryService -> đi tạo InventoryService

4. Điền property của InventoryService -> cần OrderService -> lấy BẢN NHÁP từ cache

5. InventoryService hoàn chỉnh

6. Quay lại điền xong OrderService

Object là cùng một tham chiếu nên đến cuối bản nháp vẫn được điền đầy đủ. Constructor không làm được vì ở bước 1 nó cần luôn InventoryService, nên không có “bản nháp” nào để cất vào cache.

Lưu ý: từ Spring Boot 2.6, circular reference bị cấm mặc định kể cả với field/setter injection. Có thể bật lại bằng spring.main.allow-circular-references=true nhưng không nên.

#### C5.4 Cách sửa đúng

##### Cách 1 (tốt nhất): tách phần chung ra bean thứ ba

```text
Trước:  Order <-> Inventory
Sau:    Order -> StockChecker <- Inventory
```

```java
@Service
public class StockChecker {
    public boolean isAvailable(Long productId) { ... }
}

@Service
public class OrderService {
    public OrderService(StockChecker s) { ... }
}

@Service
public class InventoryService {
    public InventoryService(StockChecker s) { ... }
}
```

##### Cách 2: dùng event để bỏ một chiều phụ thuộc

InventoryService phát StockReducedEvent qua ApplicationEventPublisher thay vì gọi trực tiếp OrderService; OrderService lắng nghe bằng @EventListener.

##### Cách 3: gộp lại nếu hai class thực chất là một

##### Cách 4 (lối thoát cuối cùng): @Lazy

```java
@Service
public class OrderService {
    public OrderService(@Lazy InventoryService inventoryService) { ... }
}
```

Spring đưa vào một proxy rỗng; khi gọi method đầu tiên proxy mới lấy bean thật, nên vòng bị phá. Chỉ dùng khi không thể refactor vì nó che giấu vấn đề thiết kế.

| Cách inject | Có vòng thì sao? | Ghi chú |
| --- | --- | --- |
| Constructor | Lỗi ngay lúc start | Nên như vậy, phát hiện sớm |
| Field/Setter | Boot 2.6+ cũng lỗi mặc định; trước đó chạy nhờ three-level cache | Che giấu lỗi thiết kế |
| Constructor + @Lazy | Chạy được nhờ proxy | Lối thoát cuối cùng |

CÂU TRẢ LỜI PHỎNG VẤN

Circular dependency là khi A cần B và B cần A. Với field hoặc setter injection, Spring giải quyết bằng three-level cache: tạo object trước, lộ ra tham chiếu sớm chưa điền property cho bean kia dùng, rồi điền nốt sau. Với constructor injection thì không giải được vì constructor cần dependency đã hoàn chỉnh, nên app fail lúc khởi động với BeanCurrentlyInCreationException. Tôi coi đó là điều tốt vì vòng phụ thuộc thường là lỗi thiết kế. Cách sửa đúng là tách logic chung ra bean thứ ba hoặc dùng event; nếu bắt buộc thì dùng @Lazy trên một tham số constructor. Từ Spring Boot 2.6, circular reference bị cấm mặc định kể cả với field injection.

### C6. Bảng ôn nhanh Spring

| Chủ đề | Ý nhớ nhanh |
| --- | --- |
| Embedded server | Server nằm trong JAR; mỗi service tự chứa, hợp Docker |
| JarLauncher | Đọc JAR lồng JAR mà classloader chuẩn không đọc được |
| IoC vs DI | IoC là nguyên lý; DI là kỹ thuật (constructor > setter > field) |
| ApplicationContext | Eager singleton, fail fast, có event/i18n/BPP tự động |
| Prototype trong singleton | Chỉ resolve 1 lần; dùng ObjectProvider hoặc scoped proxy |
| Lifecycle | Tạo → tiêm → @PostConstruct → dùng → @PreDestroy |
| BeanPostProcessor | Trạm kiểm tra bọc proxy: @Transactional, @Async, AOP |
| Prototype destroy | Container không giữ nên không gọi @PreDestroy; tự dọn |
| Circular dependency | Constructor: lỗi ngay; field: three-level cache (Boot 2.6+ cũng cấm); sửa bằng bean thứ ba/event/@Lazy |

## Phần D – Chưa học (theo checklist)

OOP 4 tính chất, Abstract class vs Interface, String/StringBuilder/StringBuffer (phần chi tiết), Collections, phần còn lại của Multithreading, Hibernate, Microservices, Coding và Testing, cùng các chủ đề Spring chưa có trong Phần C. Xem chi tiết trong file EPAM_Java_Study_Checklist.xlsx.
