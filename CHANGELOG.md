# Changelog — Flexalon Cocos Creator

Những thay đổi đáng chú ý của các bản phát hành ổn định.

## v0.5.13 — 2026-12-10

**Hỗ trợ:** Cocos Creator >= 3.8.2  
**Nâng cấp từ:** v0.5.12

### Nested Layout & Dirty Propagation

- Sửa layout bị mồ côi dưới node trung gian không có Layout; thống nhất owner trực tiếp và điều kiện lọc item, kể cả Skip Layout, drag và Curve Animator.
- Dirty propagation chọn đúng owner cuối cùng, không nhảy qua node thường; xử lý chuyển owner, cấu hình cùng node và vòng đời arrange nested.
- Sửa Refresh Flexalon Layouts và Flexalon Manager UpdateDirtyNodes/ForceUpdate; manual refresh không phụ thuộc Auto Update.
- Thêm regression tests dùng FlexalonFlexibleLayout thực tế với Cocos mocks, kiểm tra intrinsic size, nested lifecycle, chuyển owner và manual refresh. Dev QA Windows/Linux đã pass; người dùng xác nhận bản dev đã kiểm thử OK trước khi phát hành. Xem [Release Notes](docs/releases/v0.5.13.md).

---

## v0.5.12 — 2026-11-26

**Hỗ trợ:** Cocos Creator >= 3.8.2  
**Nâng cấp từ:** v0.5.11

### Sửa build TypeScript và tự động build khi cài source

- Sửa TS2451 trong Guide Panel: cô lập module và không tự nạp `@types/node` của project cha; giữ hợp đồng CommonJS của Cocos Editor.
- Tự build `dist/` qua npm postinstall khi cài dependency dev bằng `npm ci` hoặc `npm install`. Source Git không chứa `dist/` hay `node_modules/`.
- Hỗ trợ cài đặt từ Git submodule; bổ sung hướng dẫn postinstall cho project Cocos cha. Git clone/submodule update thuần túy không chạy npm.
- ZIP release vẫn chứa Editor output đã build, không yêu cầu npm install.
- Dev QA đã pass trên Linux và Windows, bao gồm kiểm tra đường dẫn extension lồng trong project, regression test cho ancestor types và xác minh ZIP.
- Xem [Release Notes](docs/releases/v0.5.12.md).

---

## v0.5.11 — 2026-11-26

**Hỗ trợ:** Cocos Creator >= 3.8.2  
**Nâng cấp từ:** v0.5.10

### Tương thích Cocos-Gizmos v3

- Cập nhật adapter theo SDK Cocos-Gizmos v3.0.3 và nhánh v3: đồng bộ world-space, vòng đời flush renderer, dọn anchor theo selection và nhãn Grid giới hạn 11–22 pixel màn hình.
- Giữ một runtime Gizmos cài riêng; không có phụ thuộc cứng. Chỉ gọi SDK trong Scene Editor, không chạy Preview/game.
- Không thay đổi thuật toán layout, dữ liệu serialized hoặc UUID component.
- Bổ sung regression test vào Dev QA và kiểm tra đóng gói. Dev QA bản migration đã pass, người dùng đã xác nhận kiểm thử bản dev thành công.
- Xem [Release Notes](docs/releases/v0.5.11.md).

---

## v0.5.10 — 2026-11-09

**Phát hành:** 09/11/2026
**Hỗ trợ:** Cocos Creator >= 3.8.2
**Nâng cấp từ:** v0.5.9

### Scale To Fit cho tất cả Layout

- Bổ sung Scale To Fit cho **Grid, Flexible, Align, Circle, Curve, Shape, Random** với một bộ property chung: `Fit Children`, `Fit Padding`, `Fit Item Size`.
- FlexalonObject hỗ trợ `Fit Mode = Inherit | None | ScaleToFit`, `Fit Source Size` và kiểm tra `Min/Max Size` theo kích thước thực tế **Size × |Scale|**; ưu tiên Min khi ô quá nhỏ, có thể tràn.
- Scale bảo toàn tỷ lệ object, có thể phóng to/thu nhỏ, không cộng dồn scale sau nhiều lần cập nhật.
- Grid có `Cell Padding` riêng. Gộp `Fit Children To Cell` cũ vào `Fit Children` chung, ẩn property cũ và chuyển giá trị khi bật component để Scene/Prefab từ các bản dev trước giữ cấu hình. Dùng Cell Size (cả Column/Row Span) làm giới hạn Fit.
- Flexible chỉ một vài child bật Fit: phân bổ không gian còn lại sau child thường và Gap; hỗ trợ Wrap và dùng Fill weight khi phân bổ.
- Flexible `Width/Height Type = Layout`: tính kích thước theo **Visual Size sau Scale To Fit**, không dùng lại Content Size frame trước làm giới hạn. `Fit Item Size`/Max Size là giới hạn rõ ràng; không có giới hạn thì giữ size tự nhiên.

### Sửa lỗi chuyển FlexibleLayout → GridLayout / cache stale

- Thay cache scale tĩnh tồn tại mãi trên Node bằng trạng thái riêng cho **layout đang sở hữu child**.
- Khi disable hoặc đổi layout, khôi phục scale và UITransform Content Size trước đó khi giá trị vẫn là output của layout cũ; không ghi đè thay đổi thủ công của người dùng.
- Khi chỉnh Node Scale hoặc UITransform trực tiếp trong Inspector, lưu giá trị mới làm nguồn để lần sau không ép quay về scale cache cũ.
- Khi nhiều layout cùng có mặt trên một Node, layout enabled được thêm sau cùng là owner; layout cũ không còn viết transform khi bị thay thế.
- Khi đổi layout, khôi phục trạng thái trước khi layout mới đo kích thước item để tránh sai cache `Fill`.
- **Lưu ý:** item `Width/Height Type = Fill` và Grid Fit tắt vẫn được phân bổ theo kích thước Cell (ví dụ 120 × 108). Nếu muốn tự sửa `UITransform = 40 × 36`, chuyển sang `Component` hoặc bật `Preserve UI Content Size`.

### Guide và kiểm thử

- Guide Panel tiếng Việt tăng lên **20 bài**; thêm bài `Scale To Fit (chi tiết)` với sơ đồ, hướng dẫn từng bước và ví dụ Grid/Flexible/Min-Max/Fill/Layout.
- Tài liệu offline HTML, README Việt/Anh và Inspector được cập nhật đồng bộ.
- Regression tests cho Grid Fit, Flexible intrinsic sizing, đổi layout, disable/re-enable, UITransform Fill source, chỉnh scale thủ công và phục hồi cache.
- Build TypeScript, behavioral tests, manifest và CRC ZIP kiểm tra tự động trên GitHub Actions. Người dùng đã test bản dev chuyển layout thành công trước khi phát hành.

### Hướng dẫn cập nhật

1. Lưu Scene/Prefab, sao lưu project.
2. Dùng **Extensions → Flexalon → Check for Updates** để cập nhật hoặc cài ZIP thủ công vào `extensions/flexalon-tools`.
3. Với Scene/Prefab tạo từ bản dev cũ dùng `Fit Children To Cell`, mở và lưu lại sau khi version mới tự chuyển thành `Fit Children`.
4. Nếu bạn muốn nhập trực tiếp width/height UITransform của item Grid mà không bị `Fill` ghi đè, đặt `Width/Height Type = Component` hoặc bật `Preserve UI Content Size`.

---

## v0.5.9 — 2026-10-24

**Phát hành:** 24/10/2026  
**Hỗ trợ:** Cocos Creator 3.8.2 trở lên  
**Nâng cấp từ:** v0.5.8

### Sửa lỗi Auto Updater trên Windows (EPERM)

- Sửa lỗi `EPERM: operation not permitted, rename '.../extensions/flexalon-tools' -> '.../.flexalon-updater/.../backup-flexalon-tools'` khi Windows đang khóa file extension trong Cocos Creator.
- Thay đổi trình tự cập nhật: tải ZIP → xác minh nội dung → Helper báo `ready_to_close` → đóng Cocos Creator → Helper chờ tiến trình Editor thoát thật → backup và ghi đè extension → dọn cache `temp/`, `library/`, và thư mục `.flexalon-updater/`.
- **Không đổi tên hay ghi đè extension khi Editor còn chạy.** Nếu Editor chưa thoát trong thời gian chờ, giữ nguyên bản đang cài và gói ZIP đã tải.
- Helper thử lại trong thời gian giới hạn khi thao tác đổi tên bị khóa tạm bởi Windows (`EPERM`, `EACCES`, `EBUSY`), vẫn giữ cơ chế rollback khi cập nhật thất bại.
- Nếu không thể yêu cầu Cocos Creator tự đóng, thông báo người dùng lưu Scene và đóng thủ công để Helper tiếp tục.
- Bổ sung kiểm thử mô phỏng Editor đang chạy: xác nhận chưa di chuyển extension/backup và chưa xóa cache trước khi Editor thoát; sau khi Editor thoát mới ghi đè.

### Tương thích và hướng dẫn nâng cấp

- Không thay đổi các Flexalon Layout, Animator, Interaction, Inspector, Guide hoặc API runtime.
- **Lưu ý nếu đang dùng v0.5.8 và từng gặp EPERM:** Updater bản cũ vẫn có thể lỗi lúc đổi tên thư mục. Hãy đóng Cocos Creator và cài ZIP v0.5.9 thủ công một lần; các bản tiếp theo sẽ dùng cơ chế cập nhật mới.
- Đã kiểm thử tự động trên GitHub Actions, và luồng fake update được kiểm tra thành công trên máy người dùng. Khác biệt giữa các hệ thống Windows có thể vẫn cần xác minh thêm.

---

## v0.5.8 — 2026-10-24

**Phát hành:** 24/10/2026  
**Hỗ trợ:** Cocos Creator 3.8.2 trở lên  
**Nâng cấp từ:** v0.5.7 (Auto Updater hoặc cài ZIP thủ công)

### Sửa cảnh báo Editor: ValueType

- Loại bỏ 19 khai báo `type: Vec3` dư thừa trong decorator `@property` ở 6 component: `FlexalonCurveAnimator` (5), `FlexalonObject` (7), `FlexalonConstraint` (1), `FlexalonCurveLayout` (4), `FlexalonRandomLayout` (1) và `FlexalonRandomModifier` (1).
- Khắc phục nguồn phát sinh cảnh báo `[Scene] No need to specify the "type" ... because cc.Vec3 is a child class of ValueType` khi Editor đọc các property.
- Giữ nguyên tên property, kiểu `Vec3`, giá trị mặc định, `tooltip`, `visible`, logic Inspector và UUID metadata; không yêu cầu thay đổi Scene/Prefab.
- Thêm kiểm thử tự động `tests/value-type-decorators.test.cjs` để ngăn việc khai báo lại `type` dư thừa cho các `ValueType` Cocos thường gặp.

### Không thay đổi

- Không thay đổi thuật toán Layout, Animator, Interaction, Guide và Auto Updater.
- Bản cập nhật tiếp tục sử dụng updater helper để tải, xác minh ZIP, ghi đè, đóng Editor và dọn `temp/`, `library/`, `.flexalon-updater/`.

### Kiểm thử

- Đã chạy kiểm thử tự động trên nhánh `dev` cho các thay đổi decorator; quy trình phát hành tiếp tục kiểm tra build, test, CRC và toàn vẹn ZIP.
- Chưa xác nhận bằng thao tác trực tiếp trong Cocos Creator GUI; có thể kiểm tra lại Console trên Windows/macOS sau khi nâng cấp.

---

## v0.5.7 — 2026-10-23

**Phát hành:** 23/10/2026  
**Hỗ trợ:** Cocos Creator 3.8.2 trở lên  
**Nâng cấp từ:** v0.5.6 (Auto Updater hoặc cài ZIP thủ công)

### Auto Updater — đợi Scene Editor sẵn sàng

- Bắt đầu kiểm tra bản mới từ GitHub Releases khi extension được load; bỏ timer cố định 4 giây trước khi kiểm tra.
- Chỉ hiện popup **Có phiên bản Flexalon mới** sau khi nhận được broadcast `scene:ready` từ Cocos Creator. Nếu Scene Editor đã sẵn sàng khi extension load/reload, kiểm tra trạng thái `scene/query-is-ready` để không bỏ lỡ sự kiện.
- Đồng bộ hai điều kiện *scene ready* và *có bản cập nhật*: GitHub phản hồi trước hay sau scene đều không làm hiện popup quá sớm hoặc bỏ mất popup.
- Giữ chống hiện popup lặp khi đổi scene trong cùng phiên Editor; tôn trọng lựa chọn **Để sau** với release đã bỏ qua.
- Bỏ ngoại lệ chỉ dành cho bản fake `0.5.5-dev.100`. Version chính thức là **0.5.7**.

### Không thay đổi

- Tab **Check Update** trong Guide và kiểm tra thủ công vẫn hoạt động bình thường.
- Helper vẫn tải ZIP release ổn định, xác minh, sao lưu/rollback khi cần, ghi đè extension; yêu cầu Editor đóng, sau đó xoá cache `temp/`, `library/` và toàn bộ `.flexalon-updater/`.
- Không thay đổi runtime layouts, components hay API public; không cần chỉnh Scene/Prefab.

### Kiểm thử

- Bổ sung regression test cho việc chặn popup trước khi scene ready, hiển thị đúng một lần và việc bỏ qua popup đã snooze.
- Build TypeScript, kiểm thử updater/helper và toàn vẹn ZIP tự động trên GitHub Actions.
- Chưa có xác nhận chạy trực tiếp với Cocos Creator GUI trên Windows/macOS; nên lưu Scene và sao lưu project trước khi cập nhật.

---

## v0.5.6 — 2026-10-23

**Phát hành:** 23/10/2026  
**Hỗ trợ:** Cocos Creator 3.8.2 trở lên  
**Nâng cấp từ:** v0.5.5 (Auto Updater hoặc cài ZIP thủ công)

## Điểm mới

### 1. Event-Driven Dirty Layout

- `LayoutBase` theo dõi Node events: thay đổi Content Size, Anchor, thêm/xóa/đổi thứ tự child, active state, component và Scale/Rotation.
- Event chỉ đánh dấu `MarkDirty()`. Layout được đo và sắp xếp lại trong `lateUpdate()` **khi có Dirty**, thay vì chạy `arrangeChildren()` mỗi frame.
- Theo dõi thay đổi property trong Inspector, kể cả `Vec3`, `GridCell`, Gap và Padding; Dirty từ Layout lồng nhau truyền về Layout cha.
- Gỡ listener khi disable; bỏ qua Node Gizmos tạm (`DontSave`) và thay đổi vị trí liên tục của Animator để tránh relayout không cần thiết.
- Giữ nguyên API `ForceUpdate()` và chế độ `autoUpdate = false`.

### 2. Flexalon Interactable — kéo thả chính xác hơn

- **Drag Start:** Đánh dấu Dirty ngay cho Layout nguồn, kể cả khi Node không có `FlexalonObject`.
- **Drag Move:** Chỉ thay đổi Position không kích hoạt relayout liên tục mỗi frame.
- **Drop / Cancel / Disable:** Phục hồi trạng thái `IsDragging`, `skipLayout` và Animator; đánh dấu Dirty cho cả Layout nguồn và Layout đích.
- Hỗ trợ trường hợp kéo Node tạm lên Canvas rồi thả vào Layout khác, đổi thứ tự trong cùng Layout.
- Dùng `finally` để khôi phục trạng thái ngay cả khi DropTarget tùy biến báo lỗi.

### 3. Kiểm thử và tương thích

- Bổ sung regression tests cho Node events, Layout đứng yên, thay đổi Inspector, GridCell, nested layouts, Gizmos, ForceUpdate và kéo thả đa Layout.
- Giữ nguyên các tính năng Auto Updater, Guide, Inspector và bộ Layout hiện có từ v0.5.5.
- Build và test tự động với Cocos Node mô phỏng; **chưa xác minh trực tiếp trong Editor/Windows hay đo benchmark FPS thực tế**.

## Hướng dẫn nâng cấp

1. Lưu các Scene đang chỉnh sửa và sao lưu project.
2. Trong Cocos Creator mở **Extensions → Flexalon → Check for Updates** và chọn **Update Now**; hoặc giải nén ZIP vào `<Project>/extensions/flexalon-tools/`.
3. Nếu dùng Auto Updater, sau khi ghi đè Editor sẽ được yêu cầu đóng. Khi Editor thoát, Helper dọn cache `temp/`, `library/` và toàn bộ `.flexalon-updater/`. Lần mở đầu tiên có thể import tài nguyên lâu hơn.

**Lưu ý:** Chưa có thay đổi bắt buộc về Scene/Prefab hay API public. Nếu đang dùng script tự điều khiển vị trí child thuộc Layout, có thể gọi `MarkDirty()` hoặc `ForceUpdate()` khi muốn Layout tự sắp xếp lại.


---

## v0.5.5

- Tự kiểm tra bản mới từ GitHub Releases, tab Check Update trong Guide Panel và hiển thị tiến trình tải.
- Updater Helper độc lập: xác minh ZIP, sao lưu, ghi đè, rollback khi lỗi.
- Sau khi Editor đóng thành công, dọn `temp/`, `library/` và `.flexalon-updater/`; giữ dữ liệu project.
