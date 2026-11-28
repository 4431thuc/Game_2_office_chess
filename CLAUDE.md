# CLAUDE.md — Cờ Công Sở

Hướng dẫn cho Claude và lập trình viên khi làm việc trong repo này. Giới thiệu game cho người chơi nằm ở [README.md](README.md).

## Tổng quan

- Game auto chess bối cảnh văn phòng Việt Nam. Bạn đấu với 7 bot; bàn cờ 7 × 8 ô, ghế chờ 10 ô.
- Chỉ dùng **HTML + CSS + JavaScript thuần**: không framework, không bundler, không bước build. Mở `index.html` là chạy.
- **Chỉ có một renderer: Three.js** (`js/render3d/*`, bắt buộc WebGL). Sân 3D, đồ vật 3D theo chủ đề map, nhân vật chibi dựng thủ tục từ `LOOK`, hiệu ứng chiêu và chiêu kết hợp 3D + bloom. Ảnh nhân vật trên giao diện (thẻ CV, hồ sơ, sảnh, cửa hàng skin, cut-in) cũng render từ model 3D.
- Đồ hoạ 2D còn lại: lớp HUD trên `#cv` (thanh máu, chữ, cut-in), nền sảnh (`#lcv`, ghép từ `bg` + ảnh nhân vật 3D) và **chân dung 2D vẽ tay chỉ ở bảng thống kê trận** (`portrait2d()`).
- Âm thanh tổng hợp bằng **Web Audio**. Không có file asset nào ngoài `vendor/three.min.js`.
- Ngôn ngữ chính là tiếng Việt. Tiếng Anh nằm trong `EN` (`js/i18n/i18n.js`) và trong trường `en` của dữ liệu tướng.
- Bản gốc một file nằm ở `legacy/co-cong-so-original.html`. Lần tách đầu tiên cho kết quả giống hệt bản gốc (đã so sánh bằng `tools/smoke-test.js`). Khác biệt có chủ đích sau đó: thêm 14 tướng 1–2 vàng, bỏ thoại trong trận, `burst()` nhận mảng màu (chọn ngẫu nhiên), renderer Three.js thay hẳn Canvas 2D, bỏ làm tối sân khi tung chiêu (vẫn giữ cơ chế làm chậm các tướng khác trong `C.spot`).

## Quy tắc quan trọng nhất: một global scope, thứ tự script có ý nghĩa

Tất cả file JS là **classic script** (không phải ES module) và **dùng chung một global scope**. `const`, `let` và `function` ở cấp cao nhất của file này nhìn thấy được từ mọi file khác.

- **Thứ tự `<script>` trong `index.html` là thứ tự thực thi.** Code chạy ngay khi nạp (ví dụ `const RAW = UNIT_DEFS.map(...)`, `let P = loadP()`, `cv.addEventListener(...)`) chỉ được dùng thứ đã khai báo ở file nạp **trước** nó. Code nằm trong thân hàm thì gọi được mọi thứ, vì lúc nó chạy thì tất cả file đã nạp xong.
- Thêm file mới: chèn `<script src>` vào đúng chỗ trong `index.html`, đặt **sau** các file mà nó dùng ngay lúc nạp.
- **Không đặt trùng tên** với identifier global đã có. Hai `const` trùng tên sẽ gây SyntaxError và làm hỏng cả game. Tránh luôn tên thuộc tính `window` không ghi đè được (`top`, `name`, `location`, ...). Tìm bằng grep trước khi đặt tên mới.
- Chuyển sang ES module là việc **có chủ đích, làm riêng**. Nhiều biến trạng thái (`G`, `C`, `P`, `LANG`, `PX`, `speed`, `sel`, `drag`, ...) bị gán lại từ nhiều file, nên với module phải gom chúng vào một object state. Đừng làm nửa vời.

## Bản đồ mã nguồn (theo thứ tự nạp)

| File | Nội dung |
|---|---|
| `js/core/config.js` | Hình học bàn cờ (`CELL=72`, `COLS=7`, `ROWS=8`, `BW`, `BH`, `BENCHY`, `SLOT`), `$`, `LANG`/`L(vi,en)`, `SET`, `rnd`, `clamp` |
| `js/data/traits.js` | `TR`: 13 tộc hệ (`k:'g'` là ngành, `k:'r'` là vai trò) với mốc `th`, giá trị `v` và mô tả `f`. `TRE`: emoji của từng tộc hệ (`TR[k].e`), dùng thay chữ viết tắt ở bảng tộc hệ, thẻ CV, huy hiệu dưới chân tướng, chiêu kết hợp. `RB`: chỉ số gốc theo vai trò. `TC`: màu theo giá, `RANK` |
| `js/data/units/registry.js` | `UNIT_DEFS`, `defineUnits(trait, list)` |
| `js/data/units/<ngành>.js` | Tướng của từng ngành, mỗi ngành một file: `xd yt at kd it gd vp` |
| `js/data/units/index.js` | Kiểm tra dữ liệu, rồi dựng `RAW` → `U` (danh sách), `UD` (theo id), `CREEP_LOOK`, `UNIT_EN`; khai báo 3 quái PvE `kh dt tt` |
| `js/data/rules.js` | `ODDS` (tỉ lệ giá theo cấp), `XPN`, `POOLN` (số bản mỗi tướng theo giá), `SM` (hệ số sao), scale kỹ năng `scaleFx`, `skillText`, `BOTS`, `WAVES` |
| `js/ui/helpers.js` | `gcol`, `shp` (chip emoji tộc hệ), `badgeSVG` (huy hiệu tộc hệ) |
| `js/game/stats.js` | `stats(d, star)`: máu, công, tốc đánh, tầm, giáp theo vai trò × giá × sao |
| `js/audio/audio.js` | `AU`, `sfx(name)`, nhạc nền thủ tục |
| `js/render/sprites.js` | `UNI` (màu đồng phục theo ngành), `LOOK`, `paint()` vẽ chibi 2D, `portrait2d()` (chỉ dùng cho bảng thống kê trận) |
| `js/data/meta.js` | `SKINT` (skin), `THEMES` (giao diện sân), `ITEMS`, `ITEM_ROUNDS`, `COMBO`, `PLACE` (huy chương theo hạng), `ACH` |
| `js/game/profile.js` | `P` (hồ sơ dài hạn), `loadP`/`saveP`, `saveGame`/`loadGame` (`localStorage`: `ccs-profile`, `ccs-game`, `ccs-lang`, `ccs-set`, `ccs-audio`) |
| `js/i18n/i18n.js` | `EN`, `applyLang()` (đổi tên tướng, tộc hệ, ... tại chỗ), `HT` (chuỗi cho `data-l` / `data-lt` trong HTML) |
| `js/game/state.js` | `G` (ván đang chơi), `C` (trận đang đánh), `fresh()`, `counts`/`tierOf`/`tval`, shop/pool, `buy`, `sell`, `roll`, `addXP`, `tryCombine`, `newGame` |
| `js/game/combat-setup.js` | `genEnemy` (đội bot), `mkF` (tạo fighter), `applyTraits`, `startCombat` |
| `js/render/effects.js` | Hàng đợi hiệu ứng: `fx({k:...})`, `later`, `burst`, `arc`, `fall`, `stampT`, `shake`, `cutIn`, `residue` (vết tích đọng trên sàn sau chiêu, `k:'scar'`, tối đa 14 vết, vết gần nhau được gộp) |
| `js/data/skill-vis.js` | `VIS[unitId](caster, target) → delay`: hiệu ứng riêng cho kỹ năng của từng tướng (tuỳ chọn) |
| `js/game/combat.js` | Vận chiêu (`telegraph`, `cast`, `applySkill`), `damage`, `heal`, `pickTarget`, `update(dt)`, `deadline`, `endCombat`, `simBots`, `pickOpp`, `nextRound`, `gameOver` |
| `js/render/board.js` | Canvas HUD `cv`/`ctx`, `paintBG()` (vẽ mặt bàn theo theme → texture bàn 3D, nền sảnh, ảnh theme), `DECO` (màu/hoạ tiết sàn nhà), `fit()` (responsive + đặt nút **Vào ca!** ở góc trên-phải sân), `mark()`, `hudText()`, `hudStamp()`, `drawCut()`. **`frame()` (vòng lặp rAF)**: `update(dt)` → `R3D.frame(dt)` → `frameStatus()`. `tickFx(dt, draw)` xử lý vòng đời `C.fx` |
| `js/ui/panels.js` | Tooltip, bảng tộc hệ, thống kê, gợi ý đội hình, `renderUI()`, `renderInfo()` |
| `js/ui/input.js` | Kéo thả trên canvas (`hit`, `loc`), click thẻ CV, nút, phím tắt |
| `js/ui/modal.js` | `openModal`/`closeModal`, bảng luật chơi |
| `js/ui/lobby.js` | Sảnh, cửa hàng huy chương, thành tích, `toLobby`, `enterGame`, `finishGame` |
| `js/data/chatter.js` | `TALK`, `FIGHT`: câu thoại bong bóng |
| `js/render/chatter.js` | Bong bóng thoại (chỉ lúc chuẩn bị, **không hiện trong trận**), cảnh động ở sảnh, xem trước skin |
| `js/game/items.js` | Túi đồ, kéo vật phẩm, `equipAt`, `offerItems` |
| `js/game/combos.js` | Chiêu kết hợp tộc hệ: `comboTick`, `doCombo`, `applyCombo` |
| `js/game/power.js` | Ước tính lực chiến (thanh so sánh hai đội) |
| `vendor/three.min.js` | Three.js r187 + `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass` dạng IIFE (`window.THREE`) |
| `js/render3d/core.js` | `R3D`: renderer, scene, camera, đèn, bloom, `W3` (ánh xạ toạ độ), `c3()` (màu CSS→THREE), `R3D.loc()` (raycast chuột), `R3D.frame()`, đèn chớp `R3D.flash()`, camera cận cảnh khi cut-in |
| `js/render3d/textures.js` | `TX`: texture vẽ bằng canvas (emoji, chữ, glow, vòng nét đứt, lưới, thước, mưa chữ matrix), `gmat()` vật liệu phát sáng, `spriteOf()` |
| `js/render3d/board3d.js` | `B3`: bàn (texture = `paintBG` của theme), khung gỗ, sàn nhà, ghế chờ, ô sáng khi kéo; `mergeGeo()` |
| `js/render3d/props3d.js` | `PROPS` (đồ vật 3D: bàn làm việc, sofa, máy trộn bê tông, giường bệnh, nồi lẩu, tủ server, bảng đen, tòa kính, lồng đèn Tết...), `PROPS_BY_THEME`, `B3.placeProps()` (13 vị trí quanh sân), `B3.tickProps()` (đèn nháy, lồng đèn đung đưa, hơi nồi) |
| `js/render3d/chibi.js` | `CHIBI`: dựng model từ `LOOK` + `UNI` + `SKINT` (cache hình học theo id+skin), toon shading, viền đen. Mũ dựng riêng rồi thu gọn (mũ ôm đầu chỉ hạ chiều cao, mũ đội đỉnh thu nhỏ 74%) để không che tướng phía sau |
| `js/render3d/chibi-block.js` | **Kiểu nhân vật mặc định**: khối hộp bo góc. `CHIBI.buildBlock` (cùng 6 bộ phận + điểm xoay như `CHIBI.build`, nên hoạt ảnh/chân dung dùng chung), mặt là texture canvas `BLK.face` dán lên đầu (ria, râu, khẩu trang vẽ trên mặt). Đủ mọi mũ và phụ kiện của `LOOK`. Đổi kiểu: `CHIBI.setStyle('block' \| 'chibi')` (lưu `localStorage` `ccs-style`) |
| `js/render3d/portrait3d.js` | `PR3`: WebGL context nhỏ thứ hai; `portrait(d, sk)` (dataURL nửa người cho thẻ CV/hồ sơ/sảnh/cửa hàng) và `sprite(d, sk)` (canvas toàn thân cho sảnh động, xem trước skin, cut-in), có cache |
| `js/render3d/units3d.js` | `U3`: đồng bộ view tướng từ `G`/`C` mỗi frame, hoạt ảnh (đi, đánh cận chiến, **ném/bắn khi đánh xa** qua `f._shot`, niệm chú, choáng, chết), vòng tộc hệ, khiên |
| `js/render3d/fx3d.js` | `FX3`: handler 3D cho từng loại hiệu ứng `fx({k})`, hạt instanced, đạn bay, vùng cảnh báo |
| `js/render3d/combo3d.js` | `H.combo` + `COMBO3D[key]`: màn trình diễn 3D riêng cho 13 chiêu kết hợp |
| `js/render3d/hud.js` | `H3`: thanh máu/mana/niệm chú, sao, huy hiệu tộc hệ, vật phẩm vẽ lên `#cv` theo vị trí chiếu |
| `js/main.js` | `start()`: khởi động, nạp save, vào sảnh. Hỗ trợ hot reload `window.claude.hot` (bỏ qua nếu không có) |

### Mô hình dữ liệu runtime

- `G`: ván hiện tại, được lưu vào `localStorage`. Gồm `round`, `hp`, `gold`, `lvl`, `xp`, `streak`, `board[56]` (ô `i` = hàng `i/7`, cột `i%7`; nửa sàn người chơi là `28..55`), `bench[10]`, `shop[5]`, `pool`, `bots[7]`, `bag`, `foe`, `stats`. Mỗi tướng là `{uid, id, star, items?}`.
- `C`: trận đang đánh, chỉ tồn tại trong RAM. `C.f[]` là danh sách fighter, mỗi fighter có `px`, `py` (pixel trong hệ toạ độ bàn `BW × BH`), `x`, `y` (ô), `hp`, `maxHp`, `shield`, `mana`, `casting`, `buffs`, `side` (0 là ta, 1 là địch), `d` (định nghĩa tướng), ... Ngoài ra còn `C.fx[]` (hiệu ứng đang chạy), `C.tm[]` (hẹn giờ), `C.spot` (spotlight khi tung chiêu lớn hoặc combo).
- `P`: hồ sơ dài hạn (huy chương, đồ đã mua, đang trang bị, đếm thành tích).
- Định nghĩa tướng (`U[i]` / `UD[id]`): `{id, n, cost, g, r, prop, skill:{n, m, ct, sm, d, fx}, o}`. `g` là ngành, `r` là vai trò, `o` ghi đè chỉ số (ví dụ `{rg:3}`).

## Thêm tướng mới

Đây là hướng mở rộng chính: thêm tướng 1 và 2 vàng cho các ngành.

1. **Khai báo** trong `js/data/units/<ngành>.js`. Thêm vào mảng, đặt gần các tướng cùng giá:

   ```js
   {
     id: 'thungan',            // duy nhất, chữ thường không dấu. Đổi id sẽ làm hỏng save và skin đã mua
     cost: 1,                  // 1..5
     role: 'hc',               // bk | cc | rm | dl | hc | sep (sep dành cho tướng 5 vàng)
     prop: '💵',               // emoji đạo cụ cầm tay
     name: { vi: 'Thu Ngân', en: 'Cashier' },
     skill: {
       name: { vi: 'Thối Tiền', en: 'Make Change' },
       desc: { vi: 'Hồi {v} máu cho đồng minh yếu nhất.', en: 'Heal the weakest ally for {v}.' },
       m: 50,      // năng lượng cần (runtime nhân thêm 1,65 và làm tròn tới 5)
       ct: 0.45,   // thời gian vận chiêu (giây)
       sm: 0.15,   // tỉ lệ năng lượng có sẵn đầu trận (tank thường để 0.35)
       fx: [{ t: 'heal', v: 500 }],
     },
     o: { rg: 3 },             // tuỳ chọn: ghi đè tầm đánh hoặc chỉ số
     look: { hat: 'cap', hc: '#ffd21f', acc: ['glasses'], body: '#2e9e6a', hs: 'neat' }, // tuỳ chọn
   },
   ```

2. **Placeholder trong `desc`:** `{v}`, `{s}`, `{n}`, `{d}`, `{r}`, `{p}`, `{t}`, `{g}` lấy giá trị từ `fx[0]`. Thêm chỉ số vào sau để lấy từ phần tử khác, ví dụ `{v1}` lấy từ `fx[1]`. Giá trị hiển thị tự scale theo sao.
3. **Hiệu ứng kỹ năng (`fx[].t`)** đã có sẵn trong `applySkill` (`js/game/combat.js`):
   `nuke` (v, s), `aoe` (v, r, s), `aoeSelf` (v, r, s), `all` (v, s), `multi` (v, n, g emoji, mode `sky`/`bolt`), `blink` (lao tới địch yếu nhất), `exec` (v, p là % máu đã mất), `drain`, `heal`, `healAll`, `healSelf`, `shield`, `shieldAll`, `taunt` (v là số giây), `rage` (v, d: tốc đánh bản thân), `teamAS` / `teamDmg` (v, d), `gold`, `selfDmg` (p).
   Cần hiệu ứng mới thì thêm nhánh `if (e.t === '...')` trong `applySkill`. Nếu nó có giá trị phần trăm, thêm vào `PCT`. Nếu cần quy tắc scale riêng, sửa `scaleFx` trong `rules.js`.
4. **Ngoại hình (`look`)** dùng các trường mà `paint()` (`js/render/sprites.js`) hiểu:
   - `hat`: `hard conical nurse cap band helmet toque tall beanie visor hood sport grad guard`
   - `acc[]`: `mustache beard glasses shades goggles gloves towel vr mask mirror bow headset phones whistle earpiece`
   - `hs` (kiểu tóc): `neat bun bald long spiky`
   - `body`, `hc` (màu mũ), `hair` (màu tóc), `dress: 1`

   Bỏ `look` thì tướng mặc đồng phục mặc định của ngành (`UNI`). `look` điều khiển model 3D (`CHIBI.build()` trong `js/render3d/chibi.js`: `switch (K.hat)` và các khối `has('...')`) và chân dung 2D ở bảng thống kê (`paint()`). Kiểu mũ/phụ kiện mới: vẽ ở `CHIBI.buildBlock()` (`chibi-block.js`, kiểu mặc định), `CHIBI.build()` (kiểu chibi cũ) và `paint()` (để bảng thống kê khớp). Mũ khối hộp giữ thấp (đỉnh ≤ `top + 0.25`) để không che tướng phía sau và không bị cắt ở ảnh chân dung.
5. **Hiệu ứng riêng (tuỳ chọn):** thêm `VIS.<id> = (f, t) => { ...; return delay }` trong `js/data/skill-vis.js`. Không có thì dùng hiệu ứng mặc định. `delay` (giây) là thời điểm sát thương được áp dụng, để khớp với hình ảnh. Chỉ dùng các loại `k` đã có handler (danh sách ở mục Renderer 3D).
6. **Kiểm tra:** mở DevTools và xem cảnh báo `[units]` (do `validateUnits` phát ra), rồi chạy `node tools/smoke-test.js --rounds 10`.

Những thứ tự cập nhật theo danh sách tướng: pool, shop, bot, cửa hàng skin (3 skin mỗi tướng), mốc thành tích "sở hữu toàn bộ skin" (`U.length*3`), tooltip, bảng luật.

**Cân bằng khi mở rộng:** `POOLN` là số bản của *mỗi* tướng theo giá, và `ODDS[lvl]` là xác suất ra từng mức giá. Thêm tướng cùng giá sẽ làm giảm cơ hội gặp lại đúng một tướng, nên lên 3 sao khó hơn. Nếu thêm nhiều tướng 1–2 vàng, cân nhắc chỉnh `POOLN`. Bot chọn tướng theo giá và ưu tiên ngành sở trường (`BOTS`, `genEnemy`). Mốc tộc hệ (`TR[k].th`) đếm số tướng **khác id** cùng tộc hệ.

### Thêm ngành hoặc vai trò mới

Phải sửa ở nhiều nơi:

- `TR` (mốc, giá trị, mô tả) + emoji trong `TRE`, và hiệu ứng thật trong `applyTraits` (`combat-setup.js`) hoặc `nextRound` (cho kiểu như `kd` cộng vàng)
- `RB` nếu là vai trò mới
- `UNI` (màu đồng phục ngành)
- `COMBO`, `applyCombo` và màn trình diễn `COMBO3D[key]` (`render3d/combo3d.js`)
- `EN.tr`, `EN.combo`
- Tuỳ chọn: `THEMES` / `DECO` / `PROPS_BY_THEME` (giao diện sân theo ngành), `BOTS[].fav`
- Một file `js/data/units/<mã>.js` mới, cộng thẻ `<script>` trong `index.html` (đặt trước `units/index.js`)

## Renderer 3D (Three.js)

Logic không vẽ gì. Nó chỉ ghi trạng thái (`G`, `C.f[*].px/py/hp/...`) và đẩy mô tả hiệu ứng vào `C.fx` qua `fx({k:'...', ...})`. Renderer 3D đọc lại các thứ đó mỗi frame.

- **Lớp vẽ:** `#cv3` (WebGL) nằm dưới `#cv`. `#cv` trong suốt và chỉ vẽ HUD (thanh máu, sao, số sát thương, con dấu, cut-in, bong bóng thoại); nó vẫn nhận mọi sự kiện chuột. `R3D.resize()` (gọi từ `fit()`) giữ hai canvas trùng khít.
- **Toạ độ:** 1 ô = 1 đơn vị, sàn ở `y=0`, Z hướng về camera. `W3.x(px)`, `W3.z(py)`; `W3.foot(f.px, f.py)` là chân tướng; `W3.ground(x, y)` cho hiệu ứng nằm trên sàn; `W3.air(x, y)` cho hiệu ứng "trên không": nếu gần một tướng thì độ lệch y 2D được đổi thành độ cao (`W3.VH` px 2D = 1 đơn vị cao), không thì đặt trên mặt phẳng cao 0,72.
- **Input:** `loc(e, pickUnits)` (`ui/input.js`) gọi `R3D.loc()`: raycast xuống mặt sàn rồi đổi ngược ra px bàn cờ, nên `hit()`, kéo thả, bán, trang bị vật phẩm không phải sửa. `pickUnits=true` ưu tiên trúng thân tướng (chọn tướng, thả vật phẩm).
- **Tướng (`U3`):** mỗi tướng hiển thị là một view có khoá ổn định (`'u'+uid` lúc chuẩn bị, `f._vk` trong trận). View không còn trong danh sách sẽ được "nhận nuôi" bởi tướng mới cùng id + phe, nên khi vào/ra trận hoặc chuyển ghế chờ ↔ sàn thì nhân vật trượt mượt thay vì nháy. Fighter chết → hoạt ảnh ngã + mờ dần. Tỉ lệ nhân vật: `U3.S` (1,05; đổi thì chỉnh cả `W3.VH` và các độ cao cố định trong `fx3d.js`). Đánh xa: `FX3.projectiles` gán `p.src._shot = NOW` khi đạn rời tay → `U3.pose` chạy động tác vung tay, giật lùi, loé sáng ở tay.
- **Hiệu ứng (`FX3`):** danh sách `k` là **hợp đồng** giữa logic và hình ảnh. Mỗi `k` có handler trong `FX3.H` (`js/render3d/fx3d.js`):
  - `make(e)` tạo Object3D lần đầu, `upd(e, k, o)` cập nhật theo tiến độ `k ∈ [0,1)`; object không còn được vẽ trong frame sẽ tự bị gỡ và giải phóng (mark & sweep), nên không cần dọn tay.
  - `hud(e, k)` thay vì make/upd: vẽ 2D lên `#cv` (chữ, con dấu, nháy màn hình).
  - Đã có: `txt stamp castname flash siren glitch ring charge dash slash xslash punch beam wave icon bubble shout arc arcText fall wall ibeam hoops grid splat cross pillar bubbles ecg surg orbit swirl cone chart matrix track ruler bolt scar`, hạt `part` (instanced, glyph/emoji/`coin` dùng sprite), đạn `C.proj`, vùng cảnh báo `C.spot.tel` (`area ret ally`). `dim` không có handler (đã bỏ hiệu ứng làm tối sân).
  - **Thêm loại hiệu ứng mới** = thêm một handler trong `FX3.H`. Thiếu handler thì hiệu ứng đó đơn giản là không hiện.
  - **Vết tích sau chiêu (`scar`):** `applySkill` gọi `residue(x, y, r, c, stun)` sau mỗi đòn gây sát thương (`nuke aoe aoeSelf all drain exec multi`). Handler vẽ vết cháy tối, vết nứt phát sáng màu chiêu nguội dần trong ~1,6 s, sóng lan, khói và tàn lửa lặp lại; chiêu có choáng thêm vòng xoáy vàng. Vết sống 3,4–4,2 s rồi mờ dần ở 40% cuối.
  - **Choáng:** không đi qua `C.fx`. `U3.stunFx` (`units3d.js`) đọc `f.stun` và vẽ vòng sáng + 5 sao + 2 💫 bay vòng trên đầu (bật ra lúc dính, co lại khi hết), vòng xoáy và 12 vạch đếm ngược thời gian choáng dưới chân. `U3.pose` đổi tư thế: dừng bước, tay buông, người chao đảo, đầu lắc vòng; vừa tỉnh thì lắc đầu.
  - `reduceMotion3d` (`textures.js`) = người dùng bật giảm chuyển động: bớt khói/tàn lửa và giảm biên độ lắc.
- **Chiêu kết hợp:** `doCombo` đẩy `fx({k:'combo', key, side, a, b, d:2.6})`. Phần chung: vòng phép có ký hiệu tộc hệ dưới hai tướng + huy hiệu tộc hệ (khối vuông = ngành, lăng trụ tam giác = vai trò, mang emoji tộc hệ) bay lên. Phần riêng `COMBO3D[key](e, g) → upd(tt)` với `tt` = giây kể từ lúc sát thương áp dụng (0,75 s sau khi bắt đầu, âm = đang chuẩn bị). Có sẵn `e._al` / `e._ec` (tâm đội ta / địch) và `e._ac` (giữa hai tướng).
- **Đồ vật quanh sân:** mô tả bằng danh sách khối trong `PROPS` (`props3d.js`), vật liệu dùng chung (cache). Map mới: thêm danh sách tên đồ vật vào `PROPS_BY_THEME`.
- **Bloom:** chỉ những vật liệu có màu > 1 (tạo bằng `gmat(color, op, add, boost)` với `boost` ≈ 2–2,8) mới phát sáng. Ngưỡng bloom 1,15 để bề mặt được chiếu sáng thường (da, mũ trắng) không bị cháy. Hiệu ứng xuất hiện trên nhiều tướng cùng lúc (khiên) để `boost` < 1, nếu không chồng lên nhau sẽ loá trắng. `R3D.flash()` tự giới hạn cường độ ≤ 3 vì đèn chiếu mặt bàn sáng quá cũng làm bloom loang.
- **Hiệu năng:** model mỗi tướng là 6 mesh gộp sẵn (cache theo id+skin) + 6 mesh viền; đèn chớp `R3D.flash()` dùng pool 3 đèn cố định (không thêm/bớt đèn lúc chạy vì sẽ phải biên dịch lại shader). Máy cảm ứng hoặc ≤ 4 nhân CPU dùng `R3D.low`: pixel ratio 1,25, shadow map 1024, tắt antialias.
- **Camera:** `R3D.fitCamera()` tự lùi xa vừa đủ thấy cả sàn + ghế chờ theo tỉ lệ khung `#cv` (góc nhìn 50°). Khi tướng 4–5 vàng hoặc 3★ tung chiêu, camera trượt và tiến lại gần (`R3D.updateCamera`). `C.shake` rung camera.
- **Đóng gói lại Three.js:** `npm i -D three esbuild` rồi `npx esbuild tools/three-entry.js --bundle --minify --format=iife --global-name=THREE --outfile=vendor/three.min.js`. Phải là IIFE (classic script) vì game mở bằng `file://`, nơi trình duyệt chặn ES module cục bộ.
- **Không có WebGL:** `R3D.init()` báo trên banner; ảnh nhân vật lùi về `paint()` 2D. Không còn chế độ đánh 2D.

## Quy ước code

- Code gốc được viết rất gọn (tên 1–3 ký tự: `G`, `C`, `P`, `U`, `UD`, `TR`, `f`, `t`, `d`). Đã format bằng Prettier (`--single-quote --print-width 120 --arrow-parens avoid`). Code mới nên dùng tên rõ nghĩa hơn, nhưng **không đổi tên hàng loạt** identifier cũ khi không có test bảo vệ.
- Mọi chuỗi hiển thị cho người chơi phải có cả tiếng Việt và tiếng Anh: dùng `L('tiếng Việt', 'English')`, `HT` cho HTML tĩnh, hoặc trường `{vi, en}` trong dữ liệu.
- Số hiển thị qua `vn()` (dấu phẩy thập phân khi ở tiếng Việt).
- Giữ hỗ trợ `prefers-reduced-motion`, theme sáng/tối (`light-dark()`) và bố cục responsive (laptop, tablet 760–1100px, điện thoại).
- Khi đổi cấu trúc save (`G`, `P`), phải tương thích ngược: xem cách `loadP` merge mặc định và cách `start()` vá `G` cũ.

## Kiểm thử

```bash
node tools/smoke-test.js --rounds 10 [--shot out.png]        # WebGL phần mềm (SwiftShader)
node tools/smoke-test.js legacy/co-cong-so-original.html --rounds 3   # bản gốc
```

Script chạy Chrome/Edge headless qua DevTools Protocol. Nó mở sảnh, cửa hàng, thành tích, đổi ngôn ngữ, rồi tự mua tướng, xếp sàn, trang bị đồ và đánh N vòng. Thoát với mã khác 0 nếu có exception hoặc `console.error`/`warn`. Bản gốc bọc toàn bộ code trong một block nên không truy cập được biến global; khi chạy trên bản gốc thì chỉ dùng được phần kiểm tra qua DOM.

Sau mỗi thay đổi về logic hoặc dữ liệu, chạy smoke test. Sau mỗi thay đổi về hình ảnh, chụp `--shot` rồi xem ảnh. WebGL phần mềm trong headless chỉ đạt vài FPS, nên thời gian trong game trôi chậm hơn thực tế; đừng dùng nó để đánh giá hiệu năng.
