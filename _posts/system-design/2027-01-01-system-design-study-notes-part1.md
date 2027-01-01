---
layout: post
title: System Design Fundamentals – Part 1
categories: [system-design]
---

Được. Mình sẽ tổng hợp **Part 1 – Acing the System Design Interview (Zhiyong Tan)** thành một bộ study notes để bạn có thể sử dụng lâu dài khi ôn System Design và chuẩn bị phỏng vấn Backend Engineer.

Mình muốn giữ đúng tinh thần của tác giả, đồng thời ưu tiên những kiến thức có thể áp dụng vào thực tế thiết kế hệ thống.

**Cách mình sẽ tổ chức notes:**

1. **Core concepts:** Những kiến thức và nguyên lý quan trọng của từng chapter.
2. **Your highlights:** Những đoạn bạn đã highlight trong sách, được ưu tiên đưa vào notes và giải thích thêm.
3. **Trade-offs:** Vì sao chọn giải pháp A thay vì B, ưu và nhược điểm.
4. **Practical examples:** Ví dụ thực tế để dễ hình dung, đặc biệt với Java/Spring Boot, Microservices, Kafka, Redis và Database.
5. **Interview takeaways:** Những điều cần nhớ và cách trình bày khi được hỏi trong System Design Interview.

Phạm vi Part 1 gồm 6 chapters:

| Chapter | Nội dung                                    |
| ------- | ------------------------------------------- |
| 1       | A walkthrough of system design concepts     |
| 2       | A typical system design interview flow      |
| 3       | Non-functional requirements                 |
| 4       | Scaling databases                           |
| 5       | Distributed transactions                    |
| 6       | Common services for functional partitioning |

# **Part 1 – System Design Fundamentals**

Based on the uploaded book, including its highlighted passages · Chapters 1–6

## **0. The most important mindset**

Trước khi đi vào từng chapter, có một tư tưởng xuyên suốt cuốn sách:

> System design is a discussion about trade-offs, not about finding the perfect solution.

System Design không phải là tìm một kiến trúc hoàn hảo. Đó là quá trình lựa chọn giải pháp phù hợp nhất với requirements, resources và constraints.

Ví dụ:

| Design choice      | Benefit                | Trade-off                      |
| ------------------ | ---------------------- | ------------------------------ |
| Caching            | Lower latency          | Stale data, cache invalidation |
| Replication        | Higher availability    | Consistency complexity         |
| Sharding           | Higher write capacity  | More complex queries           |
| Microservices      | Independent deployment | Distributed complexity         |
| Denormalization    | Faster reads           | Data duplication               |
| Strong consistency | Reliable data state    | Higher latency/coordination    |

**Điều cần nhớ khi phỏng vấn:**

Đừng chỉ nói: "I would use Redis."

Hãy trình bày:

1. Problem đang gặp phải là gì?
2. Tại sao giải pháp hiện tại không đáp ứng được?
3. Giải pháp mình lựa chọn là gì?
4. Có những alternatives nào?
5. Trade-offs của lựa chọn đó là gì?

Đây chính là cách thể hiện engineering maturity mà tác giả muốn truyền tải.

# **Chapter 1 – A Walkthrough of System Design Concepts**

## **1.1. Scaling a system**

Tác giả sử dụng ứng dụng Beigel (ứng dụng chia sẻ bài viết về các quán bagel) để giới thiệu cách scale một hệ thống từ nhỏ đến lớn.

Một hệ thống ban đầu có thể chỉ gồm:

- Client: Browser, iOS, Android.
- Backend: Stateless application.
- Database: Persistent storage.

Khi lượng traffic tăng, chúng ta dần bổ sung các thành phần.

### **A. GeoDNS**

[DNS-based traffic routing for global application deployment | Google Cloud Blog](https://images.openai.com/static-rsc-4/mMU4hViSQmflXmmTI-ZC5dTJI1sqY5jFDLwS6x5CwQszmClMYCrdYEY0SdpGgl1_VJisfEb1N_x04seQ1XWucMyTBnutcXm0bWnNX4sdfmx9Ypzb_ZaWy2WwcseyQ1HlNCWbYeen7IGLvc-3E-TDLJrTpoAyAsaJPnpE-Vb3Hew?purpose=inline)

[cloud.google.com](https://cloud.google.com/blog/products/networking/dns-based-traffic-routing-for-global-application-deployment?utm_source=chatgpt.com)

GeoDNS định tuyến người dùng đến server hoặc data center phù hợp dựa trên vị trí địa lý.

![Sơ đồ GeoDNS định tuyến người dùng đến region gần nhất](/images/system-design/part1/geodns.png)

Ví dụ:

- User ở Việt Nam → Singapore data center.
- User ở Mỹ → US data center.

**Benefits:**

- Giảm network latency.
- Phân phối traffic giữa các region.
- Hỗ trợ geographic redundancy.

**Trade-off:**

- Phức tạp hơn trong quản lý DNS và routing.
- Cần xử lý consistency giữa các regions.

### **B. Caching**

[The Good and the Bad of Redis In-Memory Database](https://images.openai.com/static-rsc-4/AVotunPY5X3uZX0cXc1iGwvsZIOQ_B9jsMTLqjfy9KPOscw3rZcoV-IVpeDLmSnzCMbvwrctVK5wQDG7DRKnjOOMPOGNp8eBSgduWXa7GC_K5TqJMDsboJ_1Yq1zQ-o6PRHKJdnrw0X2j4sEv8fT-Ont5ftCufT5W3foJLoo8hc?purpose=inline)

[altexsoft.com](https://www.altexsoft.com/blog/redis-pros-and-cons/?utm_source=chatgpt.com)

Caching lưu dữ liệu thường xuyên được truy cập ở một tầng storage nhanh hơn để giảm số lượng requests đến database hoặc backend.

![Sơ đồ caching giữa backend và database](/images/system-design/part1/caching.png)

Ví dụ:

```plaintext
Client
  |
Backend
  |
  +---- Redis Cache
  |       |
  |    Cache Hit -> Return data
  |
  +---- Database (Cache Miss)
```

Một số loại dữ liệu có thể cache:

- User profile.
- Product information.
- Frequently accessed records.
- Configuration.
- API responses.

**Trade-off:** Cache giúp cải thiện latency nhưng tạo ra vấn đề cache invalidation và stale data.

### **C. Content Delivery Network (CDN)**

[How to stop DDoS attacks? Protection & Prevention](https://images.openai.com/static-rsc-4/2OioOIQ1kriBGTNJ1YYM1pV0IvNrCwrDvQumq1DvEh1CHFJop4L6ttUV8LbdFDlZAiZgrlq5babk_EJ4tMhu37NPJKF9vqAYl0L9mo-M0Q5PHIMbNBBB_-RXW-NfxwkvM7jOCcbECuPl3fv1UxE_nHN1AMno8_QeVvuXg8km09U?purpose=inline)

[wallarm.com](https://www.wallarm.com/what/how-to-stop-ddos-attacks-with-a-small-budget?utm_source=chatgpt.com)

CDN phân phối static content thông qua các edge servers gần người dùng.

![Sơ đồ phân phối nội dung qua CDN](/images/system-design/part1/cdn.png)

Ví dụ:

Thay vì tất cả users trên thế giới tải avatar từ backend server tại Singapore, CDN có thể cache avatar tại các edge locations.

**Phù hợp với:**

- Images.
- Videos.
- CSS/JavaScript.
- Static files.

**Trade-off:**

- Giảm tải origin server và network latency.
- Phải quản lý cache expiration và invalidation.
- Không phải dữ liệu nào cũng phù hợp để cache trên CDN.

## **1.2. Horizontal scaling và Vertical scaling**

Hai cách mở rộng capacity:

|            | Vertical scaling               | Horizontal scaling               |
| ---------- | ------------------------------ | -------------------------------- |
| Cách làm   | Nâng cấp một server            | Thêm nhiều servers               |
| Ví dụ      | 4 CPU → 16 CPU                 | 2 instances → 10 instances       |
| Ưu điểm    | Đơn giản                       | Mở rộng linh hoạt                |
| Nhược điểm | Có giới hạn phần cứng, chi phí | Cần load balancing, coordination |

**Một điểm quan trọng:** Horizontal scaling thường yêu cầu ứng dụng có khả năng xử lý requests trên nhiều instances.

Đây là lý do stateless service rất hữu ích.

### **Stateless vs Stateful**

- **Stateless:** Mỗi request chứa đủ thông tin cần thiết để xử lý, không phụ thuộc vào session state lưu trong một instance cụ thể.
- **Stateful:** Instance phải giữ state giữa các requests.

Ví dụ:

Một Spring Boot service sử dụng JWT để xác thực:

```plaintext
Request 1 -> Instance A
Request 2 -> Instance B
Request 3 -> Instance C
```

Nếu JWT được verify độc lập tại từng instance và không phụ thuộc vào local session, request có thể được xử lý bởi bất kỳ instance nào.

Đây là một lợi thế lớn khi scale horizontally.

## **1.3. Load Balancer**

### Hình minh họa: Load Balancer

```mermaid
flowchart TB
    C[Clients] --> LB[Load Balancer]
    LB --> A[Backend Instance A]
    LB --> B[Backend Instance B]
    LB --> D[Backend Instance C]
    A --> DB[(Database)]
    B --> DB
    D --> DB
```

![Minh họa load balancer phân phối traffic](/images/system-design/part1/load-balancer.jpeg)


[Load Balancing 101: How Traffic Gets Distributed](https://images.openai.com/static-rsc-4/2sKwqmii7iRsuoDIy3kgc3YwMUevamLLG5gqu3jGxcCQqu4yBn_sjr9UyL1P5_yvRaefLBeAxb6Yc7Z4LZNakb1mPmtjHj0CUWNDfwz_Uamz6UYf3oQfylj-Wo8vR9D1yBuTHPmhv6HcWg-6AUJrw7cVo6R_jL_GxlWlXew0dc8?purpose=inline)

[systemdr.systemdrd.com](https://systemdr.systemdrd.com/p/load-balancing-101-how-traffic-gets?utm_source=chatgpt.com)

Load balancer phân phối requests đến nhiều backend hosts.

Theo phần highlight của bạn, cần đặc biệt nhớ:

| Type             | Layer              | Khả năng                                                    |
| ---------------- | ------------------ | ----------------------------------------------------------- |
| L4 Load Balancer | Transport – TCP    | Routing dựa trên network/transport information              |
| L7 Load Balancer | Application – HTTP | Routing dựa trên HTTP request, URI, headers, authentication |

Ví dụ:

- L4: Phân phối TCP connections.
- L7: `/api/users` → User service; `/api/orders` → Order service.

Một số implementation:

- Hardware load balancer.
- HAProxy.
- NGINX.

### **Sticky session**

Bạn đã highlight khá nhiều về Sticky Session.

Sticky session đảm bảo requests của cùng một user được chuyển về cùng một backend host.

Tại sao cần?

Giả sử user login vào Instance A và session được lưu trong memory của Instance A.

Nếu request tiếp theo chuyển đến Instance B, Instance B không có session đó.

Sticky session giúp duy trì session trên cùng instance.

Hai cách được đề cập:

- Duration-based cookie.
- Application-controlled cookie.

Một cách khác là **session replication**: session state được sao chép giữa các hosts để nhiều hosts có thể phục vụ cùng session.

**Trade-off:**

Sticky session giúp duy trì session nhưng làm giảm tính linh hoạt khi load balancing và tạo sự phụ thuộc vào một instance.

Nếu thiết kế được, nên cân nhắc external/shared session storage hoặc stateless authentication.

### **Reverse Proxy**

Reverse proxy đứng giữa client và backend servers.

![Sơ đồ reverse proxy đứng giữa client và backend](/images/system-design/part1/reverse-proxy.png)

Các chức năng chính:

- Request routing.
- Load balancing.
- TLS termination.
- Caching.
- Compression.

Một reverse proxy có thể giúp centralize các concern thay vì implement lại tại từng backend service.

## **1.4. Synchronous vs Asynchronous communication**

| Synchronous                              | Asynchronous                             |
| ---------------------------------------- | ---------------------------------------- |
| Caller chờ response                      | Caller không cần chờ processing hoàn tất |
| Immediate response                       | Processing có thể diễn ra sau            |
| Phù hợp interactive requests             | Phù hợp background jobs                  |
| Caller phụ thuộc availability của callee | Có thể buffer requests qua messaging     |

Ví dụ:

**Synchronous:**

```plaintext
Client -> Order Service -> Inventory Service
                         <- Response
       <- Response
```

**Asynchronous:**

```plaintext
Order Service -> Message Broker -> Email Worker
```

Một điểm bạn highlight rất đáng nhớ:

> Use synchronous communication protocols when an immediate response is absolutely necessary.

Không nên sử dụng synchronous communication cho mọi thứ chỉ vì nó dễ implement.

Ví dụ: Khi user đặt hàng, việc kiểm tra inventory có thể cần kết quả ngay; việc gửi email xác nhận có thể thực hiện asynchronous.

## **1.5. Functional partitioning**

Functional partitioning là chia hệ thống thành các services theo chức năng hoặc business responsibility.

Ví dụ:

```plaintext
                 API Gateway
                      |
       +--------------+--------------+
       |              |              |
   User Service   Order Service   Product Service
       |              |              |
   User DB         Order DB       Product DB
```

Thay vì một backend xử lý tất cả, mỗi service đảm nhiệm một nhóm chức năng.

Tác giả cũng nhấn mạnh việc centralize cross-cutting concerns như:

- Authentication/authorization.
- Logging.
- Monitoring.
- Error checking.
- Performance management.

Điểm cần nhớ: Không phải cứ chia nhiều services là tốt. Chia service phải đem lại lợi ích lớn hơn complexity phát sinh.

## **1.6. Batch vs Streaming ETL**

**ETL = Extract, Transform, Load**

- Extract: Lấy dữ liệu.
- Transform: Xử lý/chuyển đổi dữ liệu.
- Load: Ghi dữ liệu đến nơi cần thiết.

| Batch processing               | Streaming processing       |
| ------------------------------ | -------------------------- |
| Xử lý dữ liệu theo batches     | Xử lý events liên tục      |
| Có thể chạy theo lịch          | Gần real-time              |
| Phù hợp periodic reports       | Phù hợp event processing   |
| Có thể có processing delay lớn | Thường có latency thấp hơn |

Ví dụ:

- Batch: Generate monthly customer billing statements.
- Streaming: Process orders ngay khi order events được phát sinh.

Một ý hay của tác giả: ETL có thể giúp spread out traffic spikes qua thời gian dài hơn, từ đó giảm yêu cầu về cluster capacity.

## **1.7. Cloud vs Bare Metal vs Serverless**

| Approach        | Ưu điểm                               | Trade-off                               |
| --------------- | ------------------------------------- | --------------------------------------- |
| Bare metal      | Kiểm soát hardware tốt                | Tự quản lý infrastructure               |
| Cloud           | Linh hoạt, dễ scale, managed services | Vendor lock-in, chi phí                 |
| Serverless/FaaS | Không phải duy trì hosts liên tục     | Giới hạn runtime, execution và platform |

Ví dụ:

- Bare metal: Physical servers.
- Cloud: AWS EC2, RDS.
- Serverless: AWS Lambda.

**Chapter 1 takeaway:** Bắt đầu từ một hệ thống đơn giản và chỉ thêm complexity khi requirements thực sự đòi hỏi.

# **Chapter 2 – A Typical System Design Interview Flow**

Đây là chapter mình đánh giá rất quan trọng đối với việc phỏng vấn của bạn.

Tác giả không chỉ dạy cách thiết kế hệ thống mà còn hướng dẫn cách điều khiển cuộc thảo luận trong khoảng 50 phút.

## **2.1. Clarify requirements**

Đừng bắt đầu vẽ architecture ngay khi interviewer đưa ra đề bài.

Hãy làm rõ hai nhóm requirements:

**Functional requirements:**

- Hệ thống làm được gì?
- Ai là users?
- Những use cases chính?
- Các operations chính?

**Non-functional requirements:**

- Scalability?
- Availability?
- Latency?
- Consistency?
- Security?
- Cost?

Ví dụ đề bài: Design a job search platform.

Một số câu hỏi:

- Users có thể search jobs theo những criteria nào?
- Có cần support filtering và sorting không?
- Có cần pagination không?
- Job postings có được cập nhật thường xuyên không?
- Search results cần cập nhật real-time hay chấp nhận eventual consistency?
- Expected traffic là bao nhiêu?

**Lưu ý:** Không tự giả định những requirements mà interviewer chưa xác nhận.

## **2.2. Draft API specification**

Sau khi thống nhất requirements, xác định các APIs chính.

Ví dụ:

```http
POST /api/jobs
GET  /api/jobs/{id}
GET  /api/jobs?keyword=java&location=hcm
PUT  /api/jobs/{id}
DELETE /api/jobs/{id}
```

API specification giúp xác định:

- Input/output.
- Data flow.
- Business operations.
- Những services cần thiết.

Không cần định nghĩa toàn bộ APIs. Chỉ cần tập trung vào các use cases chính.

## **2.3. Connections and processing between users and data**

Cần giải thích request đi qua những thành phần nào:

```plaintext
Client
  |
Load Balancer
  |
API Gateway
  |
Backend Services
  |
Database / Cache / Message Broker
```

Đồng thời phải giải thích:

- Request được routing như thế nào?
- Authentication được thực hiện ở đâu?
- Data được đọc và ghi ở đâu?
- Có synchronous hay asynchronous communication?
- Có cần caching không?

## **2.4. Design the data model**

Xác định các entities và relationships.

Ví dụ Job Search:

```plaintext
User
- id
- name
- email

Job
- id
- title
- description
- company_id
- location
- status

Company
- id
- name
```

Một điểm tác giả nhấn mạnh: Nhiều services cùng chia sẻ một database có thể gây ra coupling.

Các vấn đề:

- Schema changes ảnh hưởng nhiều services.
- Services phụ thuộc vào cấu trúc dữ liệu của nhau.
- Khó kiểm soát ownership.
- Concurrent updates có thể tạo conflicts.

Nên xác định rõ service nào sở hữu dữ liệu nào.

## **2.5. Logging, Monitoring and Alerting**

![Sơ đồ kiến trúc logging, monitoring và alerting](/images/system-design/part1/logging-monitoring-alerting.png)

[📘 Day 29 — Observability Platform Architecture | by Vinoth Subbiah | Medium](https://images.openai.com/static-rsc-4/VE086ApKzdhUe-OV0PhrOpRteGHRGSa58fsF0x97x7dzhLDLyrSCCEGxTH_XPALNL6vvX8CnmzF6rbHjMjuFYiObQGhdbifp9JqMYIOSrENRDjWIRhzVgnlCesXRtNK1UhIkCdPpuIy_xcpZ2pWoELqqRcIScytV05rwC4ehI4o?purpose=inline)

[medium.com](https://medium.com/%40vinoji2005/day-29-observability-platform-architecture-4e434affd962?utm_source=chatgpt.com)

Ba khái niệm quan trọng:

| Concept    | Mục đích                           |
| ---------- | ---------------------------------- |
| Logging    | Ghi lại những sự kiện đã xảy ra    |
| Monitoring | Theo dõi trạng thái và performance |
| Alerting   | Thông báo khi phát hiện vấn đề     |

### **Observability**

Observability giúp hiểu trạng thái bên trong hệ thống dựa trên dữ liệu mà hệ thống phát ra.

Ba pillars phổ biến:

1. Logs – Chi tiết sự kiện.
2. Metrics – Các con số đo lường.
3. Traces – Theo dõi request xuyên qua nhiều services.

Ví dụ:

Một request mất 5 giây để hoàn thành.

- Metrics: P99 latency tăng.
- Traces: Phát hiện Order Service chờ Inventory Service.
- Logs: Phát hiện database query timeout.

### **Data quality và silent errors**

Một điểm rất đáng chú ý trong sách: Không phải mọi lỗi đều tạo exception.

Ví dụ:

Một batch job chạy thành công về mặt kỹ thuật nhưng chỉ xử lý 900/1.000 records.

Nếu chỉ monitor application exceptions, chúng ta có thể không phát hiện vấn đề.

Vì vậy cần:

- Data validation.
- Periodic auditing.
- Anomaly detection.
- Compare upstream/downstream data.

Đây là tư duy quan trọng khi xây dựng hệ thống production.

## **2.6. Search bar**

Tác giả sử dụng Elasticsearch để minh họa search functionality.

Một kiến trúc cơ bản:

```plaintext
Application Database
        |
   Data Ingestion
        |
 Elasticsearch Index
        |
    Search API
        |
      Client
```

Database và Elasticsearch có hai vai trò khác nhau:

- Database: Source of truth.
- Elasticsearch: Search-oriented index.

Khi dữ liệu thay đổi, cần có cơ chế đồng bộ từ database sang search index.

**Trade-off:** Search engine tối ưu cho searching nhưng không nhất thiết thay thế được relational database trong transactional operations.

## **2.7. Other discussions**

Sau khi hoàn thành core design, chủ động mở rộng thảo luận:

- Maintainability.
- Extensibility.
- Supporting different user types.
- Alternative architectural decisions.
- Usability and feedback.
- Edge cases.
- New constraints.
- Cloud-native concepts.

## **2.8. Post-interview reflection**

Tác giả khuyên nên viết reflection ngay sau phỏng vấn.

Ghi lại:

- Những câu hỏi đã được hỏi.
- Những decisions đã đưa ra.
- Những điểm chưa giải thích tốt.
- Những alternatives chưa đề cập.
- Feedback từ interviewer.

Đây là cách cải thiện khả năng system design qua từng buổi phỏng vấn.

# **Chapter 3 – Non-functional Requirements**

Highly important

Đây là chapter có nhiều highlights của bạn nhất về các khái niệm nền tảng của system design.

## **3.1. Overview**

Non-functional requirements (NFRs) mô tả hệ thống cần hoạt động như thế nào, thay vì chỉ mô tả hệ thống làm được gì.

| Requirement     | Câu hỏi cần trả lời                          |
| --------------- | -------------------------------------------- |
| Scalability     | Hệ thống xử lý traffic tăng như thế nào?     |
| Availability    | Hệ thống có sẵn sàng phục vụ requests không? |
| Fault tolerance | Hệ thống xử lý ra sao khi components bị lỗi? |
| Performance     | Response nhanh đến mức nào?                  |
| Consistency     | Dữ liệu giữa các nodes có đồng nhất không?   |
| Accuracy        | Dữ liệu có chính xác đến mức nào?            |
| Complexity      | Hệ thống khó xây dựng và maintain đến đâu?   |
| Cost            | Chi phí vận hành là bao nhiêu?               |
| Security        | Làm sao ngăn unauthorized access?            |
| Privacy         | Làm sao bảo vệ thông tin cá nhân?            |

**Important:** Phải clarify NFRs trước khi lựa chọn architecture. Nếu không, bạn có thể thiết kế một hệ thống quá phức tạp hoặc không đáp ứng nhu cầu.

## **3.2. Scalability**

Scalability là khả năng điều chỉnh resource usage để đáp ứng sự thay đổi của workload một cách cost-efficient.

### **Vertical scaling vs Horizontal scaling**

Đã đề cập ở Chapter 1, nhưng ở đây cần nhìn sâu hơn:

- Vertical scaling có giới hạn về hardware và chi phí.
- Horizontal scaling giúp mở rộng capacity bằng cách thêm hosts nhưng đòi hỏi distributed coordination, load balancing và xử lý state.

### **Load balancing**

Bạn đã highlight các điểm sau:

- Mọi horizontally scaled service đều cần một cơ chế phân phối traffic.
- Hardware load balancer là specialized physical device.
- HAProxy và NGINX là các software load balancers phổ biến.
- L4 hoạt động tại TCP layer.
- L7 hoạt động tại HTTP/application layer.

Ngoài ra, bạn highlight khá kỹ về Sticky Session và Session Replication.

**Một điều cần phân biệt:**

Load balancing phục vụ scalability. Session replication chủ yếu giúp session có thể được truy cập trên nhiều hosts và cải thiện availability.

Hai mục đích này liên quan nhưng không giống nhau.

## **3.3. Availability**

Availability là tỷ lệ thời gian hệ thống có thể nhận requests và trả về response mong muốn.

\\[ Availability = \frac{Uptime}{Uptime + Downtime} \\]

Ví dụ:

| Availability | Downtime/năm (xấp xỉ) |
| ------------ | --------------------- |
| 99%          | 3.65 ngày             |
| 99.9%        | 8.76 giờ              |
| 99.99%       | 52.56 phút            |
| 99.999%      | 5.26 phút             |

Càng tăng availability, chi phí và complexity thường càng tăng.

### **MTTR và MTBF**

Bạn highlight hai khái niệm này:

- **MTTR – Mean Time To Recovery:** Thời gian trung bình để khôi phục sau failure.
- **MTBF – Mean Time Between Failures:** Thời gian trung bình giữa các lần failure.

Hai chỉ số này giúp đánh giá reliability của hệ thống.

## **3.4. Fault tolerance**

![Sơ đồ khái quát về fault tolerance](/images/system-design/part1/fault-tolerance.jpeg)

[Complete Guide to Microservices Design Patterns in 2026.](https://images.openai.com/static-rsc-4/AAh-LDoqSrwiVA2ThvfbZQwieUJU-GcMGNDgDmhMcrdgh4cvFxUA-iX_dNeHyuzHtXE2TVP5qVgLw9ElOdAlItgwUa0VROvNzDQ0TbgTr9l4ThWzfsO1cSh5DP_RDbAy1FsrPXyGGlKYK1k78TipKmmQO0XnV8FHSMXZPAuAZB4?purpose=inline)

[code-b.dev](https://code-b.dev/blog/microservices-design-pattern?utm_source=chatgpt.com)

Fault tolerance là khả năng tiếp tục hoạt động khi một số components bị lỗi, đồng thời ngăn ngừa những thiệt hại lâu dài như data loss.

Một ý rất quan trọng được bạn highlight:

**Graceful degradation**

Thay vì để toàn bộ hệ thống ngừng hoạt động khi một component bị lỗi, hệ thống vẫn duy trì các chức năng quan trọng.

Ví dụ:

Một e-commerce platform bị lỗi recommendation service.

- Product browsing vẫn hoạt động.
- Checkout vẫn hoạt động.
- Chỉ recommendation feature tạm thời không khả dụng.

### **Các patterns quan trọng**

![Sơ đồ retry, dead-letter queue và các bước xử lý lỗi](/images/system-design/part1/retry-dlq.jpeg)

**A. Circuit Breaker**

Ngăn hệ thống liên tục gửi requests đến một service đang gặp vấn đề.

![Sơ đồ các trạng thái của circuit breaker](/images/system-design/part1/circuit-breaker.png)

[Designing for Failure: Mastering Timeouts, Retries, and Circuit Breakers](https://images.openai.com/static-rsc-4/4JKxNG1nRJ3-6-VtME-4yTyXF5C0fDEdYXnLY40P8ZRsFri0NcqKxLvmz8akOruGivVYu6H9tT8mqSWA6xpPx0-FHNX0MnBwiYaF-bkfeoRA4W7gCmcdNEWBd7TVVY3VWg_2mOf1XvB1veb1Ov79-9odGrdWwb6njkO5ni0Hauc?purpose=inline)

[systemdr.systemdrd.com](https://systemdr.systemdrd.com/p/designing-for-failure-mastering-timeouts?utm_source=chatgpt.com)

Ba states:

| State     | Behavior                            |
| --------- | ----------------------------------- |
| Closed    | Requests được phép đi qua           |
| Open      | Requests bị chặn                    |
| Half-open | Cho phép một số requests thử nghiệm |

Ví dụ:

Order Service gọi Payment Service.

Nếu Payment Service liên tục timeout, Circuit Breaker chuyển sang Open để tránh tiếp tục gây áp lực lên service đang lỗi.

Sau một khoảng thời gian, Half-open cho phép thử lại.

**Trade-off bạn highlight:** Circuit breaker khiến hệ thống khó test hơn vì cần kiểm tra các states và transitions khác nhau.

**B. Exponential Backoff**

Khi request thất bại, retry với khoảng thời gian tăng dần.

Ví dụ:

```plaintext
Retry 1: 1 second
Retry 2: 2 seconds
Retry 3: 4 seconds
Retry 4: 8 seconds
```

Thực tế thường kết hợp thêm jitter để tránh nhiều clients retry đồng thời.

Lưu ý: Chỉ retry những operations an toàn hoặc được thiết kế idempotent.

**C. Dead Letter Queue (DLQ)**

Message không thể xử lý sau một số lần retry sẽ được chuyển đến DLQ.

Ví dụ:

```plaintext
Main Queue
    |
  Consumer
    |
  Processing failed
    |
  Retry
    |
  Still failed
    |
  Dead Letter Queue
```

DLQ giúp:

- Tránh message lỗi liên tục block processing.
- Giữ lại messages để investigation.
- Cho phép replay sau khi fix lỗi.

Bạn highlight sự khác nhau giữa:

- Local try-catch implementation: Message có thể bị mất nếu host gặp failure.
- Durable event-stream/message broker approach: Có khả năng giữ lại failed messages tốt hơn.

**D. Bulkhead Pattern**

[Making REST Microservices Resilient: Bulkhead, Retry & Circuit Breaker in Practice - DEV Community](https://images.openai.com/static-rsc-4/1C6eNZniFIZo0sRqVHtfuKcF1ThEE_uTssgeDJNxJjl4wDKamnebL-yT4rRGnG440cbxMBYlA9sudvI4ZE6FledescpKSYCStpISEwQMvHCgcKFjp-7gI_wpyGlR0ZlkgpKjiawE0RhG3bxt1eVl9fQYpQgkl1q36vo8KVqTrsA?purpose=inline)

[dev.to](https://dev.to/athulmr/making-rest-microservices-resilient-bulkhead-retry-circuit-breaker-in-practice-1mpl?utm_source=chatgpt.com)

Chia resources thành các isolated pools để failure ở một pool không ảnh hưởng toàn bộ system.

![Sơ đồ cô lập resources bằng bulkhead pools](/images/system-design/part1/bulkhead.png)

Ví dụ:

Một service có ba nhóm workloads:

```plaintext
Service
  |
  +-- Pool A: User requests
  |
  +-- Pool B: Report generation
  |
  +-- Pool C: Background jobs
```

Nếu Report generation chiếm hết threads, User requests vẫn có resources riêng để xử lý.

**E. Fallback Pattern**

Khi một service không khả dụng, hệ thống sử dụng một phương án thay thế.

Ví dụ:

Recommendation service không hoạt động → trả về popular products thay vì personalized recommendations.

### **So sánh nhanh**

| Pattern         | Giải quyết vấn đề                                         |
| --------------- | --------------------------------------------------------- |
| Circuit Breaker | Ngăn gọi service đang lỗi                                 |
| Retry + Backoff | Thử lại khi failure có khả năng tạm thời                  |
| DLQ             | Lưu messages không xử lý được                             |
| Bulkhead        | Cô lập resource failures                                  |
| Fallback        | Duy trì chức năng bằng phương án thay thế                 |
| Checkpointing   | Lưu processing progress để resume                         |
| Replication     | Có bản sao để tăng availability và giảm nguy cơ data loss |

## **3.5. Performance: Latency và Throughput**

Hai khái niệm này rất dễ bị nhầm lẫn.

- **Latency:** Thời gian để một request hoàn thành.
- **Throughput:** Số lượng requests được xử lý trong một đơn vị thời gian.
- **Bandwidth:** Maximum processing/request capacity của hệ thống theo cách diễn đạt trong sách.

Ví dụ:

Một service có:

- Average latency: 100 ms.
- Throughput: 1,000 requests/second.

Không nên hiểu latency thấp đồng nghĩa throughput luôn cao. Chúng liên quan nhưng không phải cùng một metric.

### **Percentiles**

Trong production, không nên chỉ sử dụng average latency.

| Metric | Ý nghĩa                                            |
| ------ | -------------------------------------------------- |
| P50    | 50% requests hoàn thành trong khoảng thời gian này |
| P95    | 95% requests hoàn thành trong khoảng thời gian này |
| P99    | 99% requests hoàn thành trong khoảng thời gian này |

Ví dụ:

```plaintext
P50 = 100ms
P95 = 300ms
P99 = 1000ms
```

Điều này có nghĩa 1% requests chậm hơn 1 giây.

P99 rất hữu ích để tìm hiểu trải nghiệm của những requests chậm nhất.

## **3.6. Consistency**

Consistency trong distributed systems liên quan đến việc các nodes có nhìn thấy cùng một dữ liệu hay không.

Ví dụ:

Một user cập nhật account balance từ 100 lên 200.

- Node A đã nhận giá trị 200.
- Node B vẫn trả về 100.

Đây là tình huống dữ liệu chưa đồng nhất.

### **Strong consistency vs Eventual consistency**

| Strong consistency                                  | Eventual consistency                        |
| --------------------------------------------------- | ------------------------------------------- |
| Đảm bảo đọc được dữ liệu mới theo consistency model | Dữ liệu có thể chưa đồng nhất ngay lập tức  |
| Coordination có thể cao hơn                         | Thường dễ scale hơn                         |
| Phù hợp các thao tác cần state chính xác            | Phù hợp dữ liệu chấp nhận propagation delay |

Ví dụ:

- Bank account balance: Cần consistency chặt chẽ.
- Social media like count: Có thể chấp nhận eventual consistency trong một số thiết kế.

### **Một số kỹ thuật bạn đã highlight**

**A. Clock skew**

Clock skew là sự khác biệt về thời gian giữa clocks trên các nodes.

Không thể giả định clocks của các machines luôn đồng bộ tuyệt đối.

Điều này ảnh hưởng đến ordering của events và timestamps trong distributed systems.

**B. Quorum**

Quorum là số lượng nodes tối thiểu cần tham gia để đạt được một quyết định hoặc thỏa mãn điều kiện đọc/ghi.

Một ví dụ phổ biến:

Với \\(N=3\\), có thể chọn:

- \\(R=2\\) nodes cho read.
- \\(W=2\\) nodes cho write.

Khi \\(R+W>N\\), read và write quorums có ít nhất một node giao nhau.

Điều này hỗ trợ khả năng đọc được dữ liệu mới nhất trong những điều kiện và consistency assumptions phù hợp.

**C. Distributed cache**

Một điểm bạn highlight rất quan trọng:

Redis là in-memory data store/cache, nhưng không mặc định có nghĩa Redis luôn là một distributed cache.

Muốn triển khai Redis distributed, cần lựa chọn architecture phù hợp như Redis Cluster hoặc các giải pháp sharding khác.

Ngoài ra, bạn cũng highlight vấn đề security:

- Redis cần được bảo vệ trong trusted environments.
- Cần xem xét authentication, network isolation và encryption.
- Không nên expose Redis trực tiếp ra public network.

## **3.7. Accuracy**

Accuracy là mức độ chính xác của dữ liệu.

Một số hệ thống không nhất thiết cần giá trị tuyệt đối chính xác trong mọi trường hợp.

Ví dụ:

Dashboard hiển thị top 10 sản phẩm bán chạy có thể sử dụng approximate algorithms thay vì tính toán chính xác từng event.

Trade-off:

- Higher accuracy → Có thể tốn thêm resources.
- Approximation → Tiết kiệm resources nhưng kết quả có sai số.

## **3.8–3.11. Other NFRs**

| Requirement     | Điều cần quan tâm                                   |
| --------------- | --------------------------------------------------- |
| Complexity      | Giảm complexity để dễ phát triển và vận hành        |
| Maintainability | Dễ sửa đổi, mở rộng                                 |
| Cost            | Infrastructure, maintenance, downtime, migration    |
| Security        | Authentication, authorization, encryption           |
| Privacy         | PII access control, deletion, obfuscation           |
| Cloud native    | Containers, microservices, service mesh, automation |

### **Một điểm cần nhớ về Security và Privacy**

- Security: Ngăn chặn unauthorized access.
- Privacy: Kiểm soát việc sử dụng và bảo vệ thông tin cá nhân.

Ví dụ:

Một hệ thống có thể được bảo vệ tốt khỏi hacker nhưng vẫn vi phạm privacy nếu cho phép quá nhiều internal employees truy cập PII.

# **Chapter 4 – Scaling Databases**

Highly important

Đây là chapter có nhiều kiến thức áp dụng trực tiếp vào Backend Engineering nhất.

## **4.1. Stateful storage services**

Database là stateful service.

Khác với stateless backend, database cần quản lý:

- Data persistence.
- Consistency.
- Replication.
- Recovery.
- Data integrity.

Khi scale database, không chỉ cần quan tâm performance mà còn phải đảm bảo data không bị mất hoặc corrupted.

## **4.2. Replication**

### Hình minh họa: Database Replication

```mermaid
flowchart TB
    W[Write Request] --> L[(Leader Database)]
    L -->|Replication| F1[(Follower 1)]
    L -->|Replication| F2[(Follower 2)]
    R1[Read Request] --> F1
    R2[Read Request] --> F2
```



Replication là tạo nhiều copies của dữ liệu và lưu chúng trên các nodes khác nhau.

![Sơ đồ replication từ leader đến các followers](/images/system-design/part1/database-replication.png)

Mục tiêu:

- Availability.
- Fault tolerance.
- Read scalability.
- Geographic distribution.

### **A. Single-leader replication**

![Sơ đồ single-leader replication](/images/system-design/part1/single-leader-replication.png)

[A Guide to Database Replication: Key Concepts and Strategies](https://images.openai.com/static-rsc-4/Iux5YjPMpf_mRSqhpQhMBQmSFLfdSg3m3iQ8I_NujvgCCLJMiqA7iG4_lpx_MT-Qy0qBd7JnKtq6QNaLcuTu4KWRWLmDh_3KHH0R0Qf7dTkhd4iZgIz8VvM3TPq52GelsDybQw76z6Y7X_bsHGe3CNQIq4KybnUFtBUXKNsBIoI?purpose=inline)

[blog.bytebytego.com](https://blog.bytebytego.com/p/a-guide-to-database-replication-key?utm_source=chatgpt.com)

Một leader xử lý writes, sau đó replicate changes đến followers.

```plaintext
        Application
             |
        Leader DB
         /      \
    Follower  Follower
```

Ưu điểm:

- Dễ quản lý writes.
- Tránh nhiều leaders ghi cùng dữ liệu.
- Có thể phân phối reads sang followers.

Nhược điểm:

- Leader có thể trở thành bottleneck.
- Replication lag khiến followers trả về stale data.
- Leader failure cần failover.

### **B. Multi-leader replication**

![Sơ đồ multi-leader replication](/images/system-design/part1/multi-leader-replication.png)

[A Guide to Database Replication: Key Concepts and Strategies](https://images.openai.com/static-rsc-4/FFtqLae6cu37TvzXZRuYCvjRil-GfSxtBfKSl-JxsR-AQ8a4aQGj1nybDvZCcTgGHOa6rJQ7a8cIc2cO5fNdSLlGIrTGSx1m7LqCr7T75MugiwBk6MYQ3FqDC_rEtty_5xkHQi4cmT8kubC5UhHobApDiQh2F_8_gxP9i-I1wdE?purpose=inline)

[blog.bytebytego.com](https://blog.bytebytego.com/p/a-guide-to-database-replication-key?utm_source=chatgpt.com)

Nhiều leaders có thể nhận writes và replicate dữ liệu cho nhau.

Ưu điểm:

- Phù hợp multi-region writes.
- Giảm phụ thuộc vào một leader.

Nhược điểm:

- Write conflicts.
- Conflict resolution complexity.
- Khó đảm bảo consistency.

### **C. Leaderless replication**

![Sơ đồ leaderless replication giữa các replicas](/images/system-design/part1/leaderless-replication.png)

[The Complete Replication Guide for System Design Interviews \[2026 Edition\]](https://images.openai.com/static-rsc-4/EtLKXtOIZU8t8iQ7qt6iVCIaAgDvpaiwPyUdOC26J55HinuUdN8J3-uZbYgxlzhgejwkVi1tnnrL1xH0GA0Qlv9C7FimkdmLb98Ex-Zke74REAMnG_zqoWmqlo_UTOQHvPzqSDOzbWtNTpCmVlmw_iXk9xkJY0Ltc5NYhZWgacI?purpose=inline)

[designgurus.substack.com](https://designgurus.substack.com/p/the-complete-replication-guide-for?utm_source=chatgpt.com)

Không có một leader cố định.

Reads và writes được thực hiện trên nhiều replicas dựa trên consistency model và quorum.

Ưu điểm:

- Tránh phụ thuộc vào một leader.
- Có thể tiếp tục phục vụ khi một số replicas gặp vấn đề.

Nhược điểm:

- Cần xử lý consistency và conflict resolution.
- Read repair và anti-entropy có thể cần thiết.

### **So sánh**

|             | Single-leader      | Multi-leader  | Leaderless            |
| ----------- | ------------------ | ------------- | --------------------- |
| Write nodes | Một leader         | Nhiều leaders | Nhiều replicas        |
| Complexity  | Thấp hơn           | Cao           | Cao                   |
| Conflict    | Ít hơn             | Có thể xảy ra | Có thể xảy ra         |
| Typical use | General-purpose DB | Multi-region  | Distributed databases |

## **4.3. Sharding**

### Hình minh họa: Database Sharding

```mermaid
flowchart TB
    A[Application] --> R[Shard Router]
    R --> S1[(Shard 1<br/>Users A–H)]
    R --> S2[(Shard 2<br/>Users I–P)]
    R --> S3[(Shard 3<br/>Users Q–Z)]
```

![Sơ đồ phân phối dữ liệu qua nhiều shards](/images/system-design/part1/sharding.png)


Sharding là chia một dataset thành nhiều partitions, mỗi partition được lưu trên một database node hoặc shard.

[System Design Concepts - by Neo Kim](https://images.openai.com/static-rsc-4/3peDnVXflmYwLJW4QUeMohYT8j8M5VUgJcciII3-UhB6zYVKxvQ9HvOyeSFliflukqU1pTQcNolw_WtWLkB5F25RBVO_MiyjKwhfJnex7w4s9slygb-f2YehIBg14sK7xiCuPO3uvQcMTronZD_LqIXF5KRDX-A7v8967t1CfhM?purpose=inline)

[newsletter.systemdesign.one](https://newsletter.systemdesign.one/p/system-design-concepts?utm_source=chatgpt.com)

Ví dụ:

```plaintext
User ID 1 - 1000     -> Shard A
User ID 1001 - 2000  -> Shard B
User ID 2001 - 3000  -> Shard C
```

Mục tiêu chính:

- Scale storage capacity.
- Distribute write traffic.
- Tránh một database node trở thành bottleneck.

### **Partition key**

![Minh họa cách partition key ánh xạ dữ liệu đến shard](/images/system-design/part1/sharding-partitioning.png)

Partition key quyết định dữ liệu được lưu trên shard nào.

Một partition key tốt cần:

- Phân phối dữ liệu tương đối đồng đều.
- Tránh hot partitions.
- Phù hợp với query patterns.

**Trade-off:**

Sharding giúp scale nhưng làm phức tạp cross-shard queries, transactions và rebalancing.

## **4.4. Aggregating events**

Bạn highlight một nguyên tắc quan trọng:

> Database writes are difficult and expensive to scale, so we should try to reduce the rate of database writes wherever possible.

Giải pháp: Aggregation.

Ví dụ:

Thay vì ghi database mỗi khi user click:

```plaintext
Click 1 -> DB write
Click 2 -> DB write
Click 3 -> DB write
Click 4 -> DB write
```

Có thể aggregate:

```plaintext
Click 1
Click 2
Click 3
Click 4
     |
 Aggregation
     |
 DB write: count = 4
```

Lợi ích:

- Giảm write operations.
- Giảm database load.
- Tăng khả năng xử lý events.

Trade-off:

- Có thể mất một phần real-time accuracy.
- Cần buffer và xử lý failure.
- Phải đảm bảo aggregation không bị mất hoặc duplicate.

## **4.5. Batch và Streaming ETL**

### **Messaging terminology**

Cần phân biệt:

- Producer: Gửi messages/events.
- Consumer: Xử lý messages/events.
- Broker: Trung gian lưu trữ/phân phối.
- Topic: Logical category của events.
- Partition: Chia topic thành nhiều phần để tăng parallelism.
- Offset: Vị trí của message trong partition.

### **Kafka vs RabbitMQ**

[Medium](https://images.openai.com/static-rsc-4/3VkdtFaGqIDrmLwfIvcruApjJ_7VK6XqVhBMEGdStgUNVmDDVO4pHqB0PBKYvhrOTeim-0O9HiN_P9lgYQykw_CfpU181G-ZdREtzg-zPvf0lCjyZxSAovp-ZxQF7PAtxZ85EV7BqiBq5HpcH_PiXsiAGHayAb9aoSYI4fJxILc?purpose=inline)

[medium.com](https://medium.com/%40putinboonpetch/building-a-real-time-clickstream-pipeline-with-kafka-and-spark-structured-streaming-e0ed977d0203?utm_source=chatgpt.com)

Bạn highlight khá kỹ phần khác nhau về message retention:

| Apache Kafka                         | RabbitMQ                                                 |
| ------------------------------------ | -------------------------------------------------------- |
| Distributed event streaming platform | Message broker                                           |
| Events được lưu trong log            | Messages thường được loại khỏi queue sau acknowledgement |
| Consumer có thể đọc lại events       | Queue thiên về delivery/work distribution                |
| Consumer quản lý offset              | Broker quản lý message delivery/acknowledgement          |

Một số lưu ý:

**Kafka:**

- Event có thể được consume nhiều lần.
- Consumer có thể replay bằng cách thay đổi offset.
- Retention được cấu hình theo thời gian hoặc dung lượng.

**RabbitMQ:**

- Messages được acknowledge để broker có thể loại bỏ khỏi queue.
- Có thể sử dụng multiple queues để phân phối message đến nhiều nhóm consumers.

Đừng hiểu Kafka chỉ là một queue thông thường. Kafka phù hợp khi cần durable event log, replay và streaming.

![Sơ đồ producer, topic và consumer trong Kafka](/images/system-design/part1/kafka-overview.png)

![Sơ đồ topic Kafka được chia thành partitions](/images/system-design/part1/kafka-topic-partitions.png)

### **Lambda architecture**

Kết hợp hai processing paths:

- Batch layer: Xử lý dữ liệu đầy đủ, thường chính xác hơn nhưng có độ trễ.
- Speed layer: Xử lý dữ liệu mới nhanh chóng.
- Serving layer: Kết hợp và cung cấp kết quả.

Mục tiêu là cân bằng giữa accuracy và latency.

## **4.6. Denormalization**

Denormalization là lưu dữ liệu trùng lặp hoặc kết hợp dữ liệu từ nhiều bảng để giảm JOIN operations.

Ví dụ:

Normalized:

```plaintext
Order
- id
- user_id

User
- id
- name
```

Khi muốn lấy order kèm user name, phải JOIN hai tables.

Denormalized:

```plaintext
Order
- id
- user_id
- user_name
```

Không cần JOIN để lấy user name.

**Trade-off:**

- Faster reads.
- More storage.
- Update complexity.
- Risk of inconsistent duplicated data.

Bạn highlight ý rằng denormalization là cách đánh đổi storage để cải thiện read performance.

## **4.7. Caching**

### Hình minh họa: Cache-aside

```mermaid
sequenceDiagram
    participant App as Application
    participant Cache as Redis Cache
    participant DB as Database
    App->>Cache: GET key
    alt Cache hit
        Cache-->>App: Return cached value
    else Cache miss
        Cache-->>App: Not found
        App->>DB: Query data
        DB-->>App: Return data
        App->>Cache: SET key with TTL
    end
```



[Ashish Pratap Singh (@ashishps_1) on X](https://images.openai.com/static-rsc-4/CapYs7Ja2f0uAsmmKAe-FjQFkVsoBJcM4sq9pPDP3dFXeWNkk7I5ihp-xftsL93rsgjf2rR5FPtYnUGoKYEr1DeJGod2QG-X6hKZXmi0Bp8hD5jjzIZS0456J279xNzMBRuj_8B25Zh424U7_ZczQnK8ex-8uEN1FsjPXGf3RYI?purpose=inline)

[x.com](https://x.com/ashishps_1/status/1886633417921425440?utm_source=chatgpt.com)

### **Read strategies**

**A. Cache-aside**

![Sơ đồ cache-aside khi cache hit và cache miss](/images/system-design/part1/cache-aside.jpeg)

```plaintext
Application
    |
  Cache
    |
 Cache Miss
    |
 Database
    |
 Update Cache
```

Application tự kiểm tra cache.

Cache miss thì đọc database và cập nhật cache.

Ưu điểm:

- Dễ implement.
- Chỉ cache dữ liệu được truy cập.

Nhược điểm:

- Cache miss gây thêm latency.
- Application phải quản lý caching logic.

**B. Read-through**

Application đọc từ cache. Cache tự lấy dữ liệu từ database khi cache miss.

Ưu điểm:

- Application ít phải quan tâm đến loading data.
- Centralize caching logic.

Trade-off được bạn highlight: Read-through cache không linh hoạt bằng cache-aside trong việc gom nhiều database requests thành một cache value.

### **Write strategies**

| Strategy      | Behavior                                     | Trade-off                                                   |
| ------------- | -------------------------------------------- | ----------------------------------------------------------- |
| Write-through | Ghi cache và database                        | Consistency tốt hơn nhưng write latency cao                 |
| Write-back    | Ghi cache trước, database sau                | Nhanh nhưng có nguy cơ mất dữ liệu nếu cache failure        |
| Write-around  | Ghi trực tiếp database, không cập nhật cache | Tránh cache dữ liệu ít được đọc nhưng có thể tạo cache miss |

### **Caching ở đâu?**

Bạn highlight:

- Client.
- API Gateway.
- Application/service.
- Dedicated caching service.
- CDN.

Cache có thể được triển khai ở nhiều tầng, không chỉ Redis.

### **Private vs Public cache**

| Private cache           | Public/shared cache        |
| ----------------------- | -------------------------- |
| Gắn với một client/user | Dùng chung cho nhiều users |
| Personalized content    | Shared content             |
| User-specific responses | Public/static resources    |

Ví dụ:

- Private: User profile.
- Public: Product images trên CDN.

## **4.8. Cache invalidation**

Cache invalidation là quá trình loại bỏ hoặc thay thế cache entries khi dữ liệu thay đổi.

Đây là một trong những vấn đề khó nhất của caching.

Ví dụ:

User cập nhật profile:

```plaintext
Database: name = "John"
Cache:    name = "John"

User updates name to "David"

Database: name = "David"
Cache:    name = "John"  <- Stale data
```

Cần một chiến lược để cache phản ánh dữ liệu mới.

### **Browser cache invalidation – Fingerprinting**

Bạn highlight kỹ phần này.

Khi một static file thay đổi, có thể tạo identifier mới dựa trên version/hash.

Ví dụ:

```plaintext
app.a12bc.js
app.b89df.js
```

Browser nhận thấy URL khác nên tải file mới.

Có thể kết hợp với `Cache-Control: immutable` để tránh request không cần thiết.

### **Cache eviction**

Một số strategies:

- Random replacement.
- LRU – Least Recently Used.
- FIFO – First In First Out.
- LIFO – Last In First Out.

Trong thực tế, LRU là một chiến lược phổ biến khi muốn ưu tiên giữ lại các entries được truy cập gần đây.

### **Cache warming**

Bạn cũng highlight phần này:

Cache warming là chủ động nạp dữ liệu vào cache trước khi requests thực sự xuất hiện.

Ví dụ:

Trước khi mở bán một sản phẩm hot, hệ thống preload product information vào cache.

Lợi ích:

- Giảm cache misses ban đầu.
- Tránh database spike.
- Cải thiện initial response latency.

# **Chapter 5 – Distributed Transactions**

Highly important

Đây là chapter liên quan trực tiếp đến DDD, Microservices, Kafka và các kiến thức Backend Architecture mà bạn đang học.

## **5.1. Event-Driven Architecture (EDA)**

EDA là architectural pattern trong đó các components giao tiếp thông qua events.

![Sơ đồ OrderCreated event được nhiều services xử lý](/images/system-design/part1/event-driven-architecture.png)

[50 System Design Patterns Every Engineer Should Know in 90 Minutes \[2026 Edition\]](https://images.openai.com/static-rsc-4/pdePHCk2LEzS09TwaQ7UBkAzv3DZmVuBP4I4zdNp3c-tLtaqdkqV8jyWve6i1cXC39bgz8T4btAklKOuqIaRoQrIcfOUgLcT43weZrjfiPS8xRL65RqeUnXFy4KApKRRWJIAWqL7kWYfsHt1zdSFbVs9HZ5_yNxgCibKo4UPfVw?purpose=inline)

[designgurus.substack.com](https://designgurus.substack.com/p/50-system-design-patterns-every-engineer?utm_source=chatgpt.com)

Ví dụ:

```plaintext
Order Service
     |
  OrderCreated
     |
  Kafka Topic
     |
  +-- Inventory Service
  |
  +-- Notification Service
  |
  +-- Analytics Service
```

Khi Order Service tạo order, nó phát ra event `OrderCreated`.

Các services khác subscribe và xử lý event tương ứng.

Ưu điểm:

- Loose coupling.
- Asynchronous processing.
- Dễ mở rộng consumers.
- Nhiều services có thể phản ứng với cùng một event.

Trade-off:

- Eventual consistency.
- Khó debugging distributed flows.
- Duplicate events.
- Ordering và retry complexity.

## **5.2. Event Sourcing**

Bạn highlight rất nhiều phần này.

Event sourcing lưu các state-changing events làm nguồn dữ liệu chính.

Thay vì chỉ lưu trạng thái hiện tại, hệ thống lưu lại toàn bộ sequence events để có thể reconstruct state.

![Sơ đồ event history dùng để tái dựng trạng thái hiện tại](/images/system-design/part1/event-sourcing.png)

[Event Sourcing Explained with code examples in Java | by Code Wiz | Javarevisited | Medium](https://images.openai.com/static-rsc-4/m1VnCQR0wqYOAaftPc-pmXCuMAz0UhHEEwuI3h24aGBtQS3RsvZIWXtsQCWgXBMP9tdmgl_YbSyW2MpEATdipEYUa3P5L82ZNoUYKWK8nIhR40zPaRu9ui6jjohIIJXM9H_TdOTveUbUC4HIS3RrtttF1cluSHjGdbOCzcvlvoQ?purpose=inline)

[medium.com](https://medium.com/javarevisited/event-sourcing-explained-with-code-examples-in-java-da4a8d035c92?utm_source=chatgpt.com)

Ví dụ:

Thay vì chỉ lưu:

```plaintext
Account Balance = 700
```

Hệ thống lưu:

```plaintext
AccountCreated       +1000
MoneyWithdrawn        -200
MoneyWithdrawn        -100
```

Current state được tính từ event history:

\\[ 1000 - 200 - 100 = 700 \\]

### **Characteristics**

- Event log là source of truth.
- Other databases có thể là projections của event log.
- Có thể replay events để reconstruct state.
- Có audit trail đầy đủ.

### **Benefits**

- Audit history.
- Reconstruct past states.
- Debugging.
- Analytics.

### **Trade-offs**

- Event store management.
- Event versioning.
- Schema evolution.
- Replay complexity.
- Storage overhead.

**Điểm cần nhớ:** Event sourcing không đơn giản chỉ là publish events lên Kafka. Event log phải là nguồn dữ liệu chính thức của domain state.

## **5.3. Change Data Capture (CDC)**

CDC là kỹ thuật theo dõi các thay đổi dữ liệu trong database và publish chúng thành events.

![Sơ đồ CDC đưa thay đổi từ database qua Kafka đến các services](/images/system-design/part1/change-data-capture.png)

[How Change Data Capture Powers Modern Apps](https://images.openai.com/static-rsc-4/PG_TsSRwCwh0gys_Vd0RGn8ebd3W1VrUIuYgkV5xRb214JHq9knEWry9uOM48fulQ9qBbbxRwJ5D3fExYYJ1nvOCM4b6FLuFnmwh2JoGxQwWza1G7omR6CFlWJYPrwLPMvNctZrzFsHyYWIxzMATW3dN8Pmdb_IcZhjtZTIG82Y?purpose=inline)

[blog.bemi.io](https://blog.bemi.io/cdc/?utm_source=chatgpt.com)

Ví dụ:

```plaintext
Order Database
      |
 Transaction Log
      |
 CDC Connector
      |
    Kafka
      |
 Downstream Services
```

Khi một row được insert, update hoặc delete, CDC có thể capture change và phát ra event.

Một công cụ tiêu biểu là Debezium.

### **Event Sourcing vs CDC**

|                      | Event Sourcing             | CDC                        |
| -------------------- | -------------------------- | -------------------------- |
| Source of truth      | Event log                  | Database                   |
| Event representation | Business/domain events     | Database-level changes     |
| Granularity          | Business actions           | Row/document changes       |
| Primary purpose      | Store domain state history | Propagate database changes |
| Replay               | Reconstruct domain state   | Reprocess captured changes |

Ví dụ:

Event sourcing:

```plaintext
OrderCreated
OrderItemAdded
OrderCancelled
```

CDC:

```plaintext
INSERT INTO orders
UPDATE orders SET status = 'CANCELLED'
```

Một điểm quan trọng trong highlight của bạn: CDC có thể có duplicate events do cơ chế đọc transaction logs và recovery.

Do đó consumers cần xử lý duplicate/idempotency.

## **5.4. Saga Pattern**

### Hình minh họa: Saga Pattern

```mermaid
flowchart LR
    A[Create Order] --> B[Reserve Inventory]
    B --> C[Process Payment]
    C --> D[Arrange Shipment]
    D --> E[Complete]
    C -. failure .-> X[Compensate]
    X --> X1[Release Inventory]
    X1 --> X2[Cancel Order]
```

![Sơ đồ các bước saga và nhánh compensation](/images/system-design/part1/saga-overview.png)

[Saga Pattern Is a Lie — Here’s What Really Happens in Production | by Build Break Learn | Medium](https://images.openai.com/static-rsc-4/i7cHouJASXNx6P_D-nbkM8mHynXfolAld7K_VwBPJtFAi17e3Rd2YhEbCHeOoFDlK7OXhvLmKGjq2gil3Wp5KlhjbrC2BAoPoSDe7-_HkWbpCtHUCh16qyxP6OZgZhit_Do3Rh1R9H4bvb730LqaZAo_OBlwimuvdJ7qllzwaXg?purpose=inline)

[medium.com](https://medium.com/%40poojarana20072001/saga-pattern-is-a-lie-heres-what-really-happens-in-production-7d0e300a50d0?utm_source=chatgpt.com)

Saga là một chuỗi local transactions giữa nhiều services.

Nếu một transaction thất bại, các compensating transactions được thực hiện để đảo ngược hoặc bù đắp các bước đã thành công.

![Minh họa saga compensation khi một bước xử lý thất bại](/images/system-design/part1/saga-compensation.png)

Ví dụ: Booking system.

```plaintext
1. Create Booking
2. Reserve Room
3. Charge Payment
4. Confirm Booking
```

Nếu bước 3 thất bại:

```plaintext
Create Booking        Success
Reserve Room          Success
Charge Payment        Failed
       |
Compensate:
Release Room
Cancel Booking
```

**Important:** Compensating transaction không nhất thiết khôi phục chính xác database về trạng thái trước đó. Nó thực hiện một business action để bù đắp những thay đổi đã xảy ra.

### **A. Choreography Saga**

Không có một orchestrator trung tâm.

Mỗi service lắng nghe events và tự quyết định bước tiếp theo.

![Sơ đồ các services điều phối saga thông qua events](/images/system-design/part1/saga-choreography.png)

```plaintext
Order Service
     |
 OrderCreated
     |
Inventory Service
     |
 InventoryReserved
     |
Payment Service
     |
 PaymentCompleted
     |
Order Service
```

Ưu điểm:

- Less resource-intensive.
- Less chatty.
- Lower latency trong một số flows.
- Không cần một orchestrator trung tâm.

Nhược điểm:

- Khó theo dõi toàn bộ transaction.
- Services phụ thuộc vào event flows.
- Khó debug khi nhiều services tham gia.
- Business workflow có thể khó hiểu khi phức tạp.

### **B. Orchestration Saga**

Có một orchestrator quản lý toàn bộ workflow.

![Sơ đồ saga orchestration có một orchestrator trung tâm](/images/system-design/part1/saga-orchestration.png)

[Saga Pattern Demystified: Orchestration vs Choreography](https://images.openai.com/static-rsc-4/364w4JfUf28xyJZL2EHPgEOWiR6SioArUZ3cYdOuQdH8XqA8SRFcIgoik4ljyxEzeIJ2OSkWgT7l1bE8p7764zFdwF8Gw7aKt8uzWAigmrAybsWapeQuSkhcWuywTpZ0hAZIdMXuCrzM2ZmTApd_VhXFf4xQ_ZbWGawBGa8Amlc?purpose=inline)

[blog.bytebytego.com](https://blog.bytebytego.com/p/saga-pattern-demystified-orchestration?utm_source=chatgpt.com)

```plaintext
          Orchestrator
          /    |    \
         /     |     \
      Order Inventory Payment
```

Orchestrator:

- Quản lý transaction state.
- Gửi commands.
- Nhận responses/events.
- Quyết định bước tiếp theo.
- Trigger compensating transactions.

Bạn highlight một điểm rất hay:

Orchestrator có thể được xem như một finite-state machine.

Ví dụ:

```plaintext
PENDING
   |
INVENTORY_RESERVED
   |
PAYMENT_COMPLETED
   |
CONFIRMED
```

### **Choreography vs Orchestration**

|              | Choreography              | Orchestration               |
| ------------ | ------------------------- | --------------------------- |
| Coordinator  | Không có                  | Có                          |
| Control flow | Phân tán                  | Centralized                 |
| Coupling     | Phụ thuộc event contracts | Phụ thuộc orchestrator      |
| Debugging    | Khó hơn khi flow phức tạp | Dễ theo dõi hơn             |
| Latency      | Có thể thấp hơn           | Có thể tăng do coordination |
| Best fit     | Workflow đơn giản         | Workflow phức tạp           |

## **5.5. Transaction Supervisor và các distributed transaction concepts**

Điểm cốt lõi của chapter này là:

Trong microservices, không thể mặc định có một ACID transaction xuyên qua nhiều databases/services.

Thay vào đó, phải lựa chọn consistency strategy phù hợp.

Một số concepts cần phân biệt:

- Local transaction: Transaction trong một service/database.
- Distributed transaction: Một logical transaction trải qua nhiều components.
- Compensating transaction: Business action bù đắp cho transaction đã thành công.
- Transaction supervisor: Thành phần điều phối và giám sát transaction flow.
- Saga: Pattern quản lý long-running distributed transactions.

**Practical takeaway:**

Khi thiết kế một workflow qua nhiều services, hãy luôn trả lời:

1. Nếu service thứ hai fail thì sao?
2. Nếu message bị duplicate thì sao?
3. Nếu consumer xử lý thành công nhưng acknowledgement thất bại thì sao?
4. Nếu một service không hoạt động trong thời gian dài thì sao?
5. Có cần compensation không?
6. Làm sao theo dõi transaction đang ở trạng thái nào?

# **Chapter 6 – Common Services for Functional Partitioning**

Chapter này nói về việc tổ chức những chức năng dùng chung thành các components/services riêng biệt, thay vì implement lặp lại ở nhiều nơi.

## **6.1. Common functionalities**

Các chức năng thường được centralize:

| Functionality  | Purpose                           |
| -------------- | --------------------------------- |
| Security       | Authentication, authorization     |
| Error checking | Validation, request deduplication |
| Performance    | Caching, rate limiting            |
| Availability   | Retry, failover                   |
| Logging        | Centralized logging               |
| Analytics      | Collect and analyze data          |

Ví dụ:

Nếu có 10 microservices, thay vì mỗi service tự implement authentication, có thể centralize một số authentication concerns tại API Gateway hoặc Identity Service.

Tuy nhiên, cần phân biệt:

- Authentication tại gateway không có nghĩa backend có thể tin tưởng mọi request vô điều kiện.
- Authorization vẫn cần được thực thi phù hợp với resource và business context.

## **6.2. Service Mesh / Sidecar Pattern**

[🕸️From Sidecars to Service Meshes: How Modern Systems Achieve Reliability and Observability | by Mahmoud Sallam | Medium](https://images.openai.com/static-rsc-4/ZAbnFUzXm8HP7QqQbDnnDIsLC-UojW_kBlCtfgAE72ZQRfhAV4yw4QxwsV-9WtCXUKcFF_rKtsao4Hizn8IRsgWKs0dSz9VAqJ2k8grr8YaMjsrskJKrCskUvDESgwFWdk5zXl9YWoXc3DTWaPmK70aYjerukEXgQh986CGJw04?purpose=inline)

[medium.com](https://medium.com/%40mahmoudsallam2111/%EF%B8%8Ffrom-sidecars-to-service-meshes-how-modern-systems-achieve-reliability-and-observability-d19dd3f5f795?utm_source=chatgpt.com)

Service mesh quản lý communication giữa các services.

![Sơ đồ sidecar proxy kết nối các services trong service mesh](/images/system-design/part1/service-mesh-sidecar.png)

Sidecar pattern triển khai một proxy bên cạnh mỗi service instance.

Ví dụ:

```plaintext
+------------------+
| Service A        |
|                  |
| Application      |
| Sidecar Proxy    |
+------------------+
         |
         |
+------------------+
| Service B        |
|                  |
| Application      |
| Sidecar Proxy    |
+------------------+
```

Sidecar có thể xử lý:

- Traffic management.
- Service-to-service authentication.
- Encryption.
- Retries.
- Observability.
- Load balancing.

Ưu điểm:

- Centralize network-related concerns.
- Giảm việc implement lặp lại ở application code.
- Quản lý communication policies thống nhất.

Trade-off:

- Thêm infrastructure complexity.
- Tăng resource consumption.
- Có thêm network hops và latency.

## **6.3. Metadata Service**

Metadata service quản lý metadata dùng chung cho các services.

Ví dụ:

Một hệ thống lưu trữ files:

```plaintext
Metadata Service
- File ID
- File name
- Owner
- Storage location
- File size
- Content type
```

Trong khi đó, actual file content có thể được lưu ở object storage.

Metadata service giúp các services khác tra cứu thông tin mà không cần biết chi tiết storage implementation.

## **6.4. Service Discovery**

Service discovery giúp một service tìm được network location của service khác.

Ví dụ:

Order Service cần gọi Inventory Service.

Thay vì hardcode:

```plaintext
http://192.168.1.10:8080
```

Order Service có thể lookup:

```plaintext
inventory-service
```

Service discovery tìm ra instance phù hợp.

Hai khái niệm:

- Service registration: Service đăng ký location của nó.
- Service discovery: Client tìm location của service cần gọi.

Đặc biệt hữu ích khi các service instances được tạo/xóa tự động trong môi trường dynamic như Kubernetes.

## **6.5. Functional partitioning và Web Application Architecture**

Một ứng dụng web thường có các thành phần:

```plaintext
Browser / Mobile
       |
       v
Frontend / BFF
       |
       v
Backend APIs
       |
       v
Database / Cache / Other Services
```

### **BFF – Backend for Frontend**

[How to use GraphQL to build backend-for-frontends (BFFs) | Hygraph](https://images.openai.com/static-rsc-4/Sb22S-e26e4-K-THLfueIltkaEi5qJKndv3yd4rjGRT69K9ghB466dcQCVHgZ0gFnkpxh2VAupjMJnorVDCdG3J1m1PM1BdxteZDnpzzDBAoz0SCzP6alCB4iD0jBYltmfy_b6Vj2jFUEymWbbLdJ0mOIYrvCiJEnqJB1D_iG-M?purpose=inline)

[hygraph.com](https://hygraph.com/blog/graphql-backend-for-frontend?utm_source=chatgpt.com)

Bạn có highlight trực tiếp phần này và còn ghi chú thêm "BFF pattern".

BFF là một backend layer được thiết kế riêng cho từng loại frontend/client.

Ví dụ:

```plaintext
              Backend Services
               /           \
          User Service   Order Service
               \           /
                \         /
             +-------------+
             |             |
          Web BFF       Mobile BFF
             |             |
          Web App      Mobile App
```

Tại sao cần BFF?

Giả sử browser cần hiển thị một trang dashboard gồm:

- User information.
- Orders.
- Notifications.

Nếu không có BFF, browser có thể phải thực hiện nhiều API calls đến các services khác nhau.

BFF có thể aggregate dữ liệu và trả về một response phù hợp với frontend.

**Benefits:**

- Giảm số lượng requests từ client.
- Tối ưu response theo từng platform.
- Có thể giảm lượng data không cần thiết.
- Frontend ít phụ thuộc trực tiếp vào internal services.

**Trade-off:**

- Thêm một layer cần maintain.
- Có thể duplicate một số logic giữa các BFFs.
- Cần tránh để BFF chứa quá nhiều business logic.

Đây là một pattern đáng nhớ khi bạn thiết kế hệ thống có nhiều frontend clients.

## **6.6. Library vs Service**

Đây là một phần quan trọng nhưng thường bị bỏ qua.

Giả sử nhiều services đều cần một functionality chung.

Chúng ta có hai lựa chọn:

1. Implement thành một shared library.
2. Implement thành một centralized service.

### **Comparison**

| Criteria      | Library                      | Service                        |
| ------------- | ---------------------------- | ------------------------------ |
| Deployment    | Cùng application             | Độc lập                        |
| Communication | In-process                   | Network                        |
| Latency       | Thấp                         | Cao hơn                        |
| Language      | Thường phụ thuộc language    | Technology-agnostic qua API    |
| Scaling       | Scale cùng application       | Scale độc lập                  |
| Behavior      | Có thể khác theo version     | Centralized behavior           |
| Availability  | Không phụ thuộc network call | Phụ thuộc service availability |

### **Khi nào dùng Library?**

Ví dụ:

Một common Java library dùng để validate request formats.

Các services import library:

```java
implementation("com.company:common-validation:1.0")
```

Ưu điểm:

- Không cần network call.
- Latency thấp.
- Dễ sử dụng.
- Không phải maintain một service riêng.

Nhược điểm:

- Mỗi service cần upgrade library.
- Có thể tồn tại nhiều versions khác nhau.
- Khó centralize behavior.

### **Khi nào dùng Service?**

Ví dụ:

Một centralized Authentication Service.

Các services gọi API để validate hoặc lấy identity information.

Ưu điểm:

- Centralized behavior.
- Có thể hỗ trợ nhiều programming languages.
- Scale độc lập.
- Update logic không cần release lại toàn bộ clients.

Nhược điểm:

- Network latency.
- Availability dependency.
- Cần quản lý API contracts.

**Một insight từ phần highlight của bạn:**

Library có latency và behavior dễ dự đoán hơn vì chạy trong cùng process.

Service tạo thêm network dependency, nhưng cho phép centralize behavior và scale độc lập.

## **6.7. Common API Paradigms**

Đây là phần giúp bạn quyết định cách các components giao tiếp với nhau.

### **A. REST**

REST sử dụng HTTP resources và các HTTP methods.

Ví dụ:

```http
GET    /users/123
POST   /users
PUT    /users/123
DELETE /users/123
```

Đặc điểm:

- Resource-oriented.
- Stateless communication.
- HTTP-based.
- Dễ tích hợp với web clients.

Phù hợp với general-purpose APIs.

### **B. RPC – Remote Procedure Call**

RPC cho phép client gọi một procedure/function ở remote server.

Ví dụ:

```plaintext
Client
  |
  | getUser(123)
  |
Remote User Service
  |
Return User
```

Một số technologies:

- gRPC.
- Protocol Buffers.
- JSON-RPC.

Ưu điểm:

- Phù hợp service-to-service communication.
- Contract rõ ràng.
- gRPC hỗ trợ efficient binary serialization và HTTP/2.

Trade-off:

- Tight coupling hơn vào method contracts.
- Cần quản lý service definitions và compatibility.

### **C. GraphQL**

GraphQL cho phép client yêu cầu chính xác fields mà nó cần.

Ví dụ:

```graphql
query {
  user(id: "123") {
    name
    email
    orders {
      id
      status
    }
  }
}
```

Thay vì gọi nhiều REST endpoints, client có thể lấy dữ liệu từ một query.

Ưu điểm:

- Flexible queries.
- Tránh over-fetching.
- Có thể giảm số lượng client requests.

Nhược điểm:

- Query complexity.
- Cần kiểm soát expensive queries.
- Caching có thể phức tạp hơn REST.
- Backend phải xử lý authorization ở cấp field/resource phù hợp.

### **D. WebSocket**

WebSocket tạo một persistent, bidirectional connection giữa client và server.

[WebSocket | CS Notes](https://images.openai.com/static-rsc-4/1bkQteL_IRwcts2qhR-6d42hFD5yZSr-FBYuvn_Vspc57DtM_1zG6iaFeOTzOF58RIdhx4k6uuKf3ZGmSh03NpUvydpGPj0Ij11t9ONQQuwz8KuSOFnGHuCypPCccdgA-ICR3t-9TBxcWNMmLWAvXkml0hkeO-kkJ9DV-f_203E?purpose=inline)

[glennhenry.github.io](https://glennhenry.github.io/cs-notes/backend-system/websocket/?utm_source=chatgpt.com)

REST:

```plaintext
Client -> Request -> Server
Client <- Response <- Server
```

WebSocket:

```plaintext
Client <==========> Server
       Bidirectional
```

Phù hợp:

- Real-time chat.
- Live notifications.
- Collaborative editing.
- Live dashboards.

Trade-off:

- Stateful connections.
- Connection management.
- Scaling và routing connections phức tạp hơn HTTP request/response thông thường.

### **Tổng hợp API paradigms**

| Technology | Main use case                         |
| ---------- | ------------------------------------- |
| REST       | General-purpose web APIs              |
| RPC/gRPC   | Internal service communication        |
| GraphQL    | Flexible data fetching                |
| WebSocket  | Real-time bidirectional communication |

# **7. Tổng hợp các highlights quan trọng nhất**

Sau khi xem các highlights trong PDF, mình thấy bạn tập trung khá nhiều vào 5 nhóm kiến thức:

**1. Scalability & Load Balancing**

Priority

- Horizontal vs Vertical scaling.
- L4 vs L7 load balancer.
- Sticky session vs Session replication.
- Reverse proxy.
- Stateless vs Stateful.

  **2. Reliability & Consistency**

  Priority
- Availability, MTTR, MTBF.
- Circuit breaker, retry, DLQ.
- Bulkhead, fallback.
- Clock skew, quorum.
- Redis security considerations.

  **3. Database & Caching**

  Priority
- Replication models.
- Sharding.
- Event aggregation.
- Kafka vs RabbitMQ.
- Denormalization.
- Cache strategies and invalidation.

  **4. Distributed Transactions**

  Priority
- Event sourcing vs CDC.
- Saga.
- Choreography vs Orchestration.
- Compensating transactions.
- Duplicate event handling.

  **5. Service Architecture**

  Important
- Functional partitioning.
- Service mesh / Sidecar.
- Service discovery.
- Library vs Service.
- BFF.
- REST, RPC, GraphQL, WebSocket.

## **8. Cheat sheet – Những khái niệm dễ nhầm lẫn**

| Concepts                        | Khác biệt cốt lõi                                              |
| ------------------------------- | -------------------------------------------------------------- |
| Availability vs Fault tolerance | Uptime measurement vs ability to withstand failures            |
| Scalability vs Performance      | Handle changing load vs response characteristics               |
| Replication vs Sharding         | Copy data vs divide data                                       |
| Kafka vs RabbitMQ               | Durable event log/streaming vs message broker/queue            |
| Event Sourcing vs CDC           | Business events as source of truth vs capture database changes |
| Choreography vs Orchestration   | Decentralized coordination vs centralized coordinator          |
| Cache-aside vs Read-through     | Application loads cache vs cache loads data                    |
| Write-through vs Write-back     | Synchronous cache/database writes vs deferred database writes  |
| Library vs Service              | In-process execution vs remote communication                   |
| REST vs RPC                     | Resource-oriented vs procedure-oriented                        |
| REST vs WebSocket               | Request-response vs persistent bidirectional communication     |

# **9. Cách áp dụng Part 1 khi đi phỏng vấn**

Mình đề xuất bạn ghi nhớ một framework thay vì cố học thuộc từng architecture diagram.

**System Design Interview Framework**

1. **Requirements clarification**

   Functional requirements, users, use cases, scope.
2. **Non-functional requirements**

   Scalability, availability, latency, consistency, security, cost.
3. **API design**

   Define important endpoints and communication contracts.
4. **Data model**

   Entities, relationships, indexes, ownership.
5. **High-level architecture**

   Clients, gateway, services, databases, cache, messaging.
6. **Deep dive**

   Identify bottlenecks and discuss scaling, caching, replication, sharding.
7. **Reliability**

   Retry, timeout, circuit breaker, idempotency, DLQ, recovery.
8. **Observability**

   Logging, metrics, tracing, alerting, auditing.
9. **Trade-offs and future improvements**

   Explain alternatives and what you would change as requirements grow.

## **10. Self-assessment**

Bạn có thể sử dụng checklist này để tự đánh giá trước khi chuyển sang Part 2.

**Part 1 knowledge checklist**

# **0%**

0 / 22 concepts understood

**Fundamentals**

Explain horizontal vs vertical scaling

Explain L4 vs L7 load balancing

Explain stateless vs stateful services

Explain synchronous vs asynchronous communication

**Reliability**

Distinguish availability and fault tolerance

Explain circuit breaker states

Explain retry with exponential backoff and jitter

Explain DLQ and bulkhead

Explain graceful degradation

**Database**

Compare single-leader, multi-leader and leaderless replication

Explain sharding and partition keys

Compare Kafka and RabbitMQ

Explain cache-aside and read-through

Explain cache invalidation and cache warming

**Distributed systems**

Explain event sourcing vs CDC

Explain Saga and compensation

Compare choreography and orchestration

Explain duplicate event handling and idempotency

**Architecture**

Explain BFF and API Gateway

Compare library vs service

Explain service discovery and service mesh

Compare REST, RPC, GraphQL and WebSocket

Reset checklist

## **11. My recommendation for your next step**

Part 1 cung cấp nền tảng và Part 2 sẽ giúp bạn áp dụng chúng vào những bài toán cụ thể.

Với mục tiêu Backend Engineer và System Design, mình khuyên bạn không nên đọc Part 2 theo kiểu chỉ xem đáp án architecture. Hãy thử tự thiết kế trước, sau đó đối chiếu với cách tác giả giải quyết.

**Thứ tự nên ưu tiên khi học Part 2:**

1. Chapter 7 – Craigslist: Monolith, database, caching, search.
2. Chapter 8 – Rate Limiting: Redis, distributed counters, algorithms.
3. Chapter 9 – Notification Service: Messaging, retries, delivery.
4. Chapter 14 – Text Messaging: Real-time communication, message delivery.
5. Chapter 15 – Airbnb: Booking, concurrency, distributed transactions.
6. Chapter 16 – News Feed: Feed generation, scalability.
7. Chapter 17 – Top 10 Products: Aggregation, streaming, Lambda/Kappa.

Một lưu ý: Đây là thứ tự mình đề xuất để học, không phải thứ tự bắt buộc của tác giả.

**Nguyên tắc học:** Mỗi bài toán hãy tự trả lời được ba câu hỏi:

- Why this architecture?
- What happens when something fails?
- What are the trade-offs?

Đó là cách chuyển kiến thức từ đọc hiểu sang khả năng thực sự thiết kế và bảo vệ một hệ thống trong interview.

*Source: Acing the System Design Interview, Zhiyong Tan, Manning (2024), Part 1, Chapters 1–6. Các chủ đề và thuật ngữ được đối chiếu với nội dung sách và phần highlights trong file bạn cung cấp.*&#x20;

Acing the System Design Interview (Zhiyong Tan) (z-library.sk, 1lib.sk, z-lib.sk).pdf


### Hình minh họa: Kafka

```mermaid
flowchart LR
    P1[Producer A] --> T[Kafka Topic]
    P2[Producer B] --> T
    T --> X[Partition 0]
    T --> Y[Partition 1]
    T --> Z[Partition 2]
    X --> C1[Consumer Group]
    Y --> C1
    Z --> C1
```

