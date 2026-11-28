# 🎯 TOEIC Mastery - Web Trắc Nghiệm Tương Tác (Reading & Listening)

Ứng dụng web ôn luyện trắc nghiệm TOEIC toàn diện (cả **Reading** và **Listening**) được trích xuất từ tài liệu scan (PDF) với hình ảnh sắc nét, audio chuẩn bản xứ, đầy đủ 4 lựa chọn và giải thích chi tiết từng bẫy nghe.

---

## 🎧 PHẦN 1: LISTENING - PART 1 (TRANH MIÊU TẢ)

- **Số câu**: 6 câu tranh theo chuẩn format TOEIC.
- **Hình ảnh**: Ảnh chụp thực tế từng bức tranh được cắt sắc nét, căn chỉnh chuẩn xác từ đề thi gốc.
- **Audio phát âm**: Giọng đọc tự nhiên của người bản xứ (American English narrator) đọc chuẩn theo nhịp thi thật:
  - *"Number 1. Look at the picture marked number 1 in your test book..."*
  - Đầy đủ 4 phương án (A, B, C, D) có khoảng nghỉ tiêu chuẩn giữa các câu.
- **Trình phát Audio hiện đại**:
  - Nút Phát / Tạm dừng (hoặc bấm phím `Space`).
  - Nút nghe lại từ đầu ↺.
  - Thanh tua thời gian (scrubber) và đồng hồ đếm giây.
  - Tùy chỉnh tốc độ nghe (`0.8x` cho người mới bắt đầu, `1.0x` chuẩn thi, `1.2x` luyện tai phản xạ nhanh).
- **Đáp án & Phân tích bẫy nghe**:
  - Đối chiếu chuẩn 100% theo ghi chú viết tay của bạn:
    - **Câu 1: B** (*taking an item out of a refrigerator*)
    - **Câu 2: A** (*One of the women is tying her shoe*)
    - **Câu 3: C** (*posting some information on a board*)
    - **Câu 4: D** (*spreading cement with a shovel*)
    - **Câu 5: C** (*A drawer of a cabinet has been left open*)
    - **Câu 6: A** (*Cups have been lined up on shelves*)
  - Hiển thị đầy đủ lời thoại (Transcript) và phân tích các bẫy thường gặp trong TOEIC (bẫy *being*, bẫy hành động sai, bẫy thì tiếp diễn *put on vs wear*...).

---

## 📖 PHẦN 2: READING - PART 5 (4 UNITS - 145 CÂU)

1. **Unit 1: Word Forms (Từ loại)**: 45 câu (Trang sách 32 - 37).
2. **Unit 2: Verb Forms & Pronouns (Thì & Đại từ)**: 40 câu (Trang sách 38 - 43).
3. **Unit 3: Prepositions & Conjunctions (Giới từ & Liên từ)**: 30 câu (Trang sách 44 - 47).
4. **Unit 4: Vocabulary (Từ vựng)**: 30 câu (Trang sách 48 - 51).
- Tích hợp tính năng lật trang scan sách gốc song song (Split View) tự động theo từng câu hỏi!

---

## ✨ CÁC CHẾ ĐỘ & TÍNH NĂNG THÔNG MINH

- 🔄 **Nút chuyển đổi kỹ năng**: Dễ dàng chuyển qua lại giữa 📖 **Reading** và 🎧 **Listening** ngay trên thanh điều hướng.
- 💡 **Chế độ Luyện tập (Practice)**: Chọn đáp án biết ngay Đúng/Sai kèm hộp giải thích ngữ pháp và bản dịch nghĩa tiếng Việt chi tiết.
- ⏱️ **Chế độ Thi thử (Exam)**: Có đồng hồ bấm giờ, lưu câu trả lời, bấm "Nộp bài & Chấm điểm" để nhận kết quả phân tích chi tiết.
- 📋 **Bảng danh mục câu hỏi (Grid Navigator)**: Cho phép chuyển nhanh đến câu bất kỳ, đổi màu theo trạng thái (Chưa làm, Đã làm, Đánh dấu xem lại, Làm sai).
- 💾 **Tự động lưu (LocalStorage)**: Tiến độ làm bài và điểm số không bị mất khi tải lại trang hoặc tắt trình duyệt.
- 🌙/☀️ **Giao diện Tối / Sáng (Dark/Light Mode)** và tương thích tốt trên cả điện thoại.
- ⌨️ **Phím tắt nhanh**: Phím `Space` để phát/dừng audio, phím `A`, `B`, `C`, `D` (hoặc `1`, `2`, `3`, `4`) để chọn đáp án, mũi tên `Trái`/`Phải` để chuyển câu, phím `F` để gắn cờ.

---

## 💻 CÁCH CHẠY THỬ TẠI MÁY (LOCAL):

```bash
# 1. Cài đặt các thư viện
pip install -r requirements.txt

# 2. Khởi chạy ứng dụng
python app.py
```

Mở trình duyệt truy cập: **`http://localhost:5000`**

---

## 🚀 HƯỚNG DẪN ĐẨY LÊN RENDER.COM:

```powershell
git add .
git commit -m "Add Listening Part 1 with native audio and photos"
git push origin main
```

Render.com sẽ tự động nhận diện và cập nhật website của bạn trong vòng 1 phút!
