# Owner handoff

Branch: `feat/cinematic-portfolio-landing` → base: `main`.

The branch combines the landing work with main's bilingual content, official CVs and case studies. It adds a dark follow-spot opening, stronger PALM-style word/bullet reveals, a faster three-chapter hero, draggable/inertial event photos, gesture-triggered burn slides, the supplied About portrait and upgraded Contact. The burn now lasts 1.65 seconds.

Validation: `cd frontend`, then `npm ci`, `npm run lint`, `npm test`, `npm run build`. Current local results: 71 passing tests, one intentional private-evidence skip. Read `docs/qa/cinematic-opening/REPORT.md` and `docs/HOME_LANDING.md` for behavior and limitations.

## Prompt for the repository owner

> Checkout `feat/cinematic-portfolio-landing` trong repo `tnminhvan0902-cyber/tnmv-event-portfolio`. Review landing mới: sân khấu tối → follow light quét → tên sáng → đèn bật; reveal chữ/bullet, album kéo có quán tính, burn slide 1,65 giây, ảnh About và Contact. Chạy lint/test/build trong `frontend`, kiểm tra desktop/mobile, EN/VI và reduced motion. Dùng tài khoản chủ repo tạo PR từ branch này vào `main`, xem diff và preview rồi mới merge khi đạt yêu cầu. Giữ nguyên nội dung/CV/case study trên main; không push trực tiếp main.

The contributor only pushes the feature branch. PR creation and merging belong to the repository owner as requested.
