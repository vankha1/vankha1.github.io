---
layout: interview-post
title: "Gen AI Software Engineer Interview Prep"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "Structured interview prompts on agentic AI, search and ranking, system design, and Gen AI engineering."
---

Bộ câu hỏi và câu trả lời chuẩn bị phỏng vấn

Cách đọc: ★ là câu hỏi trọng tâm. Mỗi câu hỏi có nhãn trạng thái: đã có câu trả lời, CÒN THIẾU (có câu trả lời nhưng chưa đủ) hoặc CHƯA TRẢ LỜI. Dùng Navigation Pane của Word (View → Navigation Pane) để nhảy nhanh tới từng câu.

### Tổng quan

| Phần | Số câu | Đã có | Còn thiếu | Chưa trả lời |
| --- | --- | --- | --- | --- |
| A. Session 1: Product Manager + Engineering Manager | 10 | 4 | 1 | 5 |
| B. Session 2: Câu hỏi chung của team AI | 10 | 2 | 0 | 8 |
| C. Agentic AI | 9 | 7 | 0 | 2 |
| D. Search và ranking | 8 | 3 | 2 | 3 |
| E. Xenon AI | 19 | 5 | 2 | 12 |
| F. Kiến thức nền | 7 | 7 | 0 | 0 |
| Tổng | 63 | 28 | 5 | 30 |
| G. Câu hỏi nên hỏi lại họ | 5 câu |  |  |  |

## A. Session 1: Product Manager + Engineering Manager

#### A.1  Tell me about yourself.

Hiện tại em đang là software engineer với gần 2 năm kinh nghiệm ở NAB, trong banking domain, phần lớn là làm việc với contact centre và Amazon Connect. Công việc ở team là build features và maintain các microservices và applications, đồng thời cũng leverage AI để build các automation workflow.

Bây giờ em đang có cơ hội để phát triển thêm skill trong mảng backend cũng như gen AI application.

#### A.2  Why this role, and why are you leaving your current team?

Như em nói ở trên thì em muốn phát triển thêm mảng backend và gen AI, nên em chọn apply vô vị trí này.

Trước tiên, em rất biết ơn những kinh nghiệm, kiến thức mà công ty trước và team đã trao cho em, và ở đó em cũng tích lũy được nền tảng tốt về build enterprise application. Và hiện tại team em hiện tại đang quản lý tầm 5 microservices và 1-2 applications, và business requirements của các feature team làm đều xoay quanh các microservices và applications đó nên scope giới hạn lại, do vậy mà em muốn tìm môi trường và thử thách mới hơn để nâng cao năng lực và có cơ hội đóng góp.

#### A.3  ★ Tell me about a feature you owned from design to production.

Em có 2 dự án được tham gia từ design đến production: tool XenonAI để fix vuls và Announcement management.

Dự án 1: XenonAI

- Vai trò: em là người design và build application sử dụng OpenSpec (spec-driven development), đi từ POC lên production.

- Hiện trạng: phần POC tương đối hoàn thành dưới local. Do việc sử dụng cloud agent bị giới hạn cho một số người nên team chưa get approval để đưa lên staging cũng như production.

- Kết quả: vẫn được các team ở các domain khác nhau set up và sử dụng local khá hiệu quả; em được cơ hội present với Head, executive và AI Hour của NAB. Hiện tại dự án vẫn đang tiếp tục maintain và chờ apply cloud agent.

Dự án 2: Announcement management

- Liên quan tới việc quản lý announcement và đồng thời là migration data từ DynamoDB sang Postgres.

- Nguyên nhân: hồi xưa các resource của Amazon Connect có đoạn announcement là một chuỗi text dạng string, rất rời rạc ở mỗi resource, do đó cần có một nơi để quản lý, đó là một announcement database.

#### A.4  ★ Tell me about a production issue you handled.

Gần nhất em có handle một incident nhỏ liên quan tới export data khi upgrade version của API.

- Bối cảnh: NAB đi theo pattern BFF. Một application có 2 layer là FE và BFF, BFF sẽ call API.

- Nguyên nhân: lúc upgrade version, response thay đổi nhưng BFF mapping không đúng; cần phải call một API khác để get thông tin field phone number.

- Sự cố: lúc lên production thì bị miss, vì assume là API sẽ trả về field đó.

CÒN THIẾU: cách xử lý, kết quả và bài học rút ra (câu gốc dừng ở nguyên nhân)

#### A.5  Tell me about a technical decision with a real trade-off.

CHƯA TRẢ LỜI

#### A.6  Tell me about a time you disagreed with someone.

CHƯA TRẢ LỜI

#### A.7  How do you decide what to build, and what to cut?

CHƯA TRẢ LỜI

#### A.8  ★ How do you measure whether an AI feature is successful?

CHƯA TRẢ LỜI

#### A.9  How do you explain a technical limitation to a non-technical stakeholder?

CHƯA TRẢ LỜI

#### A.10  Do you have questions for us?

- What does success look like for this role in the first 6 months?

- How does the team decide what to build next, and how are AI features evaluated before launch?

- What’s the hardest problem the team is working on right now?

## B. Session 2: Câu hỏi chung của team AI

### Evaluation

#### B.1  How would you build an eval set for an agent or a search system?

Em sẽ bắt đầu từ production logs, sau đó phân loại các query (label), tầm khoảng 500 query, và bắt đầu đánh điểm cho các bài viết tương ứng với từng query. Với agent thì có thể phân loại dựa trên mức độ thành công của task.

Bước 1: Chọn metric

Với search, có thể dùng Recall@k:

Ví dụ

Query “quên mật khẩu” có 3 bài đúng (do người chấm gán nhãn):

- A: Cách đặt lại mật khẩu

- B: Đặt lại mật khẩu bằng OTP

- C: Khóa tài khoản do nhập sai mật khẩu

Hệ thống trả về top 5:

| Hạng | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Bài trả về | X | A | Y | B | Z |
| Có đúng? | không | có | không | có | không |

Trong top 5 có A và B, nên Recall@5 = 2/3 ≈ 0.67.

Khi nào dùng Recall@k?

- Hệ thống RAG hoặc agent: bước retrieval phải đưa được tài liệu đúng vào top k để LLM đọc. Nếu bài đúng không vào top k thì LLM không có gì để trả lời đúng. Vì vậy Recall@k là metric rất hay dùng để đánh giá retriever.

- Hệ thống nhiều tầng: tầng đầu lấy 100 ứng viên (cần Recall cao), tầng sau xếp lại (cần NDCG cao).

Hạn chế: không phân biệt vị trí trong top k, và không phân biệt mức độ đúng (rất đúng hay đúng một phần).

Với agent, metric chính là tỷ lệ thành công, kèm số bước và chi phí.

Bước 2: Chia tập để không “học tủ”

Em sẽ giữ một golden set để tune, tránh overfit. Golden set là “bộ đáp án chuẩn”: tập dữ liệu mẫu đã được con người hoặc tiêu chuẩn đáng tin cậy xác nhận là đúng, dùng để đánh giá chất lượng mô hình AI.

#### B.2  Offline metrics improved but the online metric didn’t. Why?

- Bộ đề không giống đề thật. Eval set có nhiều query dài, còn người dùng thật toàn gõ 1-2 từ. Thuật toán mới giỏi ở loại query mà ít người gõ.

- Đo sai thứ cần đo. NDCG đo “bài đúng có lên cao không”, nhưng người dùng cần “giải quyết được vấn đề”. Nếu bài ở vị trí 2 hay vị trí 1 người dùng đều đọc được, thì cải thiện thứ hạng không thay đổi gì.

- Đáp án đúng bị lệch. Nếu nhãn lấy từ click cũ, thì bài hiện ở top đầu được click nhiều nên được coi là “đúng”, dù chưa chắc nó đúng.

- Online có thứ offline không có. Thuật toán mới chậm hơn 300ms nên người dùng bỏ đi trước khi thấy kết quả. Hoặc code chạy thật có lỗi so với lúc test.

Cách điều tra: chia kết quả theo nhóm query (ngắn/dài, thường/hiếm) để xem cải thiện nằm ở nhóm nào, rồi so với tỷ trọng nhóm đó trong traffic thật. Sau đó kiểm tra latency và lỗi.

#### B.3  How do you design an A/B test for a ranking or AI feature?

CHƯA TRẢ LỜI

### LLM application

#### B.4  ★ When would you NOT use an LLM?

CHƯA TRẢ LỜI

#### B.5  How do you design a RAG pipeline, and how do you debug a bad answer?

CHƯA TRẢ LỜI – Có thể tham khảo mục F.7 (lý do RAG trả lời sai) và F.5 (chunk size).

#### B.6  How do you control cost and latency in an LLM system?

CHƯA TRẢ LỜI

### System design

#### B.7  ★ Design an AI assistant that completes multi-step tasks for users.

CHƯA TRẢ LỜI

#### B.8  Design a search system for a marketplace with Vietnamese listings.

CHƯA TRẢ LỜI

### Debugging và coding

#### B.9  A service got slower after a release. How do you investigate?

CHƯA TRẢ LỜI

#### B.10  ★ Live coding

Các dạng bài thường gặp cần luyện:

- Hash map

- Sliding window

- Heap / top-k

- BFS / DFS

- Intervals

CHƯA TRẢ LỜI – Cần luyện tập từng dạng.

## C. Agentic AI

#### C.1  What is an AI agent, and how is it different from a simple LLM workflow?

AI agent

AI agent là hệ thống phần mềm có thể hiểu được mục tiêu, lập kế hoạch, tương tác với các tool bên ngoài và thực hiện chuỗi hành động để hoàn thành công việc mà không cần mình ra lệnh từng bước.

Agent chạy theo vòng lặp:

- Suy luận: để đạt mục tiêu, bước tiếp theo là gì.

- Hành động: gọi một tool như tìm DB, gọi API.

- Quan sát: đọc kết quả từ tool.

- Lặp đến khi thấy xong hoặc chạm tới giới hạn số bước.

LLM workflow

Lập trình viên vẽ sẵn các bước, LLM chỉ làm việc trong từng bước. Thứ tự luôn cố định.

Ví dụ: xử lý email khiếu nại của khách ngân hàng.

- LLM phân loại email (thẻ / chuyển tiền / khác)

- Code lấy mẫu trả lời tương ứng

- LLM viết nháp email trả lời

- Gửi cho nhân viên duyệt

Chạy 100 lần thì cả 100 lần đều đi đúng 4 bước này. Dễ đoán, dễ test, rẻ, nhanh.

#### C.2  Walk me through the agent loop.

Agent loop là vòng lặp mà agent chạy đi chạy lại để hoàn thành công việc: LLM nhìn tình hình hiện tại → quyết định làm gì → code thực thi → đưa kết quả cho LLM → lặp.

Các bước trong một vòng

- Nhận mục tiêu. Người dùng đưa task, harness gửi cho LLM kèm system prompt và danh sách tool (tên, mô tả, tham số).

- LLM suy luận và chọn. LLM trả về một trong hai thứ:

- một yêu cầu gọi tool (ví dụ lookup_transaction(customer_id="A")), hoặc

- một câu trả lời cuối (nghĩa là nó thấy đã xong).

- Harness thực thi. Nếu là yêu cầu gọi tool, code kiểm tra hợp lệ rồi chạy tool thật (query DB, gọi API...).

- Đưa kết quả về. Kết quả tool được thêm vào cuộc hội thoại (context) dưới dạng “observation”.

- Kiểm tra điều kiện dừng. Nếu LLM trả câu trả lời cuối, hoặc chạm giới hạn (số bước, thời gian, chi phí), thì dừng. Nếu không, quay lại bước 2 với context đã dài thêm.

Các điểm cần nhắc thêm

- Điều kiện dừng: giới hạn số bước, thời gian, token / chi phí.

- Xử lý lỗi tool: tool lỗi thì trả thông báo về cho LLM để nó tự thử cách khác.

- Quản lý context: mỗi vòng context dài thêm, nên phải tóm tắt hoặc cắt bớt các observation cũ.

- Guardrail và xác nhận của con người: hành động nguy hiểm nên cần con người duyệt.

- Logging / tracing: ghi lại từng vòng để debug và để làm eval.

#### C.3  How does tool calling work, and how do you design good tools?

CHƯA TRẢ LỜI

#### C.4  When would you choose a single agent versus multiple agents?

Em sẽ mặc định dùng single agent vì nó simple, cheaper, dễ debug, và keeps all context in one place.

Em sẽ chuyển qua multi-agent khi gặp vấn đề mà một agent không handle được, như:

- Quá nhiều tools, dẫn đến chọn nhầm tool

- Context quá rộng và bị mixed

- Independent subtasks, mà chạy song song đem lại lợi ích

- Nhu cầu cho những different permission boundaries

#### C.5  ★ How do you make an agent reliable in production?

Nguyên tắc: LLM sẽ sai ở một tỷ lệ nào đó, vậy nên đừng cố làm cho LLM không sai, mà hãy làm cho hệ thống bao quanh nó chặn được lỗi.

1. Giới hạn cứng

Đặt số bước và chi phí tối đa mỗi task.

Ví dụ: agent gọi lookup_transaction("A") lặp đi lặp lại 20 lần vì không hiểu kết quả. Không có giới hạn thì nó chạy mãi và tốn tiền. Có giới hạn 8 bước thì sau bước 8 task được chuyển cho người.

2. Kiểm tra bằng code, không tin LLM

Code phải validate tham số trước khi chạy tool, và xác nhận kết quả sau khi chạy.

Ví dụ: LLM gọi refund(amount=50,000,000) nhưng giao dịch gốc chỉ 500,000. Code từ chối vì số tiền vượt giao dịch gốc. Sau khi hoàn tiền, LLM nói “đã xong”, nhưng code vẫn tự kiểm tra trạng thái giao dịch trong DB đã đổi chưa.

Cũng nên dùng idempotency key để agent lỡ gọi refund hai lần thì khách vẫn chỉ được hoàn một lần.

3. Người duyệt cho hành động rủi ro

Việc đọc dữ liệu thì agent tự làm. Việc không thể hoàn tác hoặc giá trị lớn thì cần người duyệt.

#### C.6  ★ How do you evaluate an agent?

Nguyên tắc: chấm kết quả cuối cùng (agent làm đúng việc chưa), rồi mới xem quá trình (làm tốn kém hay nguy hiểm không).

- Chấm kết quả cuối bằng code: chuẩn bị một bộ task có tình huống sẵn, chạy agent, rồi dùng code kiểm tra trạng thái cuối, không đọc lời agent nói.

- Theo dõi thêm bằng vài con số: hai agent cùng thành công 80% nhưng có thể rất khác nhau. Nên theo dõi thêm số bước và chi phí mỗi task, cùng số lần gọi sai tool hoặc vi phạm (ví dụ agent thử hoàn tiền trên 5 triệu mà không chờ duyệt, dù cuối cùng bị chặn).

#### C.7  How do you handle safety, such as prompt injection and over-permissioned agents?

Nguyên tắc: không trông chờ LLM “tự biết từ chối”. Hãy giả định LLM sẽ bị lừa vào một lúc nào đó, rồi thiết kế sao cho dù bị lừa, thiệt hại vẫn nhỏ. Bảo vệ nằm ở code và quyền hạn, không nằm ở câu prompt.

Ví dụ: agent xử lý khiếu nại nhưng được cấp 1 tool run_sql(query) truy cập toàn bộ DB và một tool transfer(from, to, amount) tổng quát. Kẻ xấu chỉ cần lừa agent gọi run_sql("SELECT * FROM customers") là lộ toàn bộ khách hàng.

Cách sửa, theo nguyên tắc quyền tối thiểu

- Thay run_sql bằng tool hẹp: get_transaction(txn_id) chỉ đọc giao dịch của đúng khách đang được xử lý.

- Thay transfer bằng refund_transaction(txn_id) chỉ hoàn về nguồn gốc, không chọn được nơi nhận.

- Agent chạy bằng tài khoản dịch vụ chỉ có quyền đọc/ghi trong phạm vi cần thiết, không dùng quyền admin.

#### C.8  Tell me about SIT Automation.

CHƯA TRẢ LỜI

#### C.9  How did you make sure the agent’s fixes were trustworthy, and what would you improve?

Nguyên tắc: đừng tin lời agent nói “đã sửa xong”. Hãy để những thứ khách quan xác nhận: scanner, build/test, CI và con người.

Cách em đảm bảo

- Verify fix với independent checks: local build and tests, sau đó CI và Snyk re-scan để confirm vuls đã mất.

- Em classified CI failure để lỗi infra được retry mà không kêu agent change code.

- Vẫn keep human trong vòng lặp thông qua PR review.

- Lessons chỉ được ghi vào memory sau khi main-branch CI passes.

What I’d improve

- Thước đo: build một eval set cho các vuls đã biết và theo dõi merge-without-edit-rate, retries và cost per fix.

- Add checks for risky changes như large diffs hoặc major version bumps.

- Add một cách để expire bad lessons from memory.

## D. Search và ranking

#### D.1  How does full-text search work under the hood?

Full-text search dùng inverted index (chỉ mục đảo ngược): thay vì quét từng document để tìm từ, nó lưu sẵn "từ nào nằm trong document nào".

1. Khi index: mỗi document được xử lý qua pipeline: tách từ (tokenize), chuyển lowercase, bỏ stop-word ("the", "is"), và stemming ("running" → "run"). Query cũng đi qua pipeline y hệt nên hai bên khớp nhau.

2. Cấu trúc index: mỗi term trỏ tới một danh sách document chứa nó (postings list), kèm tần suất xuất hiện và vị trí.

Doc1: "the cat sat on the mat"

Doc2: "the cat ate the fish"

cat  → [Doc1, Doc2]

sat  → [Doc1]

fish → [Doc2]

3. Khi query: tra term trong index để lấy postings list. Query nhiều từ thì giao (AND) hoặc hợp (OR) các list. Phrase query ("cat sat") thì kiểm tra thêm vị trí có liền nhau không.

4. Ranking: dùng BM25 (cải tiến của TF-IDF): từ xuất hiện nhiều trong document nhưng hiếm trong toàn bộ corpus thì điểm cao hơn.

#### D.2  What is BM25, and why is it better than plain TF-IDF?

BM25 là cách chấm điểm xem một bài viết khớp với từ khóa tìm kiếm đến đâu. Nó dựa trên 3 ý rất đời thường, không cần công thức.

- Tìm hiếm -> quan trọng

- Nhắc nhiều -> tới nào đó thì tốt

- Bài dài ko được ưu ái chỉ vì dài

Ý 1: Từ hiếm thì quan trọng hơn từ phổ biến

Bạn tìm “cách đặt lại mật khẩu”. Từ “cách” xuất hiện ở hầu hết mọi bài, nên khớp “cách” chẳng nói lên điều gì. Từ “mật khẩu” hiếm hơn nhiều, nên khớp “mật khẩu” mới đáng giá.

Ví dụ: trong một lớp học, hô “bạn nào đang mặc áo” thì ai cũng đúng, nhưng hô “bạn nào đang mặc áo đỏ” thì mới tìm ra người cần tìm.

Ý 2: Nhắc nhiều lần thì tốt, nhưng đến một mức thì thôi

Bài nhắc “mật khẩu” 3 lần thì liên quan hơn bài nhắc 1 lần. Nhưng bài nhắc 100 lần không liên quan hơn bài nhắc 10 lần, chỉ là bị lặp từ khóa nhiều. Nên BM25 cho điểm tăng nhanh ở những lần đầu, rồi chậm dần và chạm trần.

Ví dụ: ăn miếng bánh đầu tiên rất ngon, miếng thứ 10 thì không ngon thêm bao nhiêu.

Ý 3: Bài dài không được ưu ái chỉ vì dài

Bài dài 2000 từ dễ chứa từ khóa vài lần chỉ vì nó có nhiều chữ. Bài ngắn 50 từ mà nhắc “mật khẩu” 3 lần thì rõ ràng nói đúng chủ đề này hơn. Nên BM25 trừ bớt điểm cho bài dài so với độ dài bình thường.

Ví dụ: một người nói 3 câu mà cả 3 câu đều đúng trọng tâm thì thuyết phục hơn một người nói 100 câu mà chỉ 3 câu đúng trọng tâm.

#### D.3  How do you design a search index in OpenSearch or Elasticsearch?

CHƯA TRẢ LỜI

#### D.4  ★ What is hybrid search, and when do you need it?

Hybrid search là dùng cùng lúc 2 cách tìm rồi trộn kết quả: một cách tìm theo từ khóa (BM25) và một cách khớp theo ý nghĩa (vector search).

- BM25: mạnh ở việc tìm đúng keyword, mã lỗi, tên riêng, số hiệu; yếu ở cách diễn đạt của câu. Ví dụ “quên mật khẩu” thì không tìm ra bài “lấy quyền truy cập”.

- Vector search: ngược lại, biến text thành dãy số biểu diễn nghĩa (embedding) rồi tìm bài gần nhất.

Mỗi cách cho ra một danh sách xếp hạng, rồi gộp lại: bài nào đứng cao ở cả 2 danh sách thì lên đầu.

Nguyên tắc: bắt đầu với BM25, đo bằng eval set. Nếu thấy thất bại vì khác từ nhưng cùng nghĩa thì mới thêm vector.

#### D.5  Explain the retrieve-then-rerank pattern.

- Retrieve: dùng BM25, vector search hoặc hybrid để lấy khoảng 50 → 100 bài viết.

- Nhanh, nhưng chưa xếp hạng chính xác, nên mục tiêu là không bỏ sót.

- Rerank: dùng một model mạnh hơn, đọc cùng lúc câu hỏi và từng bài ứng viên, rồi chấm điểm mức liên quan.

#### D.6  ★ How do you evaluate search quality? (recall@k, NDCG, MRR, A/B)

Offline: lấy 500 bài ra, nhờ người chấm điểm từng bài, sau đó dùng recall@k (bài có nằm trong top k không) hoặc NDCG (bài đúng có thứ tự cao hơn).

Online:

- Tỷ lệ phiên tìm thành công: người dùng bấm vào một bài rồi dừng, không tìm lại

- Tỷ lệ tìm lại / gõ lại query

- Tỷ lệ không có kết quả

CÒN THIẾU: MRR và A/B test.

#### D.7  How would you design a recommendation system?

CHƯA TRẢ LỜI

#### D.8  How do you handle ANN search at scale, and what are the trade-offs?

ANN (Approximate Nearest Neighbor) là kỹ thuật tìm các vector gần giống nhất với một vector đầu vào mà không cần so sánh với toàn bộ vector trong database.

Ví dụ

Giả sử có 1 triệu vector biểu diễn 1 triệu sản phẩm. Khi user xem một sản phẩm, hệ thống muốn tìm 10 sản phẩm tương tự nhất. Mỗi sản phẩm được biểu diễn bằng một embedding vector:

Product A: [0.12, 0.45, 0.78, ...]

Product B: [0.15, 0.42, 0.80, ...]

Product C: [0.89, 0.21, 0.34, ...]

Hệ thống tìm những vector gần với vector của Product A nhất, dựa trên một distance metric là Cosine Similarity.

Tại sao cần ANN?

Giả sử có 10 triệu vectors, mỗi vector có 768 dimensions.

- Exact search phải tính similarity với 10 triệu vectors cho mỗi query.

- ANN sử dụng index để chỉ tìm kiếm trong một phần không gian vector.

Đánh đổi: ANN chấp nhận khả năng bỏ sót một số nearest neighbors để đổi lấy tốc độ.

CÒN THIẾU: phần “at scale” và trade-off chi tiết (mới có định nghĩa, ví dụ và lý do cần ANN).

## E. Xenon AI

Session 2 sẽ đào sâu nhất vào phần này.

### Workflow và kiến trúc

#### E.1  ★ Walk me through Xenon end to end.

CHƯA TRẢ LỜI

#### E.2  ★ Describe the architecture.

#### E.3  ★ Why is CI the final judge and not the agent?

CHƯA TRẢ LỜI

#### E.4  ★ Why do you classify CI failures before calling the LLM?

CHƯA TRẢ LỜI

#### E.5  How do you stop the loop from running forever or burning cost? What happens when retries run out (AwaitResume)?

- Giới hạn lần thử và thời gian: mỗi lần agent có timeout, có trần wall-clock, và mỗi vòng sửa (CI, master CI) tối đa 3 lần.

- Khi hết lượt retry (AwaitResume): user chọn Retry hoặc Skip. Nếu không làm gì thì sau 24h sẽ tự chuyển thành needs_review.

#### E.6  What does durable recovery mean, and how do workflow checkpoints work?

CHƯA TRẢ LỜI

#### E.7  What happens if MasterCI fails after the PR is merged? Why a PR and a human merge instead of auto-merge?

CHƯA TRẢ LỜI

#### E.8  Why SSE and not WebSockets or polling?

CHƯA TRẢ LỜI

#### E.9  Why drive CLIs (Snyk, gh, Cursor) from the backend instead of letting the agent do everything? What is the SKILL?

CHƯA TRẢ LỜI

#### E.10  What permissions does the agent have, and what’s the security risk?

CHƯA TRẢ LỜI

### Memory (RAG)

Tham khảo: “Tất tần tật về RAG cơ bản trong 20 phút”

Trả lời mẫu: 1. Giai đoạn lập chỉ mục dữ liệu (Indexing)

Đây là giai đoạn chuẩn bị dữ liệu trước khi người dùng đặt câu hỏi.

Bước 1: Nạp dữ liệu (Document Loading)

Đầu tiên, hệ thống thu thập dữ liệu từ nhiều nguồn khác nhau như PDF, website, database hoặc tài liệu nội bộ của công ty.

Bước 2: Tiền xử lý và chia nhỏ tài liệu (Preprocessing & Chunking)

Sau khi thu thập, dữ liệu được làm sạch và chia thành những đoạn văn bản nhỏ hơn (chunks).

Việc chia nhỏ rất quan trọng vì:

Nếu một đoạn quá lớn, nó có thể chứa nhiều thông tin không liên quan, khiến việc tìm kiếm kém chính xác và tốn nhiều token.

Nếu một đoạn quá nhỏ, nó có thể mất đi ngữ cảnh và không truyền tải đầy đủ ý nghĩa ban đầu.

Vì vậy, cần lựa chọn kích thước đoạn phù hợp. Có thể sử dụng kỹ thuật chồng lấp nội dung giữa các đoạn (chunk overlap) để tránh mất ngữ cảnh tại ranh giới giữa chúng.

Bước 3: Tạo vector biểu diễn (Embedding)

Tiếp theo, hệ thống sử dụng mô hình embedding để chuyển từng đoạn văn bản thành một vector số.

Vector này biểu diễn ý nghĩa ngữ nghĩa của văn bản. Nhờ đó, hệ thống có thể tìm kiếm những đoạn có ý nghĩa tương đồng với câu hỏi, thay vì chỉ tìm những đoạn chứa từ khóa giống hệt nhau.

Bước 4: Lưu trữ dữ liệu (Vector Database)

Cuối cùng, hệ thống lưu các vector cùng với nội dung văn bản gốc và metadata vào cơ sở dữ liệu vector (Vector Database), chẳng hạn như Pinecone, Milvus hoặc pgvector.

Như vậy, dữ liệu đã được chuẩn bị để phục vụ việc tìm kiếm sau này.

2. Giai đoạn truy vấn và tạo câu trả lời (Retrieval & Generation)

Đây là giai đoạn diễn ra khi người dùng gửi câu hỏi đến hệ thống.

Bước 1: Chuyển câu hỏi thành vector (Query Embedding)

Khi người dùng đặt câu hỏi, hệ thống sử dụng mô hình embedding để chuyển câu hỏi thành một vector.

Thông thường, hệ thống sử dụng cùng mô hình embedding hoặc một mô hình tương thích với mô hình đã sử dụng trong giai đoạn lập chỉ mục.

Bước 2: Truy xuất thông tin (Retrieval)

Hệ thống sử dụng vector của câu hỏi để tìm kiếm những đoạn văn bản có ý nghĩa gần nhất trong Vector Database.

Thông thường, hệ thống lấy ra một số lượng kết quả phù hợp nhất (Top-K).

Ngoài tìm kiếm ngữ nghĩa (Semantic Search), có thể kết hợp tìm kiếm từ khóa (Keyword Search), tạo thành tìm kiếm kết hợp (Hybrid Search) để cải thiện kết quả.

Bước 3: Sắp xếp lại kết quả (Reranking)

Trong một số hệ thống, những đoạn văn bản được truy xuất sẽ tiếp tục được đánh giá và sắp xếp lại bằng một mô hình reranking.

Mục đích là đưa những đoạn thực sự liên quan nhất lên đầu, thay vì chỉ dựa vào điểm tương đồng ban đầu.

Bước 4: Bổ sung ngữ cảnh vào Prompt (Augmentation)

Đây là bước rất quan trọng.

Sau khi tìm được những đoạn dữ liệu liên quan, hệ thống đưa chúng vào prompt cùng với hướng dẫn của hệ thống và câu hỏi ban đầu của người dùng.

Lý do cần bước này là vì LLM không tự động truy cập được Vector Database hoặc biết nội dung của những tài liệu vừa được truy xuất.

LLM chỉ có thể sử dụng những thông tin đó khi chúng được cung cấp trong ngữ cảnh đầu vào (Context).

Có thể hình dung:

System Instruction: Hướng dẫn LLM cách trả lời.

Retrieved Context: Những thông tin được tìm thấy từ tài liệu.

User Query: Câu hỏi ban đầu của người dùng.

Bước 5: Tạo câu trả lời (Generation)

Cuối cùng, LLM nhận prompt đã được bổ sung ngữ cảnh và tạo ra câu trả lời dựa trên những thông tin được cung cấp.

Hệ thống cũng có thể yêu cầu LLM chỉ trả lời dựa trên tài liệu được truy xuất và cung cấp nguồn tham chiếu (Citation) để người dùng kiểm chứng.

Sơ đồ luồng RAG: Indexing (tài liệu → chunk → embedding → vector DB) và Query (câu hỏi → retrieve → rerank → LLM)

#### E.11  ★ Explain the memory recall flow, from lessons to round-N-context.md.

Sau mỗi session, Xenon lưu thông tin vuls vào file markdown. Một block markdown gồm:

- Tên vuls đã fix

- Cách sửa

- Kết quả và status (success hoặc fail)

- Mục “Lessons for future sessions”

Trước khi apply fix cho session mới, Xenon sẽ recall lại memory và update vào round-N-context.

#### E.12  Why a context file instead of putting lessons directly in the prompt?

CHƯA TRẢ LỜI

#### E.13  How is the recall query built if recall runs in parallel with the Snyk scan?

CHƯA TRẢ LỜI – Ghi chú gốc: câu này cần làm rõ.

#### E.14  ★ What if a lesson is wrong or outdated? Why write memory only after MasterCI passes?

Nhận định: đây là điểm yếu của mọi hệ thống memory.

- Trong Xenon: ghi kèm metadata (tên package, version, ngày) vào mỗi lesson.

- Ngoài ra: có thể dùng TTL hoặc review định kỳ cho lesson cũ.

- Ghi memory sau khi master CI passes: để đảm bảo workflow đã hoàn thành.

CÒN THIẾU: lý do ghi memory sau khi master CI passes (câu gốc bị cụt ở “có thể hoàn thành”).

#### E.15  ★ How do you know the memory actually helps? How would you measure it?

Hiện tại Xenon vẫn chưa có thước đo đầy đủ. Định hướng sẽ là:

- Đánh giá retrieval: tạo một tập câu hỏi mẫu kèm lesson đúng, dùng recall@5 (lesson có nằm trong top 5 kết quả đầu không).

- Đánh giá tác động end-to-end: chạy cùng một tập vuls với memory ON và OFF, so sánh tỷ lệ CI pass ngay lần đầu, số round và chi phí token.

#### E.16  Why choose all-MiniLM-L6-v2 (English-centric, ~256 tokens)?

- Nhỏ và nhanh, chạy được trên CPU: model chỉ khoảng 22M tham số, nên chạy local bằng ONNX Runtime mà không cần GPU.

- Nhẹ hơn lựa chọn mặc định của memsearch: theo tài liệu memsearch, mặc định cho plugin là bge-m3 chạy ONNX, nặng hơn nhiều (khoảng 558 MB, tải lần đầu). all-MiniLM-L6-v2 chỉ cỡ vài chục MB, nên khởi động nhanh, ít tốn RAM.

- Vector 384 chiều: vector nhỏ nên index nhỏ, tìm kiếm FLAT vẫn nhanh.

- Local, không gửi dữ liệu ra ngoài: nội dung lessons gồm tên service, package và cách sửa code, nên chạy embedding local để tránh gửi dữ liệu nội bộ sang API ngoài và tránh chi phí theo lượt gọi.

CÒN THIẾU: nhược điểm mà câu hỏi nêu (English-centric, giới hạn ~256 token) và cách xử lý.

#### E.17  Why MemSearch and VectorDB as separate pieces?

- Separation of concerns: backend của Xenon chỉ gọi recall và write vào Memsearch. Nó không biết về Milvus’s schema, indexes hay query syntax, nên storage không leak thông tin cho workflow code.

- Swappable parts: embedding model và Milvus deployment (Lite → Server → cloud) có thể đổi mà không đụng tới logic Xenon.

- Markdown là source of truth, vector DB là derived cache: giữ tách ra thì việc “delete the index and rebuild” an toàn.

#### E.18  Is the memory worth the complexity?

CHƯA TRẢ LỜI

#### E.19  Why memsearch and Milvus Lite? Why not pgvector or Chroma?

Em chọn theo bốn tiêu chí:

- Markdown là source of truth: con người đọc, review và sửa được bộ nhớ. Index hỏng thì rebuild từ file.

- Embedded: Milvus Lite chạy ngay trong process, không cần dựng thêm server.

- Hybrid search có sẵn (dense + BM25), hợp với dữ liệu có nhiều token chính xác như tên package, mã CVE.

- Embedding local bằng ONNX: không gửi nội dung ra API ngoài.

## F. Kiến thức nền

Câu hỏi nhanh, trả lời trong 1 phút.

#### F.1  What is an embedding, and how do you measure similarity?

Embedding là việc chuyển text thành dạng vector nhiều chiều (thường 384 đến 3072 chiều) để biểu diễn ý nghĩa của text. Sự tương đồng giữa các text dựa vào mức độ gần nhau của các vector.

Thông thường sẽ dùng cosine similarity, tức đo góc giữa 2 vector.

#### F.2  What is RAG, and how is it different from fine-tuning?

RAG (Retrieval Augmented Generation) là giữ nguyên model LLM. Khi có câu hỏi, hệ thống tìm các đoạn tài liệu liên quan trong kho lưu trữ, đưa chúng vào prompt, rồi LLM trả lời dựa trên đó.

RAG và Fine-tuning khác nhau thế nào

|  | RAG | Fine-tuning |
| --- | --- | --- |
| Cách hoạt động | Giữ nguyên model. Khi có câu hỏi, hệ thống tìm các đoạn tài liệu liên quan rồi đưa vào prompt (runtime). | Train thêm trên dữ liệu riêng để thay đổi trọng số của model. Kiến thức nằm trong model. |
| Cập nhật dữ liệu | Dễ: có tài liệu mới thì chỉ cần re-index, model không phải đổi. | Khó: dữ liệu đổi thì phải train lại. |
| Trích dẫn nguồn | Có: biết câu trả lời lấy từ đoạn tài liệu nào, nên kiểm chứng được. | Khó: kiến thức nằm trong trọng số, không chỉ ra được nguồn cụ thể. |
| Chi phí | Thấp: tốn chi phí index và truy vấn, nhưng không cần train. | Cao hơn: cần dữ liệu huấn luyện đã chuẩn bị, tài nguyên train, và train lại mỗi lần đổi. |
| Phù hợp với | Tri thức hay thay đổi (chính sách, tài liệu nội bộ) và dữ liệu private. | Thay đổi phong cách, định dạng đầu ra, hành vi của model. |

Ví dụ cho dễ nhớ (ngân hàng):

Khách hỏi về biểu phí thẻ mới ra tuần trước: dùng RAG, vì chỉ cần thêm tài liệu biểu phí vào kho là xong.

Muốn mọi email trả lời khách luôn theo đúng giọng văn và mẫu của ngân hàng: dùng fine-tuning.

Nguyên tắc: RAG dạy cho model biết cái gì (what it should know), fine-tuning dạy cho model cách cư xử thế nào.

#### F.3  How does Memsearch work?

Memsearch là thư viện của Zilliz dùng để làm bộ nhớ dài hạn cho AI agent. Luồng chính: LLM tóm tắt từng lượt rồi ghi hội thoại thành file markdown, chia chunk, tạo embedding, lưu vào Milvus. Khi cần nhớ lại thì hybrid search, expand đoạn liên quan rồi mới đưa vào context.

Markdown files (.md)          ← source of truth, người đọc/sửa được

↓ chunk → embed

Milvus (shadow index)       ← vector + BM25, xóa đi vẫn rebuild được

↓

Hybrid search (dense + BM25 + RRF)

Luồng 1: Ghi nhớ (capture)

- User hỏi, agent trả lời; stop hook chạy plugin lấy hội thoại.

- LLM tóm tắt, ví dụ “User asked about X, Cursor did Y”.

- Phần tóm tắt được append vào file markdown theo ngày.

- Chạy memsearch index để cập nhật Milvus.

Luồng 2: Index (đồng bộ file với Milvus)

Memsearch watch theo dõi thay đổi của file .md:

- File đổi thì chia lại chunk.

- Mỗi chunk được hash SHA-256.

- Hash không đổi thì bỏ qua, không tốn lời gọi API embedding.

- Hash mới hoặc đã đổi thì embed rồi upsert vào Milvus.

Luồng 3: Nhớ lại (recall) theo 3 lớp

| Lớp | Lệnh | Kết quả |
| --- | --- | --- |
| L1 | memsearch search "batch size" | Các chunk xếp hạng bằng hybrid search |
| L2 | memsearch search <chunk_hash> | Toàn bộ đoạn markdown xung quanh chunk đó |
| L3 | parse-transcript <session.jsonl> | Hội thoại gốc nguyên văn |

#### F.4  How do you embed data into Milvus Lite?

Milvus Lite là bản embedded của Milvus, lưu trong một file cục bộ, không cần Docker. Với memsearch, Milvus Lite là mặc định, không cần cấu hình, chỉ là một file duy nhất.

Các bước khi tự làm với pymilvus:

- Tạo client trỏ vào file: MilvusClient.

- Tạo collection với số chiều (dimension) đúng bằng số chiều của model embedding.

- Chia tài liệu thành chunk, rồi gọi model embedding để lấy vector cho từng chunk.

- insert các bản ghi gồm id, vector, text và metadata (nguồn, vị trí).

- Khi truy vấn: embed câu hỏi bằng cùng model, rồi gọi search lấy top-k.

#### F.5  How do you choose chunk size and overlap?

Đây là một đánh đổi:

- Chunk quá nhỏ: thiếu ngữ cảnh, câu trả lời bị cụt.

- Chunk quá lớn: embedding bị loãng vì nhiều ý trộn lẫn, tốn token và dễ lẫn.

Nên chunk khoảng 200 đến 500 token, overlap khoảng 10 đến 20%. Overlap giúp một ý không bị cắt đứt ở ranh giới 2 chunk.

Cách tốt hơn: chia theo cấu trúc (heading, đoạn văn, hàm trong code) thay vì cắt cố định theo ký tự. Sau đó đo bằng bộ câu hỏi mẫu (recall@k) rồi chỉnh. Đừng đoán.

#### F.6  Why combine BM25 with vector search, and what is RRF?

- BM25 chỉ tìm theo từ khóa, chứ không hiểu ngữ nghĩa.

- Vector search thì ngược lại: hiểu được ngữ nghĩa, nhưng hay bỏ sót từ khóa chính xác.

Kết hợp 2 cách này sẽ bù trừ lẫn nhau.

RRF (Reciprocal Rank Fusion)

RRF gộp 2 danh sách xếp hạng dựa trên thứ hạng chứ không dựa trên điểm số:

score(d) = Σ 1 / (k + rank_i(d)),   với k thường bằng 60

Lý do dùng RRF: điểm BM25 và điểm cosine nằm ở thang khác nhau nên không cộng trực tiếp được. Tài liệu xuất hiện ở thứ hạng cao trong cả hai danh sách sẽ được đẩy lên đầu.

#### F.7  What are common reasons a RAG system returns a bad answer?

Dữ liệu và chunking

- Chunk cắt giữa ý, mất ngữ cảnh

- Tài liệu cũ, trùng lặp

Retrieval

- Embedding model không hợp miền dữ liệu hoặc ngôn ngữ

- top-k quá nhỏ (thiếu) hoặc quá lớn (nhiễu)

Generation

- Prompt không yêu cầu bám context, nên LLM tự bịa

- Context quá dài, thông tin quan trọng nằm giữa và bị bỏ qua

## G. Câu hỏi nên hỏi lại họ

Ba câu đầu cũng nằm ở mục A.10.

- What does success look like for this role in the first 6 months?

- How does the team decide what to build next, and how are AI features evaluated before launch?

- What’s the hardest problem the team is working on right now?

- How do you evaluate agents or ranking changes before they reach users?

- What does the path from prototype to production look like here?
