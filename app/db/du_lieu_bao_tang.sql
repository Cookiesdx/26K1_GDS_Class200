--
-- PostgreSQL database dump
--


-- Dumped from database version 18.7 (Debian 18.7-1.pgdg13+5)
-- Dumped by pg_dump version 18.7 (Debian 18.7-1.pgdg13+5)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: bao_tang; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA bao_tang;


--
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


--
-- Name: unaccent; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;


--
-- Name: EXTENSION unaccent; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION unaccent IS 'text search dictionary that removes accents';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: exhibits; Type: TABLE; Schema: bao_tang; Owner: -
--

CREATE TABLE bao_tang.exhibits (
    id integer NOT NULL,
    museum_id bigint NOT NULL,
    item_no smallint NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    image_url text,
    source_url text
);


--
-- Name: exhibits_id_seq; Type: SEQUENCE; Schema: bao_tang; Owner: -
--

CREATE SEQUENCE bao_tang.exhibits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exhibits_id_seq; Type: SEQUENCE OWNED BY; Schema: bao_tang; Owner: -
--

ALTER SEQUENCE bao_tang.exhibits_id_seq OWNED BY bao_tang.exhibits.id;


--
-- Name: museums; Type: TABLE; Schema: bao_tang; Owner: -
--

CREATE TABLE bao_tang.museums (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    website character varying(255),
    note text,
    lat numeric,
    long numeric,
    bus_route text,
    address text,
    geom public.geometry(Point,4326),
    type text,
    opening_hours text,
    services text,
    ticket_prices text
);


--
-- Name: users; Type: TABLE; Schema: bao_tang; Owner: -
--

CREATE TABLE bao_tang.users (
    id bigint NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    nickname character varying(100) NOT NULL,
    role text DEFAULT 'user'::text NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: bao_tang; Owner: -
--

ALTER TABLE bao_tang.users ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME bao_tang.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: v_museums; Type: VIEW; Schema: bao_tang; Owner: -
--

CREATE VIEW bao_tang.v_museums AS
 SELECT id,
    name,
    type,
    address,
    website,
    note,
    bus_route,
    opening_hours,
    ticket_prices,
    services,
    geom,
    COALESCE((NULLIF("substring"(note, 'hiện vật với id ([0-9]+)'::text), ''::text))::bigint, id) AS exhibit_museum_id
   FROM bao_tang.museums m;


--
-- Name: exhibits id; Type: DEFAULT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.exhibits ALTER COLUMN id SET DEFAULT nextval('bao_tang.exhibits_id_seq'::regclass);


--
-- Data for Name: exhibits; Type: TABLE DATA; Schema: bao_tang; Owner: -
--

COPY bao_tang.exhibits (id, museum_id, item_no, name, description, image_url, source_url) FROM stdin;
1	1	1	Trống đồng Ngọc Lũ	Bảo vật quốc gia đợt 1 (2012). Trống văn hóa Đông Sơn, khoảng 2.000–2.500 năm tuổi; mặt rộng 79,3 cm, cao 63 cm; phát hiện năm 1893 khi đắp đê ở Như Trác (Lý Nhân, Hà Nam).	https://baotanglichsu.vn/DataFiles/asset/upload/bao-vat-quoc-gia/1.jpg	https://baotanglichsu.vn/vi/Articles/1001/28538/bao-vat-quoc-gia-viet-nam-trong-djong-ngoc-lu.html
2	1	2	Trống đồng Hoàng Hạ	Bảo vật quốc gia. Trống văn hóa Đông Sơn, khoảng 2.000–2.500 năm tuổi, phát hiện ở Phú Xuyên (Hà Nội); mặt rộng 78,5 cm, cao 61,5 cm, có mặt trời 16 tia cùng cảnh sinh hoạt, chiến trận.	https://baotanglichsu.vn/DataFiles/2023/02/News/Ti%E1%BA%BFng%20Vi%E1%BB%87t/20.2.2023/Bao%20vat%20quoc%20gia%20Trong%20Hoang%20Ha/Trong%20Hoang%20Ha%201.jpg	https://baotanglichsu.vn/vi/Articles/1001/73731/bao-vat-quoc-gia-trong-hoang-ha.html
3	1	3	Thạp đồng Đào Thịnh	Bảo vật quốc gia. Thạp đồng văn hóa Đông Sơn phát hiện ở Đào Thịnh (Trấn Yên, Yên Bái), cao 90 cm; nắp có mặt trời 12 tia và bốn cặp nam nữ, thân có băng hoa văn chiến thuyền.	https://baotanglichsu.vn/DataFiles/2023/03/News/Ti%E1%BA%BFng%20Vi%E1%BB%87t/27.3.2023/Bao%20vat%20quoc%20gia%20-%20Thap%20Dao%20Thinh/Thap%20dong%20Dao%20Thinh%201.jpg	https://baotanglichsu.vn/vi/Articles/1001/73800/bao-vat-quoc-gia-thap-djao-thinh.html
4	1	4	Tượng "Chân dung Chủ tịch Hồ Chí Minh" (1946)	Bảo vật quốc gia đợt 11. Tác phẩm của nữ điêu khắc gia đầu tiên của Việt Nam Nguyễn Thị Kim, sáng tác tháng 5/1946, đoạt giải Triển lãm "Mỹ thuật Tháng Tám" năm 1946.	https://baotanglichsu.vn/DataFiles/2023/02/News/Ti%E1%BA%BFng%20Vi%E1%BB%87t/2.2.2023/Bao%20vat%20quoc%20gia%20Tuong%20chan%20dung%20CTHCM/1.jpg	https://baotanglichsu.vn/vi/Articles/1001/73683/tuong-chan-dung-chu-tich-ho-chi-minh-nam-1946-bao-vat-quoc-gia-tai-bao-tang-lich-su-quoc-gia.html
5	1	5	Chiếc lược đồi mồi "Kỷ niệm Đảo Côn Lôn 1917"	Chiếc lược đồi mồi khắc dòng chữ "KY-NIEM ĐAO CON-LON 1917 NGUYEN-THI-THANH", gắn với hành trình hơn bốn thập niên qua các dấu mốc cách mạng Việt Nam.	https://baotanglichsu.vn/DataFiles/2026/09/News/Tieng%20Viet/16.9.2026/Chiec%20luoc%20doi%20moi%20va%20hanh%20trinh%20cua%20mot%20ky%20vat%20dac%20biet/1.JPG	https://baotanglichsu.vn/vi/Articles/1002/76732/chiec-luoc-djoi-moi-va-hanh-trinh-cua-mot-ky-vat-djac-biet.html
6	2	1	Kỷ vật của Liệt sĩ Nguyễn Đăng Nhân	Kỷ vật do gia đình liệt sĩ Nguyễn Đăng Nhân (Công an xã Ea Ktur, Cư Kuin, Đắk Lắk) trao tặng Bảo tàng CAND ngày 19/3/2024.	https://baotangcongan.com.vn/wp-content/uploads/2025/03/3-2-e1742952377575.jpg	https://baotangcongan.com.vn/hien-vat/tam-guong-hy-sinh-vi-an-ninh-to-quoc-cua-nguoi-doan-vien-thanh-nien-cong-san-ho-chi-minh-nguoi-chien-si-cong-an-nhan-dan/
7	2	2	Tài liệu, hiện vật CAND trong chiến dịch Điện Biên Phủ	Nhóm tài liệu, hiện vật ghi nhận đóng góp của lực lượng Công an nhân dân trong chiến dịch Điện Biên Phủ năm 1954.	https://baotangcongan.com.vn/wp-content/uploads/2025/03/12.jpg	https://baotangcongan.com.vn/hien-vat/cong-an-nhan-dan-vang-mai-ban-hung-ca-dien-bien-lich-su/
8	2	3	Sách "Cách làm việc của một cấp ủy" – Trần Quốc Hoàn	Cuốn sách của đồng chí Trần Quốc Hoàn (1916–1986), viết khi làm Bí thư Đặc Khu ủy Hà Nội, được phát hành rộng rãi làm tài liệu học tập.	https://baotangcongan.com.vn/wp-content/uploads/2025/04/Picture1-e1744013447986.jpg	https://baotangcongan.com.vn/hien-vat/cuon-sach-cach-lam-viec-cua-mot-cap-uy-cua-dong-chi-bo-truong-tran-quoc-hoan/
11	3	1	Thẻ nhà báo của bà Dương Thị Duyên tại Hội nghị Paris	Thẻ nhà báo của bà Dương Thị Duyên – nữ nhà báo duy nhất trong phái đoàn Chính phủ Việt Nam Dân chủ Cộng hòa tại Hội nghị Paris.	https://baotangphunu.org.vn/wp-content/uploads/2023/06/thẻ-1.png	https://baotangphunu.org.vn/the-nha-bao-cua-nu-nha-bao-duy-nhat-trong-chinh-phu-viet-nam-dan-chu-cong-hoa-tai-hoi-nghi-paris/
12	3	2	"Chim sắt" của Đội biệt động 159	Kỷ vật gắn với sự hy sinh thầm lặng của những người lính biệt động thuộc Đội biệt động 159 trong kháng chiến chống Mỹ.	https://baotangphunu.org.vn/wp-content/uploads/2023/08/z4582548851071_b83dfbd2b11232dc01c93956ed5c7a38-e1692585438406.jpg	https://baotangphunu.org.vn/chim-sat-cua-doi-biet-dong-159/
13	3	3	"Đèn chai" của sư thầy Đàm Duyên	Đèn tự làm từ chai thủy tinh 0,65 lít của sư thầy Đàm Duyên (chùa Nam Ngạn, Thanh Hóa), buộc vào đầu đòn gánh để soi đường khi đi dân công gánh gạo phục vụ chiến dịch Điện Biên Phủ.	https://baotangphunu.org.vn/wp-content/uploads/2020/01/object-1237-e1585736375366.jpg	https://baotangphunu.org.vn/den-chai-cua-nu-su-thay-tham-gia-dan-cong-phuc-vu-chien-dich-dien-bien-phu/
14	3	4	Kỷ vật trong tù của bà Trịnh Thu Nga	Hiện vật thêu của bà Trịnh Thu Nga, nữ tù chính trị được giải phóng năm 1975.	https://baotangphunu.org.vn/wp-content/uploads/2024/04/hien-vat-theu.jpg	https://baotangphunu.org.vn/ky-vat-trong-tu/
15	3	5	Chiếc cặp ba lá của liệt sĩ Lê Thị Ngọc Tiến	Kỷ vật của nữ liệt sĩ Lê Thị Ngọc Tiến (sinh 1952, Chợ Gạo, Tiền Giang), chiến sĩ quân y hy sinh khi vừa tròn 20 tuổi.	https://baotangphunu.org.vn/wp-content/uploads/2020/01/ltnt-1.jpg	https://baotangphunu.org.vn/ky-niem-ngay-thuong-binh-liet-si-chiec-cap-ba-la-cua-nu-liet-si-le-thi-ngoc-tien/
16	4	1	Máy đánh chữ – chuyên án Số 7 Ôn Như Hầu	Chiếc máy đánh chữ được lưu giữ hàng chục năm, gắn với chuyên án Số 7 Ôn Như Hầu (1946) của Công an Hà Nội.	https://dbnd.1cdn.vn/2026/06/26/3f853e64_ea36_435f_9955_1229ae22a10e.webp	https://daibieunhandan.vn/khi-hien-vat-lich-su-ke-lai-mot-chien-cong-giua-thoi-khac-ngan-can-treo-soi-toc-10421688.html
17	4	2	Truyền đơn – chuyên án Số 7 Ôn Như Hầu	Truyền đơn cũ dùng để tuyên truyền chống chính quyền, thu giữ trong chuyên án Số 7 Ôn Như Hầu.	https://dbnd.1cdn.vn/2026/06/26/3f853e64_ea36_435f_9955_1229ae22a10e.webp	https://daibieunhandan.vn/khi-hien-vat-lich-su-ke-lai-mot-chien-cong-giua-thoi-khac-ngan-can-treo-soi-toc-10421688.html
20	4	5	Phòng trải nghiệm "Làm thẻ căn cước công dân năm 1945"	Không gian trải nghiệm cho khách làm thẻ căn cước theo mẫu năm 1945 (không gian trưng bày, không phải hiện vật đơn lẻ).	https://dbnd.1cdn.vn/2025/10/24/gen-h-z7150025368831_25c6b840b9731652bc73a80a56ba0c69.jpg	https://daibieunhandan.vn/bao-tang-cong-an-ha-noi-so-hoa-lich-su-trai-nghiem-3d-tour-thuc-te-ao-tai-hien-80-nam-chien-dau-10392759.html
26	7	1	Mô hình Xóm Chòi	Mô hình Xóm Chòi – căn cứ văn nghệ kháng chiến những năm 1949–1954.	https://baotangvanhoc.vn/wp-content/uploads/2026/10/z7991210563973_c4a4a4dee4c48a2e49d145fff6eb97b3-scaled.jpg	https://baotangvanhoc.vn/hien-vat-hinh-anh/hien-vat-len-tieng/mo-hinh-xom-choi-can-cu-van-nghe-khang-chien-nhung-nam-1949-1954/
27	7	2	Bản thảo viết tay "Chuyện nhà Chử" – Tô Hoài	Bản thảo viết tay tác phẩm "Chuyện nhà Chử" của nhà văn Tô Hoài.	https://baotangvanhoc.vn/wp-content/uploads/2026/10/z7991207322254_af54ea4a05f6e85c44164a41f8c19dd9.jpg	https://baotangvanhoc.vn/hien-vat-hinh-anh/hien-vat-len-tieng/ban-thao-viet-tay-chuyen-nha-chu-cua-nha-van-to-hoai/
28	7	3	"Sổ tay văn học" – Chu Lai	Cuốn "Sổ tay văn học" của nhà văn Chu Lai.	https://baotangvanhoc.vn/wp-content/uploads/2026/10/1787624821015_2927812148776861088_2927812148776861088_817cecb36cc969833061a3e4bfaf021b-e1790846792318.jpg	https://baotangvanhoc.vn/hien-vat-hinh-anh/hien-vat-len-tieng/cuon-so-tay-van-hoc-cua-nha-van-chu-lai/
29	7	4	Bản thảo viết tay "Chim én bay" – Nguyễn Trí Huân	Bản thảo viết tay tiểu thuyết "Chim én bay" của nhà văn Nguyễn Trí Huân.	https://baotangvanhoc.vn/wp-content/uploads/2026/10/IMG_2828-scaled-e1790846406707.jpg	https://baotangvanhoc.vn/hien-vat-hinh-anh/hien-vat-len-tieng/ban-thao-viet-tay-tieu-thuyet-chim-en-bay-cua-nha-van-nguyen-tri-huan/
30	7	5	Bản thảo đánh máy "Đường giáp mặt trận" – Nguyễn Khắc Phê	Bản thảo đánh máy tiểu thuyết "Đường giáp mặt trận" của nhà văn Nguyễn Khắc Phê.	https://baotangvanhoc.vn/wp-content/uploads/2026/10/1789618830302_2927812148776861088_2927812148776861088_22e05cf8d6dd9dc6bd2bb5d81168d727.jpg	https://baotangvanhoc.vn/hien-vat-hinh-anh/hien-vat-len-tieng/ban-thao-danh-may-tieu-thuyet-duong-giap-mat-tran-cua-nha-van-nguyen-khac-phe/
31	8	1	Xe lội nước V003	Xe lội nước dùng đưa bộ binh, cơ giới vượt sông trong kháng chiến chống Mỹ; trưng bày ở khu ngoài trời (~600 m²).	https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/476152Mir/anh-mo-ta.png	https://mytour.vn/vi/blog/bai-viet/bao-tang-cong-binh-net-dac-sac-ve-lich-su-ha-noi.html
32	8	2	Cano	Cano công binh dùng trong vượt sông, bảo đảm giao thông; trưng bày ở khu ngoài trời.	https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/476152Mir/anh-mo-ta.png	https://mytour.vn/vi/blog/bai-viet/bao-tang-cong-binh-net-dac-sac-ve-lich-su-ha-noi.html
33	8	3	Máy ủi	Máy ủi công binh dùng mở đường, san lấp hố bom; trưng bày ở khu ngoài trời.	https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/476152Mir/anh-mo-ta.png	https://mytour.vn/vi/blog/bai-viet/bao-tang-cong-binh-net-dac-sac-ve-lich-su-ha-noi.html
34	8	4	Máy dò mìn	Các loại máy dò mìn từ cơ bản đến hiện đại, trưng bày ở tầng 1.	https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/476152Vik/anh-mo-ta.png	https://mytour.vn/vi/blog/bai-viet/bao-tang-cong-binh-net-dac-sac-ve-lich-su-ha-noi.html
35	8	5	Bom, mìn các cỡ	Các loại bom, mìn, vật nổ dùng trong các cuộc chiến tranh ở Việt Nam, có quả nặng tới 500 kg; trưng bày ở tầng 1.	https://img.tripi.vn/cdn-cgi/image/width=700,height=700/https://gcs.tripi.vn/public-tripi/tripi-feed/img/476152Vik/anh-mo-ta.png	https://mytour.vn/vi/blog/bai-viet/bao-tang-cong-binh-net-dac-sac-ve-lich-su-ha-noi.html
42	10	2	Áo dài của người Dao Đỏ	Sưu tầm năm 1995 tại Na Hang, Tuyên Quang. Áo phụ nữ dài đến mắt cá chân, xẻ ngực, bằng vải bông nhuộm chàm, trang trí thêu và ghép vải.	https://www.vme.org.vn/content/uploads/cms/2025/11/18/ao-nguoi-dao-do.png	https://www.vme.org.vn/vi/p/ao-dai-cua-nguoi-dao-do-98341.html
21	6	1	Những sườn đồi ở Deli Ibrahim (Algiers)	Tranh sơn dầu năm 1908 của vua Hàm Nghi (1871–1944), vẽ phong cảnh đồi quê gần nơi ông sống lưu đày ở Alger, cảnh hoàng hôn ngược sáng theo lối chấm màu chịu ảnh hưởng hội họa Pháp cuối thế kỷ 19. Tranh từng triển lãm tại Paris năm 1926, ký tên "Tử Xuân"; hậu duệ vua Hàm Nghi hiến tặng Bảo tàng Mỹ thuật Việt Nam ngày 12/11/2024.	https://media.baovanhoa.vn/zoom/1000/uploaded/nguyenthithutrang/2024_11_12/7_ywht.jpg	https://baovanhoa.vn/nghe-thuat/co-hoi-chiem-nguong-tac-pham-cua-vua-ham-nghi-tai-bao-tang-my-thuat-viet-nam-111396.html
40	9	5	Chiếc kẻng làm từ vỏ bom	Chiếc kẻng làm từ vỏ bom Mỹ, trưng bày trong chuyên đề "Khoảng lặng" của Ban Quản lý Di tích Nhà tù Hỏa Lò, gợi lại đời sống thời chiến cùng mô hình hầm trú ẩn, hố cá nhân.	https://media.baovanhoa.vn/zoom/600_400/Portals/0/EasyGalleryImages/1/58088/IMG_20221.jpg	https://baovanhoa.vn/nghe-thuat/trung-bay-chuyen-de-khoang-lang-25849.html
43	10	3	Trống Paranưng của người Chăm	Trống một mặt, hình trụ, cao khoảng 15 cm, làm bằng gỗ; cùng kèn Saranai và trống Ghi-năng là bộ nhạc cụ chính trong nghi lễ của người Chăm.	https://www.vme.org.vn/content/uploads/cms/2024/12/02/trong-paranung-2.jpg	https://www.vme.org.vn/vi/p/trong-paranung-cua-nguoi-cham-26069.html
44	10	4	Sách lá buông của người Khơ-me	Tài liệu cổ khắc chữ trên lá cây buông (dài ~60 cm, rộng 5 cm), lưu giữ chủ yếu ở chùa Phật giáo Nam Tông.	https://www.vme.org.vn/content/uploads/cms/2024/09/25/sach-la-buong1.png	https://www.vme.org.vn/vi/p/sach-la-buong-cua-nguoi-kho-me-40437.html
45	10	5	Gùi có nắp của người Ê-đê	Gùi sơ-tiêng đan hai lớp bằng nan lồ ô, nắp hình nón, dùng đựng của cải, tư trang trong gia đình khá giả.	https://www.vme.org.vn/content/uploads/cms/2024/09/25/gui-co-nap.png	https://www.vme.org.vn/vi/p/gui-co-nap-cua-nguoi-e-de-44358.html
48	11	3	Xe tăng lội nước PT-76	Xe tăng lội nước hạng nhẹ do Liên Xô sản xuất, Việt Nam nhận từ năm 1962; trưng bày ở khu ngoài trời.	https://cdn.xanhsm.com/2024/12/2b3c20db-bao-tang-tang-thiet-giap-9.jpg	https://www.greensm.com/vn-vi/news/bao-tang-luc-luong-tang-tiet-giap/
49	11	4	Xe tăng T-54	Xe tăng chủ lực T-54 trưng bày ở khu ngoài trời, gắn với các trận đánh trong Chiến dịch Hồ Chí Minh.	https://cdn.xanhsm.com/2024/12/2b3c20db-bao-tang-tang-thiet-giap-9.jpg	https://www.greensm.com/vn-vi/news/bao-tang-luc-luong-tang-tiet-giap/
50	11	5	Mũ, quần áo, quân hiệu bộ đội Tăng Thiết giáp	Kỷ vật cá nhân của bộ đội Tăng Thiết giáp trưng bày trong các phòng theo giai đoạn 1959 đến nay.	https://cdn.xanhsm.com/2024/12/7d40ea5e-bao-tang-tang-thiet-giap-4.jpg	https://www.greensm.com/vn-vi/news/bao-tang-luc-luong-tang-tiet-giap/
51	12	1	Đôi tượng nghê đồng	Bảo vật quốc gia đợt 13 (Quyết định 1712/QĐ-TTg ngày 31/12/2024).	https://baotanghanoi.com.vn/wp-content/uploads/2025/01/nghedong.jpg	https://baotanghanoi.com.vn/gioi-thieu-bao-vat-quoc-giadoi-tuong-nghe-dong/
52	12	2	Lẫy nỏ đồng mộ cổ Ninh Sơn	Lẫy nỏ bằng đồng tìm thấy ở mộ cổ Ninh Sơn (Chúc Sơn, Chương Mỹ) khi làm đường.	https://baotanghanoi.com.vn/wp-content/uploads/2026/10/anh.jpg	https://baotanghanoi.com.vn/lay-no-dong-tai-mo-co-ninh-son/
53	12	3	Tranh "Canh nông chi đồ"	Bức tranh về trồng lúa nước và đời sống cư dân nông nghiệp trong sưu tập của Bảo tàng Hà Nội.	https://baotanghanoi.com.vn/wp-content/uploads/2026/08/anh-1-1.jpg	https://baotanghanoi.com.vn/trong-lua-nuoc-va-doi-song-cu-dan-nong-nghiep-qua-nghien-cuu-buc-tranh-canh-nong-chi-do-tai-bao-tang-ha-noi/
54	12	4	Chiếc khăn kỷ vật	Kỷ vật gia đình mang ký ức và tình cảm được nâng niu qua năm tháng.	https://baotanghanoi.com.vn/wp-content/uploads/2026/10/anh-dai-dien.jpg	https://baotanghanoi.com.vn/chiec-khan-ky-vat-hanh-trinh-va-ki-uc/
56	14	1	Đồng tiền VNDCCH in chân dung Chủ tịch Hồ Chí Minh	Những đồng tiền kim loại đầu tiên của nước Việt Nam Dân chủ Cộng hòa, phát hành từ 01/12/1945.	https://baotanghochiminh.vn/pic/Customer/3_639255810916492443_HasThumb.png	https://baotanghochiminh.vn/hien-vat-ke-chuyen-dong-tien-nuoc-viet-nam-dan-chu-cong-hoa-in-hinh-chan-dung-chu-tich-ho-chi-minh.htm
57	14	2	Bức ảnh "Mẹ con ngày gặp mặt"	Ảnh của nghệ sĩ Lâm Hồng Long (TTXVN) chụp ngày 6/5/1975 tại cảng Rạch Dừa.	https://baotanghochiminh.vn/pic/Customer/me-con-ng_639204872483241608_HasThumb.png	https://baotanghochiminh.vn/hien-vat-ke-chuyen-buc-anh-me-con-ngay-gap-mat.htm
58	14	3	Tặng phẩm "Tập thơ Trọng Tuyển"	Tặng phẩm do Đoàn đại biểu Mặt trận Dân tộc Giải phóng miền Nam Việt Nam mang ra kính tặng Bác Hồ năm 1962.	https://baotanghochiminh.vn/pic/Customer/tap-tho-t_639197911348662117_HasThumb.png	https://baotanghochiminh.vn/hien-vat-ke-chuyen-tang-pham-tap-tho-trong-tuyen-kinh-tang-bac-ho.htm
59	14	4	Báo "Lính kách mệnh" số 2 (02/1927)	Báo in trên giấy sáp, khổ nhỏ, đóng thành tập; số 2 xuất bản tháng 02/1927.	https://baotanghochiminh.vn/pic/Customer/Bao-linh-_639197902796442533_HasThumb.png	https://baotanghochiminh.vn/hien-vat-ke-chuyen-bao-linh-kach-menh-so-2-thang-02-1927.htm
60	14	5	Bộ đồ ăn của Chủ tịch Hồ Chí Minh	Bộ đồ ăn và thực đơn hằng ngày của Bác, giới thiệu trong triển lãm "Những tấm gương bình dị mà cao quý" 2026.	https://baotanghochiminh.vn/pic/Customer/Untitled_639189459048023713_HasThumb.png	https://baotanghochiminh.vn/hien-vat-ke-chuyen-bo-do-an-cua-chu-tich-ho-chi-minh.htm
46	11	1	Xe tăng 390	Xe tăng T-59 số hiệu 390 (Trung Quốc sản xuất theo mẫu T-54A, viện trợ cho Việt Nam năm 1969). Trưa 30/4/1975, xe 390 húc đổ cổng chính Dinh Độc Lập, yểm trợ đồng chí Bùi Quang Thận cắm cờ trên nóc Dinh. Được công nhận Bảo vật quốc gia năm 2012.	https://cdn.viettimes.vn/images/pZMzu19LymejPIzGaSDDcwql_owrEDK_1klbAGl1UiDr0ADrhb6AaFpRzPHH2MsE/4b_IPPM.jpg.avif	https://viettimes.vn/hai-chiec-xe-tang-dau-tien-tien-vao-dinh-doc-lap-gio-ra-sao-post26321.html
71	17	1	Bàn làm việc của nhà thơ Tố Hữu	Chiếc bàn làm việc nhà thơ dùng lúc sinh thời.	https://media.baovanhoa.vn/zoom/1000/uploaded/hahonggam/2025_09_30/z70650806918831486edb4047668e3b2824c828feeecdd_oncx.jpg	https://baovanhoa.vn/nghe-thuat/bao-tang-to-huu-noi-ke-chuyen-lich-su-bang-tho-171360.html
74	17	4	Bàn tròn uống trà, làm thơ	Bàn tròn trong không gian tái hiện ngôi nhà 76 Phan Đình Phùng, nơi gia đình nhà thơ sống từ 1960 đến 2002.	https://media.baovanhoa.vn/zoom/1000/uploaded/hahonggam/2025_09_30/z70650805826421faf6cb9d2c702a68a7957af6f3c0908_rnfb.jpg	https://baovanhoa.vn/nghe-thuat/bao-tang-to-huu-noi-ke-chuyen-lich-su-bang-tho-171360.html
75	17	5	Bản thảo dịch thơ cuối cùng	Bản thảo viết tay công trình dịch thơ cuối cùng của Tố Hữu.	https://media.baovanhoa.vn/zoom/1000/uploaded/hahonggam/2025_09_30/img-3166_rkur.jpg	https://baovanhoa.vn/nghe-thuat/bao-tang-to-huu-noi-ke-chuyen-lich-su-bang-tho-171360.html
9	2	4	Bản in thẻ căn cước (1950–1952)	Các bản in thẻ căn cước giả của địch, được làm trong giai đoạn 1950–1952 để phục vụ cán bộ, chiến sĩ công an nội thành Hà Nội hoạt động trong vùng tạm chiếm.	https://static-images.vnncdn.net/files/publish/2023/8/18/w-dfa5141c213ff361aa2e-1-490.jpg	https://vietnamnet.vn/ben-trong-bao-tang-cong-an-nhan-dan-2179032.html
10	2	5	Súng phòng lựu, máy phát điện thời kháng chiến chống Pháp	Kỷ vật của lực lượng Công an nhân dân thời kháng chiến chống Pháp, gồm súng phòng lựu và máy phát điện được sử dụng trong chiến đấu, công tác.	https://static-images.vnncdn.net/files/publish/2023/8/18/w-bcf6f06ec44d16134f5c-1-491.jpg	https://vietnamnet.vn/ben-trong-bao-tang-cong-an-nhan-dan-2179032.html
18	4	3	Khu trưng bày chiến công của lực lượng An ninh nhân dân	Không gian trưng bày tư liệu, hiện vật về các chiến công của lực lượng An ninh nhân dân Công an Thủ đô, tiêu biểu là chuyên án Số 7 Ôn Như Hầu (1946).	https://dbnd.1cdn.vn/2026/07/03/dsc05212.jpeg	https://daibieunhandan.vn/bien-bao-tang-thanh-san-khau-lich-su-mat-lenh-dem-cham-den-trai-tim-nguoi-xem-10422536.html
19	4	4	Bức tường tri ân các anh hùng liệt sĩ	Bức tường ghi danh, tri ân các cán bộ, chiến sĩ Công an Hà Nội đã hy sinh vì sự bình yên của Thủ đô; nơi khách tham quan dâng hương, tưởng niệm.	https://dbnd.1cdn.vn/2026/07/03/dsc05059.jpeg	https://daibieunhandan.vn/bien-bao-tang-thanh-san-khau-lich-su-mat-lenh-dem-cham-den-trai-tim-nguoi-xem-10422536.html
22	6	2	Tượng Phật Bà Quan Âm chùa Hội Hạ	Bảo vật quốc gia (2013). Tượng gỗ phủ sơn, phong cách nghệ thuật thế kỷ 16, cao 315 cm, nặng khoảng 3 tấn, ghép từ nhiều mảnh gỗ; một trong những pho tượng Quan Âm bằng gỗ lớn và đẹp nhất Việt Nam, gốc từ chùa Hội Hạ (Vĩnh Phúc).	https://cdn.baophapluat.vn/w1280/uploaded/nguyenductung/2023_02_12/anh-2-3226.jpg	https://baophapluat.vn/9-bao-vat-quoc-gia-o-bao-tang-my-thuat-viet-nam-post466584.html
23	6	3	Em Thúy – Trần Văn Cẩn	Bảo vật quốc gia (2013). Tranh sơn dầu năm 1943 của họa sĩ Trần Văn Cẩn, kích thước 60,5 × 45,5 cm; bức chân dung nổi bật của hội họa hiện đại Việt Nam với bố cục giản dị.	https://cdn.baophapluat.vn/w1280/uploaded/nguyenductung/2023_02_12/anh-5-6009.jpg	https://baophapluat.vn/9-bao-vat-quoc-gia-o-bao-tang-my-thuat-viet-nam-post466584.html
24	6	4	Bình phong – Nguyễn Gia Trí	Bảo vật quốc gia (2017). Bộ bình phong sơn mài 8 tấm vẽ hai mặt, sáng tác năm 1939, đánh dấu giai đoạn đầu sự nghiệp sơn mài của họa sĩ Nguyễn Gia Trí.	https://cdn.baophapluat.vn/w1280/uploaded/nguyenductung/2023_02_12/anh-4-7285.jpg	https://baophapluat.vn/9-bao-vat-quoc-gia-o-bao-tang-my-thuat-viet-nam-post466584.html
25	6	5	Kết nạp Đảng ở Điện Biên Phủ – Nguyễn Sáng	Bảo vật quốc gia (Quyết định 2599/QĐ-TTg ngày 30/12/2013). Tranh sơn mài năm 1963 của danh họa Nguyễn Sáng, hiện lưu giữ tại Bảo tàng Mỹ thuật Việt Nam.	https://nhandan.vn/special/danh-hoa-nguyen-sang-va-bao-vat-quoc-gia-ket-nap-dang-o-dien-bien-phu/assets/La43pR2ixc/ketnapdang-800x505.jpg	https://nhandan.vn/special/danh-hoa-nguyen-sang-va-bao-vat-quoc-gia-ket-nap-dang-o-dien-bien-phu/index.html
36	9	1	Máy chém	Máy chém thực dân Pháp dùng để hành hình tù nhân chính trị: gồm bàn hành hình, khung và lưỡi dao rơi; tù nhân bị đặt nằm sấp, đầu đưa vào lỗ tròn. Minh chứng cho tội ác của chế độ nhà tù thực dân.	https://static.vinwonders.com/production/nha-tu-hoa-lo-4.jpg	https://vinwonders.com/vi/wonderpedia/news/nha-tu-hoa-lo-ha-noi/
37	9	2	Ngục tối (Cachot)	Buồng giam tối, chật hẹp dùng để trừng phạt tù nhân vi phạm nội quy; tù bị cùm chân ban đêm, phải ăn uống, vệ sinh tại chỗ. Đồng chí Trường Chinh từng bị giam ở đây năm 1932.	https://cdn.xanhsm.com/2024/11/eef9c0f7-nha-tu-hoa-lo-8.jpg	https://www.greensm.com/vn-vi/news/nha-tu-hoa-lo
38	9	3	Quần áo và dụng cụ ăn uống của tù nhân	Quần áo vải thô trắng in chữ "MC" (Maison Centrale) và dụng cụ ăn uống của tù nhân: thức ăn đựng trong máng gỗ, chậu tôn "lập là"; tù nhân tự làm đũa từ cành bàng hoặc gáo dừa.	https://static.vinwonders.com/production/nha-tu-hoa-lo-6.jpg	https://vinwonders.com/vi/wonderpedia/news/nha-tu-hoa-lo-ha-noi/
39	9	4	Phòng giam tập thể	Phòng giam chật hẹp, tối và ẩm thấp, chỉ có bệ nằm và thùng vệ sinh, nơi giam giữ nhiều chiến sĩ cách mạng thời Pháp thuộc.	https://cdn.xanhsm.com/2024/11/87501f8a-nha-tu-hoa-lo-7.jpg	https://www.greensm.com/vn-vi/news/nha-tu-hoa-lo
41	10	1	Nhà rông của người Ba Na	Ngôi nhà rông của người Ba Na (Tây Nguyên) được dựng lại trong khu trưng bày ngoài trời của bảo tàng; nhà sinh hoạt cộng đồng mái cao vút, nơi hội họp và tổ chức lễ hội của buôn làng.	https://daknong.1cdn.vn/2025/11/07/lh3.googleusercontent.com-proxy-_ofr0kggooyb-bp5xtvc4ydckqtoypdfhsgwegusrvoixhmbpvrjphg3fbxquxw45evw1b5dttmiw54_kg3qlr4-cfkpx0hunrhhbvccbzvd58w.jpg	https://baolamdong.vn/bao-tang-dan-toc-hoc-chuyen-du-hanh-van-hoa-giua-long-ha-noi-400534.html
47	11	2	Xe tăng T-34 số hiệu 114	Xe tăng T-34 số hiệu 114 thuộc Trung đoàn xe tăng 202, đơn vị tăng đầu tiên của QĐND Việt Nam. Ngày 13/7/1960, xe do trung sĩ Đào Văn Bàn lái đã để lại vết xích xe tăng đầu tiên trên đất Việt Nam.	https://images2.thanhnien.vn/528068263637045248/2026/8/15/tnw-k14-17868086698652115254354.jpg	https://thanhnien.vn/xe-tang-t-34-cu-nguoi-moi-ta-185260815230828046.htm
65	15	5	Bộ sưu tập tiêu bản côn trùng	Hơn 15.000 mẫu côn trùng thuộc 10 bộ, 40 họ, 700 loài, bảo quản khô và ngâm; nổi bật là các loài cánh cứng quý hiếm trong Sách Đỏ và bướm phượng Hê-len, bướm phượng Pa-ri, bướm Kalina.	https://vnfm.vn/pic/Customer/1577_1750_HasThumb.jpg	https://vnfm.vn/phong-trung-bay-mau-tieu-ban-con-trung.html
66	16	1	Tiêu bản cá mặt trăng đuôi nhọn	Tiêu bản cá mặt trăng đuôi nhọn, một trong những mẫu vật sinh vật biển cỡ lớn thu hút khách tham quan.	https://cdn.tienphong.vn/images/gUtVM8hm3DVAAYoSYQPpNRNgivxt72ZMR13BXW6lIOVwzLVXS3vY0LZwSF2A6_ab/13_XNQL.jpg.avif	https://tienphong.vn/ben-trong-bao-tang-thien-nhien-dau-tien-tai-viet-nam-post853818.tpo
68	16	3	Mẫu vật Chim Thủy tổ	Mẫu hóa thạch chim Thủy tổ (Archaeopteryx), loài chim cổ nhất được biết đến, niên đại khoảng 154–135 triệu năm, hóa thạch gốc tìm thấy ở Đức.	https://cdn.tienphong.vn/images/gUtVM8hm3DVAAYoSYQPpNRNgivxt72ZMR13BXW6lIOWz2y3lo2NuIP_d622jTcZD/5_BOIB.jpg.avif	https://tienphong.vn/ben-trong-bao-tang-thien-nhien-dau-tien-tai-viet-nam-post853818.tpo
69	16	4	Mẫu vật Gấu Đông Dương	Mẫu vật gấu Đông Dương trong khu trưng bày động vật có xương sống, được trẻ em đặc biệt yêu thích.	https://cdn.tienphong.vn/images/gUtVM8hm3DVAAYoSYQPpNRNgivxt72ZMR13BXW6lIOX4GdCH9wn1nu_miV9XZDtM/9_NYQY.jpg.avif	https://tienphong.vn/ben-trong-bao-tang-thien-nhien-dau-tien-tai-viet-nam-post853818.tpo
70	16	5	Mẫu vật Hổ Đông Dương	Bộ xương hổ Đông Dương, có nguồn gốc từ Vườn thú Hà Nội.	https://cdn.tienphong.vn/images/gUtVM8hm3DVAAYoSYQPpNRNgivxt72ZMR13BXW6lIOXvsFvRBxMpr36OrNkB_TAo/10_RSVT.jpg.avif	https://tienphong.vn/ben-trong-bao-tang-thien-nhien-dau-tien-tai-viet-nam-post853818.tpo
72	17	2	Tủ sách	Tủ sách của nhà thơ Tố Hữu, trưng bày cùng bộ trang phục giản dị ông dùng lúc sinh thời.	https://media.baovanhoa.vn/zoom/1000/uploaded/hahonggam/2025_09_30/z70650806362241c8c4417e75bc2dc31bbd906b0f198ba_javf.jpg	https://baovanhoa.vn/nghe-thuat/bao-tang-to-huu-noi-ke-chuyen-lich-su-bang-tho-171360.html
73	17	3	Bộ trang phục giản dị	Bộ trang phục giản dị nhà thơ Tố Hữu dùng lúc sinh thời, trưng bày cạnh tủ sách của ông.	https://media.baovanhoa.vn/zoom/1000/uploaded/hahonggam/2025_09_30/z70650806362241c8c4417e75bc2dc31bbd906b0f198ba_javf.jpg	https://baovanhoa.vn/nghe-thuat/bao-tang-to-huu-noi-ke-chuyen-lich-su-bang-tho-171360.html
76	18	1	Bản đồ Quyết tâm Chiến dịch Hồ Chí Minh	Bảo vật quốc gia. Bản đồ được vẽ từ 15 đến 21/4/1975 tại Sở chỉ huy Chiến dịch ở Tà Thiết, Lộc Ninh; kế hoạch chiến dịch được hoàn chỉnh ngày 22/4/1975 với chữ ký của đồng chí Văn Tiến Dũng và Phạm Hùng.	https://image.voh.com.vn/voh/image/2025/01/31/4-bao-vat-bao-tang-lich-su-quan-su-viet-nam-6-15185027-edit-110918.jpg?w=768&q=85	https://voh.com.vn/doi-song/cac-bao-vat-quoc-gia-tai-bao-tang-lich-su-quan-su-viet-nam-578164.html
77	18	2	Máy bay MiG-21 số hiệu 5121	Bảo vật quốc gia. Máy bay tiêm kích MiG-21 do Liên Xô sản xuất, tham gia chiến dịch "Hà Nội – Điện Biên Phủ trên không"; đêm 27/12/1972 phi công Phạm Tuân lái chiếc máy bay này bắn rơi một B-52 của Mỹ.	https://image.voh.com.vn/voh/image/2025/01/31/4-bao-vat-bao-tang-lich-su-quan-su-viet-nam-2-15155869-edit-110758.jpg?w=768&q=85	https://voh.com.vn/doi-song/cac-bao-vat-quoc-gia-tai-bao-tang-lich-su-quan-su-viet-nam-578164.html
78	18	3	Máy bay MiG-21 số hiệu 4324	Bảo vật quốc gia. MiG-21 do Liên Xô sản xuất năm 1965, phục vụ Trung đoàn 921 từ 1/1967 đến 5/1969; trên thân có 14 ngôi sao đỏ, ghi nhận 9 phi công đã lái nó bắn rơi 14 máy bay Mỹ.	https://image.voh.com.vn/voh/image/2025/01/31/4-bao-vat-bao-tang-lich-su-quan-su-viet-nam-15125587-edit-110708.jpg?w=768&q=85	https://voh.com.vn/doi-song/cac-bao-vat-quoc-gia-tai-bao-tang-lich-su-quan-su-viet-nam-578164.html
79	18	4	Xe tăng T-54B số hiệu 843	Bảo vật quốc gia. Ngày 30/4/1975, xe T-54B số hiệu 843 dẫn đầu đội hình tiến vào Sài Gòn, bắn cháy 3 xe địch và khoảng 11 giờ húc vào cổng phụ Dinh Độc Lập; đại đội trưởng Bùi Quang Thận sau đó cắm cờ trên nóc Dinh.	https://image.voh.com.vn/voh/image/2025/01/31/4-bao-vat-bao-tang-lich-su-quan-su-viet-nam-3-15142014-edit-110841.jpg?w=768&q=85	https://voh.com.vn/doi-song/cac-bao-vat-quoc-gia-tai-bao-tang-lich-su-quan-su-viet-nam-578164.html
80	18	5	Lựu pháo 105 mm bắn mở màn Chiến dịch Điện Biên Phủ	Lựu pháo 105 mm (số hiệu 14683) do Mỹ viện trợ cho Pháp, bị ta thu năm 1952 trong Chiến dịch Tây Bắc; ngày 13/3/1954 bắn những loạt đạn đầu tiên vào cứ điểm Him Lam, mở màn Chiến dịch Điện Biên Phủ.	https://cdn-i.vtcnews.vn/resize/th/upload/2024/04/26/phao-105-12245662.jpg	https://vtcnews.vn/nhung-khau-phao-giup-chien-si-dien-bien-lam-nen-chien-thang-chan-dong-dia-cau-ar867645.html
55	12	5	Đầu tàu hơi nước 141-179	Đầu máy hơi nước "Tự Lực" 141-179 do Nhà máy xe lửa Gia Lâm chế tạo khoảng năm 1965–1966 theo thiết kế dòng 141 Mikado. Dài ~19 m, nặng ~100 tấn; từng kéo đoàn tàu Thống Nhất Bắc – Nam sau 1975, là một trong 3 đầu máy Tự Lực còn lại ở Việt Nam.	https://media.baovanhoa.vn/zoom/700_500/Portals/0/EasyGalleryImages/1/70250/z4862634335237_7f762dcefcc696a507984156f630df4b.jpg	https://baovanhoa.vn/cong-nghiep-van-hoa/trung-bay-dau-may-xe-lua-hoi-nuoc-tai-le-hoi-thiet-ke-sang-tao-ha-noi-2023-76052.html
61	15	1	Bộ xương tê giác một sừng	Bộ xương tê giác một sừng (tê giác Java), được bảo tàng giới thiệu là bộ xương hoàn chỉnh nhất ở Việt Nam. Loài này đã tuyệt chủng ở Việt Nam sau khi cá thể cuối cùng ở Vườn quốc gia Cát Tiên bị giết năm 2010.	https://vnfm.vn/pic/Customer/jj_8976_HasThumb.jpg	https://www.vnfm.vn/phong-trung-bay-tieu-ban-dong-vat.html
62	15	2	Bộ xương voi Yok Đôn	Hai bộ xương voi châu Á được bảo tàng thu thập và chế tác năm 2011 từ Vườn quốc gia Yok Đôn (Đắk Lắk).	https://vnfm.vn/pic/Customer/DSC_17766_3707_HasThumb.jpg	https://www.vnfm.vn/phong-trung-bay-tieu-ban-dong-vat.html
63	15	3	Tiêu bản các loài chim	Khu trưng bày tiêu bản các loài chim rừng Việt Nam, trong đó có nhiều loài quý hiếm có tên trong Sách Đỏ.	https://vnfm.vn/pic/Customer/DSC_15655_5777_HasThumb.jpg	https://www.vnfm.vn/phong-trung-bay-tieu-ban-dong-vat.html
64	15	4	Tiêu bản bò sát và lưỡng cư	Khu trưng bày tiêu bản các loài bò sát (rắn, rùa, kỳ đà…) và lưỡng cư của rừng Việt Nam.	https://vnfm.vn/pic/Customer/images/DSC_1553.jpg	https://www.vnfm.vn/phong-trung-bay-tieu-ban-dong-vat.html
67	16	2	Hóa thạch khủng long	Mô hình khủng long kích thước lớn, một trong những điểm được khách tham quan nhỏ tuổi yêu thích; bảo tàng trưng bày lịch sử sự sống 3,6 tỷ năm qua các mẫu hóa thạch tiêu biểu.	https://cdn.vntrip.vn/cam-nang/wp-content/uploads/2018/08/bao-tang-thien-nhien-viet-nam.jpg	https://www.vntrip.vn/cam-nang/bao-tang-thien-nhien-viet-nam-80499
\.


--
-- Data for Name: museums; Type: TABLE DATA; Schema: bao_tang; Owner: -
--

COPY bao_tang.museums (id, name, website, note, lat, long, bus_route, address, geom, type, opening_hours, services, ticket_prices) FROM stdin;
13	Bảo tàng Lịch sử Quốc gia (cơ sở 2)	https://baotanglichsu.vn/vi	Cơ sở 2 (216 Trần Quang Khải); dùng chung website và hiện vật với id 1	21.0247084	105.8597281	02; 03A; 11; 24; 31; 34; 35A; 40; 42; 48; 49; 51; 146; 146CT; 11CT; 86CT; 86CT; E07.	1 Tràng Tiền, Cửa Nam, Hà Nội 100000, Việt Nam	0101000020E6100000F13C02C905775A40BEEF294A53063540	Lịch sử	Thứ 3 – Chủ nhật (Sáng): 08:00 – 12:00\nThứ 3 – Chủ nhật (Chiều): 13:30 – 17:00	Thuyết minh viên: Hướng dẫn tham quan\nAudio guide: Ứng dụng Audio Guide trên điện thoại (ra mắt 10/2021) | Giá: Miễn phí\nChụp ảnh: Phí chụp ảnh | Giá: 15.000 đ/máy\nCửa hàng lưu niệm: Quầy lưu niệm (ấn phẩm, quà kỷ niệm)\nTrẻ em – trải nghiệm: Phòng Khám phá: hoạt động tương tác theo nội dung trưng bày\nTiện ích: Nhà vệ sinh, tủ gửi đồ, quầy thông tin, Wi-Fi\nThư viện: Thư viện ~20.000 đầu tài liệu, tư vấn khai thác tư liệu\nCà phê – ăn uống: Không có quán trong bảo tàng; website gợi ý Highlands Coffee, khu ẩm thực phố đi bộ gần đó\nGửi xe: Bãi đỗ xe máy và ô tô tại cổng Trần Quang Khải	Người lớn: 40.000 đ\nSinh viên: 20.000 đ\nHọc sinh: 10.000 đ\nTrẻ em dưới 6 tuổi: Miễn phí\nĐối tượng ưu đãi, người cao tuổi: 20.000 đ (Giảm 50%)
14	Bảo tàng Hồ Chí Minh	https://baotanghochiminh.vn/	\N	21.0356114	105.8326636	 09; 14; 33; 45	19 Ngọc Hà, Ba Đình, Hà Nội	0101000020E610000075A4445C4A755A40625D26D41D093540	Văn nghệ	Thứ 3, 4, 5, 7, Chủ nhật (Sáng): 08:00 – 12:00\nThứ 3, 4, 5, 7, Chủ nhật (Chiều): 14:00 – 16:30	Thuyết minh viên: Cán bộ hướng dẫn, liên hệ phòng Giáo dục 024.38463757 (máy lẻ 176)\nAudio guide: Thuyết minh tự động\nGửi xe: Đỗ xe trong khuôn viên bảo tàng | Giá: Miễn phí\nSự kiện: Cho thuê hội trường, phòng họp, sảnh ngoài trời	Người Việt Nam: Miễn phí\nKhách quốc tế: 40.000 đ
1	Bảo tàng Lịch sử Quốc gia (cơ sở 1)	https://baotanglichsu.vn/vi	Số 1 Tràng Tiền; vé dùng chung 2 cơ sở	21.0254126	105.8589842	09A,49,35A,51,13	216 Trần Quang Khải, Hoàn Kiếm, Hà Nội	0101000020E6100000F7B1DD98F9765A4005E8AD7081063540	Lịch sử	Thứ 3 – Chủ nhật (Sáng): 08:00 – 12:00\nThứ 3 – Chủ nhật (Chiều): 13:30 – 17:00	Thuyết minh viên: Hướng dẫn tham quan\nAudio guide: Ứng dụng Audio Guide trên điện thoại (ra mắt 10/2021) | Giá: Miễn phí\nChụp ảnh: Phí chụp ảnh | Giá: 15.000 đ/máy\nCửa hàng lưu niệm: Quầy lưu niệm (ấn phẩm, quà kỷ niệm)\nTrẻ em – trải nghiệm: Phòng Khám phá: hoạt động tương tác theo nội dung trưng bày\nTiện ích: Nhà vệ sinh, tủ gửi đồ, quầy thông tin, Wi-Fi\nThư viện: Thư viện ~20.000 đầu tài liệu, tư vấn khai thác tư liệu\nCà phê – ăn uống: Không có quán trong bảo tàng; website gợi ý Highlands Coffee, khu ẩm thực phố đi bộ gần đó	Người lớn: 40.000 đ\nSinh viên: 20.000 đ\nHọc sinh: 10.000 đ\nTrẻ em dưới 6 tuổi: Miễn phí\nĐối tượng ưu đãi, người cao tuổi: 20.000 đ (Giảm 50%)
6	Bảo tàng Mỹ thuật Việt Nam	https://vnfam.vn/vi	\N	21.0307738	105.8370987	09A;144;159;E07;34;41	66 P. Nguyễn Thái Học, Ba Đình, Hà Nội 10000, Việt Nam	0101000020E61000008B016D0693755A40DA92B0CAE0073540	Văn nghệ	Thứ 3 – Chủ nhật (Cả ngày): 08:30 – 17:00	Thuyết minh viên: Hướng dẫn viên theo đoàn (tối đa 25 người) | Giá: 150.000 đ/đoàn\nAudio guide: Thuyết minh tự động Museum VFA | Giá: Người lớn 50.000 đ; HS-SV 30.000 đ\nGửi xe: Gửi xe máy tại bảo tàng | Giá: 5.000 đ/xe máy\nGửi xe: Ô tô gửi ở bãi gần khu Ba Đình | Giá: 15.000–30.000 đ (tham khảo)\nCà phê – ăn uống: Quán cà phê trong khuôn viên, mở 7:00–22:30\nTrẻ em – trải nghiệm: Không gian sáng tạo tầng 3: vẽ, nặn tượng, xé dán (5–15 tuổi) | Giá: 50.000 đ/vé	Người lớn: 40.000 đ\nSinh viên, học sinh: 20.000 đ\nTrẻ em 6–16 tuổi: 10.000 đ\nTrẻ em dưới 6 tuổi: Miễn phí
4	Bảo tàng Công an Hà Nội	https://baotangcahn.hanoi.gov.vn/vi	\N	21.0242846	105.8458183	09A;159;E07;31	67 Lý Thường Kiệt, Cửa Nam, Hà Nội, Việt Nam	0101000020E6100000EF3614E321765A40E4CBFA8337063540	Quân sự	Thứ 2 – Thứ 6 (Sáng): 08:30 – 11:30\nThứ 2 – Thứ 6 (Chiều): 13:30 – 16:30	\N	Tất cả: Miễn phí
3	Bảo tàng Phụ nữ Việt Nam	https://baotangphunu.org.vn/	\N	21.0233702	105.8515546	09A;08ACT;43;08A;159;31	36 Lý Thường Kiệt, Cửa Nam, Hà Nội, Việt Nam	0101000020E61000008970DDDE7F765A4073B3E496FB053540	Lịch sử	Hằng ngày (Cả ngày): 08:00 – 17:00	Thuyết minh viên: Thuyết minh cho đoàn, đăng ký trước qua 0243.936.5973 / 0243.936.1869\nAudio guide: Thuyết minh tự động gần 60 câu chuyện qua 3 chủ đề trưng bày\nCà phê – ăn uống: Quán cà phê ngoài trời: cà phê, sinh tố, đồ ăn nhẹ\nCửa hàng lưu niệm: Đồ thủ công của phụ nữ dân tộc thiểu số, làng nghề\nGửi xe: Chỗ đỗ xe máy và ô tô\nTiện ích: Wi-Fi miễn phí, tủ gửi đồ miễn phí, thang máy | Giá: Miễn phí\nTiện ích: Xe lăn, lối đi riêng cho xe lăn, nhà vệ sinh cho người khuyết tật\nTrẻ em – trải nghiệm: Hoạt động tương tác cho học sinh về giới, xã hội, khoa học\nSự kiện: Cho thuê không gian sự kiện, hội thảo 50–500 người\nTour đặc biệt: Điểm dừng xe buýt City tour	\N
15	Bảo tàng Tài nguyên rừng Việt Nam	https://vnfm.vn/	Website ghi 2 giờ đóng cửa khác nhau (16:30 và 17:00)	20.9296175	105.8468614	\N	WRHW+RPX, QL1A, Thanh Trì, Hà Nội, Việt Nam	0101000020E6100000AA4F28FA32765A400E4A9869FBED3440	Tự nhiên	Thứ 2 – Thứ 6 (Cả ngày): 08:00 – 17:00	Thư viện: Thư viện bảo tàng	\N
16	Bảo tàng Thiên nhiên Việt Nam	https://www.vnmn.ac.vn/	Đóng cửa ngày lễ	21.0479631	105.8005922	13;144;33	Cổng số 2 Viện Hàn Lâm Khoa học và Công nghệ Việt Nam, 18 Hoàng Quốc Việt, Nghĩa Đô, Hà Nội 100000, Việt Nam	0101000020E6100000B11B11E73C735A402FEA494F470C3540	Tự nhiên	Thứ 4 – Thứ 7 (Sáng): 08:30 – 11:30\nThứ 4 – Thứ 7 (Chiều): 13:30 – 16:30	Gửi xe: Bãi gửi xe gần cổng, 18 Hoàng Quốc Việt\nCửa hàng lưu niệm: Quầy lưu niệm	\N
18	Bảo tàng Lịch sử Quân sự Việt Nam	https://btlsqsvn.mod.gov.vn/	\N	21.0105541	105.7542198	13;E05;E09TC	Km6+500, CT03, Xuân Phương, Hà Nội, Việt Nam	0101000020E6100000B9BF1F2345705A40B6566AACB3023540	Quân sự	Thứ 3, 4, 5, 7, Chủ nhật (Cả ngày): 08:00 – 16:30	Audio guide: Thuyết minh tự động và mã QR tra cứu hiện vật (thử nghiệm từ 4/2025)\nGửi xe: Gửi xe tại bảo tàng | Giá: Xe máy 3.000 đ; ô tô 20.000 đ\nTrẻ em – trải nghiệm: Sa bàn 3D mapping, màn hình tra cứu, video về các chiến dịch	\N
7	Bảo tàng Văn học Việt Nam	https://baotangvanhoc.vn/	\N	21.0709582	105.8245651	31;146;41	275 Đ. Âu Cơ, Tây Hồ, Hà Nội, Việt Nam	0101000020E6100000127BB2ACC5745A400E620C512A123540	Văn nghệ	Hằng ngày (Sáng): 08:00 – 12:00\nHằng ngày (Chiều): 13:30 – 17:00	Thuyết minh viên: Hướng dẫn viên theo đặt lịch trước, chủ yếu cho đoàn\nTour đặc biệt: Tour văn học "Chữ Tâm, chữ Tài": thuyết minh kết hợp diễn trích đoạn tác phẩm	\N
11	Bảo tàng lực lượng Tăng Thiết Giáp	https://vinpearl.com/vi/ghe-tham-bao-tang-luc-luong-tang-thiet-giap-chiem-nguong-bao-vat-quoc-gia	Không tìm thấy website chính thức; link là bài du lịch	21.0467030	105.7943240	13;28;33;144	108 Hoàng Quốc Việt, Nghĩa Đô, Hà Nội, Việt Nam	0101000020E6100000639B5434D6725A4006A051BAF40B3540	Quân sự	Hằng ngày trừ Thứ 6 (Sáng): 08:00 – 11:00\nHằng ngày trừ Thứ 6 (Chiều): 14:00 – 16:00	Thuyết minh viên: Hướng dẫn viên | Giá: Miễn phí\nTrẻ em – trải nghiệm: Chụp ảnh với xe tăng T-54, PT-76; điều khiển xe tăng trong trận đánh giả định	Tất cả: Miễn phí
10	Bảo tàng Dân tộc học Việt Nam	https://www.vme.org.vn/	Đóng cửa thứ Hai và Tết Nguyên đán	21.0402921	105.7987335	07;38;12;13	Đ. Nguyễn Văn Huyên, Nghĩa Đô, Hà Nội 100000, Việt Nam	0101000020E61000000E2E1D731E735A4083C94395500A3540	Lịch sử	Thứ 3 – Chủ nhật (Cả ngày): 08:30 – 17:30	Thuyết minh viên: Hướng dẫn viên theo khu vực, tối đa 30 người/hướng dẫn | Giá: Tiếng Việt 50.000 đ; tiếng Anh/Pháp 100.000 đ\nAudio guide: Ứng dụng thuyết minh tự động (Audioguide, bài thuyết minh cài sẵn trong app)\nCửa hàng lưu niệm: Đồ lưu niệm về văn hóa 54 dân tộc\nCà phê – ăn uống: Quán cà phê trong khuôn viên\nTrẻ em – trải nghiệm: Múa rối nước | Giá: Người lớn 90.000 đ; trẻ em 70.000 đ\nTrẻ em – trải nghiệm: Trò chơi dân gian, lớp học văn hóa cho trẻ em	Người lớn: 40.000 đ\nSinh viên: 20.000 đ\nHọc sinh: 10.000 đ\nNgười dân tộc thiểu số, người cao tuổi: 20.000 đ (Giảm 50%)\nTrẻ em dưới 6 tuổi: Miễn phí
17	Bảo tàng Tố Hữu	https://tohuu.org/	Khách đoàn liên hệ trước	21.0398510	105.7939169	13;97	D9, Làng Quốc tế Thăng Long, Nghĩa Đô, Hà Nội, Việt Nam	0101000020E6100000784FD488CF725A4080B6D5AC330A3540	Văn nghệ	Thứ 6, Thứ 7 (Cả ngày): 09:00 – 17:00	\N	Tất cả: Miễn phí
2	Bảo tàng Công an nhân dân	https://baotangcongan.com.vn/	Tạm dừng đón khách từ 15/6/2025 để chuyển địa điểm mới	21.0226196	105.8455645	13;32;49;159;09A	2RFW+364, P. Trần Bình Trọng, Cửa Nam, Hà Nội, Việt Nam	0101000020E6100000268A90BA1D765A40A43FEA65CA053540	Quân sự	Thứ 3 – Thứ 7 (Sáng): 08:00 – 11:30\nThứ 3 – Thứ 7 (Chiều): 13:30 – 16:30	\N	Tất cả: Miễn phí (Mở cửa tự do)
8	Bảo tàng Công binh	https://vinwonders.com/vi/wonderpedia/news/bao-tang-cong-binh/	Không tìm thấy website chính thức; link là bài du lịch	21.0560731	105.8089806	33;55;13;25;90	 290 đường Lạc Long Quân, phường Tây Hồ, Hà Nội	0101000020E61000004D069156C6735A4072AF82CE5A0E3540	Quân sự	Thứ 3 – Chủ nhật (Sáng): 08:00 – 11:15\nThứ 3 – Chủ nhật (Chiều): 13:00 – 16:15	\N	Tất cả: Miễn phí
12	Bảo tàng Hà Nội	https://baotanghanoi.com.vn/	\N	21.0098481	105.7863099	103B; 60B; 22B; 21B; 103A; 87; 60A ;50; 39; 35A	Đường Phạm Hùng, Từ Liêm, Hà Nội 100000, Việt Nam	0101000020E61000005941C2E652725A40806DB36785023540	Lịch sử	Thứ 3 – Chủ nhật (Cả ngày): 09:00 – 17:00	Gửi xe: Gửi xe tại bảo tàng | Giá: 5.000 đ/lượt\nCửa hàng lưu niệm: Cửa hàng lưu niệm cuối sảnh tầng 1\nSự kiện: Tổ chức sự kiện tại bảo tàng\nCà phê – ăn uống: Không có quán trong bảo tàng; nhiều quán cà phê, nhà hàng khu Phạm Hùng, Mễ Trì	Người lớn: 50.000 đ\nHọc sinh, sinh viên, người từ 60 tuổi: 25.000 đ (Giảm 50%)\nTrẻ em dưới 16 tuổi: Miễn phí
9	Nhà tù Hỏa Lò	https://hoalo.vn/	Link gốc trỏ trang con /Home/QuyDinh, đã đổi về trang chủ	21.0253077	105.8464684	01;02;34;45;08BCT	1 P. Hoả Lò, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội, Việt Nam	0101000020E61000003DC6CB892C765A4044D6BF907A063540	Lịch sử	Hằng ngày (Cả ngày): 08:00 – 17:00	Audio guide: Thuyết minh tự động 35 câu chuyện, bấm mã số tại hiện vật | Giá: 50.000 đ/thiết bị\nThuyết minh viên: Hướng dẫn viên\nTour đặc biệt: Tour đêm "Đêm thiêng liêng" | Giá: 399.000 – 499.000 đ tùy tour\nCửa hàng lưu niệm: Quầy hàng lưu niệm: sách, tranh ảnh, đồ lưu niệm\nGửi xe: Gửi xe máy, ô tô ở vỉa hè bên phải cổng chính	Người lớn: 50.000 đ\nNgười từ 60 tuổi, sinh viên, đối tượng chính sách: 25.000 đ (Giảm 50%)\nTrẻ em dưới 16 tuổi: Miễn phí
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: bao_tang; Owner: -
--

COPY bao_tang.users (id, email, password, nickname, role) FROM stdin;
1	admin@gmail.com	scrypt$6db00ba6b679cd1775dda18df36e4213$fe3fdb04f1b7d516b4e53545ecbb6d3e5f5947c9502f7738f906cfd40c71d91d67a7542a0f1ca7c932c0f35e8b207e378701a1cd8a346c409378f8b6d1e7e36b	anonymous	admin
\.


--
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- Name: exhibits_id_seq; Type: SEQUENCE SET; Schema: bao_tang; Owner: -
--

SELECT pg_catalog.setval('bao_tang.exhibits_id_seq', 94, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: bao_tang; Owner: -
--

SELECT pg_catalog.setval('bao_tang.users_id_seq', 19, true);


--
-- Name: exhibits exhibits_museum_id_item_no_key; Type: CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.exhibits
    ADD CONSTRAINT exhibits_museum_id_item_no_key UNIQUE (museum_id, item_no);


--
-- Name: exhibits exhibits_pkey; Type: CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.exhibits
    ADD CONSTRAINT exhibits_pkey PRIMARY KEY (id);


--
-- Name: museums museums_pkey; Type: CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.museums
    ADD CONSTRAINT museums_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: exhibits_museum_id_idx; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX exhibits_museum_id_idx ON bao_tang.exhibits USING btree (museum_id);


--
-- Name: idx_museums_geog; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX idx_museums_geog ON bao_tang.museums USING gist (((geom)::public.geography));


--
-- Name: idx_museums_geom; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX idx_museums_geom ON bao_tang.museums USING gist (geom);


--
-- Name: museums_geog_gist; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX museums_geog_gist ON bao_tang.museums USING gist (((geom)::public.geography));


--
-- Name: museums_geom_gist; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX museums_geom_gist ON bao_tang.museums USING gist (geom);


--
-- Name: museums_type_idx; Type: INDEX; Schema: bao_tang; Owner: -
--

CREATE INDEX museums_type_idx ON bao_tang.museums USING btree (type);


--
-- Name: exhibits exhibits_museum_id_fkey; Type: FK CONSTRAINT; Schema: bao_tang; Owner: -
--

ALTER TABLE ONLY bao_tang.exhibits
    ADD CONSTRAINT exhibits_museum_id_fkey FOREIGN KEY (museum_id) REFERENCES bao_tang.museums(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


