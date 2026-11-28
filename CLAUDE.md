# CLAUDE.md — Cờ Công Sở

Hướng dẫn cho Claude và lập trình viên khi làm việc trong repo này. Giới thiệu game cho người chơi nằm ở [README.md](README.md).

## Tổng quan

- Game auto chess bối cảnh văn phòng Việt Nam. Bạn đấu với 7 bot; bàn cờ 7 × 8 ô, ghế chờ 10 ô.
- Chỉ dùng **HTML + CSS + JavaScript thuần**: không framework, không bundler, không bước build. Mở `index.html` là chạy.
- Hình ảnh vẽ bằng **Canvas 2D** (sprite chibi vẽ bằng code, prop là emoji). Âm thanh tổng hợp bằng **Web Audio**. Không có file asset nào.
- Ngôn ngữ chính là tiếng Việt. Tiếng Anh nằm trong `EN` (`js/i18n/i18n.js`) và trong trường `en` của dữ liệu tướng.
- Bản gốc một file nằm ở `legacy/co-cong-so-original.html`. Bản tách hiện tại cho kết quả giống hệt bản gốc; `tools/smoke-test.js` đã chạy cả hai và so sánh.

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
| `js/data/traits.js` | `TR`: 13 tộc hệ (`k:'g'` là ngành, `k:'r'` là vai trò) với mốc `th`, giá trị `v` và mô tả `f`. `RB`: chỉ số gốc theo vai trò. `TC`: màu theo giá, `RANK` |
| `js/data/units/registry.js` | `UNIT_DEFS`, `defineUnits(trait, list)` |
| `js/data/units/<ngành>.js` | Tướng của từng ngành, mỗi ngành một file: `xd yt at kd it gd vp` |
| `js/data/units/index.js` | Kiểm tra dữ liệu, rồi dựng `RAW` → `U` (danh sách), `UD` (theo id), `CREEP_LOOK`, `UNIT_EN`; khai báo 3 quái PvE `kh dt tt` |
| `js/data/rules.js` | `ODDS` (tỉ lệ giá theo cấp), `XPN`, `POOLN` (số bản mỗi tướng theo giá), `SM` (hệ số sao), scale kỹ năng `scaleFx`, `skillText`, `BOTS`, `WAVES` |
| `js/ui/helpers.js` | `gcol`, `shp`, `badgeSVG` (huy hiệu tộc hệ) |
| `js/game/stats.js` | `stats(d, star)`: máu, công, tốc đánh, tầm, giáp theo vai trò × giá × sao |
| `js/audio/audio.js` | `AU`, `sfx(name)`, nhạc nền thủ tục |
| `js/render/sprites.js` | `UNI` (màu đồng phục theo ngành), `LOOK`, `paint()` vẽ chibi, `sprite()` / `portrait()` có cache |
| `js/data/meta.js` | `SKINT` (skin), `THEMES` (giao diện sân), `ITEMS`, `ITEM_ROUNDS`, `COMBO`, `PLACE` (huy chương theo hạng), `ACH` |
| `js/game/profile.js` | `P` (hồ sơ dài hạn), `loadP`/`saveP`, `saveGame`/`loadGame` (`localStorage`: `ccs-profile`, `ccs-game`, `ccs-lang`, `ccs-set`, `ccs-audio`) |
| `js/i18n/i18n.js` | `EN`, `applyLang()` (đổi tên tướng, tộc hệ, ... tại chỗ), `HT` (chuỗi cho `data-l` / `data-lt` trong HTML) |
| `js/game/state.js` | `G` (ván đang chơi), `C` (trận đang đánh), `fresh()`, `counts`/`tierOf`/`tval`, shop/pool, `buy`, `sell`, `roll`, `addXP`, `tryCombine`, `newGame` |
| `js/game/combat-setup.js` | `genEnemy` (đội bot), `mkF` (tạo fighter), `applyTraits`, `startCombat` |
| `js/render/effects.js` | Hàng đợi hiệu ứng: `fx({k:...})`, `later`, `burst`, `arc`, `fall`, `stampT`, `shake`, `cutIn` |
| `js/data/skill-vis.js` | `VIS[unitId](caster, target) → delay`: hiệu ứng riêng cho kỹ năng của từng tướng (tuỳ chọn) |
| `js/game/combat.js` | Vận chiêu (`telegraph`, `cast`, `applySkill`), `damage`, `heal`, `pickTarget`, `update(dt)`, `deadline`, `endCombat`, `simBots`, `pickOpp`, `nextRound`, `gameOver` |
| `js/render/board.js` | Canvas chính `cv`/`ctx`, nền và trang trí theo theme, `fit()` (responsive), `drawUnit`, `drawFx`, `drawCut`, **`frame()` (vòng lặp rAF)** |
| `js/ui/panels.js` | Tooltip, bảng tộc hệ, thống kê, gợi ý đội hình, `renderUI()`, `renderInfo()` |
| `js/ui/input.js` | Kéo thả trên canvas (`hit`, `loc`), click thẻ CV, nút, phím tắt |
| `js/ui/modal.js` | `openModal`/`closeModal`, bảng luật chơi |
| `js/ui/lobby.js` | Sảnh, cửa hàng huy chương, thành tích, `toLobby`, `enterGame`, `finishGame` |
| `js/data/chatter.js` | `TALK`, `FIGHT`: câu thoại bong bóng |
| `js/render/chatter.js` | Bong bóng thoại, cảnh động ở sảnh, xem trước skin |
| `js/game/items.js` | Túi đồ, kéo vật phẩm, `equipAt`, `offerItems` |
| `js/game/combos.js` | Chiêu kết hợp tộc hệ: `comboTick`, `doCombo`, `applyCombo` |
| `js/game/power.js` | Ước tính lực chiến (thanh so sánh hai đội) |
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

   Bỏ `look` thì tướng mặc đồng phục mặc định của ngành (`UNI`). Muốn có kiểu mũ hoặc phụ kiện mới thì phải vẽ thêm trong `paint()`.
5. **Hiệu ứng riêng (tuỳ chọn):** thêm `VIS.<id> = (f, t) => { ...; return delay }` trong `js/data/skill-vis.js`. Không có thì dùng hiệu ứng mặc định. `delay` (giây) là thời điểm sát thương được áp dụng, để khớp với hình ảnh.
6. **Kiểm tra:** mở DevTools và xem cảnh báo `[units]` (do `validateUnits` phát ra), rồi chạy `node tools/smoke-test.js --rounds 10`.

Những thứ tự cập nhật theo danh sách tướng: pool, shop, bot, cửa hàng skin (3 skin mỗi tướng), mốc thành tích "sở hữu toàn bộ skin" (`U.length*3`), tooltip, bảng luật.

**Cân bằng khi mở rộng:** `POOLN` là số bản của *mỗi* tướng theo giá, và `ODDS[lvl]` là xác suất ra từng mức giá. Thêm tướng cùng giá sẽ làm giảm cơ hội gặp lại đúng một tướng, nên lên 3 sao khó hơn. Nếu thêm nhiều tướng 1–2 vàng, cân nhắc chỉnh `POOLN`. Bot chọn tướng theo giá và ưu tiên ngành sở trường (`BOTS`, `genEnemy`). Mốc tộc hệ (`TR[k].th`) đếm số tướng **khác id** cùng tộc hệ.

### Thêm ngành hoặc vai trò mới

Phải sửa ở nhiều nơi:

- `TR` (mốc, giá trị, mô tả), và hiệu ứng thật trong `applyTraits` (`combat-setup.js`) hoặc `nextRound` (cho kiểu như `kd` cộng vàng)
- `RB` nếu là vai trò mới
- `UNI` (màu đồng phục ngành)
- `COMBO` và `applyCombo`
- `EN.tr`, `EN.combo`
- Tuỳ chọn: `THEMES` / `DECO` (giao diện sân theo ngành), `BOTS[].fav`
- Một file `js/data/units/<mã>.js` mới, cộng thẻ `<script>` trong `index.html` (đặt trước `units/index.js`)

## Hướng tới Three.js

Mục tiêu: làm lại hình ảnh tướng và hiệu ứng bằng Three.js nhưng **giữ nguyên logic**.

- **Ranh giới hiện tại:** logic chiến đấu (`js/game/*`) chỉ ghi trạng thái (`C.f[*].px/py/hp/...`) và đẩy mô tả hiệu ứng vào `C.fx` qua `fx({k:'...', ...})`. Mọi thao tác vẽ nằm trong `js/render/*`. Ngoại lệ cần biết: `render/effects.js` có hàm gọi `sfx`. `skill-vis.js` trộn hiệu ứng hình, `later()` và âm thanh. `frame()` trong `board.js` vừa gọi `update(dt)` vừa vẽ.
- **Hướng làm đề xuất:**
  1. Tách `frame()` thành `tick(dt)` (gọi `update`, `comboTick`, hiệu ứng theo thời gian) và `draw()`, để renderer nào cũng gọi được.
  2. Tạo interface renderer (ví dụ `RENDER.drawBoard()`, `RENDER.drawUnits(C.f | G.board)`, `RENDER.spawnFx(e)`). Bản Canvas 2D hiện tại là implementation đầu tiên. Three.js là implementation thứ hai, bật bằng cờ (`SET.r3d`) để so sánh song song.
  3. Ánh xạ toạ độ: ô `(x, y)` ↔ thế giới 3D `(x - 3, 0, y - 3.5) * scale`. Pixel `px/py` chia cho `CELL`.
  4. Danh sách `k` của hiệu ứng là "hợp đồng" giữa logic và hình ảnh. Port dần từng loại, những loại chưa port thì fallback về 2D: `txt part ring wave beam bolt arc fall stamp icon splat cross dim flash shout bubble bubbles orbit swirl pillar chart cone matrix glitch grid hoops ibeam wall track ruler surg siren ecg xslash slash punch dash charge area ally ret arcText castname`.
  5. Ngoại hình hiện tại do `LOOK` mô tả bằng tham số (mũ, phụ kiện, màu). Dùng lại chính dữ liệu này để ghép model 3D theo bộ phận, đừng làm model riêng cho từng tướng.
- Giữ UI DOM (shop, bảng, modal) như hiện tại. Chỉ thay `#cv` (bàn cờ) và `#lcv` (sảnh).
- Three.js nên nạp bằng `<script type="importmap">` cộng một module riêng, rồi gắn vào `window` để code classic dùng được. Hoặc đây là lúc chuyển dự án sang ES module (xem quy tắc ở trên).

## Quy ước code

- Code gốc được viết rất gọn (tên 1–3 ký tự: `G`, `C`, `P`, `U`, `UD`, `TR`, `f`, `t`, `d`). Đã format bằng Prettier (`--single-quote --print-width 120 --arrow-parens avoid`). Code mới nên dùng tên rõ nghĩa hơn, nhưng **không đổi tên hàng loạt** identifier cũ khi không có test bảo vệ.
- Mọi chuỗi hiển thị cho người chơi phải có cả tiếng Việt và tiếng Anh: dùng `L('tiếng Việt', 'English')`, `HT` cho HTML tĩnh, hoặc trường `{vi, en}` trong dữ liệu.
- Số hiển thị qua `vn()` (dấu phẩy thập phân khi ở tiếng Việt).
- Giữ hỗ trợ `prefers-reduced-motion`, theme sáng/tối (`light-dark()`) và bố cục responsive (laptop, tablet 760–1100px, điện thoại).
- Khi đổi cấu trúc save (`G`, `P`), phải tương thích ngược: xem cách `loadP` merge mặc định và cách `start()` vá `G` cũ.

## Kiểm thử

```bash
node tools/smoke-test.js --rounds 10 [--shot out.png]
node tools/smoke-test.js legacy/co-cong-so-original.html --rounds 3   # bản gốc
```

Script chạy Chrome/Edge headless qua DevTools Protocol. Nó mở sảnh, cửa hàng, thành tích, đổi ngôn ngữ, rồi tự mua tướng, xếp sàn, trang bị đồ và đánh N vòng. Thoát với mã khác 0 nếu có exception hoặc `console.error`/`warn`. Bản gốc bọc toàn bộ code trong một block nên không truy cập được biến global; khi chạy trên bản gốc thì chỉ dùng được phần kiểm tra qua DOM.

Sau mỗi thay đổi về logic hoặc dữ liệu, chạy smoke test. Sau mỗi thay đổi về hình ảnh, chụp `--shot` rồi xem ảnh.
