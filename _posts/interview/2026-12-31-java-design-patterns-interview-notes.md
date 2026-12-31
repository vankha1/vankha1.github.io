---
layout: interview-post
title: "Java Design Patterns: Interview Notes"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Study notes on effective immutability, Builder, Prototype, Decorator, and Observer patterns."
---

Tổng hợp nội dung đã trao đổi trong cuộc hội thoại

Java Backend Interview Study Notes

| Chủ đề | Nội dung trọng tâm |
| --- | --- |
| Effective Immutability | final reference, defensive copy, immutable collection, shallow vs deep copy |
| Builder Pattern | Tạo object có nhiều tham số tùy chọn, fluent API, validation, immutable product |
| Prototype Pattern | Tạo object bằng cách sao chép prototype, Cloneable, shallow vs deep copy |
| Decorator Pattern | Bọc object để bổ sung hành vi, composition, delegation, stacking decorators |
| Observer Pattern | Đăng ký observer, phát event, push vs pull, Java/Spring events, Kafka |

## 1. Effective Immutability – Tính bất biến trong thực tế

Một object immutable là object có trạng thái không thể thay đổi sau khi được tạo. Tuy nhiên, khai báo reference là final không đồng nghĩa object được tham chiếu là immutable.

### 1.1 final reference không làm object immutable

```java
final List<String> names = new ArrayList<>();

names.add("Alice");       // Hợp lệ
names.add("Bob");         // Hợp lệ
// names = new ArrayList<>(); // Không hợp lệ
```

final chỉ ngăn việc gán reference names sang một object khác. Nó không ngăn việc thay đổi nội dung của object List đang được tham chiếu.

### 1.2 Defensive copy

Defensive copy tạo bản sao dữ liệu đầu vào hoặc đầu ra để code bên ngoài không thể thay đổi trạng thái nội bộ của object.

```java
public final class Team {
    private final List<String> members;

    public Team(List<String> members) {
        this.members = new ArrayList<>(members);
    }

    public List<String> getMembers() {
        return new ArrayList<>(members);
    }
}
```

- Copy trong constructor: tránh caller giữ list gốc và sửa trạng thái nội bộ.

- Copy trong getter: tránh caller nhận được reference nội bộ rồi sửa trực tiếp.

### 1.3 Unmodifiable view vs independent copy

```java
List<String> original = new ArrayList<>();
original.add("A");

List<String> view = Collections.unmodifiableList(original);
List<String> copy = List.copyOf(original);

original.add("B");

// view nhìn thấy ["A", "B"] vì nó là view của original.
// copy vẫn là ["A"] vì nó là snapshot không sửa được.
```

| Cách tạo | Có thể sửa qua reference trả về? | Thay đổi theo list gốc? |
| --- | --- | --- |
| Collections.unmodifiableList(original) | Không | Có – đây là unmodifiable view |
| List.copyOf(original) | Không | Không – tạo collection độc lập về cấu trúc |
| new ArrayList<>(original) | Có | Không – bản sao độc lập nhưng mutable |

### 1.4 Shallow copy và deep copy

- Shallow copy: tạo object/container mới nhưng các reference đến object con vẫn có thể được chia sẻ.

- Deep copy: sao chép cả các object mutable được tham chiếu, theo mức độ cần thiết của mô hình dữ liệu.

Lưu ý: List.copyOf chỉ tạo collection không sửa được và sao chép cấu trúc list; nó không làm các phần tử mutable bên trong trở nên immutable.

### 1.5 Checklist thiết kế immutable class

- Khai báo class là final hoặc kiểm soát việc subclass có thể phá vỡ tính bất biến.

- Khai báo fields là private final.

- Không cung cấp setter hoặc API làm thay đổi trạng thái.

- Defensive copy dữ liệu mutable ở constructor.

- Không trả trực tiếp reference đến dữ liệu mutable nội bộ.

- Cân nhắc deep copy nếu phần tử bên trong cũng mutable.

## 2. Builder Pattern

Builder là Creational Design Pattern, giúp tạo object phức tạp từng bước, đặc biệt hữu ích khi constructor có nhiều tham số hoặc nhiều tham số tùy chọn.

### 2.1 Vấn đề: telescoping constructors

```java
User(String name) { ... }
User(String name, int age) { ... }
User(String name, int age, String email) { ... }
User(String name, int age, String email, String address) { ... }
```

Nhiều constructor overload làm API khó đọc, dễ truyền nhầm tham số cùng kiểu và khó mở rộng.

### 2.2 Cách triển khai

```java
public class User {
    private final String name;
    private final int age;
    private final String email;

    private User(Builder builder) {
        this.name = builder.name;
        this.age = builder.age;
        this.email = builder.email;
    }

    public static class Builder {
        private final String name;
        private int age;
        private String email;

        public Builder(String name) {
            this.name = name;
        }

        public Builder age(int age) {
            this.age = age;
            return this;
        }

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public User build() {
            if (age < 0) {
                throw new IllegalArgumentException("Invalid age");
            }
            return new User(this);
        }
    }
}

// Usage
User user = new User.Builder("Alice")
    .age(25)
    .email("alice@example.com")
    .build();
```

### 2.3 Cách hoạt động

1. Client tạo Builder, thường truyền các trường bắt buộc vào constructor của Builder.

1. Client gọi các method fluent như age() và email(); mỗi method cập nhật Builder rồi trả về this.

1. build() kiểm tra dữ liệu và tạo Product cuối cùng.

1. Product có thể immutable nếu fields là final, không có setter và không lộ reference mutable.

### 2.4 Những điểm cần hiểu rõ

- Builder thường mutable trong quá trình cấu hình; Product được tạo ra có thể immutable.

- Validation thường được đặt trong build() để đảm bảo object hoàn chỉnh hợp lệ.

- Builder giúp tránh constructor có quá nhiều tham số và tăng khả năng đọc hiểu.

- Lombok @Builder tự sinh phần lớn boilerplate, nhưng cần hiểu rõ validation và default values.

### 2.5 Khi nào nên dùng?

- Object có nhiều tham số tùy chọn.

- Có nhiều trường cùng kiểu, dễ truyền nhầm theo vị trí.

- Muốn API khởi tạo object dễ đọc và có validation tập trung.

- Không nhất thiết dùng Builder cho object nhỏ chỉ có một hoặc hai tham số.

## 3. Prototype Pattern

Prototype là Creational Design Pattern, tạo object mới bằng cách sao chép một object mẫu (prototype) đã tồn tại thay vì khởi tạo từ đầu.

### 3.1 Ý tưởng và trường hợp sử dụng

Hữu ích khi quá trình tạo object tốn kém, object có nhiều cấu hình ban đầu hoặc cần tạo nhiều object có trạng thái gần giống nhau rồi tùy chỉnh một vài thuộc tính.

### 3.2 Cloneable và clone()

```java
class Address implements Cloneable {
    String city;

    Address(String city) {
        this.city = city;
    }

    @Override
    public Address clone() {
        try {
            return (Address) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}

class Person implements Cloneable {
    String name;
    Address address;

    Person(String name, Address address) {
        this.name = name;
        this.address = address;
    }

    @Override
    public Person clone() {
        try {
            return (Person) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}
```

Cloneable là marker interface: nó không khai báo clone() public; nó đánh dấu rằng Object.clone() được phép tạo bản sao field-level cho class đó. super.clone() mặc định thực hiện shallow copy.

### 3.3 Shallow copy vs deep copy với Prototype

```java
Address address = new Address("Hanoi");
Person original = new Person("An", address);

Person copied = original.clone();

copied.name = "Binh";
copied.address.city = "Da Nang";

// Với shallow copy, original.address và copied.address
// cùng trỏ đến một Address object.
```

Muốn deep copy, cần sao chép cả object con mutable, ví dụ trong Person.clone() gọi address.clone(). Một lựa chọn khác là copy constructor.

```java
class Person {
    private final String name;
    private final Address address;

    Person(Person other) {
        this.name = other.name;
        this.address = new Address(other.address);
    }
}
```

### 3.4 Vì sao copy constructor thường được ưu tiên?

- API rõ ràng và dễ kiểm soát trường nào được sao chép.

- Không bị ràng buộc bởi thiết kế clone() của Object.

- Có thể chủ động deep copy và xử lý immutable fields.

- Tránh một số hạn chế, tính khó hiểu và rủi ro của Cloneable.

Phỏng vấn: Cloneable không tự động tạo deep copy. super.clone() mặc định là shallow copy.

## 4. Decorator Pattern

Decorator là Structural Design Pattern, cho phép bổ sung trách nhiệm/hành vi cho một object bằng cách bọc nó trong một object khác có cùng interface, thay vì tạo thêm nhiều subclass.

### 4.1 Vấn đề: subclass explosion

Ví dụ đồ uống có nhiều tùy chọn milk, caramel, whipped cream. Nếu tạo subclass cho mọi tổ hợp, số lượng class tăng nhanh và khó bảo trì.

### 4.2 Cấu trúc

| Thành phần | Vai trò |
| --- | --- |
| Component | Interface chung cho object gốc và decorator. |
| Concrete Component | Object cơ bản cung cấp hành vi ban đầu. |
| Base Decorator | Giữ reference đến Component và delegate lời gọi. |
| Concrete Decorator | Bổ sung hành vi trước/sau khi delegate. |

### 4.3 Ví dụ Coffee

```java
interface Coffee {
    String description();
    double cost();
}

class SimpleCoffee implements Coffee {
    public String description() {
        return "Coffee";
    }

    public double cost() {
        return 2.0;
    }
}

abstract class CoffeeDecorator implements Coffee {
    protected final Coffee coffee;

    protected CoffeeDecorator(Coffee coffee) {
        this.coffee = coffee;
    }
}

class MilkDecorator extends CoffeeDecorator {
    MilkDecorator(Coffee coffee) {
        super(coffee);
    }

    public String description() {
        return coffee.description() + ", Milk";
    }

    public double cost() {
        return coffee.cost() + 0.5;
    }
}

class CaramelDecorator extends CoffeeDecorator {
    CaramelDecorator(Coffee coffee) {
        super(coffee);
    }

    public String description() {
        return coffee.description() + ", Caramel";
    }

    public double cost() {
        return coffee.cost() + 0.7;
    }
}

// Compose decorators
Coffee coffee = new CaramelDecorator(
    new MilkDecorator(new SimpleCoffee())
);

System.out.println(coffee.description());
System.out.println(coffee.cost());
```

Decorator giữ một Coffee bên trong và vẫn triển khai Coffee. Vì vậy decorator có thể được dùng ở bất cứ nơi nào cần Coffee. Các decorator có thể lồng nhau và cộng dồn hành vi.

### 4.4 Ví dụ thực tế: Java I/O

```java
InputStream input = new BufferedInputStream(
    new GZIPInputStream(
        new FileInputStream("file.gz")
    )
);
```

- FileInputStream đọc bytes từ file.

- GZIPInputStream giải nén dữ liệu.

- BufferedInputStream bổ sung buffering để giảm số lần đọc trực tiếp.

### 4.5 Decorator vs Inheritance vs Proxy

| Cách tiếp cận | Mục đích chính | Đặc điểm |
| --- | --- | --- |
| Inheritance | Mở rộng hành vi qua subclass. | Quan hệ compile-time; có thể dẫn đến nhiều subclass. |
| Decorator | Thêm trách nhiệm cho object. | Bọc object cùng interface; có thể kết hợp nhiều decorator runtime. |
| Proxy | Kiểm soát truy cập đến object thật. | Đại diện cho object khác; thường thêm access control, lazy loading, remote access hoặc logging. |

Lưu ý: Thứ tự decorator có thể làm thay đổi kết quả, nhất là khi decorator biến đổi input/output hoặc có side effect.

## 5. Observer Pattern

Observer là Behavioral Design Pattern cho phép một object (Subject) thông báo đến nhiều object khác (Observers) khi trạng thái của nó thay đổi, mà không cần phụ thuộc vào các class cụ thể.

### 5.1 Vấn đề và giải pháp

Ví dụ đơn hàng chuyển sang SHIPPED cần gửi email, SMS và push notification. Nếu OrderService gọi trực tiếp từng service, nó sẽ biết quá nhiều implementation. Observer cho phép các service đăng ký nhận event qua một interface chung.

### 5.2 Các thành phần

| Thành phần | Trách nhiệm |
| --- | --- |
| Subject / Publisher | Quản lý observer, subscribe/unsubscribe và phát thông báo. |
| Observer | Interface định nghĩa phương thức nhận thông báo, ví dụ update(). |
| Concrete Observer | Thực hiện hành động cụ thể khi nhận event. |

### 5.3 Ví dụ Java

```java
record OrderEvent(Long orderId, String status) {}

interface OrderObserver {
    void update(OrderEvent event);
}

class EmailNotification implements OrderObserver {
    public void update(OrderEvent event) {
        System.out.println("Email for order " + event.orderId());
    }
}

class SmsNotification implements OrderObserver {
    public void update(OrderEvent event) {
        System.out.println("SMS for order " + event.orderId());
    }
}

class OrderEventPublisher {
    private final List<OrderObserver> observers = new ArrayList<>();

    public void subscribe(OrderObserver observer) {
        observers.add(observer);
    }

    public void unsubscribe(OrderObserver observer) {
        observers.remove(observer);
    }

    public void publish(OrderEvent event) {
        for (OrderObserver observer : observers) {
            observer.update(event);
        }
    }
}

// Usage
OrderEventPublisher publisher = new OrderEventPublisher();
publisher.subscribe(new EmailNotification());
publisher.subscribe(new SmsNotification());
publisher.publish(new OrderEvent(1001L, "SHIPPED"));
```

### 5.4 Push Model vs Pull Model

| Tiêu chí | Push | Pull |
| --- | --- | --- |
| Cách truyền dữ liệu | Subject truyền payload vào update(event). | Subject báo có thay đổi; observer tự truy vấn. |
| Ưu điểm | Không cần gọi thêm để lấy payload. | Observer tự chọn dữ liệu cần đọc. |
| Đánh đổi | Observer phụ thuộc cấu trúc event. | Observer phụ thuộc API truy vấn của Subject. |

### 5.5 Ứng dụng trong Java và Spring

```java
// Swing listener
button.addActionListener(event ->
    System.out.println("Button clicked!")
);

// Spring event publisher
publisher.publishEvent(new OrderShippedEvent(orderId));

// Spring event listener
@EventListener
public void handle(OrderShippedEvent event) {
    // Handle event
}
```

Java có ActionListener và PropertyChangeListener. Spring có ApplicationEventPublisher và @EventListener. Spring application events mặc định được xử lý đồng bộ; có thể cấu hình async.

### 5.6 Observer vs Pub/Sub vs Kafka

| Tiêu chí | Observer | Pub/Sub và Kafka |
| --- | --- | --- |
| Phạm vi | Thường trong cùng process. | Có thể giao tiếp giữa các process/máy. |
| Giao tiếp | Subject gọi trực tiếp update(). | Publisher gửi message qua broker/channel. |
| Lưu trữ | Không mặc định. | Kafka lưu record theo retention policy. |
| Độ phức tạp | Đơn giản, thường dùng trong ứng dụng. | Có broker, network, delivery và consumer management. |

Kafka không phải Observer Pattern. Kafka có tư tưởng publish/subscribe tương tự nhưng là distributed messaging platform với topic, broker, consumer groups, offsets và persistence.

### 5.7 Những lưu ý production

- Memory leak nếu Subject giữ reference đến observer đã hết vòng đời mà không unsubscribe.

- Thread safety nếu nhiều thread đồng thời đăng ký, hủy đăng ký hoặc publish.

- Exception isolation: một observer lỗi không nên vô tình ngăn các observer khác được gọi nếu yêu cầu nghiệp vụ cần xử lý tất cả.

- Performance: thông báo đồng bộ đến nhiều observer có thể làm chậm luồng gọi.

- Ordering: không nên dựa vào thứ tự observer nếu contract không đảm bảo.

## 6. So sánh nhanh các chủ đề

| Chủ đề | Nhóm / loại | Mục tiêu chính | Từ khóa cần nhớ |
| --- | --- | --- | --- |
| Effective Immutability | Nguyên tắc thiết kế object | Bảo vệ trạng thái object khỏi thay đổi ngoài ý muốn. | final, defensive copy, shallow/deep copy |
| Builder | Creational | Tạo object phức tạp với nhiều tùy chọn. | fluent API, build(), validation |
| Prototype | Creational | Tạo object bằng cách sao chép object mẫu. | clone(), Cloneable, copy constructor |
| Decorator | Structural | Bổ sung hành vi bằng cách bọc object. | composition, delegation, wrapper |
| Observer | Behavioral | Thông báo nhiều object khi có thay đổi. | subject, observer, event, listener |

## 7. Câu hỏi tự kiểm tra khi phỏng vấn

Tại sao final reference không làm object immutable?

Vì final chỉ ngăn gán reference sang object khác; object được tham chiếu vẫn có thể mutable.

Defensive copy trong constructor và getter giải quyết điều gì?

Ngăn caller thay đổi dữ liệu đầu vào sau khi truyền vào và ngăn caller sửa trực tiếp trạng thái nội bộ qua getter.

List.copyOf() có phải deep copy không?

Không. Nó tạo collection không sửa được và độc lập về cấu trúc, nhưng không deep-copy các phần tử mutable.

Builder giải quyết vấn đề nào của telescoping constructors?

Giảm số constructor overload, làm rõ tham số tùy chọn, tăng readability và tập trung validation.

Builder có immutable không?

Thông thường Builder mutable trong lúc cấu hình; object cuối cùng được tạo bởi build() có thể immutable.

Cloneable và super.clone() tạo deep copy không?

Không. super.clone() mặc định tạo shallow copy; object con mutable vẫn có thể bị chia sẻ.

Vì sao copy constructor thường dễ kiểm soát hơn clone()?

Copy constructor thể hiện rõ logic sao chép và cho phép chủ động chọn shallow/deep copy mà không phụ thuộc Cloneable.

Decorator khác inheritance như thế nào?

Inheritance mở rộng qua subclass; Decorator bọc một object cùng interface và có thể kết hợp nhiều hành vi lúc runtime.

Decorator khác Proxy như thế nào?

Decorator tập trung bổ sung trách nhiệm; Proxy tập trung kiểm soát truy cập đến object thật, dù cấu trúc có thể giống nhau.

Observer có luôn asynchronous không?

Không. Triển khai truyền thống gọi update() trực tiếp nên thường synchronous.

Observer khác Kafka ở điểm nào?

Observer thường là giao tiếp trực tiếp trong process; Kafka là distributed messaging platform có broker và lưu trữ message.

## 8. Checklist ôn tập cuối cùng

- Giải thích được vấn đề mà từng pattern/nguyên tắc giải quyết.

- Vẽ hoặc mô tả được các thành phần và quan hệ giữa chúng.

- Tự viết được ví dụ Java tối giản mà không nhìn tài liệu.

- Giải thích được trade-off và các lỗi thường gặp.

- Liên hệ được với API/framework thực tế trong Java hoặc Spring.

- Phân biệt được các khái niệm dễ nhầm: final vs immutable; shallow vs deep copy; Decorator vs Proxy; Observer vs Kafka.
