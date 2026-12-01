/* Dữ liệu chuẩn Tài liệu Hướng dẫn sử dụng - Văn thư số thành phố Đà Nẵng
 * Người dùng xem và tải file PDF trên /huong-dan.html; Quản trị viên cập nhật và phát hành bản mới qua /quan-tri.html
 */
(function () {
  'use strict';

  window.VTS_MANUAL_DEFAULT = {
    meta: {
      title: 'TÀI LIỆU HƯỚNG DẪN SỬ DỤNG PHẦN MỀM VĂN THƯ SỐ THÀNH PHỐ ĐÀ NẴNG',
      subtitle: 'Tài liệu đào tạo, tập huấn chuẩn hóa soạn thảo, rà soát thể thức văn bản hành chính (NĐ 30/2020/NĐ-CP), văn bản Đảng (HD 05-HD/VPTW) và xử lý hồ sơ PDF cục bộ',
      orgTop: 'SỞ KHOA HỌC VÀ CÔNG NGHỆ THÀNH PHỐ ĐÀ NẴNG',
      orgName: 'TRUNG TÂM ĐỔI MỚI SÁNG TẠO',
      docFooterLeft: 'Tài liệu hướng dẫn sử dụng',
      version: 'Phiên bản 2.0',
      updatedDate: '12/2026',
      legalBasis: 'Nghị định số 30/2020/NĐ-CP & Hướng dẫn số 05-HD/VPTW'
    },
    pages: [
      {
        id: 'page-1-overview',
        sectionCode: 'PHẦN MỞ ĐẦU',
        title: 'GIỚI THIỆU TỔNG QUAN & CẤU TRÚC GIAO DIỆN CHÍNH',
        blocks: [
          {
            type: 'cover',
            badge: 'TÀI LIỆU HƯỚNG DẪN SỬ DỤNG CHÍNH THỨC',
            heading: 'PHẦN MỀM VĂN THƯ SỐ THÀNH PHỐ ĐÀ NẴNG',
            sub: 'Hỗ trợ soạn thảo, kiểm tra thể thức theo Nghị định số 30/2020/NĐ-CP & Hướng dẫn số 05-HD/VPTW, chuẩn hóa hồ sơ, tối ưu và xử lý PDF an toàn tuyệt đối trên thiết bị',
            audience: 'Cán bộ, công chức, viên chức, văn thư và chuyên viên tại các cơ quan, đơn vị thuộc thành phố Đà Nẵng'
          },
          {
            type: 'toc',
            items: [
              { code: 'Trang 1', name: 'Phần mở đầu: Giới thiệu tổng quan & cấu trúc giao diện chính (10 phân hệ)' },
              { code: 'Trang 2', name: 'Phần I: Cài đặt từ Microsoft Store / Windows, cập nhật & Cấu hình đơn vị' },
              { code: 'Trang 3', name: 'Phần II (A): Soạn thảo văn bản hành chính, văn bản Đảng & quy tắc ngày tháng' },
              { code: 'Trang 4', name: 'Phần II (B): Soạn thảo Phiếu trình tự điền & xuất Word/PDF hàng loạt' },
              { code: 'Trang 5', name: 'Phần III: Trợ lý AI soạn thảo bám sát nguồn tài liệu (mô hình NotebookLM)' },
              { code: 'Trang 6', name: 'Phần IV: Rà soát thể thức Studio 3 cột, chấm điểm /100 & sửa lỗi 1 chạm' },
              { code: 'Trang 7', name: 'Phần V: Quản lý Lịch sử, Tối ưu file & Đổi tên hàng loạt xuất .ZIP' },
              { code: 'Trang 8', name: 'Phần VI: Bộ Công cụ xử lý PDF v2.0 (Chèn vị trí, Ảnh→PDF, Nén linh hoạt, AES-256)' },
              { code: 'Trang 9', name: 'Phần VII: Tra cứu Quy chuẩn văn bản, Đánh giá & Các tình huống có thể xảy ra' }
            ]
          },
          {
            type: 'figure',
            figId: 'fig-header',
            caption: 'Hình 1: Giao diện tổng quan với Logo Đà Nẵng, chuyển khối Nghị định số 30/2020/NĐ-CP / Hướng dẫn số 05-HD/VPTW, Tiện ích & App và 10 phân hệ chức năng.',
            legends: [
              { n: 1, label: 'Chuyển Khối văn bản', detail: 'Chọn Khối Chính quyền (Nghị định số 30/2020/NĐ-CP) hoặc Khối Đảng (Hướng dẫn số 05-HD/VPTW).' },
              { n: 2, label: 'Tiện ích & App', detail: 'Mở trang Tải từ Microsoft Store, Cài đặt App Windows, Cập nhật phần mềm, Tài liệu PDF và Chính sách bảo mật.' },
              { n: 3, label: 'Thanh 10 phân hệ căn giữa', detail: 'Chuyển nhanh giữa Soạn thảo, Rà soát, Lịch sử, Cấu hình đơn vị, Tối ưu file, Đổi tên, Công cụ PDF, Quy chuẩn, Đánh giá và Góp ý.' }
            ]
          },
          {
            type: 'callout',
            tone: 'law',
            title: 'NGUYÊN TẮC AN TOÀN THÔNG TIN KHI SỬ DỤNG',
            body: 'Toàn bộ quá trình soạn thảo, rà soát thể thức, đổi tên và xử lý PDF được thực hiện <strong>100% cục bộ trên máy tính/trình duyệt của người dùng</strong>. <mark class="vts-mark">Không nhập thông tin mật, tài liệu tối mật trực tiếp lên môi trường Internet</mark> và luôn đối chiếu lại tệp xuất ra trước khi trình ký ban hành.'
          }
        ]
      },
      {
        id: 'page-2-setup-config',
        sectionCode: 'PHẦN I',
        title: 'CÀI ĐẶT PHẦN MỀM, CẬP NHẬT & CẤU HÌNH ĐƠN VỊ',
        blocks: [
          {
            type: 'h3',
            text: '1. Tải, cài đặt từ Microsoft Store hoặc bộ cài Windows (.ZIP)'
          },
          {
            type: 'steps',
            items: [
              { title: 'Cách 1 – Tải & cài đặt từ Microsoft Store (Khuyến nghị)', desc: 'Tại menu <strong>⚙ Tiện ích & App</strong> trên góc phải header, chọn <strong>🪟 Tải từ Microsoft Store</strong> (hoặc mở ứng dụng Microsoft Store trên Windows 10/11 và tìm <strong>“Văn thư số thành phố Đà Nẵng”</strong>) → bấm <strong>Get / Cài đặt</strong>. Sau khi cài xong, mở trực tiếp từ Start Menu hoặc ghim ra Desktop/Taskbar; ứng dụng tự động cập nhật khi có phiên bản mới.' },
              { title: 'Cách 2 – Tải bộ cài đặt đóng gói (.ZIP) & Cập nhật', desc: 'Nếu máy không truy cập được Store, vào <strong>⚙ Tiện ích & App → 💻 Tải &amp; Cài bản Máy tính</strong> → tải file <code>.ZIP</code>, giải nén và chạy <mark class="vts-mark">Cai_Dat_Van_Thu_So.bat</mark>. Khi cần cập nhật bản <code>.ZIP</code>, chọn <strong>⚙ Tiện ích & App → 🔄 Cập nhật phần mềm</strong> (không mất cấu hình hay lịch sử đã lưu).' }
            ]
          },
          {
            type: 'h3',
            text: '2. Thiết lập Cấu hình đơn vị, Danh bạ phân cấp & Sao lưu AES-256'
          },
          {
            type: 'p',
            html: 'Mở thẻ <strong>Cấu hình đơn vị</strong> để khai báo sẵn tên cơ quan chủ quản, đơn vị ban hành, danh sách phòng chuyên môn và danh bạ lãnh đạo/chuyên viên của đơn vị (phòng, sở, xã, phường...). Khi đã cấu hình một lần, toàn bộ các phân hệ Soạn thảo, Phiếu trình và Rà soát sẽ tự động kế thừa chính xác.'
          },
          {
            type: 'figure',
            figId: 'fig-config',
            caption: 'Hình 2: Giao diện Cấu hình đơn vị, Danh bạ lãnh đạo/phòng chuyên môn và Sao lưu bảo mật.',
            legends: [
              { n: 1, label: 'Thông tin cơ quan, đơn vị', detail: 'Chọn cơ quan chủ quản (hoặc bổ sung đơn vị cấp dưới trực thuộc), đơn vị ban hành, ký hiệu viết tắt và địa danh (Đà Nẵng).' },
              { n: 2, label: 'Danh bạ phân nhóm thu gọn', detail: 'Sắp xếp theo từng nhóm lãnh đạo cơ quan chủ quản, lãnh đạo đơn vị và các phòng chuyên môn thuộc đơn vị; nhấp nhóm khác sẽ tự thu gọn nhóm đang mở.' },
              { n: 3, label: 'Sao lưu & Khôi phục AES-256', detail: 'Xuất toàn bộ cấu hình và danh bạ thành tệp mã hóa mật khẩu để chuyển sang máy tính khác an toàn.' }
            ]
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'LƯU Ý PHÂN QUYỀN CHỨC DANH TRONG DANH BẠ',
            body: 'Hệ thống tự động lọc đúng thẩm quyền ký: tại mục <strong>Cấp trưởng đơn vị</strong> chỉ hiển thị đúng lãnh đạo cấp trưởng; tại mục <strong>Cấp phó đơn vị</strong> chỉ hiển thị các cấp phó để tránh chọn nhầm người ký.'
          }
        ]
      },
      {
        id: 'page-3-drafting',
        sectionCode: 'PHẦN II (A)',
        title: 'SOẠN THẢO VĂN BẢN HÀNH CHÍNH & VĂN BẢN ĐẢNG',
        blocks: [
          {
            type: 'p',
            html: 'Phân hệ <strong>Soạn thảo</strong> cho phép khởi tạo nhanh văn bản đúng thể thức <strong>Nghị định số 30/2020/NĐ-CP</strong> hoặc <strong>Hướng dẫn số 05-HD/VPTW</strong> với khung xem trước A4 theo thời gian thực ở bên phải màn hình.'
          },
          {
            type: 'figure',
            figId: 'fig-editor',
            caption: 'Hình 3: Khu vực nhập liệu bên trái, thanh công cụ xuất bản và bản xem trước A4 chuẩn thể thức bên phải.',
            legends: [
              { n: 1, label: 'Cơ quan ban hành & Phòng soạn', detail: 'Chọn đúng "Chọn cơ quan chủ quản" và "Chọn cơ quan ban hành" của đơn vị (hoặc cấp Thành phố). Với Công văn của đơn vị trực thuộc có danh sách phòng, tại mục "Phòng soạn thảo" có thể chọn nhanh phòng để tự điền ký hiệu; với Nghị quyết mặc định Hội đồng nhân dân.' },
              { n: 2, label: 'Mẫu soạn sẵn & Ngày tháng', detail: 'Chọn loại văn bản hoặc bấm Dùng mẫu (Công văn, Báo cáo, Tờ trình, Kế hoạch, Quyết định, Giấy mời, Phiếu trình...).' },
              { n: 3, label: 'Xuất bản & Rà soát ngay', detail: 'Bấm Xuất Word (.docx) để tải tệp chuẩn phông Times New Roman, In / Lưu PDF hoặc Gửi sang Rà soát.' }
            ]
          },
          {
            type: 'callout',
            tone: 'warn',
            title: 'CHÚ Ý QUY TẮC BẮT BUỘC VỀ NGÀY THÁNG & TÊN CƠ QUAN',
            body: '1) <strong>Định dạng tháng ban hành:</strong> <mark class="vts-mark">Tháng 01 và tháng 02 bắt buộc có số 0 phía trước (01, 02); từ tháng 3 đến tháng 9 KHÔNG có số 0 đứng trước (3, 4, ..., 9)</mark> — áp dụng đồng bộ cho mọi loại văn bản.<br/>2) Tên <strong>UBND THÀNH PHỐ ĐÀ NẴNG</strong> luôn được canh trình bày gọn trên <strong>1 dòng duy nhất</strong> trong khung lựa chọn và tiêu đề.'
          },
          {
            type: 'steps',
            items: [
              { title: 'Bước 1: Chọn Khối và Cơ quan', desc: 'Kiểm tra nút Khối ở góc trên phải, chọn đúng cơ quan chủ quản/ban hành của đơn vị và phòng chuyên môn tham mưu.' },
              { title: 'Bước 2: Chọn Mẫu soạn sẵn & Nhập nội dung', desc: 'Chọn mẫu tương ứng → bấm <strong>Dùng mẫu</strong> để nạp khung mở đầu, căn cứ, trích yếu và nơi nhận chuẩn.' },
              { title: 'Bước 3: Lưu lịch sử & Xuất tệp .docx', desc: 'Bấm <strong>Lưu vào lịch sử</strong> để quản lý theo thư mục, sau đó bấm <strong>Xuất Word (.docx)</strong> hoặc <strong>Gửi sang Rà soát</strong>.' }
            ]
          }
        ]
      },
      {
        id: 'page-4-phieutrinh',
        sectionCode: 'PHẦN II (B)',
        title: 'SOẠN PHIẾU TRÌNH TỰ ĐIỀN & CHUẨN HÓA KHOẢNG CÁCH',
        blocks: [
          {
            type: 'p',
            html: 'Biểu mẫu <strong>Phiếu trình</strong> được thiết kế theo quy trình xử lý văn bản nội bộ của từng cơ quan, đơn vị, giúp chuyên viên lập tờ trình nhanh và chính xác.'
          },
          {
            type: 'figure',
            figId: 'fig-phieutrinh',
            caption: 'Hình 4: Quy tắc tự động điền Người trình và chuẩn khoảng cách dòng Kính gửi trên Phiếu trình.',
            legends: [
              { n: 1, label: 'Chọn Người trình', detail: 'Khi chọn cán bộ trong danh sách, phần mềm tự động điền vào mục Người trình theo đúng mẫu: "Họ và tên - Chuyên viên phòng [Tên phòng đã chọn]".' },
              { n: 2, label: 'Dòng Kính gửi chuẩn 1 Enter', detail: 'Dòng "Kính gửi: Lãnh đạo đơn vị" dùng đúng cỡ chữ nội dung (14pt), khoảng cách trên/dưới bằng đúng 1 lần Enter, không chèn spacing thừa.' },
              { n: 3, label: 'Chức danh ký duyệt', detail: 'Tự động tách đúng danh sách người đứng đầu đơn vị và các cấp phó theo phân cấp.' }
            ]
          },
          {
            type: 'h3',
            text: 'Thao tác xuất tệp trình ký & sửa thể thức nhanh'
          },
          {
            type: 'steps',
            items: [
              { title: 'Kiểm tra danh bạ phòng trước khi chọn Người trình', desc: 'Đảm bảo chuyên viên đã được gán đúng phòng trong mục Cấu hình đơn vị để phần mềm ghép chuẩn chuỗi <em>"- Chuyên viên phòng ..."</em>.' },
              { title: 'Phóng to 100% để kiểm tra bản A4', desc: 'Sử dụng nút <strong>Phóng to 100%</strong> trên thanh thao tác để rà nhanh bố cục trang, lề 20–30mm trước khi xuất Word.' },
              { title: 'Sử dụng Sửa thể thức hàng loạt', desc: 'Nếu có nhiều tệp Word cũ cần chuẩn hóa đồng loạt về phông Times New Roman, lề chuẩn và quy tắc tháng, bấm nút <strong>Sửa thể thức hàng loạt</strong> ngay trên thanh công cụ.' }
            ]
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'MẸO KIỂM TRA NHANH THỂ THỨC PHIẾU TRÌNH',
            body: 'Luôn kiểm tra kỹ 3 vị trí: (1) Họ tên người trình đã kèm đúng tên phòng chưa; (2) Dòng <strong>Kính gửi: Lãnh đạo đơn vị</strong> thẳng hàng và không bị giãn cách quá rộng; (3) Nội dung tóm tắt vấn đề trình ký ngắn gọn, rõ đề xuất.'
          }
        ]
      },
      {
        id: 'page-5-ai-sources',
        sectionCode: 'PHẦN III',
        title: 'TRỢ LÝ AI SOẠN THẢO BÁM SÁT NGUỒN TÀI LIỆU',
        blocks: [
          {
            type: 'p',
            html: 'Chức năng <strong>Trợ lý AI Soạn thảo theo nguồn</strong> vận hành theo mô hình <strong>NotebookLM</strong>: người dùng cung cấp các văn bản, báo cáo hoặc tài liệu tham khảo đầu vào; AI chỉ đọc, tổng hợp và trích xuất nội dung <mark class="vts-mark">bám sát 100% trong các nguồn đã nạp</mark>, không tự bịa thông tin ngoài nguồn.'
          },
          {
            type: 'figure',
            figId: 'fig-ai',
            caption: 'Hình 5: Cửa sổ Trợ lý AI với vùng nạp nguồn tài liệu, bộ lọc ẩn thông tin nhạy cảm và lệnh tạo nội dung.',
            legends: [
              { n: 1, label: 'Nạp nguồn tài liệu', detail: 'Tải lên nhiều tệp .docx, .pdf, .txt hoặc dán nội dung văn bản liên quan làm căn cứ cho AI.' },
              { n: 2, label: 'Khóa "Chỉ đọc từ nguồn"', detail: 'Kích hoạt chế độ chỉ tổng hợp và đối chiếu đúng dữ liệu trong các nguồn đã cung cấp.' },
              { n: 3, label: 'Che dữ liệu nhạy cảm (PII)', detail: 'Tự động phát hiện và ẩn số CCCD, SĐT, Email, số tài khoản, mã số thuế trước khi gửi xử lý qua Internet.' },
              { n: 4, label: 'Chèn vào Soạn thảo', detail: 'Đưa kết quả AI đã biên tập trực tiếp vào phần nội dung hoặc căn cứ của văn bản đang soạn.' }
            ]
          },
          {
            type: 'callout',
            tone: 'law',
            title: 'BẢO MẬT KHI SỬ DỤNG AI QUA INTERNET HOẶC OFFLINE',
            body: '1) Khi dùng trên Internet: luôn bật tùy chọn <strong>Tự động ẩn thông tin nhạy cảm (PII)</strong> để mã hóa/che toàn bộ số định danh, số điện thoại, tài khoản trước khi gọi mô hình.<br/>2) Khi dùng nội bộ hoàn toàn ngoại tuyến: có thể kết nối máy chủ <strong>Ollama Local</strong> chạy ngay trên máy trạm cơ quan để không gửi bất kỳ ký tự nào ra ngoài.'
          },
          {
            type: 'steps',
            items: [
              { title: 'Nạp nguồn chuẩn', desc: 'Tải lên các văn bản gốc (kế hoạch năm, báo cáo quý, quy chế, công văn đến) vào danh sách nguồn.' },
              { title: 'Nhập yêu cầu cụ thể', desc: 'Ví dụ: <em>"Tổng hợp 3 nhóm kết quả nổi bật và đề xuất kiến nghị từ 2 báo cáo nguồn theo văn phong hành chính"</em>.' },
              { title: 'Kiểm chứng & Chèn văn bản', desc: 'Đọc lại nội dung trả về, đối chiếu trích dẫn nguồn rồi bấm <strong>Chèn vào bản soạn</strong>.' }
            ]
          }
        ]
      },
      {
        id: 'page-6-review',
        sectionCode: 'PHẦN IV',
        title: 'RÀ SOÁT THỂ THỨC STUDIO 3 CỘT & CHẤM ĐIỂM CHUẨN',
        blocks: [
          {
            type: 'p',
            html: 'Phân hệ <strong>Rà soát</strong> sử dụng giao diện <strong>Studio 3 cột</strong> giúp đối chiếu văn bản với bộ quy tắc Nghị định số 30/2020/NĐ-CP và Hướng dẫn số 05-HD/VPTW, chấm điểm thang <mark class="vts-mark">100 ĐIỂM CHUẨN</mark> và hỗ trợ sửa lỗi định dạng hàng loạt.'
          },
          {
            type: 'figure',
            figId: 'fig-review',
            caption: 'Hình 6: Giao diện Rà soát Studio 3 cột gồm Cấu trúc văn bản, Bản xem trước A4 và Danh sách vấn đề phát hiện.',
            legends: [
              { n: 1, label: 'Nạp văn bản cần rà soát', detail: 'Bấm "Lấy từ bản soạn" để kiểm tra ngay văn bản vừa soạn, hoặc bấm "Mở văn bản gốc (.docx/.txt)" để tải tệp từ máy tính.' },
              { n: 2, label: 'Đồng hồ 100 Điểm chuẩn', detail: 'Thể hiện mức độ đạt chuẩn thể thức (90–100: Đủ điều kiện ban hành; dưới 90: Cần rà soát các lỗi đánh dấu đỏ).' },
              { n: 3, label: 'Cấu trúc & Vấn đề 3 cột', detail: 'Cột trái liệt kê các thành phần thể thức; cột giữa hiển thị trang A4; cột phải lọc Lỗi cần sửa / Cần kiểm tra / Đã xử lý.' },
              { n: 4, label: 'Sửa thông minh & Xuất sạch', detail: 'Sửa nhanh từng lỗi hoặc Chuẩn hóa thể thức hàng loạt, giữ nguyên bảng biểu và xuất tệp .docx trình ký.' }
            ]
          },
          {
            type: 'steps',
            items: [
              { title: 'Kiểm tra đồng bộ từ Soạn thảo sang Rà soát', desc: 'Văn bản soạn chuẩn tại tab Soạn thảo khi chuyển sang Rà soát sẽ nhận diện đầy đủ Quốc hiệu, Cơ quan, Số ký hiệu, Ngày tháng, Tên loại và Người ký.' },
              { title: 'Xử lý từng vấn đề ở cột phải', desc: 'Nhấp vào từng mục lỗi ở cột <strong>Vấn đề được phát hiện</strong> để xem căn cứ điều khoản pháp lý (Nghị định số 30/2020/NĐ-CP hoặc Hướng dẫn số 05-HD/VPTW) và bấm nút áp dụng sửa nhanh.' },
              { title: 'Đạt ngưỡng 100 điểm & Xuất báo cáo', desc: 'Khi mọi lỗi đỏ đã chuyển sang <strong>Đã xử lý</strong>, bấm xuất tệp Word sạch hoặc in phiếu kết quả rà soát đính kèm hồ sơ trình ký.' }
            ]
          },
          {
            type: 'callout',
            tone: 'warn',
            title: 'LƯU Ý ĐỐI CHIẾU SỐ KÝ HIỆU & NGÀY THÁNG KHI RÀ SOÁT',
            body: 'Nếu số văn bản để trống (văn bản dự thảo chưa cấp số), hệ thống sẽ nhắc ở mức <em>"Cần kiểm tra"</em> để văn thư nhớ cấp số khi ban hành. Phải kiểm tra kỹ phần <strong>Chức vụ, Họ tên người ký</strong> và <strong>Nơi nhận</strong> trước khi ký số.'
          }
        ]
      },
      {
        id: 'page-7-history-batch',
        sectionCode: 'PHẦN V',
        title: 'QUẢN LÝ LỊCH SỬ, TỐI ƯU FILE & ĐỔI TÊN HÀNG LOẠT',
        blocks: [
          {
            type: 'h3',
            text: '1. Quản lý Lịch sử văn bản theo Thư mục & Trạng thái'
          },
          {
            type: 'p',
            html: 'Mọi bản thảo khi bấm <strong>Lưu vào lịch sử</strong> được tổ chức thành cây thư mục (theo phòng, năm hoặc chuyên đề) và gắn thẻ trạng thái: <strong>Nháp</strong> → <strong>Đang trình</strong> → <strong>Đã rà soát</strong> → <strong>Đã ban hành</strong>. Có thể tìm kiếm nhanh theo số ký hiệu, trích yếu hoặc khôi phục lại để soạn tiếp.'
          },
          {
            type: 'h3',
            text: '2. Tối ưu file & Đổi tên hàng loạt chuẩn hóa lưu trữ (.ZIP)'
          },
          {
            type: 'figure',
            figId: 'fig-batch',
            caption: 'Hình 7: Phân hệ Tối ưu file (kiểm tra chính tả/làm sạch định dạng) và Đổi tên hàng loạt xuất tệp .ZIP.',
            legends: [
              { n: 1, label: 'Tối ưu file tài liệu', detail: 'Tải lên tệp .docx hoặc PDF để chuẩn hóa khoảng trắng, sửa lỗi dính chữ tiếng Việt, kiểm tra chính tả và tối ưu cấu trúc tệp.' },
              { n: 2, label: 'Thiết lập quy tắc đặt tên', detail: 'Chọn mẫu quy ước như [STT]_[NgayBanHanh]_[SoKyHieu]_[TrichYeuKhongDau] giúp đồng bộ hồ sơ điện tử toàn đơn vị.' },
              { n: 3, label: 'Xem trước & Tải bộ .ZIP', detail: 'Kiểm tra bảng đối chiếu "Tên cũ → Tên mới" trước khi bấm Tải xuống toàn bộ tệp đã đổi tên đóng gói trong 1 file .ZIP.' }
            ]
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'QUY TẮC ĐẶT TÊN HỒ SƠ ĐIỆN TỬ KHUYẾN NGHỊ',
            body: 'Nên đặt tên tệp không dấu tiếng Việt, dùng dấu gạch dưới <code>_</code> hoặc gạch ngang <code>-</code> thay cho khoảng trắng (Ví dụ: <mark class="vts-mark">01_2026-12-01_CV-125-DONVI_BaoCaoKetQua.pdf</mark>) để tránh lỗi đường dẫn khi nộp lên hệ thống quản lý văn bản và lưu trữ số.'
          }
        ]
      },
      {
        id: 'page-8-pdf-tools',
        sectionCode: 'PHẦN VI',
        title: 'BỘ CÔNG CỤ XỬ LÝ PDF V2.0 AN TOÀN TRÊN THIẾT BỊ',
        blocks: [
          {
            type: 'p',
            html: 'Phân hệ <strong>Công cụ PDF</strong> xử lý trực tiếp trên trình duyệt/máy tính người dùng (không tải tệp lên máy chủ), giữ nguyên tệp gốc và tạo tệp kết quả mới đầy đủ 9 nhóm chức năng nghiệp vụ.'
          },
          {
            type: 'figure',
            figId: 'fig-pdf',
            caption: 'Hình 8: Bàn xử lý PDF v2.0 với thanh công cụ Đầu vào, Tối ưu tài liệu, Đặt mật khẩu, Gắn nhận diện và Đầu ra.',
            legends: [
              { n: 1, label: 'Nhóm Đầu vào & Chuyển đổi', detail: 'Thêm File (nối cuối), Chèn File theo vị trí (trước/sau trang chỉ định, đầu/cuối tài liệu) và Ảnh → PDF (ghép nhiều ảnh JPG/PNG thành 1 file PDF).' },
              { n: 2, label: 'Nén PDF 4 mức & OCR', detail: 'Hỗ trợ 4 mức nén: Nhẹ, Trung bình, Mạnh và Siêu nén. Khi muốn nén xuống dung lượng thấp hơn nữa, chọn mức Mạnh hoặc Siêu nén để tự động giảm sâu cấu trúc, ảnh và độ phân giải. Tích hợp OCR nhận dạng chữ tiếng Việt từ bản scan.' },
              { n: 3, label: 'Đặt mật khẩu & Gắn nhận diện', detail: 'Mã hóa mật khẩu mở file AES-256. Cho phép cấu hình đầy đủ: Logo cơ quan/đơn vị, Nội dung đầu trang, Footer, Logo chìm, Tiêu đề tài liệu, Dấu trạng thái và tự động đánh số Trang x/y.' },
              { n: 4, label: 'Đầu ra: Trích xuất & Tách PDF', detail: 'Chọn từng trang hoặc giữ Shift chọn dải trang trên lưới để Xoay, Xóa trang trắng, Trích xuất dải trang hoặc Tách thành nhiều tệp.' }
            ]
          },
          {
            type: 'callout',
            tone: 'warn',
            title: 'LƯU Ý KHI NÉN PDF & GẮN NHẬN DIỆN TÀI LIỆU',
            body: '• <strong>Chế độ Nén PDF theo nhu cầu:</strong> Mức <em>Nhẹ / Trung bình</em> giữ nguyên nét chữ vector, phù hợp văn bản trình ký. Khi người dùng cần <mark class="vts-mark">nén giảm dung lượng xuống thấp hơn nữa</mark> (kể cả tệp văn bản dung lượng nhỏ), hãy chọn mức <strong>Mạnh</strong> hoặc <strong>Siêu nén</strong> để hệ thống tự động tinh giản cấu trúc, chuyển thang xám và điều chỉnh độ phân giải xuống mức nhẹ nhất có thể.<br/>• <strong>Gắn nhận diện (Watermark):</strong> Mục <code>Trang x/y</code> đã được cấu hình sẵn tự động; người dùng chỉ cần điền thêm Tiêu đề, Đầu trang, Footer, chọn Logo đơn vị và Dấu trạng thái (Dự thảo / Lưu hành nội bộ / Bản chính thức).'
          }
        ]
      },
      {
        id: 'page-9-law-faq',
        sectionCode: 'PHẦN VII',
        title: 'QUY CHUẨN VĂN BẢN, ĐÁNH GIÁ & CÁC TÌNH HUỐNG CÓ THỂ XẢY RA',
        blocks: [
          {
            type: 'h3',
            text: '1. Phân hệ Quy chuẩn văn bản & Đánh giá chất lượng'
          },
          {
            type: 'p',
            html: 'Mở thẻ <strong>Quy chuẩn văn bản</strong> để tra cứu nhanh bảng thông số trình bày chuẩn theo <mark class="vts-mark">Nghị định số 30/2020/NĐ-CP</mark> và <mark class="vts-mark">Hướng dẫn số 05-HD/VPTW</mark> (khổ giấy A4, lề trên/dưới 20–25mm, lề trái 30–35mm, lề phải 15–20mm, cỡ chữ từng thành phần thể thức). Sau khi thao tác, sử dụng thẻ <strong>Đánh giá</strong> để gửi nhận xét và thẻ <strong>Góp ý</strong> ngay kế bên để mở biểu mẫu hoặc quét mã QR gửi góp ý.'
          },
          {
            type: 'figure',
            figId: 'fig-law',
            caption: 'Hình 9: Thẻ tra cứu Quy chuẩn Nghị định số 30/2020/NĐ-CP & Hướng dẫn số 05-HD/VPTW và vị trí nút Cập nhật phần mềm.',
            legends: [
              { n: 1, label: 'Thẻ căn cứ pháp lý đầy đủ', detail: 'Hiển thị rõ ràng Nghị định số 30/2020/NĐ-CP và Hướng dẫn số 05-HD/VPTW, tách bạch từng bộ quy chuẩn để không nhầm lẫn.' },
              { n: 2, label: 'Bảng đối chiếu thông số A4', detail: 'Tra cứu nhanh phông chữ, cỡ chữ (12–14pt), kiểu chữ đứng/nghiêng/đậm và gạch chân cho từng loại văn bản.' },
              { n: 3, label: 'Cập nhật & Tài liệu PDF', detail: 'Trong menu Tiện ích & App luôn có sẵn nút mở Tài liệu hướng dẫn sử dụng để cán bộ tải về in hoặc xem lại.' }
            ]
          },
          {
            type: 'h3',
            text: '2. Bảng xử lý nhanh các tình huống có thể xảy ra'
          },
          {
            type: 'table',
            headers: ['Tình huống gặp phải', 'Nguyên nhân', 'Cách xử lý nhanh'],
            rows: [
              ['Không mở hoặc không tải được từ Microsoft Store', 'Máy tính bị chặn mạng Store nội bộ hoặc chưa đăng nhập Store', 'Cài đặt qua gói đóng gói .ZIP trong Tiện ích & App → Tải & Cài bản Máy tính → chạy file .bat; nếu có cảnh báo Windows, bấm "More info" → "Run anyway".'],
              ['Nén PDF chưa giảm dung lượng như mong muốn', 'Đang chọn mức Nhẹ hoặc Trung bình (giữ nguyên vector/chữ gốc)', 'Chuyển sang mức "Mạnh" hoặc "Siêu nén" trong hộp thoại Nén PDF để phần mềm tự động hạ thang xám và ép giảm dung lượng sâu hơn.'],
              ['Tải về tệp .docx mở lên thấy sai lề hoặc phông', 'Mở bằng trình xem nhanh không hỗ trợ chuẩn Word', 'Mở bằng Microsoft Word / LibreOffice Writer; bật chế độ Editing để hiển thị đúng phông Times New Roman.'],
              ['Tháng 1, 2 bị thiếu số 0 hoặc tháng 3–9 có số 0', 'Dữ liệu cũ nhập tay trước khi cập nhật', 'Chọn lại ngày từ lịch hoặc bấm "Áp dụng định dạng" / "Chuẩn hóa thể thức" để phần mềm sửa tự động.'],
              ['Cần cập nhật bản hướng dẫn mới', 'Quản trị viên phát hành phiên bản tài liệu mới', 'Khi có bản mới, nút "🔄 Cập nhật bản hướng dẫn" sẽ xuất hiện trên thanh công cụ trang Tài liệu hướng dẫn — bấm vào để cập nhật và tải file PDF mới.']
            ]
          }
        ]
      }
    ]
  };
})();
