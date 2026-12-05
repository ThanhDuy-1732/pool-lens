# Hồ sơ nộp Pool Lens

Xác minh ngày **05/12/2026**, giờ Việt Nam UTC+7. Track **Analytics, Data & Media** đang mở. Dữ liệu của listing ghi `OPEN`, `isPublished: true` và hạn đóng `2026-12-15T23:59:59.000Z` (tức **06:59:59 ngày 16/12/2026**). Form ghi hạn đến phút là 23:59 UTC ngày 15/12. Build window công bố 1–15/12. Công bố kết quả dự kiến 22/12. [Trang hackathon](https://superteam.fun/earn/hackathon/long-tail) · [Listing và nút Submit Now](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/)

## Xin Analyst API miễn phí

Gửi trước **06:59 ngày 13/12/2026 giờ Việt Nam**, theo mốc listing là 23:59 UTC ngày 12/12. Quyền truy cập đến hết ngày 31/12 theo công bố, gồm REST và WebSocket, không gồm webhook. Listing công bố 500.000 lượt gọi và 500 lượt/phút. [Listing](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/) · [Form Analyst](https://tally.so/r/4arjxO)

1. Đăng nhập hoặc tạo hồ sơ Superteam Earn và sao chép URL hồ sơ. Form cần email nhận key, họ tên, URL hồ sơ Earn và quốc gia đang cư trú. X và GitHub là tùy chọn. Điền Việt Nam nếu đó là nơi đang cư trú.
2. Trong phần dự án, chọn **Analytics, Data & Media**. Ô mô tả tùy chọn có thể dùng phần pitch bên dưới.
3. Tự đọc và chấp thuận hai ô bắt buộc nếu đồng ý. Một ô là điều khoản sử dụng key. Ô còn lại cho phép CoinGecko gửi email về hackathon **và** tin tức, sản phẩm, ưu đãi, với khả năng hủy đăng ký.
4. Chọn **Claim access**. Khi nhận key, lưu trong `.env` đã được gitignore hoặc secret của máy chủ. Dùng `DATA_MODE=analyst`, khởi động app, mở giao diện và xác nhận có pool thật cùng trạng thái Solana RPC. Không dán key vào chat, repo, URL hay video.

Các trang của form có thể đọc được mà không gửi dữ liệu. Form hiện tại ghi quyền miễn phí, không có trường thẻ, khối thanh toán hay bước mua gói. Chính sách thông thường của CoinGecko tính 1 credit cho HTTP 200. Các yêu cầu lỗi vẫn tính vào giới hạn theo phút. Overage trên gói trả phí mặc định tắt và có thể phát sinh phí nếu bật. Giữ tắt và dừng dùng key ưu đãi khi hết quyền truy cập. [Cách tính credit](https://support.coingecko.com/articles/1864417806-how-does-Coingecko-api-count-the-api-usage-credit) · [Cài đặt overage](https://support.coingecko.com/articles/4544084113-how-to-turn-overage-setting-on-or-off) · [Điều khoản API](https://www.coingecko.com/en/api_terms)

Track nhận cá nhân hoặc nhóm toàn cầu, theo điều khoản Superteam Earn và danh sách loại trừ của CoinGecko. Việt Nam không có trong danh sách loại trừ tại thời điểm kiểm tra. Tư cách cá nhân còn tùy thông tin cư trú thật, điều kiện tuổi, chế tài và pháp luật áp dụng theo Điều 3. Ban tổ chức hướng dẫn dùng AI và cung cấp tài liệu cho Codex. Các nguồn kiểm tra không nêu lệnh cấm dùng AI để viết code. README ghi rõ có dùng AI. Mỗi dự án chỉ vào một track, phải được xây trong build window, phải dùng CoinGecko làm nguồn cốt lõi và phải có tích hợp Solana thực chất. [Điều khoản Earn](https://superteam.fun/earn/terms-of-use.pdf#page=3) · [Danh sách loại trừ](https://support.coingecko.com/articles/1193865412-excluded-countries-list) · [Builder Kit chính thức](https://faint-thicket-5vqq.here.now/)

## Nội dung tiếng Anh để điền

**Project name and one-line pitch**

> Pool Lens — A Solana research dashboard that helps newsletter writers find newly indexed DEX pools where trading outpaces liquidity, then inspect the base token’s mint and freeze permissions.

**Optional API registration description**

> We’re building Pool Lens for Solana market writers. It uses CoinGecko’s New Pools by Network endpoint to compare short-window DEX volume with current pool reserves, then cross-references finalized Solana mint accounts for initial permission checks.

**What role does CoinGecko API play in your project?**

> CoinGecko’s New Pools by Network endpoint supplies the entire recent-pool cohort, including reserve values, 1h/6h/24h volume, creation time, DEX labels and base-token references. Pool Lens uses these fields to plot volume against liquidity, rank pools by turnover, and explain why a pool falls below a reader’s liquidity threshold. Source and fetch time are shown beside the data.

**How does your project use Solana?**

> Pool Lens extracts the Solana base mints from the pool cohort and sends one read-only getMultipleAccounts request at finalized commitment. It checks SPL Token and Token-2022 mint accounts for mint and freeze authority and shows the finalized slot and an explorer link. No wallet or signed transaction is needed.

**Optional CoinGecko API feedback**

> Returning the base-token relationship with pool data made it possible to join the snapshot to Solana mint accounts without extra market requests. Coverage for reserves varies. Pool Lens keeps missing reserves in the watchlist and excludes those pools from turnover and from the chart.

## Trước khi bấm Submit Now

Form nộp của track xác nhận **không tốn credit**. Ô **Link to Your Submission** cần một link hữu ích và truy cập công khai, có thể là app, repo hoặc video. [Form của track Analytics](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/)

- Điền link **GitHub công khai** và link **video xem được khi có link** trên YouTube, Loom hoặc X. Dùng MP4 đi kèm và kiểm tra thời lượng tối đa 3 phút. Điền X handle của thành viên, theo câu hỏi bắt buộc của listing.
- Điền link **app hoặc demo** trong phần link dự án và trong README công khai khi đã có URL. Kiểm tra bằng cửa sổ không đăng nhập để xác nhận giám khảo truy cập được. Nếu dùng Analyst, kiểm tra key còn hiệu lực và quyền triển khai trước khi mở công khai. Có thể dùng chế độ công khai để kiểm tra tích hợp hiện tại, với giới hạn khả dụng của endpoint.
- Repo chứa README, `.env.example`, ba ảnh chụp và attribution. Kiểm tra Git không chứa `.env` hoặc key. Người dự thi tự nộp ở [trang track](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/).
