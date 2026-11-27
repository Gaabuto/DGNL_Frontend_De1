# Mục 4.3.4 – Phản biện hook AI

## a) Thao tác gây lỗi

1. Chạy API bằng npm run api:cham và mở trang danh sách sản phẩm.
2. Tìm ban, sau đó nhanh chóng thay từ khoá thành `chuot`.
3. Kết quả tìm chuot được trả về nhanh, nhưng sau khoảng 2,5 giây kết quả cũ của ban xuất hiện lại dù ô tìm kiếm vẫn là chuot.

Kết quả đúng là chỉ hiển thị danh sách khớp với từ khoá mới nhất (`chuot`).

## b) Nguyên nhân

Hook cũ gửi request mới mỗi khi tham số đổi nhưng không huỷ request trước và cũng không kiểm tra response còn thuộc bộ tham số hiện tại hay không. Vì vậy request `ban` trả về muộn hơn request `chuot` và ghi đè danh sách mới bằng dữ liệu cũ.

## c) Cách sửa

Hook `src/hooks/useProductSearch.js` huỷ request trước bằng `AbortController` khi tham số thay đổi và chỉ áp dụng kết quả của request hiện hành. Ô tìm kiếm chờ 400 ms sau lần gõ cuối mới cập nhật từ khoá gửi lên API.
