# Site-wide Bilingual & Cinematic Upgrade

Bản local để Trần Như Minh Vân duyệt giao diện và nội dung tiếng Việt, ngày 05/12/2026.

[Preview portfolio](http://127.0.0.1:4177/) · [About](http://127.0.0.1:4177/#/about) · [Đối chiếu toàn bộ bản dịch](../localization/VI_TRANSLATION_REVIEW.md)

Source triển khai nằm trong `frontend`. Build đang phục vụ dùng bundle `/assets/index-BiOa42MC.js`. HTML và CSS loader nhận qua HTTP đã được đối chiếu với dist.

## Cập nhật CV mới nhất

About hiển thị một ảnh thu nhỏ CV tiếng Anh, bên dưới là link mở phiên bản tiếng Việt; ảnh dựng từ trang PDF thật, kích thước ảnh gốc 715 × 1011. Hai bản PDF public khớp nguyên byte với file TA/TV mới nhất. Đã kiểm tra EN/VI ở 1440×900, 768×1024 và 390×844, ảnh tải đúng và không tràn ngang. Typecheck, 8 tests liên quan và build pass.

[Desktop CV previews](../about/cv-previews-qa/about-cv-1440.png) · [Mobile CV previews](../about/cv-previews-qa/about-cv-390.png) · [CV QA](../about/cv-previews-qa/qa.json)

## Các nhóm thay đổi

| Nhóm | Tệp / component | Kết quả |
| --- | --- | --- |
| i18n | src/i18n/LanguageProvider.tsx, translate.ts, LanguageSwitch.tsx, language.css, locales/*.ts; App.tsx và các render boundary trong pages/components | 1.030 cặp EN/VI theo chuỗi nguồn, chia module. EN mặc định, VI lưu trong localStorage, cập nhật html lang và document title. Giữ route, state của trang và scene khi đổi ngôn ngữ. |
| Loading | index.html, public/stage-loading.css, LoadingGate.tsx, loadingState.ts, readiness.ts | Rèm có ngay trong HTML; tiến độ theo mốc sẵn sàng thật; 100% giữ 300 ms; mở rèm khoảng 1,8 giây; spotlight đi lên và mờ dần. Có Retry và tiếp tục với hiệu ứng giản lược. |
| Rèm / Ánh sáng / Particle | SharedStage, StageCanvas, StageScene, StageRenderer, SideCurtains, OuterChandelier, StageLighting, CrystalLightField, StageInteraction, livingStage | Tái sử dụng scene, authored GLB, instancing và cache màu/depth. Thêm chuyển động thứ cấp khi mở rèm, tăng glint crystal vừa phải và burst dùng batch có sẵn. |
| About | AboutPortrait.tsx, AboutPage.tsx, about.css | Khung glass/champagne, tilt tối đa khoảng 2,5°, parallax nhỏ, glint khi chạm, reset/cleanup và reduced motion. Nền ambient liên tục với 5 điểm sáng nhẹ. Bốn nhóm năng lực vẫn hiển thị trực tiếp. |
| Contact | ContactPage.tsx, contact.css | Giảm headline theo clamp(2.6rem,4.6vw,4.6rem), cân lại khoảng cách và email CTA. Dùng chung cụm CV thật. |
| CV | AboutCvAccess.tsx, cvDocument.ts, public/documents/minh-van-cv-{en,vi}.pdf | About có hai thumbnail dựng trực tiếp từ PDF mới, bấm vào ảnh để mở PDF. Contact dùng cụm link CV. Hai PDF mở thẻ mới với rel an toàn và nhãn truy cập phù hợp. |
| Tests / Review | i18n.test.ts, loadingState.test.ts, localization/SOURCE_INVENTORY.json, VI_TRANSLATION_REVIEW.md, qa/*.json | Kiểm tra parity, placeholder, lưu ngôn ngữ, route, giới hạn loader và CV. Các test cũ giữ nguyên. |

## Ánh xạ ảnh và CV

| ID | Nguồn thực tế | Public URL | Kích thước / Số trang |
| --- | --- | --- | --- |
| PORTRAIT-03 | About_Visual_Handoff_For_Codex_V1.zip/assets/portrait_gallery_dark.webp | /media/about/portrait_gallery_dark.webp | 2048 × 1376 |
| MC-01 | About_Visual_Handoff_For_Codex_V1.zip/assets/mc_signal_seeker_host.webp | /media/about/mc_signal_seeker_host.webp | 2048 × 1364 |
| MC-06 | About_Visual_Handoff_For_Codex_V1.zip/assets/mc_uehg_band_stage.webp | /media/about/mc_uehg_band_stage.webp | 2048 × 1365 |
| CV-EN | Trần Như Minh Vân - CV (TA).pdf | /documents/minh-van-cv-en.pdf | 1 trang PDF |
| CV-VI | Trần Như Minh Vân - CV (TV).pdf | /documents/minh-van-cv-vi.pdf | 1 trang PDF |

Ba WebP About đã được cài sẵn và được tái sử dụng. Chân dung hiển thị trong khung 3:4, ảnh gốc giữ nguyên kích thước và nội dung. MC-01 là ảnh chính, MC-06 là ảnh phụ.

Hai file mới nhất ở root workspace mang hậu tố TA/TV, thời gian sửa 19:33 ngày 05/12/2026, tương ứng EN/VI. Đã chọn các file mới này và sao chép nguyên byte, xác minh hash. Tên nội bộ PDF vẫn dùng TA/TV. Cả hai đã được mở và xem trong Chrome, đều một trang. PDF VI gốc còn các tiêu đề EDUCATION và SKILLS & LANGUAGES bằng tiếng Anh. Nội dung PDF được bảo toàn theo yêu cầu.

[Hash và số byte chính xác](asset-map.json) · [English CV](../../../public/documents/minh-van-cv-en.pdf) · [Vietnamese CV](../../../public/documents/minh-van-cv-vi.pdf)

Không thiếu ảnh/CV cần thiết. Recording Home ngày 05/12/2026 được nhắc trong brief chưa được tìm thấy trong workspace, nên việc đối chiếu hình ảnh dựa trên source, tư liệu có sẵn và Chrome render thật.

## Tiến độ tải

| Mốc xác minh | Trọng số | Nguồn tín hiệu |
| --- | --- | --- |
| Application ready | 10 | React đã khởi tạo LoadingGate |
| Fonts | 20 | FontFaceSet.load hoàn thành cả Be Vietnam Pro và Newsreader |
| Curtains | 25 | useLoader hoàn thành GLTF và tạo tài nguyên rèm |
| Environment | 20 | PMREM environment đã tạo, gắn vào scene |
| First usable frame | 25 | StageRenderer đã render scene, curtain và crystal sau khi environment sẵn sàng |

Counter nội suy về tổng trọng số đã được xác minh, có giới hạn 0–100 và xử lý timestamp khung đầu đi trước thời điểm khởi tạo effect. Đây là phần trăm sẵn sàng theo mốc. Mốc 100 chỉ có sau đủ năm điều kiện.

State machine dùng loading → ready → opening → complete, kèm nhánh error. Asset/WebGL lỗi chuyển sang thông báo lỗi; chờ quá 30 giây cũng có lối phục hồi. Retry tải lại ứng dụng. Chọn hiệu ứng giản lược giải phóng canvas và giữ nội dung HTML. Nếu chính bundle JS lỗi, bootstrap HTML vẫn cho mở hai CV và email. Chế độ phục hồi giữ lại phần trăm thực tế đã đạt.

Các entry About/Experience trực tiếp không tạo canvas Home. Home đã sẵn sàng được tái sử dụng khi quay lại. Chuyển EN/VI giữ nguyên canvas. Reduced motion dùng fade khoảng 150 ms và tắt chuyển động tương tác.

## Rèm, chandelier và giới hạn hiệu ứng

Rèm first-paint dùng lớp nhung nhiều nếp, cạnh biến dạng và thu nếp vào hai bên, phối hợp với authored cloth trong scene. Shader thêm chuyển động thứ cấp nhẹ trong thời gian mở rèm; nhánh này được bỏ qua khi rèm nghỉ. Sheen và độ nhám được chỉnh nhẹ, giữ tông oxblood.

Chandelier giữ hai vòng, vị trí, scale và crystal geometry. Tăng env reflection, emissive ở drops/highlights và một nguồn facet accent sẵn có. Giữ nguyên số shadow caster và render pass.

Fairy dust tái sử dụng buffer điểm hiện có, không tăng số lượng particle. Chỉ có một burst hiện hành, cách lần kích hoạt tối thiểu 280 ms. Thời gian burst tối đa khoảng 1,5 giây desktop và 1,05 giây compact. Shader tạo drift ngang, rơi theo gia tốc và fade theo seed. Mobile giữ mật độ thấp hơn từ hệ thống cũ. Reduced motion và software/low-power path hạn chế hoặc tắt chuyển động.

Không còn handler touchmove chặn cuộn ở StageInteraction. R3F demand loop, tạm dừng ngoài Home/tab ẩn, disposal và context recovery được giữ lại. Mask bảo vệ chữ Home được cập nhật sau khi đổi ngôn ngữ hoặc route.

## Kết quả kỹ thuật và Chrome QA

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Typecheck | tsc --noEmit pass |
| Unit / route / i18n / loader / CV | 69 tests pass, 0 fail |
| Production build | Vite pass; JS chính khoảng 1,76 MB, gzip khoảng 491 kB |
| Static HTTP | 139 public assets trả HTTP 200; HTML/CSS phục vụ khớp dist; hai PDF có MIME application/pdf và chữ ký %PDF- |
| Responsive / EN–VI | 54 tổ hợp của 9 route × 2 ngôn ngữ × 3 viewport 1440×900, 768×1024, 390×844; không tràn ngang |
| Deep content | Đã duyệt các tab, flow, nội dung evidence và chapter đề xuất; inventory không ghi nhận cụm EN chưa dịch có ý nghĩa nội dung |
| Runtime bình thường | Không ghi nhận console error/runtime exception trong lượt QA bình thường |
| Language / history | EN mặc định, EN↔VI, persistence, html lang, Back/Forward, route identity và canvas reuse pass |
| Input / accessibility | Pointer, touch, keyboard focus, native links, reduced motion và Home không cuộn pass |
| Asset failure | Counter dừng dưới 100, error UI, Retry và reduced-effects continuation pass; 2 console message lỗi asset là do cố tình chặn request |
| Deep link | About fresh entry có 0 canvas, loader ẩn |
| WebGL recovery | Mất và khôi phục context pass trên Chrome |
| Bundle failure | Màn hình HTML dự phòng có hai CV thật và email, root vẫn tương tác được |

Cold profile với CPU throttling ×2, latency 80 ms và download 1 MiB/s ghi nhận ready khoảng 7.52 giây, hoàn tất khoảng 10.33 giây. Chuỗi sample xác minh counter đang loading không đạt 100 sớm, và mốc ready/100 xuất hiện trước opening.

Trên Intel UHD Graphics 620, baseline rAF trung vị 16,7 ms và p95 khoảng 17,2 ms. Ba lượt steady-state sau tối ưu ghi nhận trung vị 16.7 / 16.7 / 16.7 ms; p95 16.9 / 16.8 / 16.9 ms. Đây là phép đo nhịp khung hình trong Chrome trên máy hiện tại. Mobile dùng profile touch giả lập, chưa đo FPS trên điện thoại thật.

Build còn cảnh báo chunk lớn và cảnh báo Vite về configLoader native trong tương lai, gắn với __dirname ở config hiện tại. Runtime kiểm tra dùng Node 24.22.1; package frontend vẫn khai báo Node 22.x.

[Browser QA](qa/browser-qa.json) · [Steady-state measurement](qa/steady-home-performance.json) · [Cold-load samples](qa/cold-load-qa.json) · [Recovery](qa/recovery-qa.json) · [HTTP assets](qa/assets-http.json)

## Ảnh nghiệm thu chọn lọc

- [Rèm đóng và tiến độ tải](qa/01-closed-curtain-loading.png)
- [Rèm đang mở](qa/02-curtains-opening.png)
- [Home EN](qa/03-home-en.png)
- [Home VI](qa/04-home-vi.png)
- [About portrait và CV](qa/05-about-portrait-vi.png)
- [About capabilities](qa/06-about-capabilities-vi.png)
- [Contact VI](qa/07-contact-vi.png)
- [NBD EN](qa/08-nbd-en.png) · [NBD VI](qa/09-nbd-vi.png)
- [Mobile About](qa/10-mobile-about-vi.png) · [Mobile Contact](qa/11-mobile-contact-vi.png)

Snapshot đang mở rèm dùng browser animation/timeline pause để chụp trạng thái trung gian rõ ràng. [Trạng thái lúc chụp](qa/animation-capture.json).

## Nội dung chờ chủ portfolio duyệt

Toàn bộ VI là bản đề xuất để duyệt. Tài liệu đối chiếu chứa đầy đủ 1.030 cặp nguồn EN/VI theo route/module.

Một nhãn CHOO cần thống nhất trước xuất bản. Source EN “Originally planned giveaway items distributed” có từ “distributed”, trong khi brief và CV phân biệt 2,800 phần quà dự kiến với tổng phát thực tế. VI đề xuất “Số quà tặng thuộc kế hoạch phân bổ ban đầu”. EN gốc được bảo toàn. Mục Before → Proposed After → Reason → Approval needed có trong tài liệu dịch.

Tên riêng, ngày, KPI, phạm vi trách nhiệm và phân biệt kết quả tập thể được giữ theo nguồn. BOATS là đề xuất học thuật; tài chính là dự phóng. TBA là 22 hạng mục công việc. Việc lựa chọn và mời khách tại UEHG thuộc Ban Chủ nhiệm.

Phạm vi bàn giao là bản local để chủ portfolio duyệt giao diện và nội dung.
