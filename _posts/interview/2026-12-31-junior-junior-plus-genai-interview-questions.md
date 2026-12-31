---
layout: interview-post
title: "Junior to Junior+ Gen AI Interview Questions"
date: 2026-12-31
categories: [interview]
password_gate: true
excerpt: "80 Vietnamese interview questions and sample answers covering LLMs, RAG, agents, evaluation, and production."
---

80 câu hỏi phỏng vấn và câu trả lời mẫu bằng tiếng Việt

Giữ nguyên các thuật ngữ chuyên ngành tiếng Anh khi cần thiết

Mục tiêu tài liệu: giúp ứng viên ở cấp Junior đến Junior+ hiểu bản chất các khái niệm Gen AI, biết cách áp dụng vào sản phẩm và giải thích được các lựa chọn kỹ thuật trong buổi phỏng vấn.

## Cách sử dụng tài liệu

- Không nên học thuộc nguyên văn. Hãy hiểu ý chính và diễn đạt lại bằng lời của mình.

- Với mỗi chủ đề, luyện trả lời theo 5 bước: Khái niệm là gì? Hoạt động như thế nào? Khi nào dùng? Đánh đổi/hạn chế là gì? Ví dụ thực tế?

- Khi phỏng vấn bằng tiếng Anh, có thể dùng câu trả lời tiếng Việt trong tài liệu để nắm ý, sau đó tự chuyển thành câu trả lời tiếng Anh ngắn gọn.

- Ưu tiên các phần P0: LLM, Prompt Engineering, RAG, Tool Calling/Agent/MCP, Evaluation và Gen AI Software Engineering.

## 1. Nền tảng về LLM (LLM Fundamentals)

### 1. LLM (Large Language Model) là gì?

Trả lời mẫu: LLM là mô hình học sâu được huấn luyện trên lượng dữ liệu văn bản rất lớn để hiểu và tạo ra ngôn ngữ tự nhiên. Về cơ bản, mô hình dự đoán token tiếp theo dựa trên ngữ cảnh trước đó. Ví dụ: GPT, Claude và Gemini.

### 2. LLM tạo ra văn bản như thế nào?

Trả lời mẫu: Đầu tiên, đầu vào được chuyển thành các token (tokenization). Sau đó, mô hình Transformer xử lý chuỗi token và tính xác suất cho token tiếp theo. Một chiến lược giải mã (decoding strategy) sẽ chọn token, rồi quá trình lặp lại cho đến khi hoàn tất câu trả lời.

### 3. Token là gì?

Trả lời mẫu: Token là đơn vị văn bản mà LLM xử lý. Một token có thể là cả từ, một phần của từ, dấu câu hoặc ký tự. Số lượng token ảnh hưởng đến dung lượng context, độ trễ và chi phí sử dụng API.

### 4. Context window là gì?

Trả lời mẫu: Context window là giới hạn số token mà mô hình có thể tiếp nhận và xử lý trong một lần tương tác. Nó thường bao gồm system instructions, câu hỏi, lịch sử hội thoại, tài liệu được truy xuất và phần trả lời được sinh ra. Khi vượt giới hạn, ứng dụng cần cắt bớt, tóm tắt hoặc chọn lọc ngữ cảnh.

### 5. Temperature và top-p khác nhau như thế nào?

Trả lời mẫu: Cả hai đều ảnh hưởng đến mức độ ngẫu nhiên khi sinh nội dung. Temperature điều chỉnh độ phân tán của xác suất token: thấp thường cho kết quả ổn định hơn, cao tạo nhiều biến thể hơn. Top-p giới hạn việc chọn token trong nhóm nhỏ nhất có tổng xác suất đạt ngưỡng p. Không nhất thiết phải điều chỉnh cả hai cùng lúc.

### 6. Hallucination trong LLM là gì?

Trả lời mẫu: Hallucination là hiện tượng mô hình tạo ra thông tin nghe có vẻ hợp lý nhưng sai hoặc không có căn cứ. LLM dự đoán văn bản có khả năng xuất hiện tiếp theo chứ không tự động xác minh sự thật. Có thể giảm rủi ro bằng RAG, cung cấp nguồn đáng tin cậy, yêu cầu trích dẫn và kiểm tra đầu ra.

### 7. LLM khác mô hình Machine Learning truyền thống như thế nào?

Trả lời mẫu: Mô hình ML truyền thống thường được xây dựng cho một nhiệm vụ cụ thể như phân loại hoặc dự đoán giá trị. LLM được huấn luyện trên dữ liệu ngôn ngữ quy mô lớn và có thể thực hiện nhiều tác vụ ngôn ngữ thông qua prompt, chẳng hạn tóm tắt, dịch thuật, hỏi đáp và sinh code.

### 8. Prompt Engineering là gì?

Trả lời mẫu: Prompt Engineering là quá trình thiết kế chỉ dẫn và cung cấp ngữ cảnh để định hướng LLM tạo ra kết quả mong muốn. Một prompt tốt thường nêu rõ nhiệm vụ, bối cảnh, ràng buộc, ví dụ và định dạng đầu ra.

### 9. System, User và Assistant message khác nhau thế nào?

Trả lời mẫu: System message xác định hành vi và các quy tắc tổng thể của mô hình. User message chứa yêu cầu hoặc dữ liệu đầu vào của người dùng. Assistant message là nội dung do mô hình trả lời. Một số nền tảng còn có developer message và tool message cho các mục đích riêng.

### 10. Structured Output là gì?

Trả lời mẫu: Structured Output là cách yêu cầu hoặc ràng buộc mô hình trả kết quả theo một cấu trúc xác định, ví dụ JSON theo schema. Điều này giúp ứng dụng dễ parse, validate và xử lý kết quả bằng code hơn so với văn bản tự do.

## 2. Prompt Engineering

### 11. Một prompt tốt cần có những yếu tố nào?

Trả lời mẫu: Prompt tốt cần mô tả rõ nhiệm vụ, cung cấp ngữ cảnh liên quan, nêu các giới hạn và chỉ định định dạng đầu ra. Với tác vụ phức tạp, có thể bổ sung ví dụ đầu vào/đầu ra để mô hình hiểu kỳ vọng chính xác hơn.

- Mô tả nhiệm vụ

- Đủ context

- Chỉ định định dạng đầu ra

### 12. Zero-shot và few-shot prompting khác nhau thế nào?

Trả lời mẫu: Zero-shot là yêu cầu mô hình thực hiện tác vụ mà không đưa ví dụ mẫu. Few-shot cung cấp một số ví dụ để mô hình nhận biết kiểu đầu vào, cách xử lý hoặc định dạng kết quả mong muốn.

### 13. Chain-of-Thought prompting là gì?

Trả lời mẫu: Đây là cách thiết kế prompt nhằm khuyến khích mô hình xử lý bài toán qua các bước trung gian thay vì chỉ đưa ra kết quả ngay. Cách này có thể hữu ích với tác vụ nhiều bước. Trong ứng dụng thực tế, ta có thể yêu cầu lời giải thích hoặc các bước kiểm chứng có cấu trúc, không cần yêu cầu mô hình tiết lộ suy luận nội bộ.

### 14. Prompt Injection là gì?

Trả lời mẫu: Prompt Injection là kiểu tấn công trong đó chỉ dẫn độc hại được chèn vào input hoặc nội dung bên ngoài nhằm thao túng hành vi của mô hình. Cần xem nội dung truy xuất là dữ liệu không đáng tin, thực thi quyền hạn ở backend, kiểm tra tool call và không để mô hình tự quyết định quyền truy cập.

### 15. Khi nào Prompt Engineering là chưa đủ?

Trả lời mẫu: Prompt Engineering không đủ khi mô hình thiếu kiến thức chuyên ngành, cần dữ liệu mới thường xuyên hoặc phải tuân thủ quy tắc nghiệp vụ phức tạp một cách ổn định. Khi đó có thể cân nhắc RAG để bổ sung kiến thức, fine-tuning để điều chỉnh hành vi, hoặc xử lý quy tắc bằng logic thông thường trong ứng dụng.

## 3. RAG – Retrieval-Augmented Generation

### 16. RAG là gì?

Trả lời mẫu: RAG là kỹ thuật kết hợp truy xuất thông tin (retrieval) với sinh câu trả lời bằng LLM (generation). Thay vì chỉ dựa vào kiến thức đã học trong quá trình huấn luyện, mô hình được cung cấp thêm các tài liệu liên quan lấy từ nguồn dữ liệu bên ngoài.

### 17. Một RAG pipeline thông thường hoạt động như thế nào?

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

Augmentation là quá trình mà những retrieved data được injected vào trong prompt at runtime. LLM ko tự động biết được retrieved data này, nên cần phải cung cấp để nó biết được.

Augmented Prompt=Instructions+Retrieved Context+User Query

### 18. Embedding là gì?

Trả lời mẫu: Embedding là biểu diễn dữ liệu, chẳng hạn văn bản hoặc hình ảnh, dưới dạng vector số. Những nội dung có ý nghĩa gần nhau thường có vector nằm gần nhau trong không gian embedding. Embedding được dùng phổ biến trong semantic search, clustering và retrieval.

### 19. Vector Database là gì?

Trả lời mẫu: Vector database là hệ quản trị dữ liệu hỗ trợ lưu trữ và tìm kiếm các vector nhiều chiều. Nó có thể tìm những vector gần với vector truy vấn để lấy nội dung có ý nghĩa tương đồng. Ví dụ: Pinecone, Milvus, Weaviate và pgvector.

### 20. Chunking là gì và tại sao quan trọng?

Trả lời mẫu: Chunking là quá trình chia tài liệu lớn thành các đoạn nhỏ trước khi tạo embedding và lập chỉ mục. Nó giúp truy xuất nội dung tập trung hơn và kiểm soát lượng ngữ cảnh đưa vào LLM. Nếu chia không hợp lý, thông tin liên quan có thể bị tách rời hoặc mất ngữ cảnh.

### 21. Kích thước chunk có những đánh đổi gì?

Trả lời mẫu: Chunk nhỏ thường giúp truy xuất chính xác, ít nội dung thừa nhưng có thể thiếu ngữ cảnh. Chunk lớn giữ được nhiều ngữ cảnh hơn nhưng dễ chứa thông tin không liên quan và tốn context window. Kích thước phù hợp phụ thuộc cấu trúc tài liệu, kiểu câu hỏi và embedding model.

Kỹ thuật Chunking cơ bản nhất là thường dựa vào độ dài: chia tài liệu ra những đoạn con sao cho độ dài của mỗi đoạn con này không vượt quá một số lượng token nào đó mà đc định nghĩa từ trước

### 22. Semantic Search là gì?

Trả lời mẫu: Semantic Search tìm kiếm dựa trên ý nghĩa thay vì chỉ khớp chính xác từ khóa. Hệ thống thường dùng embedding để tìm các nội dung có ý nghĩa gần với câu hỏi, kể cả khi người dùng diễn đạt bằng từ ngữ khác.

### 23. Keyword Search và Vector Search khác nhau thế nào?

Trả lời mẫu: Keyword Search dựa trên từ khóa và mức độ khớp về mặt văn bản, phù hợp với mã định danh, tên riêng hoặc thuật ngữ chính xác. Vector Search dựa trên độ tương đồng ngữ nghĩa, phù hợp khi người dùng diễn đạt cùng một ý theo nhiều cách khác nhau.

### 24. Hybrid Search là gì?

Trả lời mẫu: Hybrid Search kết hợp tìm kiếm từ khóa và tìm kiếm vector. Cách này tận dụng khả năng khớp chính xác của keyword search và khả năng hiểu ngữ nghĩa của vector search. Có thể kết hợp thứ hạng bằng kỹ thuật như Reciprocal Rank Fusion (RRF).

### 25. Reranking là gì?

Trả lời mẫu: Reranking là bước sắp xếp lại các tài liệu đã được retrieval theo mức độ liên quan với câu hỏi. Ví dụ, cross-encoder đánh giá trực tiếp cặp query-document nên có thể xếp hạng chính xác hơn điểm tương đồng vector ban đầu, nhưng thường tốn tài nguyên hơn.

### 26. Làm thế nào cải thiện chất lượng RAG?

Trả lời mẫu: Tôi sẽ đánh giá riêng retrieval và generation. Với retrieval, có thể điều chỉnh chunking, embedding model, hybrid search và reranking. Với generation, cần cải thiện cách xây dựng context, prompt, yêu cầu bám sát nguồn và cách trích dẫn.

Chunking Strategy: Điều chỉnh kích thước và overlap của các chunks để đảm bảo mỗi đoạn chứa đủ ngữ cảnh nhưng không có quá nhiều thông tin không liên quan. Tôi cũng ưu tiên chia theo cấu trúc tài liệu như heading, paragraph hoặc section.

Hybrid Search: Kết hợp Semantic Search và Keyword Search. Semantic Search tìm kiếm theo ý nghĩa, trong khi Keyword Search phù hợp với các từ khóa chính xác như mã sản phẩm, tên riêng hoặc mã lỗi.

Context Construction: Chọn lọc và sắp xếp những chunks liên quan nhất trước khi đưa vào prompt, tránh đưa quá nhiều thông tin dư thừa. Không nên đưa tất cả kết quả retrieval vào prompt một cách máy móc. Cần:

Loại bỏ các chunks trùng lặp.

Chọn những chunks liên quan nhất.

Sắp xếp context hợp lý.

Giữ context trong giới hạn token của LLM.

### 27. Tại sao dùng RAG thay vì fine-tuning?

Trả lời mẫu: RAG phù hợp khi cần cung cấp kiến thức bên ngoài, dữ liệu riêng tư hoặc thông tin thường xuyên thay đổi. Fine-tuning phù hợp hơn khi muốn điều chỉnh hành vi, phong cách hoặc khả năng thực hiện một dạng tác vụ. Với RAG, có thể cập nhật knowledge base mà không cần huấn luyện lại model.

### 28. RAG có loại bỏ hoàn toàn hallucination không?

Trả lời mẫu: Không. RAG giúp giảm hallucination bằng cách cung cấp ngữ cảnh bên ngoài, nhưng hệ thống vẫn có thể truy xuất tài liệu sai, thiếu hoặc để mô hình diễn giải nhầm. Cần đánh giá retrieval, kiểm tra mức độ bám nguồn, trích dẫn và có cơ chế từ chối khi không đủ thông tin.

## 4. Tool Calling, Agents và MCP

### 29. Function Calling hoặc Tool Calling là gì?

Trả lời mẫu: Tool Calling cho phép LLM yêu cầu ứng dụng thực thi một hàm hoặc API bên ngoài. Mô hình tạo ra một yêu cầu gọi tool có cấu trúc; ứng dụng kiểm tra và thực thi hàm, sau đó gửi kết quả lại cho mô hình để tạo câu trả lời cuối.

### 30. LLM có trực tiếp thực thi tool không?

Trả lời mẫu: Thông thường là không. LLM chỉ tạo yêu cầu gọi tool. Ứng dụng hoặc orchestration layer phải kiểm tra tham số, quyền hạn và tính hợp lệ, sau đó mới thực thi hàm thật và gửi kết quả về cho mô hình.

### 31. AI Agent là gì?

Trả lời mẫu: AI Agent là hệ thống sử dụng LLM để quyết định hành động, tương tác với công cụ, quan sát kết quả rồi tiếp tục thực hiện các bước nhằm đạt mục tiêu. Khác với chatbot đơn giản, Agent có thể thực hiện nhiều bước và điều chỉnh hành động dựa trên kết quả trung gian.

### 32. LLM application và AI Agent khác nhau thế nào?

Trả lời mẫu: LLM application thường chạy theo luồng được định nghĩa trước, còn AI Agent có thể lựa chọn hành động hoặc công cụ một cách linh hoạt dựa trên ngữ cảnh hiện tại. Agent linh hoạt hơn nhưng khó kiểm soát, kiểm thử và đánh giá hơn.

### 33. Agent và Workflow khác nhau thế nào?

Trả lời mẫu: Workflow chạy theo các bước và luồng điều khiển được định nghĩa trước, nên thường dễ dự đoán và kiểm soát. Agent có thể tự lựa chọn hành động dựa trên mục tiêu và kết quả trung gian, nên linh hoạt hơn nhưng có nhiều rủi ro hơn.

### 34. MCP (Model Context Protocol) là gì?

Trả lời mẫu: MCP là một giao thức mở chuẩn hóa cách ứng dụng AI kết nối với công cụ, tài nguyên và prompt từ hệ thống bên ngoài. Nhờ đó, việc tích hợp có thể tái sử dụng thay vì phải viết một kiểu kết nối riêng cho từng ứng dụng.

### 35. Các thành phần chính của MCP là gì?

Trả lời mẫu: MCP Host là ứng dụng AI, ví dụ một AI-powered IDE. MCP Client quản lý kết nối tới MCP server. MCP Server cung cấp các khả năng như tools, resources và prompts cho client sử dụng.

### 36. MCP và Function Calling khác nhau thế nào?

Trả lời mẫu: Function Calling là cơ chế để LLM yêu cầu thực thi một hàm có cấu trúc. MCP là giao thức chuẩn hóa cách ứng dụng khám phá và tương tác với các khả năng bên ngoài. Hai thứ có thể kết hợp: MCP cung cấp tools, còn ứng dụng AI đưa các tools đó vào luồng tool calling.

### 37. Rủi ro khi sử dụng AI Agent là gì?

Trả lời mẫu: Agent có thể đưa ra quyết định sai, gọi nhầm tool, lặp vô hạn hoặc tiêu tốn quá nhiều token và chi phí. Cần giới hạn số bước, kiểm tra tham số tool, áp dụng phân quyền, timeout và yêu cầu con người phê duyệt với hành động nhạy cảm.

### 38. Khi nào nên dùng Agent thay vì một lần gọi LLM đơn giản?

Trả lời mẫu: Tôi sẽ dùng một lần gọi LLM cho các tác vụ như tóm tắt hoặc phân loại. Tôi cân nhắc Agent khi tác vụ cần ra quyết định linh hoạt, gọi nhiều công cụ hoặc điều chỉnh bước tiếp theo dựa trên kết quả trung gian.

## 5. Memory và quản lý hội thoại

### 39. Memory trong ứng dụng AI là gì?

Trả lời mẫu: Memory cho phép ứng dụng AI lưu giữ những thông tin liên quan qua nhiều lượt tương tác. Nó giúp duy trì ngữ cảnh hội thoại và có thể cá nhân hóa câu trả lời ở những lần sử dụng sau.

### 40. Short-term memory và long-term memory khác nhau thế nào?

Trả lời mẫu: Short-term memory lưu ngữ cảnh trong phiên hội thoại hiện tại, thường dựa trên lịch sử chat gần đây. Long-term memory lưu những thông tin được chọn lọc qua nhiều phiên, thường trong database hoặc vector store.

### 41. Bạn sẽ triển khai conversation memory như thế nào?

Trả lời mẫu: Tôi sẽ lưu các message trong database cùng conversation ID. Khi có yêu cầu mới, service lấy lại một phần lịch sử gần nhất hoặc summary rồi đưa vào prompt. Với hội thoại dài, có thể tóm tắt định kỳ để kiểm soát token và giữ lại thông tin quan trọng.

### 42. Tại sao không gửi toàn bộ lịch sử hội thoại cho LLM?

Trả lời mẫu: Gửi toàn bộ lịch sử làm tăng token, chi phí và latency, đồng thời có thể vượt context window. Nội dung cũ không liên quan cũng gây nhiễu. Có thể dùng sliding window, summarization hoặc retrieval để chỉ đưa phần cần thiết vào prompt.

### 43. Chat history và RAG khác nhau thế nào?

Trả lời mẫu: Chat history cung cấp ngữ cảnh về các tương tác trước đó với người dùng. RAG truy xuất kiến thức bên ngoài từ tài liệu hoặc knowledge base. Hai cơ chế giải quyết hai vấn đề khác nhau và có thể kết hợp trong cùng ứng dụng.

## 6. Đánh giá chất lượng LLM (LLM Evaluation)

### 44. Bạn đánh giá một LLM application như thế nào?

Trả lời mẫu: Tôi sẽ tạo evaluation dataset gồm các câu hỏi đại diện và kết quả kỳ vọng. Sau đó đo độ đúng, mức độ liên quan, khả năng bám sát nguồn và mức độ hoàn thành tác vụ. Đồng thời cần theo dõi latency, lượng token và chi phí.

### 45. Evaluation dataset là gì?

Trả lời mẫu: Evaluation dataset là tập dữ liệu kiểm thử gồm input cùng câu trả lời, nhãn hoặc tiêu chí thành công mong đợi. Nó giúp đo hiệu năng một cách nhất quán và so sánh các model, prompt hoặc cấu hình hệ thống.

### 46. Offline evaluation và online evaluation khác nhau thế nào?

Trả lời mẫu: Offline evaluation kiểm thử hệ thống trên bộ dữ liệu có sẵn trước khi triển khai. Online evaluation theo dõi hiệu năng trong môi trường thực tế thông qua traffic, phản hồi người dùng và các chỉ số ứng dụng.

### 47. LLM-as-a-Judge là gì?

Trả lời mẫu: LLM-as-a-Judge sử dụng một LLM khác để đánh giá câu trả lời theo tiêu chí định sẵn như tính liên quan, độ chính xác và mức độ hữu ích. Cách này giúp mở rộng quy mô đánh giá, nhưng judge model có thể thiên lệch hoặc thiếu nhất quán. Vì vậy cần hiệu chỉnh và đối chiếu với đánh giá của con người.

### 48. Bạn đánh giá một RAG system như thế nào?

Trả lời mẫu: Tôi chia đánh giá thành hai phần. Retrieval: đo Precision@K, Recall@K và chất lượng xếp hạng. Generation: đo faithfulness, mức độ liên quan, tính đúng đắn của câu trả lời và độ chính xác của citations. Như vậy có thể xác định lỗi nằm ở retrieval hay generation.

### 49. Precision và Recall trong retrieval khác nhau thế nào?

Trả lời mẫu: Precision đo tỷ lệ tài liệu được truy xuất mà thực sự liên quan. Recall đo tỷ lệ tài liệu liên quan mà hệ thống tìm được trên tổng số tài liệu liên quan. Precision cao nghĩa là ít kết quả nhiễu; Recall cao nghĩa là ít bỏ sót thông tin cần thiết.

### 50. Những metric nào nên theo dõi trong production?

Trả lời mẫu: Tôi sẽ theo dõi latency P50/P95/P99, error rate, timeout rate, token usage, chi phí mỗi request, chất lượng retrieval, chất lượng câu trả lời, phản hồi người dùng và tỷ lệ hoàn thành tác vụ.

## 7. Gen AI Software Engineering

### 51. Bạn xử lý lỗi khi gọi LLM API như thế nào?

Trả lời mẫu: Tôi sẽ cấu hình timeout, retry có kiểm soát với exponential backoff và xử lý exception phù hợp. Cần phân biệt lỗi tạm thời, rate limit và lỗi không thể retry. Khi dịch vụ không khả dụng, hệ thống nên trả fallback response phù hợp.

- cấu hình timeout

- retry có kiếm soát với exponential backoff

- Lỗi tạm thời, rate limit và lỗi ko thể retry

- Fallback response

### 52. Bạn xử lý rate limiting như thế nào?

Trả lời mẫu: Tôi sẽ tuân thủ giới hạn của nhà cung cấp và dùng exponential backoff kết hợp jitter khi gặp lỗi rate limit. Ở phía ứng dụng, có thể triển khai throttling hoặc queue để điều tiết lưu lượng request.

### 53. Làm thế nào giảm chi phí LLM API?

Trả lời mẫu: Tôi sẽ chọn model phù hợp với độ khó của từng tác vụ, giảm token không cần thiết trong prompt, giới hạn độ dài output, cache các request lặp lại khi an toàn và theo dõi token usage. Với RAG, chỉ đưa những đoạn context thực sự liên quan.

- Chọn model phù hợp với độ khó

- Giảm token ko cần thiết

- cache request lặp

- Theo dõi token usage.

### 54. Làm thế nào giảm latency của LLM application?

Trả lời mẫu: Tôi sẽ đo thời gian từng giai đoạn để tìm bottleneck. Các hướng cải thiện gồm dùng model nhỏ hơn khi phù hợp, giảm prompt, tối ưu retrieval, cache và chạy song song các thao tác độc lập. Streaming cũng giúp người dùng cảm nhận hệ thống phản hồi nhanh hơn.

### 55. Streaming trong LLM application là gì?

Trả lời mẫu: Streaming trả kết quả dần theo từng token hoặc từng phần thay vì chờ mô hình sinh xong toàn bộ câu trả lời. Nó cải thiện perceived latency và cho phép người dùng bắt đầu đọc nội dung sớm hơn.

### 56. Bạn validate LLM response như thế nào?

Trả lời mẫu: Tôi sẽ dùng structured output hoặc schema khi có thể, sau đó kiểm tra kiểu dữ liệu và business rules. Nếu kết quả không hợp lệ, có thể retry có giới hạn hoặc dùng fallback logic. Không nên tin tưởng và sử dụng đầu ra của mô hình một cách mù quáng.

### 57. Bạn bảo mật một LLM application như thế nào?

Trả lời mẫu: Tôi sẽ lưu API key trong environment variables hoặc secret manager, validate input, kiểm tra authorization ở application layer và tránh ghi dữ liệu nhạy cảm vào log hoặc prompt không cần thiết. Đồng thời phải xem output của model và tài liệu truy xuất là dữ liệu không đáng tin.

### 58. Caching trong LLM application là gì?

Trả lời mẫu: Caching lưu kết quả đã xử lý để tránh lặp lại các thao tác tốn chi phí. Có thể cache exact response, embedding hoặc retrieval result. Tuy nhiên cần chú ý invalidation, độ mới của dữ liệu và cách cô lập cache theo từng người dùng.

### 59. Bạn thiết kế backend chatbot cơ bản như thế nào?

Trả lời mẫu: Tôi sẽ tạo REST API nhận message và conversation ID. Service lấy lịch sử hội thoại, xây dựng prompt, gọi LLM provider và lưu câu trả lời. Ngoài ra cần có input validation, error handling, rate limiting, logging và quản lý cấu hình/API key.

### 60. Bạn kiểm thử một LLM application như thế nào?

Trả lời mẫu: Tôi kết hợp unit test cho business logic, integration test cho API và database, cùng evaluation test để đo chất lượng câu trả lời. Vì output của LLM có thể không hoàn toàn cố định, không nên chỉ dùng exact string matching để kiểm thử.

## 8. Các chủ đề Junior+ nâng cao

### 61. Fine-tuning là gì?

Trả lời mẫu: Fine-tuning là quá trình tiếp tục huấn luyện một pretrained model trên bộ dữ liệu chuyên biệt để điều chỉnh mô hình cho một tác vụ hoặc lĩnh vực cụ thể. Nó hữu ích khi prompt thông thường chưa tạo được hành vi đủ nhất quán hoặc phù hợp.

### 62. Fine-tuning và RAG khác nhau thế nào?

Trả lời mẫu: RAG cung cấp kiến thức bên ngoài tại thời điểm inference mà không thay đổi trọng số của model. Fine-tuning cập nhật trọng số để điều chỉnh hành vi mô hình. RAG phù hợp với kiến thức thường xuyên thay đổi; fine-tuning phù hợp với hành vi hoặc phong cách chuyên biệt.

### 63. LoRA là gì?

Trả lời mẫu: LoRA (Low-Rank Adaptation) là kỹ thuật fine-tuning tiết kiệm tham số. Thay vì cập nhật toàn bộ trọng số mô hình, nó huấn luyện thêm các ma trận nhỏ, giúp giảm yêu cầu bộ nhớ và tính toán.

### 64. ANN search là gì?

Trả lời mẫu: ANN (Approximate Nearest Neighbor) là phương pháp tìm các vector gần nhất một cách xấp xỉ, thay vì so sánh chính xác với toàn bộ vector trong tập dữ liệu. Nó giúp tăng tốc tìm kiếm ở quy mô lớn, đổi lại có thể giảm một phần độ chính xác.

### 65. Bạn xử lý ANN search ở quy mô lớn như thế nào?

Trả lời mẫu: Tôi sẽ chọn index phù hợp như HNSW hoặc IVF dựa trên kích thước dữ liệu, yêu cầu latency và bộ nhớ. Ngoài ra cần cân nhắc metadata filtering, sharding và cập nhật index. Đánh đổi chính là độ chính xác retrieval, tốc độ và tài nguyên sử dụng.

### 66. Multimodal LLM là gì?

Trả lời mẫu: Multimodal LLM có thể xử lý hoặc tạo nhiều loại dữ liệu như văn bản, hình ảnh, âm thanh và video. Ví dụ, mô hình có thể trả lời câu hỏi về hình ảnh người dùng tải lên hoặc tóm tắt nội dung âm thanh.

### 67. Embedding model và generative model khác nhau thế nào?

Trả lời mẫu: Embedding model chuyển dữ liệu đầu vào thành vector số để phục vụ semantic search, clustering hoặc retrieval. Generative model tạo nội dung mới như văn bản hoặc code. Hai loại model thường phối hợp với nhau trong hệ thống RAG.

### 68. Reranker và embedding model khác nhau thế nào?

Trả lời mẫu: Embedding model chuyển query và document thành vector riêng biệt để tìm kiếm nhanh bằng similarity. Reranker đánh giá query và từng document cùng nhau để tính điểm liên quan chính xác hơn. Reranking thường tốn tài nguyên tính toán hơn.

### 69. AI Agent và Multi-Agent System khác nhau thế nào?

Trả lời mẫu: AI Agent dùng LLM để ra quyết định và thực hiện tác vụ. Multi-Agent System gồm nhiều agent phối hợp hoặc phân chia công việc. Cách tiếp cận này có thể xử lý bài toán phức tạp hơn nhưng phát sinh chi phí điều phối và giao tiếp.

### 70. GraphRAG là gì?

Trả lời mẫu: GraphRAG kết hợp knowledge graph với RAG. Hệ thống có thể truy xuất thực thể và mối quan hệ giữa chúng để trả lời câu hỏi cần kết nối nhiều thông tin. Đổi lại, việc trích xuất tri thức và duy trì graph làm hệ thống phức tạp hơn.

## 9. Câu hỏi tình huống thực tế (Scenario-based)

### 71. Bạn xây chatbot trả lời câu hỏi dựa trên tài liệu công ty như thế nào?

Trả lời mẫu: Tôi sẽ xây chatbot theo kiến trúc RAG. Đầu tiên, hệ thống nạp tài liệu, chia thành chunks, tạo embeddings và lưu vào vector database. Khi người dùng đặt câu hỏi, hệ thống truy xuất các chunks liên quan, đưa vào context cho LLM và trả lời kèm nguồn tham chiếu.

### 72. Bạn làm gì khi chatbot RAG trả lời sai?

Trả lời mẫu: Tôi sẽ kiểm tra riêng retrieval và generation. Trước tiên xem các tài liệu được truy xuất có liên quan không. Nếu retrieval kém, cải thiện chunking, embedding hoặc reranking. Nếu context đúng nhưng câu trả lời sai, điều chỉnh prompt và yêu cầu mô hình bám sát nguồn.

### 73. Làm sao ngăn LLM trả lời câu hỏi nằm ngoài knowledge base?

Trả lời mẫu: Tôi sẽ hướng dẫn mô hình chỉ trả lời dựa trên context được cung cấp. Đồng thời áp dụng ngưỡng relevance cho kết quả retrieval và trả lời từ chối/fallback khi không tìm thấy tài liệu đủ liên quan. Tuy nhiên, các biện pháp này chỉ giảm rủi ro chứ không loại bỏ hoàn toàn hallucination.

### 74. Bạn xây trợ lý AI có thể đặt lịch họp như thế nào?

Trả lời mẫu: Tôi sẽ dùng LLM kết hợp tool calling. Mô hình nhận diện ý định và trích xuất thông tin cuộc họp, sau đó yêu cầu gọi scheduling tool. Backend kiểm tra dữ liệu, kiểm tra lịch trống và tạo cuộc họp. Với thao tác quan trọng, cần yêu cầu người dùng xác nhận trước khi thực hiện.

### 75. Bạn chọn LLM cho một dự án như thế nào?

Trả lời mẫu: Tôi sẽ cân nhắc chất lượng theo tác vụ, latency, chi phí, context window, độ tin cậy và yêu cầu bảo mật dữ liệu. Sau đó benchmark một số model trên cùng evaluation dataset để chọn phương án cân bằng tốt nhất cho use case.

### 76. Điều gì xảy ra nếu tài liệu được retrieval vượt quá context window?

Trả lời mẫu: Tôi sẽ giảm số chunks được lấy, rerank để ưu tiên nội dung liên quan và loại bỏ phần trùng lặp. Với tài liệu rất dài, có thể dùng hierarchical summarization hoặc truy xuất nhiều giai đoạn.

### 77. Bạn xử lý người dùng đặt nhiều câu hỏi trong cùng một cuộc hội thoại như thế nào?

Trả lời mẫu: Tôi sẽ dùng conversation ID và lưu message history. Mỗi request mới sẽ lấy một phần lịch sử gần nhất hoặc summary để duy trì ngữ cảnh. Nếu câu hỏi phụ thuộc thông tin trước đó, cần xác định phần context liên quan trước khi xây dựng prompt.

### 78. Bạn xử lý dữ liệu nhạy cảm trong RAG system như thế nào?

Trả lời mẫu: Tôi sẽ thực thi document-level access control ngay trong quá trình retrieval. Người dùng chỉ được truy xuất tài liệu mà họ có quyền xem. Ngoài ra cần mã hóa dữ liệu, bảo vệ log và không dựa vào LLM để tự thực thi phân quyền.

### 79. Bạn cải thiện một RAG application chậm như thế nào?

Trả lời mẫu: Tôi sẽ đo thời gian từng giai đoạn để xác định bottleneck. Các hướng cải thiện có thể gồm xử lý song song, cache embedding, ANN indexing, giảm số chunks truy xuất, dùng LLM nhanh hơn và streaming response.

### 80. Bạn quyết định dùng RAG, fine-tuning hay prompt engineering như thế nào?

Trả lời mẫu: Tôi dùng prompt engineering cho các thay đổi đơn giản về chỉ dẫn và hành vi. Tôi dùng RAG khi mô hình cần kiến thức bên ngoài hoặc thường xuyên cập nhật. Tôi cân nhắc fine-tuning khi cần hành vi chuyên biệt và ổn định mà prompt chưa đáp ứng được.

## 10. Thứ tự ưu tiên ôn tập

Không cần học tất cả nội dung với độ sâu như nhau. Có thể ưu tiên theo bảng sau:

| Mức ưu tiên | Chủ đề | Câu hỏi |
| --- | --- | --- |
| P0 – Bắt buộc | LLM Fundamentals & Prompt Engineering | 1–15 |
| P0 – Bắt buộc | RAG, Embeddings, Vector Database | 16–28 |
| P0 – Bắt buộc | Tool Calling, Agents, MCP | 29–38 |
| P0 – Bắt buộc | LLM Evaluation | 44–50 |
| P0 – Bắt buộc | Gen AI Software Engineering | 51–60 |
| P1 – Nên nắm | Memory & Conversation Management | 39–43 |
| P1 – Nên luyện | Practical Scenarios | 71–80 |
| P2 – Biết khái niệm và trade-off | Fine-tuning, ANN, GraphRAG | 61–70 |

## 11. Framework trả lời phỏng vấn

Với mỗi khái niệm, hãy luyện trả lời theo cấu trúc sau:

1. What is it? – Khái niệm đó là gì?

1. How does it work? – Nó hoạt động như thế nào?

1. When to use it? – Khi nào nên sử dụng?

1. Trade-offs? – Ưu điểm, hạn chế và đánh đổi là gì?

1. Practical example? – Có thể đưa ra ví dụ thực tế nào?

### Ví dụ: Những câu cần nắm thật chắc về RAG

- Tại sao cần RAG?

- RAG pipeline hoạt động như thế nào?

- Embedding hoạt động như thế nào?

- Lựa chọn chunk size dựa trên yếu tố nào?

- Vector Search và Keyword Search khác nhau ra sao?

- Làm thế nào cải thiện retrieval quality?

- Đánh giá RAG bằng cách nào?

- RAG và fine-tuning khác nhau thế nào?

## Lời khuyên khi chuẩn bị

Ở cấp Junior/Junior+, nhà tuyển dụng không nhất thiết kỳ vọng bạn tự huấn luyện model từ đầu hoặc thiết kế hệ thống AI quy mô lớn. Điều quan trọng là nền tảng Software Engineering vững, hiểu cách tích hợp LLM vào sản phẩm, biết kiểm soát lỗi/latency/chi phí và hiểu giới hạn của các kỹ thuật Gen AI.

Vì vậy, đừng bỏ qua Core Java, REST API, database, concurrency, testing, authentication, logging và system design cơ bản. Gen AI Engineer vẫn là Software Engineer: khả năng xây dựng một ứng dụng ổn định quanh LLM quan trọng hơn việc chỉ biết nhiều thuật ngữ AI.
