---
layout: post
title: "[Java] Serialization hay JSON? Chọn định dạng trao đổi dữ liệu"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "So sánh Java object serialization với JSON/Jackson và các quyết định về tương thích, DTO, ngày giờ."
---

Java có cơ chế serialize object thành byte stream qua `Serializable`, nhưng điều đó không khiến nó trở thành định dạng trao đổi phù hợp cho mọi hệ thống. Với API hoặc dữ liệu cần đọc được bởi nhiều ngôn ngữ, JSON thường là lựa chọn dễ kiểm soát hơn.

## Java object serialization có ràng buộc chặt

Java serialization gắn dữ liệu với class Java và cấu trúc field. Thay đổi class có thể ảnh hưởng khả năng đọc dữ liệu cũ; `serialVersionUID` là một phần trong quản lý tương thích.

Không deserialize object Java từ nguồn không tin cậy. Dữ liệu serialized có thể khiến runtime dựng lại object graph phức tạp và tạo rủi ro bảo mật. Với trao đổi qua mạng hoặc lưu trữ lâu dài, ưu tiên định dạng có schema/contract rõ ràng và kiểm soát kiểu đầu vào.

## JSON với Jackson

Jackson chuyển object sang JSON và ngược lại. Có thể dùng annotation để điều khiển contract:

```java
class UserResponse {
    @JsonProperty("full_name")
    public String fullName;

    @JsonIgnore
    public String internalNote;
}
```

Trong ứng dụng thật, dùng DTO riêng cho API thay vì trả trực tiếp entity/domain object. Như vậy có thể kiểm soát field công khai và tránh vô tình lộ dữ liệu nội bộ.

## Generic collection cần giữ thông tin kiểu

Khi deserialize JSON thành collection generic, `List.class` không thể nói cho Jackson biết kiểu phần tử mong muốn. Dùng `TypeReference`:

```java
List<Book> books = mapper.readValue(
        json,
        new TypeReference<List<Book>>() {});
```

Nếu chỉ truyền `List.class`, phần tử có thể trở thành map tổng quát thay vì `Book`.

## Ngày giờ và cấu hình mapper

Với `java.time`, cần module Jackson tương ứng khi tự tạo `ObjectMapper`. Cấu hình định dạng ngày giờ rõ ràng để API không vô tình đổi từ chuỗi ISO sang dạng timestamp/mảng.

`ObjectMapper` tốn kém để khởi tạo và an toàn khi dùng đồng thời sau khi cấu hình xong; thường tạo một instance dùng lại, không sửa cấu hình giữa lúc đang xử lý request.

Chính sách với field JSON lạ là quyết định tương thích API: bỏ qua giúp consumer chịu được field mới, nhưng có thể che lỗi gõ sai tên. Chọn chính sách theo contract và test rõ ràng.

Tóm lại, dùng Java serialization chủ yếu trong phạm vi được kiểm soát và khi thật sự cần tương thích với cơ chế đó. Với API và tích hợp hệ thống, ưu tiên JSON/DTO, cấu hình kiểu tường minh và không deserialize dữ liệu không tin cậy thành Java object.
