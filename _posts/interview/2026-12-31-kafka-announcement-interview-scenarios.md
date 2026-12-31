---
layout: interview-post
title: "Kafka Announcement Management: Interview Scenarios"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Kafka delivery flow and scenario-based interview answers for an announcement-management service."
---

Tài liệu ôn phỏng vấn: luồng hoạt động và 18 tình huống “nếu… thì sao”, kèm câu trả lời. Tình huống 1 đến 3 đã được trao đổi chi tiết; tình huống 4 đến 18 là câu trả lời gợi ý, cần đối chiếu với code thật trước khi dùng.

## 1. Tổng quan luồng

- Kinesis2Kafka nhận dữ liệu từ Amazon Connect và chỉ route, không xử lý nội dung.

- Nhánh text (T2S): text đã có sẵn, đi thẳng vào topic cũ.

- Nhánh audio: không có text, event chỉ mang S3 URL (audioPrompt, file WAV tối đa 5MB / 300s), được đưa sang topic mới.

- Announcement service đọc topic mới → normalize → lookup DB (audios.s3Url → transcription).

- Service ghi transcription dưới dạng text vào topic cũ.

- Consumer cũ đọc topic cũ, không cần biết text đến từ T2S hay từ audio nên không phải sửa.

### Câu trả lời một câu

“Audio prompt không có text, nên mình tách nó sang topic riêng. Một service tra transcription đã lưu sẵn trong DB rồi đẩy text về topic cũ, nhờ vậy consumer hiện tại hoạt động không đổi.”

### Đặc điểm thiết kế đã xác nhận

- Không dedup trong service: xử lý lại và publish lại (at-least-once). Xử lý lại chỉ đọc DB rồi map sang event mới, không ghi state nội bộ.

- Không có DLQ. Ack mode MANUAL_IMMEDIATE, chỉ ack sau khi toàn bộ send thành công. Lỗi thì ném exception, không ack.

- Kafka key = contact id, nên thứ tự được giữ trong một contact (không cần thứ tự toàn cục).

- Consumer không gọi S3, chỉ tra DB theo audio id. Không tìm thấy hoặc null thì ghi warn và vẫn publish (fail open).

## 2. Ack nghĩa là gì trong thiết kế này

Service đọc topic mới và ghi topic cũ. “Ack” là commit offset của topic mới, chỉ thực hiện sau khi mọi event đã gửi thành công vào topic cũ.

|  | Topic MỚI | Topic CŨ |
| --- | --- | --- |
| Service làm gì | Đọc (consume) | Ghi (produce) |
| Offset | Service commit ở đây (đây là ack) | Không liên quan tới service |

1. Đọc batch từ topic MỚI (chưa commit offset)

2. Với mỗi message: normalize → lookup DB → tạo event text

3. Send các event vào topic CŨ

4. Chờ broker xác nhận TẤT CẢ send thành công

5. ack() → commit offset của topic MỚI

Vì sao ack sau cùng: nếu ack trước khi gửi rồi crash, offset đã dời qua nên message bị mất vĩnh viễn. Ack sau thì chết giữa chừng chỉ dẫn tới đọc lại (at-least-once), không mất message.

Hai điều kiện để đúng: phải chờ xác nhận gửi thật sự (future hoặc callback, không ack khi send async chưa xong), và producer nên dùng acks=all.

## 3. Nhóm A: Lỗi và duplicate

### Tình huống 1: Service crash giữa chừng

Batch có 5 message. Service đã gửi xong 3 event sang topic cũ thì crash. Khi khởi động lại, chuyện gì xảy ra?

#### Diễn biến

- Service gửi event của message 1, 2, 3 sang topic cũ, thành công.

- Service crash trước khi ack, nên offset của topic mới chưa dời.

- Khởi động lại, service đọc từ offset cũ, tức là từ message 1.

- Message 1, 2, 3 được xử lý và gửi lại sang topic cũ.

Kết quả: không mất message nào, nhưng 3 event đầu bị gửi trùng.

#### Câu trả lời mẫu

“Vì mình chỉ ack sau khi gửi xong cả batch, nên offset chưa được commit. Khi chạy lại, service đọc lại từ đầu batch đó. Không mất message, nhưng 3 event đã gửi sẽ bị gửi trùng. Mình chấp nhận at-least-once vì xử lý lại không có side-effect nội bộ.”

#### Câu hỏi nối tiếp có thể gặp

- Nếu ack ngay từ đầu rồi crash thì message 4 và 5 bị mất, vì offset đã dời qua mà topic cũ chưa nhận gì.

- Consumer cũ chịu trùng đến đâu? Cần biết downstream dedup hay phát trùng không gây hại.

### Tình huống 2: Gửi sang topic cũ bị lỗi

Service đang đọc batch từ topic mới. Khi gửi event sang topic cũ thì bị timeout (broker lỗi). Service có ack topic mới không? Batch đó rồi sẽ ra sao?

#### Thiết kế hiện tại: không ack khi lỗi

- Gửi lỗi → ném exception → không ack → batch được đọc lại từ topic mới.

- Event vẫn nằm trong topic mới (Kafka giữ lại), nên khi broker hồi phục, lần thử kế tiếp gửi thành công và offset dời đi.

- Trong lúc lỗi, service không đi tiếp sang message mới: nó đọc lại và gửi lại đúng batch đó, consumer lag tăng dần.

- Với lỗi tạm thời (broker down, timeout) cách này tự hồi phục mà không cần code thêm.

#### Không ack khác DLQ

|  | DLQ thật | Hiện tại (không ack) |
| --- | --- | --- |
| Message lỗi | Được đưa sang chỗ khác | Nằm nguyên ở topic mới |
| Luồng chính | Chạy tiếp | Bị chặn tới khi gửi được |
| Phù hợp với | Lỗi vĩnh viễn (poison message) | Lỗi tạm thời |

Cách nói chính xác: “Kafka giữ event lại (log bền vững), và không ack nghĩa là retry bằng cách đọc lại.” Không nên gọi topic mới là DLQ.

#### Giới hạn của cách này

- Message hỏng vĩnh viễn làm consumer kẹt (xem tình huống 3).

- Retention: nếu sự cố kéo dài hơn thời gian giữ message của topic mới thì event bị xóa và mất luôn.

#### Hướng cải thiện (chưa có trong code, nói rõ là đề xuất)

Gửi lỗi → lưu batch vào retry store hoặc retry topic → chỉ ack sau khi lưu thành công → một cơ chế khác gửi lại sau. Cái giá: thứ tự theo contact có thể bị phá khi gửi lại muộn, vẫn có thể duplicate, và phải monitor thêm thành phần mới. Cách đơn giản hơn là dùng retry topic hoặc DLQ của Kafka thay vì tự xây store.

#### Câu trả lời mẫu

“Hiện tại em không có DLQ. Khi gửi sang topic cũ lỗi, em không ack, nên event vẫn nằm trong topic mới và được xử lý lại khi broker hồi phục. Cách này ổn với lỗi tạm thời, vì xử lý lại không có side-effect. Điểm yếu là với message hỏng vĩnh viễn thì consumer bị kẹt. Nếu cải thiện, em sẽ thêm retry topic hoặc DLQ kèm alert.”

### Tình huống 3: Message hỏng vĩnh viễn

Trong topic mới có một message bị lỗi dữ liệu (ví dụ thiếu audio id, sai định dạng), khiến code ném exception mỗi lần xử lý. Chuyện gì xảy ra với service và các message phía sau? Bạn sẽ xử lý thế nào?

Lưu ý: phần này chưa có câu trả lời của bạn. Nội dung dưới đây là diễn biến và hướng trả lời gợi ý, cần đối chiếu với code thật.

#### Diễn biến (head-of-line blocking)

Lần 1: đọc batch (có message 5) → xử lý → lỗi → không ack

Lần 2: đọc lại đúng batch đó  → xử lý → lỗi → không ack

Lần 3: đọc lại đúng batch đó  → xử lý → lỗi → không ack

... lặp mãi

- Mỗi partition chỉ có một offset và nó chỉ dời theo thứ tự, nên message 6, 7, 8… không bao giờ tới lượt.

- Service vẫn đọc và vẫn cố xử lý, nhưng kết quả luôn là lỗi. Consumer lag tăng dần.

#### Các hướng xử lý

- Giới hạn retry (số lần, backoff). Sau N lần: skip (mất message, nhưng luồng chạy tiếp) hoặc dừng hẳn.

- Đưa message hỏng sang DLQ hoặc retry topic, kèm alert, rồi ack để luồng chạy tiếp. Giữ lại được message để điều tra và replay.

- Validate sớm để phân biệt lỗi dữ liệu (vĩnh viễn, đưa sang DLQ) với lỗi hạ tầng như DB down hoặc broker down (tạm thời, nên retry).

#### Câu trả lời mẫu (bản nháp, chỉnh theo code thật)

“Nếu một message hỏng vĩnh viễn và mình không ack, partition bị kẹt vì offset chỉ dời theo thứ tự, các message sau không được xử lý và lag tăng. Hiện tại em chưa có DLQ nên [skip sau N lần / retry mãi: điền theo code]. Nếu cải thiện, em giới hạn số lần retry, đưa message hỏng sang DLQ kèm alert, rồi ack để luồng chạy tiếp.”

### Tình huống 4: DB down hoặc chậm so với không có dữ liệu

Lookup DB bị timeout (DB down) khác gì với lookup trả về rỗng? Service xử lý hai trường hợp này ra sao?

#### Trả lời gợi ý

- DB down hoặc chậm là lỗi hạ tầng, tạm thời: ném exception, không ack, batch được đọc lại khi DB hồi phục. Không nên fail open ở đây.

- Không tìm thấy transcription là trường hợp dữ liệu: ghi warn và vẫn publish (fail open).

- Hai trường hợp phải tách biệt. Nếu code bắt mọi exception rồi coi như “không tìm thấy” thì một đợt DB sự cố sẽ làm hàng loạt event bị publish thiếu text mà không ai biết.

#### Cần kiểm tra trong code / hỏi rõ

Code lookup có phân biệt exception của DB với kết quả rỗng không? Có catch rộng (catch Exception) rồi nuốt lỗi không?

### Tình huống 5: Không tìm thấy transcription mà vẫn publish (fail open)

Vì sao bạn chọn fail open? Rủi ro là gì và giảm thiểu thế nào?

#### Trả lời gợi ý

- Chọn availability hơn completeness: event vẫn đi tiếp, không chặn luồng chỉ vì thiếu dữ liệu của một audio.

- Rủi ro: downstream nhận event thiếu text, có thể không phát gì hoặc phát im lặng. Với ngành ngân hàng cần nói rõ đây là quyết định có chủ đích.

- Giảm thiểu: có warn log, thêm metric hoặc alert cho số lần không tìm thấy để biết khi nào xảy ra bất thường (nối với kinh nghiệm OpenSearch alert).

- Phương án ngược lại là fail closed (không publish hoặc đưa sang DLQ): đúng hơn nhưng có thể chặn hoặc làm mất event.

#### Cần kiểm tra trong code / hỏi rõ

Downstream (consumer cũ) xử lý event thiếu text thế nào? Vì sao lại có trường hợp null (audio chưa có transcription, hay bị xóa)?

## 4. Nhóm B: Consumer và vận hành

### Tình huống 6: Xử lý quá lâu, vượt max.poll.interval.ms

Một batch xử lý quá lâu thì chuyện gì xảy ra?

#### Trả lời gợi ý

- Nếu khoảng thời gian giữa hai lần poll vượt max.poll.interval.ms (mặc định 5 phút), broker coi consumer đã chết, đá khỏi group và rebalance.

- Batch đang xử lý (chưa ack) được giao cho consumer khác, nên sinh duplicate. Việc ack muộn của consumer cũ cũng có thể bị từ chối.

- Cách giảm: giảm max.poll.records (batch nhỏ hơn), tối ưu lookup (batch query, cache), đặt timeout cho DB và lời gọi send để không treo.

#### Cần kiểm tra trong code / hỏi rõ

Giá trị max.poll.records và max.poll.interval.ms đang dùng là bao nhiêu? Một batch tốn bao lâu?

### Tình huống 7: Deploy hoặc scale gây rebalance

Khi deploy bản mới hoặc thêm bớt instance, chuyện gì xảy ra với message đang xử lý?

#### Trả lời gợi ý

- Partition bị thu hồi và giao lại. Message đã đọc nhưng chưa ack sẽ được consumer khác xử lý lại, nên có duplicate tạm thời và lag tăng ngắn.

- Chấp nhận được vì xử lý lại không có side-effect nội bộ.

- Giảm ảnh hưởng: graceful shutdown (hoàn tất và ack batch hiện tại trước khi tắt), cooperative rebalancing để không dừng toàn bộ group.

#### Cần kiểm tra trong code / hỏi rõ

Service có graceful shutdown không? Dùng loại partition assignor nào?

### Tình huống 8: Lượng cuộc gọi tăng đột biến, lag tăng

Traffic tăng gấp nhiều lần, consumer lag tăng. Bạn xử lý thế nào?

#### Trả lời gợi ý

- Scale thêm instance (hoặc tăng concurrency). Số consumer hữu ích tối đa bằng số partition; vượt mức đó cần tăng partition (xem tình huống 10).

- Tối ưu chi phí mỗi message: gom lookup thành một query theo danh sách audio id thay vì từng cái, cache audio id → transcription (cần tính tới việc transcription có thể bị sửa, xem tình huống 13), gửi async rồi chờ xác nhận cả batch.

- Theo dõi consumer lag để phát hiện sớm và đặt alert.

#### Cần kiểm tra trong code / hỏi rõ

Topic mới có bao nhiêu partition? Hiện lookup từng message hay theo batch?

### Tình huống 9: Service down lâu hơn retention của topic mới

Service ngừng hoạt động nhiều ngày. Chuyện gì xảy ra với các event?

#### Trả lời gợi ý

- Kafka xóa message cũ hơn retention. Nếu service hồi phục sau khi message bị xóa thì chúng mất vĩnh viễn, và offset có thể nằm ngoài phạm vi (xử lý theo cấu hình auto.offset.reset).

- Phòng ngừa: đặt retention đủ dài cho kịch bản sự cố xấu nhất, alert consumer lag ở ngưỡng thấp hơn nhiều so với retention, có runbook khi lag lớn.

#### Cần kiểm tra trong code / hỏi rõ

Retention của topic mới là bao lâu? auto.offset.reset đang là gì?

## 5. Nhóm C: Thứ tự và đảm bảo giao hàng

### Tình huống 10: Tăng số partition của topic

Nếu tăng số partition của topic thì thứ tự theo contact có còn được giữ không?

#### Trả lời gợi ý

- Partition được chọn theo hash(key) mod số partition. Khi số partition đổi, cùng một contact id có thể sang partition khác, nên thứ tự của contact đó có thể bị phá trong giai đoạn chuyển.

- Cần lên kế hoạch: tăng vào lúc ít tải và chấp nhận ảnh hưởng ngắn hạn, hoặc tạo topic mới với số partition mong muốn rồi chuyển luồng.

- Chỉ đáng lo nếu downstream thật sự phụ thuộc vào thứ tự theo contact.

#### Cần kiểm tra trong code / hỏi rõ

Downstream có cần thứ tự theo contact không? Một contact (cuộc gọi) thường kéo dài bao lâu so với thời điểm tăng partition?

### Tình huống 11: Yêu cầu exactly-once

Nếu nghiệp vụ không chấp nhận event trùng, bạn làm gì?

#### Trả lời gợi ý

- Hướng 1: Kafka transaction (read-process-write): producer transactional, gửi offset vào transaction, consumer cũ đọc ở mức read_committed. Chính xác nhưng tăng độ phức tạp và độ trễ. Phù hợp vì bước lookup DB chỉ đọc.

- Hướng 2: giữ at-least-once và dedup ở downstream bằng event id (hoặc contact id kết hợp audio id). Thường đơn giản hơn.

- Lưu ý: bật enable.idempotence chỉ chống trùng do producer retry, không chống trùng do đọc lại batch.

### Tình huống 12: Hai producer cùng ghi vào topic cũ

Kinesis2Kafka và Announcement service đều ghi vào topic cũ. Thứ tự giữa hai nguồn thế nào?

#### Trả lời gợi ý

- Mỗi nguồn giữ được thứ tự riêng khi dùng chung key (contact id), nhưng không có thứ tự tương đối giữa hai nguồn: nhánh audio đi thêm một hop (topic mới, lookup) nên có thể đến muộn hơn nhánh text của cùng contact.

- Cần xác nhận một contact có thể có cả text T2S lẫn audio không, và downstream có phụ thuộc thứ tự giữa chúng không.

- Nên giữ nguyên key khi publish sang topic cũ để các event của một contact vào cùng partition.

#### Cần kiểm tra trong code / hỏi rõ

Hai producer có dùng chung quy tắc tạo key không?

## 6. Nhóm D: Dữ liệu và schema

### Tình huống 13: Transcription bị sửa sau khi event đã gửi

Admin sửa transcription sau khi event đã được publish. Event cũ có bị ảnh hưởng không?

#### Trả lời gợi ý

- Event đã publish là bất biến, vẫn mang text cũ. Event mới (và cả event xử lý lại sau này) sẽ lấy text mới từ DB.

- Với announcement thời gian thực thì thường chấp nhận được. Nếu cần truy vết, thêm version hoặc updatedAt vào event.

- Nếu có cache lookup thì cần chiến lược làm mới cache khi transcription đổi.

### Tình huống 14: Đổi schema của event

Cần thêm hoặc đổi field của event. Làm sao không làm vỡ consumer cũ?

#### Trả lời gợi ý

- Giữ tương thích ngược: chỉ thêm field tùy chọn, không xóa hay đổi tên field cũ; consumer bỏ qua field lạ.

- Có thể dùng schema registry với chế độ compatibility, và thêm field version.

- Thứ tự triển khai: cập nhật consumer trước (đọc được cả hai dạng), rồi mới đổi producer.

#### Cần kiểm tra trong code / hỏi rõ

Event hiện dùng định dạng nào (JSON, Avro)? Có schema registry không?

### Tình huống 15: Replay dữ liệu

Cần xử lý lại event của hôm qua. Làm thế nào, có an toàn không?

#### Trả lời gợi ý

- Dừng service rồi reset offset của consumer group về mốc thời gian hoặc offset mong muốn, rồi chạy lại. Chỉ làm được trong phạm vi retention.

- Phía service an toàn vì xử lý lại không có side-effect nội bộ.

- Nhưng downstream sẽ nhận lại toàn bộ event, tức là duplicate hàng loạt. Cần chắc chắn consumer cũ chịu được hoặc dedup được.

## 7. Nhóm E: Câu hỏi thiết kế

### Tình huống 16: Vì sao không để Kinesis2Kafka tự lookup DB?

Sao không cho Kinesis2Kafka tra transcription luôn, khỏi cần service riêng và topic mới?

#### Trả lời gợi ý

- Giữ nó ở vai trò “chỉ route”: nhẹ, ít lỗi, một trách nhiệm.

- Nếu thêm lookup thì DB chậm hoặc down sẽ ảnh hưởng cả nhánh text (T2S) vốn không cần DB.

- Tách riêng giúp cô lập lỗi, scale và deploy độc lập.

- Đổi lại: thêm một hop, một topic và một service phải vận hành, độ trễ nhánh audio cao hơn.

### Tình huống 17: Vì sao dùng topic mới thay vì thêm field vào topic cũ?

Tại sao không đưa thẳng S3 URL vào topic cũ?

#### Trả lời gợi ý

- Không phải sửa consumer cũ và schema hiện tại, rủi ro thấp.

- Cô lập: nhánh audio chậm hoặc lỗi chỉ làm lag topic mới, không làm trễ nhánh text.

- Có thể scale và đặt retention riêng cho từng nhánh.

- Đổi lại: vận hành thêm topic và service, và có hai producer cùng ghi vào topic cũ (xem tình huống 12).

### Tình huống 18: Bạn monitor những gì?

Làm sao biết hệ thống này đang chạy khỏe hay có vấn đề?

#### Trả lời gợi ý

- Consumer lag của topic mới (chỉ báo sớm nhất cho sự cố hoặc quá tải).

- Tỷ lệ lỗi và số lần retry; số lần redelivery (duplicate).

- Số lần fail open (không tìm thấy transcription).

- Latency của lookup DB và của send sang topic cũ.

- Khoảng cách giữa lag và retention (để kịp xử lý trước khi mất message).

- Cảnh báo qua OpenSearch (hoặc công cụ đang dùng) cho các chỉ số trên.

## 8. Điểm cần kiểm tra trong code trước khi phỏng vấn

- Error handler thực tế: số lần retry, backoff, sau đó skip hay dừng? Với batch listener, record nào lỗi thì chỉ retry phần đó?

- Chỗ gọi ack(): có chờ xác nhận gửi (future hoặc callback) trước khi ack không? Producer có acks=all không?

- “Audio id rút từ key” là S3 object key hay Kafka key? Có parse audio id từ S3 URL rồi mới tra bảng không?

- Code lookup có phân biệt lỗi DB với kết quả rỗng không?

- Downstream (consumer cũ) xử lý duplicate và event thiếu text như thế nào? Có cần thứ tự theo contact không?

- Retention, số partition, max.poll.records, max.poll.interval.ms, auto.offset.reset của topic mới.

- Có metric hoặc alert cho consumer lag và số lần fail open không? Có graceful shutdown không?
