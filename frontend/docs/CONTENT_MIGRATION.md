# Content migration — Phase 2B.1

`src/data/portfolioData.ts` giữ nguyên byte/hash. Không đổi chức danh, period, số liệu, phạm vi đóng góp hoặc các scope notes.

| Trước | Sau | Bảo toàn |
|---|---|---|
| Home Hero | Home full-screen | Tên, định vị, intro và 2 CTA giữ nguyên. |
| Home KPI bar | Selected Experience, cuối danh sách | 22 / 26 / 900+ / 2,800 cùng label và context nguyên văn trong ExperienceHighlights.tsx. |
| Home Core Experience teaser | Selected Experience | 3 công ty, roles, summaries, metrics và đường tới detail đã có trong ExperiencePage; không nhân đôi nội dung. |
| Beyond | More Experiences | Cả 4 project, roles, category, period, summary, scope note, highlights và evidence slots tiếp tục render. |
| Beyond URL | #/experience/more | Alias replaceState; các link có project ID giữ đích và focus article. |
| Footer trên Home | Footer ở các trang nội dung | Home chỉ giữ sân khấu; footer vẫn có đủ nội dung ở Experience/About/Contact. |

Navigation chính và footer: Home / Experience / About / Contact. Selected có TBA Communication, UEH Guitar Club, CHOO Communications. More có bốn mục Beyond trước đây. Chỉ nhãn hiển thị APEC và BOATS dùng tên người dùng đã chỉ định; nội dung nguồn và scope note vẫn giữ nguyên. UEHG giữ hai Featured Projects; 3 detail routes không đổi.

## Claims chờ minh chứng — chưa chỉnh sửa

Những nội dung sau là dữ liệu baseline, **không được xác minh mới trong phase này**: các số 22, 26, 900+, 2,800; “Live Attendees Managed”; “record-setting attendance”; “zero inventory loss”; quy mô hàng nghìn người của volunteer activities. Nguồn chính: portfolioData.ts và KPI được chuyển từ Home. Cần CV/tài liệu/ảnh minh chứng do chủ portfolio cung cấp trước khi quyết định wording; không tự sửa hoặc nâng phạm vi đóng góp. APEC vẫn có ghi chú không phải bổ nhiệm vào Ban Tổ chức; BOATS vẫn được xác định là academic concept project.
