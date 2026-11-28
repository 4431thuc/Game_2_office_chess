# Cờ Công Sở (Office Chess)

Game **cờ nhân phẩm (auto chess)** lấy bối cảnh văn phòng Việt Nam. Bạn điều hành một công ty mới thành lập, tuyển nhân sự từ các CV, xếp họ lên sàn và để họ tự “làm việc” với đối thủ. Đối thủ là 7 doanh nghiệp khác. Công ty cuối cùng còn trụ lại là người thắng.

Game chạy hoàn toàn trên trình duyệt, không cần server, không cần cài đặt. Có tiếng Việt và tiếng Anh.

![thể loại](https://img.shields.io/badge/thể_loại-auto_chess-d7262e) ![công nghệ](https://img.shields.io/badge/HTML5-Canvas_2D-1f4fd1) ![ngôn ngữ](https://img.shields.io/badge/ngôn_ngữ-VI_%2F_EN-ffd84d)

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

### Danh sách tướng hiện tại (38)

| Ngành | 1 vàng | 2 vàng | 3 vàng | 4 vàng | 5 vàng |
|---|---|---|---|---|---|
| Xây Dựng | Thợ Hồ, Phụ Hồ | Thợ Cốt Thép | Kỹ Sư BIM | Kỹ Sư Kết Cấu | Chủ Thầu |
| Y Tế | Y Tá | Dược Sĩ | Bác Sĩ | BS Phẫu Thuật | GĐ Bệnh Viện |
| Ẩm Thực | Phục Vụ, Rửa Bát | Shipper | Đầu Bếp | Bếp Trưởng | — |
| Kinh Doanh | Sale | Marketing | Kế Toán | Trưởng Phòng KD | CEO |
| IT | Intern IT | Tester, Dev Backend | DevOps | Hacker | CTO |
| Giáo Dục | Bảo Mẫu | GV Thể Dục, Gia Sư | GV Chủ Nhiệm | Giáo Sư | — |
| Văn Phòng | Lễ Tân, Bảo Vệ | Nhân Sự HR | Thư Ký | Trợ Lý GĐ | Chủ Tịch HĐQT |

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
  render/             vẽ Canvas 2D: sprite, bàn cờ, hiệu ứng
  ui/                 DOM: bảng, thẻ CV, input, sảnh, modal
  audio/              âm thanh tổng hợp bằng Web Audio, không dùng file
  i18n/               bản dịch tiếng Anh
legacy/               file HTML gốc (một file) để đối chiếu
tools/smoke-test.js   test tự động bằng trình duyệt headless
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
- [ ] Thêm tướng 1 và 2 vàng cho các ngành còn mỏng (Y Tế, Kinh Doanh, Ẩm Thực, Giáo Dục).
- [ ] Làm lại hình ảnh tướng và hiệu ứng bằng **Three.js** (3D), giữ nguyên lớp logic.
