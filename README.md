# Cờ Công Sở (Office Chess)

Game **cờ nhân phẩm (auto chess)** lấy bối cảnh văn phòng Việt Nam. Bạn điều hành một công ty mới thành lập, tuyển nhân sự từ các CV, xếp họ lên sàn và để họ tự “làm việc” với đối thủ. Đối thủ là 7 doanh nghiệp khác. Công ty cuối cùng còn trụ lại là người thắng.

Game chạy hoàn toàn trên trình duyệt, không cần server, không cần cài đặt. Có tiếng Việt và tiếng Anh.

Sân chơi, nhân vật, đồ vật theo chủ đề map, hiệu ứng chiêu và chiêu kết hợp đều dựng 3D bằng **Three.js**: nhân vật chibi tô kiểu hoạt hình có viền đen, bóng đổ, hiệu ứng phát sáng (bloom), camera tự cận cảnh khi tướng mạnh tung chiêu. Ảnh nhân vật trên thẻ CV, ở sảnh và cửa hàng cũng render từ model 3D. Cần trình duyệt hỗ trợ WebGL.

![thể loại](https://img.shields.io/badge/thể_loại-auto_chess-d7262e) ![công nghệ](https://img.shields.io/badge/Three.js-WebGL-1f4fd1) ![ngôn ngữ](https://img.shields.io/badge/ngôn_ngữ-VI_%2F_EN-ffd84d)

---

## Chạy game

Mở thẳng `index.html` bằng trình duyệt là chơi được.

Nếu muốn chạy qua server tĩnh (khi phát triển sẽ tiện hơn):

```bash
npx serve .          # hoặc
python -m http.server 8000
```

Tiến độ (huy chương, skin, giao diện, thành tích) và ván đang chơi dở được lưu trong `localStorage` của trình duyệt.

---

## Cách chơi

### Vòng lặp một ván

1. **Chuẩn bị:** mua tướng từ 5 thẻ CV, kéo họ từ **ghế chờ** (10 ô) lên **nửa sàn của bạn** (7 × 4 ô).
2. **Vào ca!** Hai đội tự đánh nhau. Mỗi tướng có đòn đánh thường. Khi đầy năng lượng, tướng dùng **kỹ năng riêng**.
3. **Kết thúc vòng:** đội thua mất **Uy tín** (máu người chơi, bắt đầu từ 100). Mỗi vòng bạn nhận vàng: lương cơ bản +5, lãi, thưởng chuỗi thắng/thua, +1 khi thắng.
4. Uy tín về 0 thì công ty phá sản. Hạ hết 7 đối thủ thì bạn trở thành **Tập đoàn số 1**.

| Vòng | Đối thủ |
|---|---|
| 1 – 3 | Quái PvE: *Khách hàng khó tính*, *Đối tác bùng kèo*, *Đoàn thanh tra* |
| 4 trở đi | Một trong 7 doanh nghiệp bot, mỗi bot có ngành sở trường riêng |
| 5, 10, 15 | Được chọn 1 trong 3 **vật phẩm** cho vào túi đồ |

Một trận kéo dài quá lâu thì đến **Deadline**: mọi tướng còn sống mất 50% máu và được +50% sát thương để trận kết thúc nhanh.

### Kinh tế

- **Lọc CV mới** (2 vàng, phím `D`): làm mới 5 thẻ CV.
- **Mở rộng VP** (4 vàng, phím `F`): +4 kinh nghiệm. Lên **Quy mô** cao hơn thì có thêm ghế trên sàn (tối đa 9) và dễ ra tướng đắt hơn.
- **Lãi:** cứ 10 vàng đang giữ thì được +1 vàng mỗi vòng, tối đa +5.
- **Giữ CV:** khoá các thẻ hiện tại sang vòng sau.
- **Cho nghỉ việc** (kéo tướng vào khay CV hoặc phím `E`): bán tướng lấy lại vàng.

### Thăng chức (sao)

Có 3 bản giống nhau thì tự gộp thành 1 bản cấp cao hơn:

| Sao | Chức danh | Chỉ số |
|---|---|---|
| ★ | Nhân viên | × 1 |
| ★★ | Trưởng nhóm | × 1,8 |
| ★★★ | Giám đốc | × 3,24 |

Kỹ năng cũng mạnh lên theo sao.

### Tộc hệ

Mỗi tướng có **1 ngành** (ô vuông) và **1 vai trò** (tam giác). Đưa đủ số tướng *khác nhau* cùng tộc hệ lên sàn để mở mốc Đồng, Bạc rồi Vàng.

| Ngành | Hiệu ứng |
|---|---|
| 🧱 Xây Dựng | Thành viên +giáp |
| 💉 Y Tế | Cả đội hồi % máu tối đa mỗi 2 giây |
| 🍳 Ẩm Thực | Cả đội hút máu |
| 💼 Kinh Doanh | + vàng mỗi vòng |
| 💾 IT | Thành viên + tốc đánh |
| 🎓 Giáo Dục | Cả đội + sát thương |
| 📋 Văn Phòng | Thành viên né đòn |

| Vai trò | Hiệu ứng |
|---|---|
| Bảo Kê | Đỡ đòn, + % máu |
| Cày Cuốc | Đấu sĩ, + % sát thương |
| Remote | Đánh xa, + tốc đánh |
| Đâm Lén | Chí mạng; đầu trận nhảy ra sau lưng địch |
| Hậu Cần | Cả đội nhận khiên đầu trận |
| Sếp | Tướng 5 vàng; cả đội + máu và sát thương |

**Chiêu kết hợp:** khi có từ 2 tướng khác nhau cùng tộc hệ trên sàn, thỉnh thoảng họ phối hợp tung một chiêu đặc biệt, ví dụ *Sập Server*, *Lẩu Thập Cẩm*, *Họp Ban Giám Đốc*.

### Danh sách tướng hiện tại (52)

Tướng in **đậm** là tướng mới thêm (mỗi ngành một tướng 1 vàng và một tướng 2 vàng).

| Ngành | 1 vàng | 2 vàng | 3 vàng | 4 vàng | 5 vàng |
|---|---|---|---|---|---|
| Xây Dựng | Thợ Hồ, Phụ Hồ, **Thợ Sơn** | Thợ Cốt Thép, **Thợ Điện** | Kỹ Sư BIM | Kỹ Sư Kết Cấu | Chủ Thầu |
| Y Tế | Y Tá, **Hộ Lý** | Dược Sĩ, **KTV Xét Nghiệm** | Bác Sĩ | BS Phẫu Thuật | GĐ Bệnh Viện |
| Ẩm Thực | Phục Vụ, Rửa Bát, **Pha Chế** | Shipper, **Bán Bánh Mì** | Đầu Bếp | Bếp Trưởng | — |
| Kinh Doanh | Sale, **Thu Ngân** | Marketing, **Môi Giới BĐS** | Kế Toán | Trưởng Phòng KD | CEO |
| IT | Intern IT, **IT Helpdesk** | Tester, Dev Backend, **Phân Tích Dữ Liệu** | DevOps | Hacker | CTO |
| Giáo Dục | Bảo Mẫu, **Giám Thị** | GV Thể Dục, Gia Sư, **Thủ Thư** | GV Chủ Nhiệm | Giáo Sư | — |
| Văn Phòng | Lễ Tân, Bảo Vệ, **Tạp Vụ** | Nhân Sự HR, **Pháp Chế** | Thư Ký | Trợ Lý GĐ | Chủ Tịch HĐQT |

| Tướng mới | Vai trò | Kỹ năng |
|---|---|---|
| Thợ Sơn | Remote | *Phun Sơn*: sát thương diện rộng quanh mục tiêu |
| Thợ Điện | Đâm Lén | *Chập Điện*: lao tới địch yếu nhất, gây sát thương và choáng |
| Hộ Lý | Bảo Kê | *Đẩy Băng Ca*: khiên, khiêu khích, tự hồi máu |
| KTV Xét Nghiệm | Remote | *Mẫu Thử Sủi Bọt*: sát thương diện rộng và choáng |
| Pha Chế | Hậu Cần | *Trà Sữa Full Topping*: hồi máu toàn đội, tăng tốc đánh |
| Bán Bánh Mì | Cày Cuốc | *Bánh Mì Thập Cẩm*: sát thương và tự hồi máu |
| Thu Ngân | Hậu Cần | *Hoàn Tiền*: hồi máu đồng minh yếu nhất, kiếm 1 vàng |
| Môi Giới BĐS | Đâm Lén | *Chốt Lô Góc*: lao tới địch yếu nhất, sát thương lớn |
| IT Helpdesk | Bảo Kê | *Tắt Đi Bật Lại*: khiên và khiêu khích |
| Phân Tích Dữ Liệu | Hậu Cần | *Dashboard Thời Gian Thực*: khiên toàn đội, tăng sát thương |
| Giám Thị | Đâm Lén | *Bắt Quả Tang*: lao tới địch yếu nhất, sát thương và choáng |
| Thủ Thư | Cày Cuốc | *Ném Từ Điển*: sát thương và choáng |
| Tạp Vụ | Cày Cuốc | *Sàn Mới Lau*: sát thương và choáng địch đứng sát bên |
| Pháp Chế | Remote | *Công Văn Hỏa Tốc*: bắn 3 địch, mỗi địch nhận sát thương |

### Vật phẩm

Có 10 vật phẩm, ví dụ ☕ Cà Phê Sữa Đá (+tốc đánh), 🪑 Ghế Công Thái Học (+máu), 🥖 Bánh Mì Pate (+máu, +khiên), 🎧 Tai Nghe Chống Ồn (vận chiêu nhanh hơn). Kéo vật phẩm từ túi đồ thả lên tướng. Mỗi tướng giữ tối đa 3 món.

### Sảnh và tiến trình dài hạn

- **Huy chương:** +1 cho mỗi nhân sự địch bị hạ, +3 cho mỗi vòng thắng, và thưởng theo hạng cuối ván (#1 được +50).
- **Cửa hàng:** 7 *giao diện sân* theo ngành (sở hữu thì tướng ngành đó +5% máu và công) và 3 *skin* cho mỗi tướng: Tết Sum Vầy, Hè Biển Xanh, Hoàng Kim (tướng mặc skin +10%).
- **Thành tích:** 11 chuỗi thành tích, mỗi chuỗi có nhiều cấp, nhận thêm huy chương.

### Phím tắt

| Phím | Tác dụng |
|---|---|
| `D` | Lọc CV mới |
| `F` | Mở rộng VP |
| `E` | Cho nghỉ tướng đang chọn |
| `Esc` | Bỏ chọn |

---

## Cấu trúc dự án

```
index.html            khung trang + thứ tự nạp script
css/style.css         toàn bộ giao diện (chủ đề "hồ sơ nhân sự")
js/
  core/               hằng số bàn cờ, tiện ích, ngôn ngữ
  data/               dữ liệu thuần: tộc hệ, tướng, luật, meta, hiệu ứng kỹ năng
    units/<ngành>.js  mỗi ngành một file; thêm tướng ở đây
  game/               logic: trạng thái, kinh tế, chiến đấu, combo, vật phẩm
  render/             lớp HUD 2D, texture mặt bàn, bố cục, vòng lặp frame, sảnh
  render3d/           Three.js: sân, đồ vật theo map, nhân vật chibi 3D, ảnh chân dung,
                      hiệu ứng chiêu và chiêu kết hợp, HUD
  ui/                 DOM: bảng, thẻ CV, input, sảnh, modal
  audio/              âm thanh tổng hợp bằng Web Audio, không dùng file
  i18n/               bản dịch tiếng Anh
vendor/three.min.js   Three.js r187 + bloom, đóng gói sẵn (chạy được bằng file://)
legacy/               file HTML gốc (một file) để đối chiếu
tools/smoke-test.js   test tự động bằng trình duyệt headless
tools/three-entry.js  nguồn để đóng gói lại vendor/three.min.js
```

Chi tiết kiến trúc, quy ước và cách mở rộng nằm trong [CLAUDE.md](CLAUDE.md).

### Kiểm thử nhanh

```bash
node tools/smoke-test.js --rounds 10              # tự chơi 10 vòng, báo lỗi JS
node tools/smoke-test.js legacy/co-cong-so-original.html   # chạy trên bản gốc để so sánh
```

Cần Node 22+ và Chrome hoặc Edge.

---

## Lộ trình

- [x] Tách file HTML gốc thành dự án nhiều file, giữ nguyên cơ chế và hình ảnh.
- [x] Dữ liệu tướng khai báo theo từng ngành, có kiểm tra hợp lệ khi nạp.
- [x] Thêm mỗi ngành một tướng 1 vàng và một tướng 2 vàng (14 tướng mới).
- [x] Trong trận không còn bong bóng thoại; thoại chỉ xuất hiện lúc chuẩn bị.
- [x] Sân chơi, nhân vật và hiệu ứng chiêu bằng **Three.js**, giữ nguyên lớp logic.
- [x] Ảnh nhân vật trên thẻ CV, sảnh, cửa hàng, cut-in bằng render 3D.
- [x] Đồ vật 3D theo chủ đề từng map quanh sân.
- [x] Hiệu ứng 3D riêng cho 13 chiêu kết hợp; hoạt ảnh ném/bắn cho tướng đánh xa.
- [x] Bỏ chế độ đồ hoạ 2D trong trận (chỉ còn chân dung 2D ở bảng thống kê).
