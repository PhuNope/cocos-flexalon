# Flexalon Cocos Creator 3.8.2+ — Unified Extension v0.5.13

Đây là **một extension duy nhất**, bao gồm:

- 43 file TypeScript runtime Flexalon (Core, Grid/Flexible/Circle/Curve/Align/Random/Shape Layout, Object, Animation, Cloner, Interaction...).
- Custom Inspector của 18 component Flexalon.
- Guide Panel tiếng Việt với 20 bài hướng dẫn và hình SVG offline.
- Các lệnh Inspect Layouts, Refresh Layouts và Open Guide.
- `.meta` riêng cho tất cả script/directory để UUID ổn định khi nâng cấp.

## Dự án mới: Cài đặt trong 3 bước

1. Giải nén ZIP và đặt **nguyên thư mục** `flexalon-tools` vào `<DỰ_ÁN>/extensions/`.
2. Mở dự án trong **Cocos Creator >= 3.8.2** → Extension Manager → Project → bật/reload `flexalon-tools`. Khởi động lại Creator nếu chưa thấy database.
3. Trong **Assets** tìm database `flexalon-tools`, mở `flexalon/Layouts`; thêm component từ Inspector bằng Add Component → Flexalon hoặc kéo script. Menu Extensions → Flexalon → Open Flexalon Guide để xem hướng dẫn.

**Không cần và không nên copy** `assets/flexalon` của extension sang `assets` dự án. Toàn bộ script được đăng ký qua `contributions.asset-db.mount` và Cocos sẽ biên dịch chúng như game script.

Ví dụ import từ mã dự án:

```ts
import { FlexalonGridLayout } from 'db://flexalon-tools/flexalon/Layouts/FlexalonGridLayout';
```

## Cài từ Git / Git submodule (tự build khi npm ci)

Yêu cầu Node.js 18+. Tại thư mục project Cocos Creator, nếu chưa dùng submodule:

```bash
git clone https://github.com/PhuNope/cocos-flexalon.git extensions/flexalon-tools
npm --prefix extensions/flexalon-tools ci --include=dev
```

Nếu đã khai báo Flexalon trong `.gitmodules`, kể cả khi xóa thư mục extension, khôi phục đúng commit được project cha lưu bằng:

```bash
git submodule update --init --recursive -- extensions/flexalon-tools
npm --prefix extensions/flexalon-tools ci --include=dev
```

Không cần clone riêng vào thư mục submodule. Git chỉ tải source, không tự thực thi lệnh build khi clone hoặc update submodule. Để tự động khôi phục submodule và build mỗi khi cài dependencies của project cha, thêm scripts sau vào `package.json` **của project Cocos cha** (giữ lại scripts đang có, nối với postinstall cũ nếu cần):

```json
{
  "scripts": {
    "setup:flexalon": "git submodule update --init --recursive -- extensions/flexalon-tools && npm --prefix extensions/flexalon-tools ci --include=dev",
    "postinstall": "npm run setup:flexalon"
  }
}
```

Sau khi clone project cha, chạy `npm install` (hoặc `npm ci` nếu có lockfile). Postinstall của extension tự sinh `dist/` từ source; không commit `dist/` và `node_modules/`. Bật/reload extension trong Creator khi build thành công. Muốn build thủ công dùng `npm run build` trong extension. TypeScript của extension không tự nạp @types/node từ project cha. Bản ZIP release vẫn có mã đã build, không cần npm install.

## Nested Layout — quyền quản lý layout (v0.5.13)

Layout cha chỉ quản lý Node con trực tiếp nằm trong danh sách items và dùng Layout component enabled cuối cùng làm owner. Node trung gian không có Flexalon Layout, Skip Layout, đang kéo hoặc Ignore Parent Layout ngắt chuỗi ownership: layout active bên dưới tự update các child của mình khi bật Auto Update. Manual Refresh Layouts và Flexalon Manager ForceUpdate vẫn xử lý layout tắt Auto Update. Nested Layout dùng kích thước parent đã phân bổ; Dirty không nhảy qua node trung gian.

## Scale To Fit: một tùy chọn dùng chung (v0.5.10)

Các loại Flexalon Layout sử dụng chung nhóm **Scale To Fit** trong Inspector:

- **Fit Children**: một toggle bật Fit cho tất cả child có Fit Mode = Inherit; mặc định tắt.
- **Fit Padding**: phần đệm mỗi cạnh của vùng Fit.
- **Fit Item Size (X/Y)**: giới hạn vùng Fit riêng mỗi item. Để 0 nếu không muốn thêm giới hạn.
- **FlexalonObject → Fit Mode**: Inherit (theo parent), None (tắt riêng item), ScaleToFit (bật riêng item).
- **Grid Layout → Grid Cell → Cell Padding**: chỉ là đệm trong ô Grid, **không còn một toggle Fit khác**. Đệm thực tế = Cell Padding + Fit Padding mỗi phía. Column Gap / Row Gap độc lập.

Ví dụ **Grid**: GridRoot rộng 200, hai cột, mỗi ô 100 × 100, Gap = 0. Với Fit Children=true, Card_A gốc 200 × 100 scale thành 100 × 50 (factor=0.5), Card_B gốc 60 × 40 scale thành khoảng 100 × 66.67 (factor≈1.6667). Nếu Cell Padding=5 và Fit Padding=10, vùng Fit giảm còn 70 × 70 (chưa trừ margin). Fit Item Size=80 × 80 tiếp tục giới hạn vùng Fit khi cần.

Ví dụ **Flexible**: parent rộng 600, ba child rộng 100, 200, 500, Gap=10. Nếu chỉ child cuối bật Fit, nó nhận phần còn lại 600 − 100 − 200 − 20 = 280, nên scale = 280/500 = 0.56, hai child đầu giữ nguyên. Nếu parent **Width/Height = Layout**, không có giới hạn Fit thì tự đo width 820 và child cuối giữ scale 1. Với Fit Item Size X=280, parent tự đo width 600 theo *Visual Size* sau Fit, không dùng kích thước của frame trước.

**Min/Max Size khi Fit** ràng buộc kích thước nhìn thấy: Visual Size = Source Size × |Original Scale × Scale Multiplier × Fit Factor|. Ví dụ item 200 × 100, ô 40 × 40, Min 60 × 30 → factor tối thiểu 0.3, object có thể tràn ô thành 60 × 30; Min được ưu tiên khi thiếu không gian. Fill khi Fit dùng source size thay vì kéo méo content size; Scene cũ có thể đặt **Fit Source Size** để phục hồi kích thước gốc.

**Tương thích cấu hình cũ**: Scene/Prefab đã lưu Fit Children To Cell = true ở dev cũ sẽ tự chuyển giá trị sang Fit Children khi Grid được bật, sau đó xoá cờ cũ. Mở Scene/Prefab và lưu lại sau khi nâng cấp. Tham khảo bài **Scale To Fit (chi tiết)** tại Extensions → Flexalon → Open Flexalon Guide (20 bài), có thêm hình minh hoạ, bảng property và bài thực hành.

---

## Nâng cấp dự án đã dùng v0.4.9 trở xuống

Nếu trong project có `assets/flexalon`, **KHÔNG bật đồng thời bản cũ và bản mới** (trùng class `@ccclass`/UUID). Đóng Creator và sao lưu toàn bộ project trước.

Extension cung cấp công cụ chuyển metadata, giữ UUID cho Scene/Prefab đã tạo:

```bash
node extensions/flexalon-tools/scripts/migrate-legacy.cjs --project "<đường dẫn thư mục project>" --dry-run
node extensions/flexalon-tools/scripts/migrate-legacy.cjs --project "<đường dẫn thư mục project>"
```

Công cụ sao lưu bản cũ bên ngoài `assets`, chuyển UUID theo file `.meta` sang extension rồi vô hiệu hoá thư mục script cũ; không sửa Scene/Prefab và không xoá backup. Chỉ hỗ trợ extension cài trong **Project**, chạy khi Editor đã đóng. Đọc `docs/MIGRATION_VI.md` trước khi chạy.

Mọi thay đổi import đường dẫn tương đối trong script tự viết của dự án (nếu có) cần điều chỉnh về đường dẫn `db://flexalon-tools/...`.

## Vị trí mã và tài liệu

- `assets/flexalon`: mã game runtime.
- `src`, `dist`: Custom Inspector và phần mềm Editor.
- `docs/Flexalon_Guide_VI.html`: sách hướng dẫn offline.
- `docs/MIGRATION_VI.md`: hướng dẫn nâng cấp.
- `scripts/verify-package.cjs`: kiểm tra gói, chạy `npm run verify`.

**Trạng thái QA:** đã biên dịch code TypeScript, chạy mock layout/Inspector/Guide và kiểm thử migrator. Chưa mở bằng Cocos Editor thực tế; đặc biệt cần xác minh import Script, scene/prefab, preview và build của project thực tế trên từng bản 3.8.x.

## Tạo ZIP để đưa lên GitHub Releases

**Trong repo GitHub, để `package.json` và `.github/workflows/release.yml` ở thư mục gốc.** Yêu cầu Node.js 18+; dùng `npm ci` để tải TypeScript được khóa trong `package-lock.json`.

```bash
npm ci
npm run release
npm run release:check
```

Lệnh `npm run release` sẽ tự build mã Editor (TypeScript → `dist`), copy các Custom Inspector và tài nguyên Guide Panel, kiểm tra UUID/.meta, đóng gói ZIP **và kiểm tra toàn vẹn từng file bên trong ZIP**, sau đó tạo:

```text
release/flexalon-tools-v0.5.13.zip
└── flexalon-tools/
    ├── package.json
    ├── assets/flexalon/          # runtime TS + .meta
    ├── dist/                     # JS đã build, Inspector, Guide
    ├── static/guide-icon.png    # icon của panel
    ├── docs/MIGRATION_VI.md  # hướng dẫn chuyển từ bản cũ
    ├── scripts/migrate-legacy.cjs # chỉ dùng khi nâng cấp
    └── README_VI.md
```

File này có thể upload trực tiếp lên GitHub Release, sau đó người dùng giải nén vào `<Project>/extensions/`.

**Release tự động trên GitHub:** Tăng `version` trong `package.json` (và `package-lock.json`), commit & push. Sau đó tạo tag trùng với version và push tag:

```bash
git tag v0.5.13
git push origin v0.5.13
```

GitHub Actions sẽ chạy build + verify + tạo ZIP rồi tạo GitHub Release và đính kèm ZIP. Cũng có thể chạy bằng **Actions → Build and publish Flexalon extension → Run workflow**, nhập tag đã tồn tại. Tag phải đúng `v<version>` của `package.json`; cần cho phép Actions có quyền ghi Releases (`contents: write`). GitHub Release tồn tại thì workflow upload đè ZIP.

**Đóng gói tối giản (allowlist):** Chỉ đưa vào ZIP file cài đặt `package.json`, mã runtime `assets/**/*.ts` và `.meta` (giữ UUID), mã Editor đã build trong `dist` (những file được khai báo + dependency dùng trực tiếp), icon `static/guide-icon.png`, `README_VI.md` và công cụ nâng cấp `scripts/migrate-legacy.cjs` + `docs/MIGRATION_VI.md`.

**KHÔNG đóng gói:** `src/`, `node_modules/`, `package-lock.json`, `tsconfig.json`, `release/`, `.github/`, `.git/`, test, ảnh preview và bản HTML hướng dẫn offline nằm trong `docs/`. Guide Panel vẫn có đầy đủ 20 bài vì dữ liệu đã nằm trong `dist`.

Xem chính xác các file sẽ nằm trong ZIP trước khi phát hành:

```bash
npm run release:files
```

Thay đổi danh sách file được đóng gói ở `scripts/release-manifest.cjs`. Cơ chế này dùng allowlist, không đóng gói cả thư mục `src` hoặc `scripts` một cách tùy tiện.

**Khi nào workflow chạy?** Push version mới lên `main` sẽ build, kiểm tra ZIP, tự tạo tag tương ứng và đăng GitHub Release. Push `dev` chỉ tạo artifact QA. Push tag `v*` trùng `package.json.version` hoặc chạy workflow thủ công với tag đã tồn tại cũng được hỗ trợ. Không ghi đè tag đã phát hành.

## Cocos-Gizmos v3 — Gizmos trong Scene View

Cài riêng [PhuNope/Cocos-Gizmos](https://github.com/PhuNope/Cocos-Gizmos) v3.0.3 hoặc bản dev v3 mới hơn trên Cocos Creator >=3.8.2.
Flexalon chỉ sử dụng kiểu TypeScript tương thích và gọi `globalThis.Gizmos2D` đã tồn tại.
Không copy runtime Gizmos, không import Gizmos.js, không khai báo global trùng lặp.
Nếu chưa cài Cocos-Gizmos, layout vẫn hoạt động nhưng không vẽ Gizmos. Adapter chỉ chạy trong Scene Editor (không chạy Preview/game), dùng cơ chế flush frame của v3 và giới hạn nhãn Grid ở 11–22 pixel màn hình.

Chọn Node và bật **Show Gizmos** (tùy chọn **Show Child Bounds**) trong Custom Inspector.
Màu cyan: bounds; xanh lá: padding; vàng: margin/vùng drop; hồng: Circle/Curve/Shape.
Node vẽ tạm của Gizmos không tham gia layout. Chưa hỗ trợ Circle XZ/ZY và kéo handle.
**Tích hợp Gizmos v3 được phát hành từ Flexalon v0.5.11 sau khi bản dev được kiểm thử và duyệt.**

## Dev: sửa Gizmos lồng nhau và kéo thả

- Cocos-Gizmos v3 được cài riêng; Flexalon gửi world-space points để vẽ đúng khi layout cha/con khác scale/rotation, không import runtime Gizmos lần thứ hai.
- FlexalonInteractable bỏ qua layout khi kéo dù child không có FlexalonObject; có thể dùng hoặc không dùng Lerp Animator (Lerp sẽ tạm dừng trong khi kéo).
- detachWhileDragging: chuyển tạm sang Canvas (tránh Mask/ScrollView clip), giữ world transform.
- Drop lên node có FlexalonDragTarget để chuyển parent. Mặc định thả bên ngoài parent mà không có target sẽ giữ dưới Canvas; thả bên trong/Cancel trả về parent cũ.
- UITransform của node được kéo là bắt buộc để nhận sự kiện touch/mouse. Tính năng này chỉ hỗ trợ UI 2D.
- Đây là bản dev thử nghiệm: chưa merge main / chưa phát hành Release.

## Dev: Curve Animator Gizmos, Pause và reorder trong layout

- **Curve Animator** có `Show Gizmos`: đường Bézier, tay nắm và marker `Preview Progress` (0..1). Đường được vẽ theo hệ tọa độ **parent** vì `p0..p3` là vị trí local của parent; object chạy trên curve không kéo đường Gizmos chạy theo.
- `Paused` ngừng update của Curve Animator ở cả Editor và runtime. `Preview In Editor` mặc định **tắt** để không tự chạy khi chỉnh scene; bật lên mới chạy thử trong Editor. `Pause()`, `Resume()`, `Restart()` dùng được bằng script. `Preview Progress` chỉ dịch marker gizmo, không dịch chuyển object.
- Khi `FlexalonInteractable` bắt đầu kéo, Curve Animator và Lerp Animator tạm dừng; thả/cancel thì tiếp tục.
- **Reorder Within Layout** (bật mặc định) ở Interactable: khi thả **trong vùng parent layout cũ**, node được đưa lại đúng parent và thay đổi `siblingIndex` theo vị trí thả, rồi layout sắp xếp lại. Hỗ trợ kể cả `Detach While Dragging`; drag ra ngoài parent hoặc sang `Drag Target` vẫn theo logic cũ. Đây là **reorder khi thả**, chưa có placeholder hoặc đổi thứ tự liên tục ngay trong lúc đang kéo.
- Nếu vừa có Curve Animator vừa có Flexalon Layout cùng điều khiển một Node, cả hai đều có thể ghi `node.position`; nên chọn một hệ điều khiển chuyển động hoặc cho child đó `Skip Layout`.

Bản dev chưa merge `main` hoặc phát hành Release.

## Dev 0.5.4-dev.1 — sửa Gizmos cha/con và Curve Animator Inspector

- Flexalon vẽ qua Node Gizmos tạm (DontSave, HideInHierarchy) ở cấp Canvas; chọn layout cha → con → cha sẽ không tái sử dụng renderer nằm trong nested layout. Chỉ dùng runtime Cocos-Gizmos cài riêng.
- Curve Animator: phần **Playback · Pause / Preview** chứa Paused, Preview In Editor, Preview Progress; phần Scene Gizmos chứa Show Gizmos.
- Để update: tắt Cocos Creator, xóa thư mục `extensions/flexalon-tools` cũ, giải nén ZIP mới vào `extensions/` (đúng đường dẫn `extensions/flexalon-tools/package.json`), rồi mở lại Editor.
- Đây là **dev 0.5.4-dev.1**; chưa merge main / chưa phát hành Release.

## Dev v0.5.4-dev.2 — Gizmos / Interactable
- Đổi hoặc bỏ chọn Node sẽ hủy renderer tạm của Flexalon; không copy runtime Cocos-Gizmos.
- Tắt Child Bounds mặc định để tránh nhiều nét đè lên sprite, tránh Bounds trùng nhau giữa Object và Layout.
- Tính drag theo local-space của parent gốc, hỗ trợ Canvas scale/rotation. Interactable yêu cầu UITransform, nhận touch trên Sprite con.
- Khi thả ngoài parent, Keep Outside On Release có hiệu lực cả khi Detach While Dragging tắt.
- Curve Animator Inspector báo rõ khi asset-db script dump thiếu các thuộc tính Paused/Preview/Gizmos.
- Tính năng Interactable là cho Preview/Runtime, không phải Move Tool trong Scene Editor.

## Dev 0.5.4-dev.3 — Curve Animator Start Position

- Use Start Position: khi bật, Start Position thay đổi P0 thực tế trong hệ local của parent, dịch toàn bộ đường Bézier; khi tắt, dùng P0 như cũ.
- Start Progress: 0..1, bắt đầu animation tại một điểm trên curve; Loop quay lại Start Progress.
- Snap To Start In Editor: căn Node vào điểm bắt đầu mà không chạy animation; tắt để chỉnh Transform bằng Move Tool.
- Ignore Parent Layout: tùy chọn bỏ qua sắp xếp từ Flexalon Layout cha, mặc định tắt để giữ tương thích scene cũ.
- Gizmos hiển thị start marker, preview marker, đường cong đã dịch theo Start Position.
- API: Restart(), PlaceAtStart(), PointAt(t), UseCurrentPositionAsStart(). Không merge main hoặc tạo Release ở bản dev.

## Dev v0.5.4-dev.4 — Bước nhảy Slider

Curve Animator: Start Progress và Preview Progress dùng CCFloat với `range:[0,1,0.01]` (bước 1%). Rà soát toàn bộ 43 runtime script và Custom Inspector: hai trường này là toàn bộ slider số thực hiện tại. Max Items Per Line giữ step 1 do là số nguyên. Script `verify-sliders.cjs` chạy cùng npm run verify để tránh tạo lại slider không chỉnh được.



## Dev v0.5.4-dev.5 — Grid Layout Gizmos

- Grid Layout có phần **Grid Gizmos** trong Inspector: Show Grid, Show Cell Bounds, Show Occupied Cells, Show Grid Gaps và Show Cell Index.
- Tâm/kích thước của ô dùng **chung `geometry()` và `cellGeometry()`** với `arrangeChildren`, bao gồm Uniform, Fit Children, Start Corner, Hexagonal và GridCell Column/Row Span. Vùng chiếm bởi child có đường màu cam; cell màu cyan; gap màu tím.
- Hexagonal dùng khung lục giác cho cell đơn; span nhiều cell được thể hiện bằng hình chữ nhật bao vì hệ thống layout tính vùng span theo khung bao.
- Index hiển thị dạng `column,row` bắt đầu từ 1. Gizmos giới hạn 400 cell, 80 nhãn để không quá tải Cocos Editor. Không cần/copy runtime Cocos-Gizmos thứ hai.
- Chỉ phát triển trên `dev`, chưa merge `main`, chưa tạo tag hoặc Release.

## Dev 0.5.4-dev.6 — Fill Parent Fallback

- \`FlexalonObject.fillParentFallback\` mặc định tắt để giữ hành vi cũ.
- Bật với parent chỉ có UITransform: các trục Width/Height Type Fill nhận (Content Size parent - Margin) nhân Fill X/Y, có giới hạn Min/Max.
- Căn giữa vùng content theo Anchor parent/child và Object Offset. Trục không Fill giữ nguyên.
- Preserve UI Content Size bật thì không thay Content Size của child.
- Parent có Flexalon Layout đang bật thì layout có ưu tiên; kéo Interactable thì tạm không điều chỉnh Fill.
- Cập nhật trong Editor/Runtime khi kích thước parent thay đổi. Chỉ dev; chưa merge main hay tạo Release.

## Dev 0.5.4-dev.7 — Fix Canvas Fill without pre-existing UITransform

- Khi parent là Canvas (hoặc Node thường có `UITransform`) và child có `FlexalonObject` với Width/Height Type = Fill, Fill Parent Fallback mặc định **bật trên component mới**. Trên component đã tạo ở dev.6, Cocos có thể đã serialize `fillParentFallback=false`: bật lại trong Inspector.
- Nếu child chưa có `UITransform`, fallback sẽ bổ sung **khi thực sự cần** (có ít nhất một trục Fill, parent có UITransform, không có Flexalon Layout đang chạy, không trong trạng thái kéo).
- Parent Layout vẫn có ưu tiên tuyệt đối; không thêm UITransform cho Node 3D khi không Fill hoặc parent không có UITransform.
- Tự cập nhật khi Canvas resize; xét margin, min/max, anchor, Fill fraction, Preserve UI Content Size và Offset.
- Đây là bản thử nghiệm trên dev, chưa merge main hoặc tạo Release.


## Dev 0.5.5-dev.1 — Auto Updater (đang thử nghiệm)

- Tự kiểm tra GitHub Release ổn định khi mở project; popup hỏi mở tab Check Update hoặc để sau.
- Guide Panel có tab Check Update: phiên bản cài, Release mới nhất, Check Now, Update Now và tiến trình download thực tế.
- Chỉ tải ZIP chính thức `PhuNope/cocos-flexalon/releases` qua HTTPS. Kiểm tra tên asset, phiên bản, CRC, chống path traversal và ZIP lỗi trước khi thay thế.
- Helper được sao chép ra `<project>/.flexalon-updater/task-*/helper.cjs`, độc lập khỏi extension đang bị thay.
- Sau khi cài/backup thành công, yêu cầu Editor đóng bình thường. Chỉ **sau khi Editor đã thoát**, Helper xóa `temp/`, `library/`; janitor độc lập chờ Helper thoát rồi xóa toàn bộ `.flexalon-updater/` (bao gồm backup) khi mọi bước thành công.
- Không động đến `assets/`, `settings/`, `local/`, `build/`. Nếu lỗi cập nhật thì rollback và giữ backup/log; nếu Editor không đóng thì **không xóa cache**.
- Trên nhánh dev sẽ dùng version `0.5.5-dev.1`. Release v0.5.4 sẽ không bị xem là bản mới hơn. Để test luồng tự update v0.5.4, dùng bản fake riêng; chưa merge main/Release.


## Release v0.5.5 — Auto Updater

- Kiểm tra bản Release mới nhất trên GitHub khi mở project và có mục **Check for Updates** trong Extensions → Flexalon, kèm tab **Check Update** ở Guide Panel.
- Update Now cho phép tải ZIP chính thức, hiển thị % / dung lượng, kiểm tra CRC / version / an toàn đường dẫn và ghi đè extension bằng Helper độc lập ngoài `extensions/flexalon-tools/`.
- Sau khi cài thành công, yêu cầu Editor đóng. Chỉ khi Editor thực sự thoát, Helper mới xóa `temp/`, `library/`; tiến trình độc lập tiếp tục xóa toàn bộ `.flexalon-updater/` kể cả backup/log.
- Khi lỗi thay thế, updater rollback và giữ dữ liệu backup/log. Không xóa `assets/`, `settings/`, `local/`, `build/`.
- Nên lưu Scene và backup project trước khi Update. Lần mở sau có thể import tài nguyên lâu hơn; chưa kiểm chứng trực tiếp tình huống đóng Editor trong Cocos Creator trên Windows.


## Release v0.5.6 — Event-driven Dirty Layout

- LayoutBase lắng nghe Node SIZE_CHANGED, ANCHOR_CHANGED, CHILD_ADDED/REMOVED, CHILDREN_ORDER_CHANGED, thay đổi trạng thái, component và scale/rotation child. Event chỉ MarkDirty, không sắp xếp ngay trong callback.
- lateUpdate tính lại layout **chỉ khi dirty**, vẫn giữ ForceUpdate() để bắt buộc sắp xếp ngay.
- Các component Layout / FlexalonObject / GridCell / RandomModifier so sánh signature thuộc tính nhẹ mỗi frame để nhận cả thay đổi Vec3 trong Inspector không phát sinh Node event.
- Nested Layout truyền Dirty lên Layout cha; lắng nghe được gỡ trong onDisable. Bỏ qua event vị trí child do animator thay đổi để tránh tự relayout liên tục.
- Tính năng được phát hành chính thức trong v0.5.6. Chi tiết xem `CHANGELOG.md`.


## Release v0.5.6 — Interactable Dirty Drag

- `FlexalonInteractable` chủ động `MarkDirty()` cho Layout nguồn **ngay khi bắt đầu kéo**, kể cả Node không có `FlexalonObject`.
- Khi Drop / Cancel / `onDisable()`, luôn khôi phục `IsDragging`, `skipLayout`, resume animators và đánh dấu Dirty cho **cả Layout nguồn và Layout đích** (kể cả drag tạm qua Canvas).
- Dirty chỉ gây một lần sắp xếp trong `lateUpdate()`; di chuyển pointer/position liên tục không ép relayout mỗi frame.
- Khi custom `DragTarget.onDrop()` ném lỗi, `finally` vẫn dọn state và đánh dấu Dirty để tránh layout kẹt. Đã test bằng mô phỏng event runtime; chưa có benchmark FPS hoặc kiểm thử trực tiếp trong Editor trên Windows.

Toàn bộ lịch sử thay đổi phát hành chính thức: [`CHANGELOG.md`](CHANGELOG.md). Ghi chú v0.5.6: [`docs/releases/v0.5.6.md`](docs/releases/v0.5.6.md).
