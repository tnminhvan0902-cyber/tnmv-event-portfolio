# Immersive architecture — đề xuất, chưa triển khai

## Trạng thái sau 2B.1

Hash router vẫn là nguồn trạng thái điều hướng. `#/experience` và `#/experience/more` chọn nhóm; detail TBA/UEHG/CHOO giữ URL. Beyond cũ được `replaceState` về nhóm More, giữ đích project nếu có. Native anchors, `hashchange`, focus main/project và scroll không phụ thuộc WebGL hoặc animation. Font chính thức giữ nguyên; ba proof nằm riêng trong `design/typography/`.

Canvas hiện vẫn nằm trong HomeHero và unmount khi rời Home. Chưa thêm persistent stage, lighting cue, opening hoặc drag. Tất cả file stage3d và GLB 2A.4 giữ nguyên hash.

## 2B.2 — Shared stage và lighting navigation

**Luồng đề xuất:** click/Back/Forward/direct URL → router cập nhật nội dung ngay → RouteCueController nhận route mới → chuẩn bị preset ánh sáng → presentation crossfade nếu GPU sẵn sàng. Navigation không đợi animation kết thúc. Mỗi yêu cầu có sequence token; bỏ kết quả preset cũ khi người xem đổi route nhanh. Fallback HTML tiếp tục hoạt động, không có overlay chặn input. Reduced motion chọn trạng thái cuối trực tiếp.

```mermaid
flowchart LR
  N[Native hash navigation] --> R[Router]
  R --> H[HTML content and focus]
  R --> Q[Optional cue controller]
  Q --> C[Prepare preset cache]
  C --> P[Presentation mix]
```

Các file dự kiến:

| Phần | File dự kiến | Công việc |
|---|---|---|
| Stage host | App.tsx, BackgroundLayer.tsx, HomeHero.tsx, StageCanvas.tsx | Một Canvas tồn tại qua route; tách HTML khỏi Canvas, giữ một owner tài nguyên/context. |
| Cue state | stage3d/RouteCueController.ts, stage3d/lightingPresets.ts | Preset rời rạc Home/Experience/About/Contact; không sửa route từ animation callback. |
| Cache/presentation | StageRenderer.tsx, stageCacheSignature.ts | Cache màu theo preset; mix uniform chỉ nằm trong presentation pass. |
| Typography | index.html, index.css, font assets | Chỉ áp dụng phương án chữ sau khi người dùng duyệt. |

### Vì sao không tween trực tiếp toàn bộ light state

StageRenderer hiện cache final color + depth, sau đó vẽ crystal layer riêng. `stageCacheSignature` theo dõi intensity, color, target, transform, PBR và shader uniforms của static layer. Thay light mỗi frame sẽ kích hoạt dựng lại cả scene và shadow maps mỗi frame.

Baseline 2A.4 đo ở 1672×941/DPR1: một lần static stage render gồm 81 calls/304.382 triangles, GPU p50 khoảng 79,29 ms trong phép đo cache rebuild. Đây vượt ngân sách frame 16,7 ms; không thể đánh giá khả thi chỉ từ draw calls hoặc build. Nguồn: `phase2a_4/20261114-202911/cache-gpu.json`. Đây là số đo baseline, chưa phải benchmark implementation 2B.2.

**Giải pháp ưu tiên:** render một số ít preset ánh sáng rời rạc vào resolved HDR color textures, rồi crossfade màu trong fullscreen presentation shader trước tone mapping. Camera và geometry giữ cùng trạng thái, dùng chung depth. Animated particles vẫn vẽ sau depth copy, giữ occlusion với chandelier/rèm. Atmosphere của mỗi preset được bake trong cache tương ứng. Đây là chuyển cảnh giữa các trạng thái ánh sáng, cần nghiệm thu cảm giác thị giác; không phải mô phỏng mọi vị trí đèn trung gian.

Không sửa static scene theo mix progress. Cache key gồm preset ID, geometry/material/bake version, environment, camera, size và DPR; resize/context restore invalidate đúng các slot. Giới hạn hai preset gần nhất và dùng lại render scratch/shadow resources. Chuẩn bị cue theo thứ tự, tránh nhiều rebuild cùng một frame; khi chưa có texture mới, nội dung đã đổi và giữ presentation gần nhất.

Một texture màu RGBA16F thêm 8 byte/physical pixel: khoảng **12 MiB ở 1672×941/DPR1**, **27 MiB ở DPR1.5**; mobile 390×844/DPR1 khoảng 2,5 MiB. Đây là ước tính payload, chưa gồm depth/MSAA/shadows/driver, không phải số đo VRAM. Cần thử DPR1, hạ resolution cue hoặc chỉ dùng fade HTML trên GPU yếu. Intensity/color cues giữ grazing-light positions hiện có để contact bake của rèm còn phù hợp.

**Độ phức tạp:** cao. Nghiệm thu riêng persistent lifecycle trước, rồi cache presets, rồi transition. Đo GPU/CPU/frame timing thực khi click nhanh, resize và context loss. Kiểm tra Back/Forward/direct URL/touch/keyboard/reduced motion/no-WebGL; không để cue làm chậm commit route hoặc che chữ.

## 2B.3 — Experience Gallery

Giữ hai nhóm URL và detail routes hiện tại. Thay presentation danh sách bằng showcase ảnh lớn, tên trải nghiệm luôn có thể chọn, vùng text gọn; giữ UEHG hai Featured Projects và detail scroll bình thường. Cue theo selection là enhancement độc lập, không nắm quyền điều hướng. Có link thật và trạng thái focus/active rõ cho keyboard/touch.

File dự kiến: ExperiencePage.tsx, BeyondPage.tsx (đang tái sử dụng nội dung More), ExperienceDetailPage.tsx, PhotoSlot.tsx, ExperienceShowcase.tsx mới và cue presets. Contact/Final Bow chỉ mở rộng sau khi duyệt phạm vi chi tiết. Không đổi portfolioData/claims để làm đẹp UI.

**Độ phức tạp:** vừa–cao. Rủi ro chính là chưa có ảnh minh chứng thực và nhiều nội dung hiện là placeholder. Cần chốt tài sản hình ảnh, tỷ lệ ảnh và thứ tự kể chuyện; không tạo ảnh sự kiện giả để thay bằng chứng. Kiểm tra hai nhóm, từng detail và subproject ở mobile, direct links và khi WebGL lỗi. Chỉ triển khai sau nghiệm thu 2B.2.

## 2C — Opening Ceremony và Interactive Curtains

### Khả năng của GLB hiện tại

GLB 2A.4 có **6 mesh tĩnh**, POSITION/NORMAL/UV và scalar `_CURTAIN_OCCLUSION`; chưa có morph targets, JOINTS/WEIGHTS, skins hoặc animation clips. Desktop có 43.744 vertices/76.680 triangles; compact 21.816/36.216. Vì vậy chưa thể gọi sẵn một clip mở rèm hoặc kéo bones. Authoring source là cơ sở để tạo pose mới với topology tương ứng.

| Cơ chế | Đề xuất | Phần cần bổ sung / giới hạn |
|---|---|---|
| Tự mở khi vào Home | Morph targets closed / intermediate / open | Author các pose giữ thể tích và 3 lớp, cùng vertex order cho từng LOD; bake normals và kiểm tra giao nhau. Exporter cần glTF targets/weights. |
| Kéo nhẹ | Localized shader deformation trên vùng hit của rèm | Weight field giữ điểm treo, falloff mềm, biên độ nhỏ; cập nhật normals và custom depth/distance material tương ứng. |
| Trở về nghỉ | Damping theo delta-time bằng Three.MathUtils.damp hoặc spring tới target | Không tạo React state/render mỗi frame; pointer cancel/lost capture phải trở về nghỉ; reduced motion dùng pose tĩnh. |
| Bones/skinning | Phương án thay thế nếu cần chuyển động lớn phức tạp | Cần rig/weights cho cả 3 lớp, exporter JOINTS/WEIGHTS/skins và lifecycle SkinnedMesh; phức tạp hơn morph cho nguồn hiện tại. |

Một morph pose có POSITION+NORMAL thêm khoảng 24 byte/vertex: gần 1,0 MiB desktop hoặc 0,5 MiB compact trước nén. Chưa tính thêm occlusion cho từng pose. Morph/deformation cần kiểm tra normals, seam, occlusion, bounding boxes và raycasting, không chỉ xem animation chạy.

Opening cần state theo phiên để Back/Forward về Home không tự ép người xem xem lại màn mở. Reduced motion/fallback vào rest pose trực tiếp. Nội dung và navigation luôn sẵn sàng; không khóa scroll hoặc giữ route chờ curtain animation.

### Cache và contact visibility khi chuyển động

Contact bake hiện phụ thuộc rest geometry và hướng tới grazing lights cố định; deformed cloth hoặc vị trí đèn mới làm dữ liệu này mất chính xác. Với chuyển động nhỏ, thử giảm influence bake khi kéo và phục hồi lúc nghỉ; với opening lớn, bake visibility riêng cho các pose rồi blend có kiểm chứng. Giải pháp dynamic contact/shadow chỉ chọn sau đo GPU trên mobile. Không dùng scalar rest bake để tuyên bố bóng vật lý đúng trong mọi pose.

Rèm hiện được bake cả color/depth vào static cache. Để chuyển động mà không rebuild toàn stage mỗi frame, cần cache static scene **không chứa rèm**, render rèm ở dynamic pass với depth đúng, rồi crystal particles. Khi nghỉ có thể bake lại một lần. Stage/curtain shadow dependencies phải xử lý riêng; shadow của rèm tĩnh trong cache không thể đại diện cho opening lớn. `stageCacheSignature` cần contract layer rõ ràng thay vì chỉ bỏ qua particle layer như hiện tại.

Pointer chỉ nhận drag khi ray hit rèm, giữ CTA/nav hoạt động; hỗ trợ pointercancel, touch intent và damping khi thả. Interaction chỉ là trang trí, không được trở thành điều kiện để vào nội dung. Không thêm Motion/Sound controls trước khi có chức năng thật và phạm vi được duyệt.

**Độ phức tạp:** cao. Chia nghiệm thu: pose clay → static velvet → opening → drag/damping → mobile/performance. Chưa thực hiện bất cứ phần nào trong 2B.1.
