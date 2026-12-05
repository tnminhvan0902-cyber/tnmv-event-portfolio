# Owner handoff

Branch: `feat/experience-navigation-refresh` → base: `main` (`9fa0979`).

Experience now uses a dark, image-led grid inspired by Adham Dannaway's portfolio: three visible event photographs, role/date metadata, two-sentence summaries and direct case-study links. UEHG's two productions remain directly accessible. More Experiences gains a three-project photo directory above its complete existing content. Hover and entry motion are restrained; route changes dim, swap under cover and reveal without replaying the Home opening.

The current main's dynamic landing and mobile overflow fix are included. Existing case studies, evidence, official CVs and portrait assets remain unchanged. Validation commands: `cd frontend`, `npm ci`, `npm run lint`, `npm test`, `npm run build`. See `docs/qa/experience-refresh/REPORT.md` for current checks and limitations, and `docs/EXPERIENCE_REFERENCES.md` for the reference observations.

## Prompt for the repository owner

> Review branch `feat/experience-navigation-refresh`: Experience theme tối, grid ảnh theo hướng Adham, nội dung EN/VI vừa đủ và chuyển trang tắt/mở sáng. Chạy lint/test/build trong `frontend`; kiểm tra desktop/mobile, link dự án, Back/Forward, reduced motion và quay về Home. Dùng tài khoản chủ repo tự tạo PR vào `main`, xem diff/preview rồi merge khi đạt yêu cầu. Không push trực tiếp main.

The contributor only pushes the feature branch. PR creation and merging belong to the repository owner as requested.
