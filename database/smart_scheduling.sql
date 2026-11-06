/*
 Navicat Premium Data Transfer

 Source Server         : Sinh_vien
 Source Server Type    : MySQL
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : smart_scheduling

 Target Server Type    : MySQL
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 06/11/2026 18:05:30
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for bang_luongs
-- ----------------------------
DROP TABLE IF EXISTS `bang_luongs`;
CREATE TABLE `bang_luongs`  (
  `bang_luong_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `nhan_vien_id` bigint UNSIGNED NOT NULL,
  `tu_ngay` date NOT NULL,
  `den_ngay` date NOT NULL,
  `tong_gio_lam` decimal(8, 2) NOT NULL DEFAULT 0.00,
  `muc_luong_gio` decimal(12, 2) NOT NULL,
  `tong_tien` decimal(14, 2) NOT NULL DEFAULT 0.00,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`bang_luong_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 16 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of bang_luongs
-- ----------------------------
INSERT INTO `bang_luongs` VALUES (1, 1, '2026-10-01', '2026-10-31', 87.00, 40000.00, 3480000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (2, 2, '2026-10-01', '2026-10-31', 94.00, 24000.00, 2256000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (3, 3, '2026-10-01', '2026-10-31', 101.00, 25000.00, 2525000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (4, 4, '2026-10-01', '2026-10-31', 108.00, 26000.00, 2808000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (5, 5, '2026-10-01', '2026-10-31', 115.00, 22000.00, 2530000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (6, 6, '2026-10-01', '2026-10-31', 122.00, 23000.00, 2806000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (7, 7, '2026-10-01', '2026-10-31', 129.00, 24000.00, 3096000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (8, 8, '2026-10-01', '2026-10-31', 136.00, 25000.00, 3400000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (9, 9, '2026-10-01', '2026-10-31', 82.00, 26000.00, 2132000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (10, 10, '2026-10-01', '2026-10-31', 89.00, 22000.00, 1958000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (11, 11, '2026-10-01', '2026-10-31', 96.00, 23000.00, 2208000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (12, 12, '2026-10-01', '2026-10-31', 103.00, 24000.00, 2472000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (13, 13, '2026-10-01', '2026-10-31', 110.00, 25000.00, 2750000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (14, 14, '2026-10-01', '2026-10-31', 117.00, 26000.00, 3042000.00, 'DRAFT', NULL, NULL);
INSERT INTO `bang_luongs` VALUES (15, 15, '2026-10-01', '2026-10-31', 124.00, 22000.00, 2728000.00, 'DRAFT', NULL, NULL);

-- ----------------------------
-- Table structure for ca_maus
-- ----------------------------
DROP TABLE IF EXISTS `ca_maus`;
CREATE TABLE `ca_maus`  (
  `ca_mau_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten_ca` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `gio_bat_dau` time NOT NULL,
  `gio_ket_thuc` time NOT NULL,
  `he_so_luong` decimal(3, 2) NOT NULL DEFAULT 1.00,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`ca_mau_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 492 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ca_maus
-- ----------------------------
INSERT INTO `ca_maus` VALUES (1, 'Ca sáng ', '06:00:00', '12:00:00', 1.00, 'ACTIVE', NULL, '2026-11-04 05:49:21');
INSERT INTO `ca_maus` VALUES (2, 'Ca chiều ', '12:00:00', '17:00:00', 1.00, 'ACTIVE', NULL, '2026-11-04 05:49:21');
INSERT INTO `ca_maus` VALUES (3, 'Ca tối', '17:00:00', '21:00:00', 1.00, 'ACTIVE', NULL, '2026-11-04 05:49:22');

-- ----------------------------
-- Table structure for ca_trongs
-- ----------------------------
DROP TABLE IF EXISTS `ca_trongs`;
CREATE TABLE `ca_trongs`  (
  `ca_trong_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `phan_cong_ca_id` bigint UNSIGNED NULL DEFAULT NULL,
  `lich_id` bigint UNSIGNED NULL DEFAULT NULL,
  `ca_mau_id` bigint UNSIGNED NULL DEFAULT NULL,
  `ngay_lam` date NULL DEFAULT NULL,
  `role_tag_id` bigint UNSIGNED NULL DEFAULT NULL,
  `so_luong_can` int NOT NULL DEFAULT 1,
  `so_luong_da_nhan` int NOT NULL DEFAULT 0,
  `tien_thuong` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `nguon_goc` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MANUAL',
  `yeu_cau_nghi_id` bigint UNSIGNED NULL DEFAULT NULL,
  `han_dang_ky` datetime NULL DEFAULT NULL,
  `mo_ta` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nguoi_mo_id` bigint UNSIGNED NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`ca_trong_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 43 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ca_trongs
-- ----------------------------
INSERT INTO `ca_trongs` VALUES (38, NULL, 3, 1, '2026-11-08', 4, 3, 1, 30000.00, 'MANUAL', NULL, NULL, NULL, 'OPEN', 1, '2026-11-04 10:54:04', '2026-11-04 11:15:25');
INSERT INTO `ca_trongs` VALUES (39, NULL, 3, 1, '2026-11-08', 4, 3, 0, 0.00, 'MANUAL', NULL, NULL, NULL, 'CANCELLED', 1, '2026-11-04 10:55:04', '2026-11-04 11:12:56');
INSERT INTO `ca_trongs` VALUES (40, NULL, 3, 1, '2026-11-04', 4, 1, 0, 0.00, 'MANUAL', NULL, NULL, NULL, 'OPEN', 1, '2026-11-04 10:57:49', '2026-11-04 10:57:49');
INSERT INTO `ca_trongs` VALUES (41, NULL, 3, 1, '2026-11-04', 4, 1, 0, 0.00, 'MANUAL', NULL, NULL, NULL, 'OPEN', 1, '2026-11-04 11:00:00', '2026-11-04 11:00:00');

-- ----------------------------
-- Table structure for cache
-- ----------------------------
DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache`  (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`) USING BTREE,
  INDEX `cache_expiration_index`(`expiration` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cache
-- ----------------------------

-- ----------------------------
-- Table structure for cache_locks
-- ----------------------------
DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks`  (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`) USING BTREE,
  INDEX `cache_locks_expiration_index`(`expiration` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cache_locks
-- ----------------------------

-- ----------------------------
-- Table structure for cham_congs
-- ----------------------------
DROP TABLE IF EXISTS `cham_congs`;
CREATE TABLE `cham_congs`  (
  `cham_cong_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `phan_cong_ca_id` bigint UNSIGNED NOT NULL,
  `gio_vao` datetime NULL DEFAULT NULL,
  `gio_ra` datetime NULL DEFAULT NULL,
  `vi_tri_vao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `vi_tri_ra` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`cham_cong_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 16 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cham_congs
-- ----------------------------
INSERT INTO `cham_congs` VALUES (1, 1, '2026-10-19 06:00:00', '2026-10-19 11:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (2, 2, '2026-10-20 07:00:00', '2026-10-20 12:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (3, 3, '2026-10-21 08:00:00', '2026-10-21 13:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (4, 4, NULL, NULL, NULL, NULL, 'PENDING', NULL, NULL);
INSERT INTO `cham_congs` VALUES (5, 5, '2026-10-23 10:00:00', '2026-10-23 15:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (6, 6, '2026-10-24 11:00:00', '2026-10-24 16:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (7, 7, '2026-10-25 12:00:00', '2026-10-25 17:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (8, 8, NULL, NULL, NULL, NULL, 'PENDING', NULL, NULL);
INSERT INTO `cham_congs` VALUES (9, 9, '2026-10-20 14:00:00', '2026-10-20 19:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (10, 10, '2026-10-21 15:00:00', '2026-10-21 20:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (11, 11, '2026-10-22 06:00:00', '2026-10-22 11:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (12, 12, NULL, NULL, NULL, NULL, 'PENDING', NULL, NULL);
INSERT INTO `cham_congs` VALUES (13, 13, '2026-10-24 08:00:00', '2026-10-24 13:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (14, 14, '2026-10-25 09:00:00', '2026-10-25 14:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);
INSERT INTO `cham_congs` VALUES (15, 15, '2026-10-19 10:00:00', '2026-10-19 15:00:00', 'Cửa hàng', 'Cửa hàng', 'COMPLETED', NULL, NULL);

-- ----------------------------
-- Table structure for dang_ky_ca_kha_dungs
-- ----------------------------
DROP TABLE IF EXISTS `dang_ky_ca_kha_dungs`;
CREATE TABLE `dang_ky_ca_kha_dungs`  (
  `dang_ky_kha_dung_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `tuan_dang_ky_id` bigint UNSIGNED NOT NULL,
  `ca_mau_id` bigint UNSIGNED NOT NULL,
  `thu_trong_tuan` tinyint UNSIGNED NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`dang_ky_kha_dung_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1147 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dang_ky_ca_kha_dungs
-- ----------------------------
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1, 1, 1, 1, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (2, 2, 2, 2, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (3, 3, 3, 3, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (4, 4, 4, 4, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (5, 5, 5, 5, 'UNAVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (6, 6, 6, 6, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (7, 7, 7, 7, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (8, 8, 8, 1, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (9, 9, 9, 2, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (10, 10, 10, 3, 'UNAVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (11, 11, 11, 4, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (12, 12, 12, 5, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (13, 13, 13, 6, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (14, 14, 14, 7, 'AVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (15, 15, 15, 1, 'UNAVAILABLE', NULL, NULL);
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (16, 16, 1, 1, 'AVAILABLE', '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (17, 16, 2, 1, 'UNAVAILABLE', '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (18, 16, 1, 2, 'AVAILABLE', '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (19, 16, 3, 5, 'UNAVAILABLE', '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (41, 18, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (42, 18, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (43, 18, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (44, 18, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (45, 18, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (46, 18, 3, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (47, 18, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (48, 18, 2, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (49, 18, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (50, 18, 1, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (51, 18, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (52, 18, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (53, 18, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (54, 18, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (55, 18, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (56, 18, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (57, 18, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (58, 18, 3, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (59, 18, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (60, 18, 2, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (61, 18, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (62, 19, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (63, 19, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (64, 19, 3, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (65, 19, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (66, 19, 2, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (67, 19, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (68, 19, 1, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (69, 19, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (70, 19, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (71, 19, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (72, 19, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (73, 19, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (74, 19, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (75, 19, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (76, 19, 3, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (77, 19, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (78, 19, 2, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (79, 19, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (80, 19, 1, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (81, 19, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (82, 19, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (83, 20, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (84, 20, 2, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (85, 20, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (86, 20, 1, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (87, 20, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (88, 20, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (89, 20, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (90, 20, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (91, 20, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (92, 20, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (93, 20, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (94, 20, 3, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (95, 20, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (96, 20, 2, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (97, 20, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (98, 20, 1, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (99, 20, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (100, 20, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (101, 20, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (102, 20, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (103, 20, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (104, 21, 1, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (105, 21, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (106, 21, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (107, 21, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (108, 21, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (109, 21, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (110, 21, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (111, 21, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (112, 21, 3, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (113, 21, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (114, 21, 2, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (115, 21, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (116, 21, 1, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (117, 21, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (118, 21, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (119, 21, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (120, 21, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (121, 21, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (122, 21, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (123, 21, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (124, 21, 3, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (125, 22, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (126, 22, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (127, 22, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (128, 22, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (129, 22, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (130, 22, 3, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (131, 22, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (132, 22, 2, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (133, 22, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (134, 22, 1, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (135, 22, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (136, 22, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (137, 22, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (138, 22, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (139, 22, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (140, 22, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (141, 22, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (142, 22, 3, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (143, 22, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (144, 22, 2, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (145, 22, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (146, 23, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (147, 23, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (148, 23, 3, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (149, 23, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (150, 23, 2, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (151, 23, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (152, 23, 1, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (153, 23, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (154, 23, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (155, 23, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (156, 23, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (157, 23, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (158, 23, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (159, 23, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (160, 23, 3, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (161, 23, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (162, 23, 2, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (163, 23, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (164, 23, 1, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (165, 23, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (166, 23, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (167, 24, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (168, 24, 2, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (169, 24, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (170, 24, 1, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (171, 24, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (172, 24, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (173, 24, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (174, 24, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (175, 24, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (176, 24, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (177, 24, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (178, 24, 3, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (179, 24, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (180, 24, 2, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (181, 24, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (182, 24, 1, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (183, 24, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (184, 24, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (185, 24, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (186, 24, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (187, 24, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (188, 25, 1, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (189, 25, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (190, 25, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (191, 25, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (192, 25, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (193, 25, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (194, 25, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (195, 25, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (196, 25, 3, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (197, 25, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (198, 25, 2, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (199, 25, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (200, 25, 1, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (201, 25, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (202, 25, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (203, 25, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (204, 25, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (205, 25, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (206, 25, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (207, 25, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (208, 25, 3, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (209, 26, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (210, 26, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (211, 26, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (212, 26, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (213, 26, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (214, 26, 3, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (215, 26, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (216, 26, 2, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (217, 26, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (218, 26, 1, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (219, 26, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (220, 26, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (221, 26, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (222, 26, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (223, 26, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (224, 26, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (225, 26, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (226, 26, 3, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (227, 26, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (228, 26, 2, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (229, 26, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (230, 27, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (231, 27, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (232, 27, 3, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (233, 27, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (234, 27, 2, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (235, 27, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (236, 27, 1, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (237, 27, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (238, 27, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (239, 27, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (240, 27, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (241, 27, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (242, 27, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (243, 27, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (244, 27, 3, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (245, 27, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (246, 27, 2, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (247, 27, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (248, 27, 1, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (249, 27, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (250, 27, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (251, 28, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (252, 28, 2, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (253, 28, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (254, 28, 1, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (255, 28, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (256, 28, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (257, 28, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (258, 28, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (259, 28, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (260, 28, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (261, 28, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (262, 28, 3, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (263, 28, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (264, 28, 2, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (265, 28, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (266, 28, 1, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (267, 28, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (268, 28, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (269, 28, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (270, 28, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (271, 28, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (272, 29, 1, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (273, 29, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (274, 29, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (275, 29, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (276, 29, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (277, 29, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (278, 29, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (279, 29, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (280, 29, 3, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (281, 29, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (282, 29, 2, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (283, 29, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (284, 29, 1, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (285, 29, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (286, 29, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (287, 29, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (288, 29, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (289, 29, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (290, 29, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (291, 29, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (292, 29, 3, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (314, 31, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (315, 31, 2, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (316, 31, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (317, 31, 1, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (318, 31, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (319, 31, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (320, 31, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (321, 31, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (322, 31, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (323, 31, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (324, 31, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (325, 31, 3, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (326, 31, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (327, 31, 2, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (328, 31, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (329, 31, 1, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (330, 31, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (331, 31, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (332, 31, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (333, 31, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (334, 31, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (335, 32, 1, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (336, 32, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (337, 32, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (338, 32, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (339, 32, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (340, 32, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (341, 32, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (342, 32, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (343, 32, 3, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (344, 32, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (345, 32, 2, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (346, 32, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (347, 32, 1, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (348, 32, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (349, 32, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (350, 32, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (351, 32, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (352, 32, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (353, 32, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (354, 32, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (355, 32, 3, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (356, 33, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (357, 33, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (358, 33, 3, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (359, 33, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (360, 33, 2, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (361, 33, 3, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (362, 33, 1, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (363, 33, 2, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (364, 33, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (365, 33, 1, 4, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (366, 33, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (367, 33, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (368, 33, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (369, 33, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (370, 33, 3, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (371, 33, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (372, 33, 2, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (373, 33, 3, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (374, 33, 1, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (375, 33, 2, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (376, 33, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (377, 34, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (378, 34, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (379, 34, 3, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (380, 34, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (381, 34, 2, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (382, 34, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (383, 34, 1, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (384, 34, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (385, 34, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (386, 34, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (387, 34, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (388, 34, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (389, 34, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (390, 34, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (391, 34, 3, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (392, 34, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (393, 34, 2, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (394, 34, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (395, 34, 1, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (396, 34, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (397, 34, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (398, 35, 1, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (399, 35, 2, 1, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (400, 35, 3, 1, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (401, 35, 1, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (402, 35, 2, 2, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (403, 35, 3, 2, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (404, 35, 1, 3, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (405, 35, 2, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (406, 35, 3, 3, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (407, 35, 1, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (408, 35, 2, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (409, 35, 3, 4, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (410, 35, 1, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (411, 35, 2, 5, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (412, 35, 3, 5, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (413, 35, 1, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (414, 35, 2, 6, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (415, 35, 3, 6, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (416, 35, 1, 7, 'UNAVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (417, 35, 2, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (418, 35, 3, 7, 'AVAILABLE', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (573, 3, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (574, 3, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (575, 3, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (576, 3, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (577, 3, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (578, 3, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (579, 3, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (580, 3, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (581, 3, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (582, 3, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (583, 3, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (584, 3, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (585, 3, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (586, 3, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (587, 3, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (588, 3, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (589, 3, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (590, 3, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (591, 3, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (592, 3, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (593, 6, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (594, 6, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (595, 6, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (596, 6, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (597, 6, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (598, 6, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (599, 6, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (600, 6, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (601, 6, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (602, 6, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (603, 6, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (604, 6, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (605, 6, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (606, 6, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (607, 6, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (608, 6, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (609, 6, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (610, 6, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (611, 6, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (612, 6, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (613, 6, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (614, 9, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (615, 9, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (616, 9, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (617, 9, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (618, 9, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (619, 9, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (620, 9, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (621, 9, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (622, 9, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (623, 9, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (624, 9, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (625, 9, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (626, 9, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (627, 9, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (628, 9, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (629, 9, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (630, 9, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (631, 9, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (632, 9, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (633, 9, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (634, 9, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (635, 12, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (636, 12, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (637, 12, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (638, 12, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (639, 12, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (640, 12, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (641, 12, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (642, 12, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (643, 12, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (644, 12, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (645, 12, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (646, 12, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (647, 12, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (648, 12, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (649, 12, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (650, 12, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (651, 12, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (652, 12, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (653, 12, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (654, 12, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (655, 12, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (656, 15, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (657, 15, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (658, 15, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (659, 15, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (660, 15, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (661, 15, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (662, 15, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (663, 15, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (664, 15, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (665, 15, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (666, 15, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (667, 15, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (668, 15, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (669, 15, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (670, 15, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (671, 15, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (672, 15, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (673, 15, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (674, 15, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (675, 15, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (676, 15, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (677, 50, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (678, 50, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (679, 50, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (680, 50, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (681, 50, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (682, 50, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (683, 50, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (684, 50, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (685, 50, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (686, 50, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (687, 50, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (688, 50, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (689, 50, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (690, 50, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (691, 50, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (692, 50, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (693, 50, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (694, 50, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (695, 50, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (696, 50, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (697, 50, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (698, 51, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (699, 51, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (700, 51, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (701, 51, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (702, 51, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (703, 51, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (704, 51, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (705, 51, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (706, 51, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (707, 51, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (708, 51, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (709, 51, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (710, 51, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (711, 51, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (712, 51, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (713, 51, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (714, 51, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (715, 51, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (716, 51, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (717, 51, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (718, 51, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (719, 52, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (720, 52, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (721, 52, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (722, 52, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (723, 52, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (724, 52, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (725, 52, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (726, 52, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (727, 52, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (728, 52, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (729, 52, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (730, 52, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (731, 52, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (732, 52, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (733, 52, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (734, 52, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (735, 52, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (736, 52, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (737, 52, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (738, 52, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (739, 52, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (740, 53, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (741, 53, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (742, 53, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (743, 53, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (744, 53, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (745, 53, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (746, 53, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (747, 53, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (748, 53, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (749, 53, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (750, 53, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (751, 53, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (752, 53, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (753, 53, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (754, 53, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (755, 53, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (756, 53, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (757, 53, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (758, 53, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (759, 53, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (760, 53, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (761, 54, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (762, 54, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (763, 54, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (764, 54, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (765, 54, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (766, 54, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (767, 54, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (768, 54, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (769, 54, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (770, 54, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (771, 54, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (772, 54, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (773, 54, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (774, 54, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (775, 54, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (776, 54, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (777, 54, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (778, 54, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (779, 54, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (780, 54, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (781, 54, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (782, 55, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (783, 55, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (784, 55, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (785, 55, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (786, 55, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (787, 55, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (788, 55, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (789, 55, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (790, 55, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (791, 55, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (792, 55, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (793, 55, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (794, 55, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (795, 55, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (796, 55, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (797, 55, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (798, 55, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (799, 55, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (800, 55, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (801, 55, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (802, 55, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (803, 56, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (804, 56, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (805, 56, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (806, 56, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (807, 56, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (808, 56, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (809, 56, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (810, 56, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (811, 56, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (812, 56, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (813, 56, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (814, 56, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (815, 56, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (816, 56, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (817, 56, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (818, 56, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (819, 56, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (820, 56, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (821, 56, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (822, 56, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (823, 56, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (824, 57, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (825, 57, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (826, 57, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (827, 57, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (828, 57, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (829, 57, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (830, 57, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (831, 57, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (832, 57, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (833, 57, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (834, 57, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (835, 57, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (836, 57, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (837, 57, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (838, 57, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (839, 57, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (840, 57, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (841, 57, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (842, 57, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (843, 57, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (844, 57, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (845, 58, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (846, 58, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (847, 58, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (848, 58, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (849, 58, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (850, 58, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (851, 58, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (852, 58, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (853, 58, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (854, 58, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (855, 58, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (856, 58, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (857, 58, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (858, 58, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (859, 58, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (860, 58, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (861, 58, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (862, 58, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (863, 58, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (864, 58, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (865, 58, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (866, 59, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (867, 59, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (868, 59, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (869, 59, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (870, 59, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (871, 59, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (872, 59, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (873, 59, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (874, 59, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (875, 59, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (876, 59, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (877, 59, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (878, 59, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (879, 59, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (880, 59, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (881, 59, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (882, 59, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (883, 59, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (884, 59, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (885, 59, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (886, 59, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (887, 60, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (888, 60, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (889, 60, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (890, 60, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (891, 60, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (892, 60, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (893, 60, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (894, 60, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (895, 60, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (896, 60, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (897, 60, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (898, 60, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (899, 60, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (900, 60, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (901, 60, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (902, 60, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (903, 60, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (904, 60, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (905, 60, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (906, 60, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (907, 60, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (908, 61, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (909, 61, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (910, 61, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (911, 61, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (912, 61, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (913, 61, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (914, 61, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (915, 61, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (916, 61, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (917, 61, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (918, 61, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (919, 61, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (920, 61, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (921, 61, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (922, 61, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (923, 61, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (924, 61, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (925, 61, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (926, 61, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (927, 61, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (928, 61, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (929, 62, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (930, 62, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (931, 62, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (932, 62, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (933, 62, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (934, 62, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (935, 62, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (936, 62, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (937, 62, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (938, 62, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (939, 62, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (940, 62, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (941, 62, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (942, 62, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (943, 62, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (944, 62, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (945, 62, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (946, 62, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (947, 62, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (948, 62, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (949, 62, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (950, 63, 1, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (951, 63, 2, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (952, 63, 3, 1, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (953, 63, 1, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (954, 63, 2, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (955, 63, 3, 2, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (956, 63, 1, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (957, 63, 2, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (958, 63, 3, 3, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (959, 63, 1, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (960, 63, 2, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (961, 63, 3, 4, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (962, 63, 1, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (963, 63, 2, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (964, 63, 3, 5, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (965, 63, 1, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (966, 63, 2, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (967, 63, 3, 6, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (968, 63, 1, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (969, 63, 2, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (970, 63, 3, 7, 'AVAILABLE', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1084, 30, 1, 1, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1085, 30, 2, 1, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1086, 30, 3, 1, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1087, 30, 1, 2, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1088, 30, 2, 2, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1089, 30, 3, 2, 'UNAVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1090, 30, 1, 3, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1091, 30, 2, 3, 'UNAVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1092, 30, 3, 3, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1093, 30, 2, 4, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1094, 30, 3, 4, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1095, 30, 1, 5, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1096, 30, 2, 5, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1097, 30, 3, 5, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1098, 30, 1, 6, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1099, 30, 2, 6, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1100, 30, 3, 6, 'UNAVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1101, 30, 1, 7, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1102, 30, 2, 7, 'UNAVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1103, 30, 3, 7, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1104, 30, 1, 4, 'AVAILABLE', '2026-11-03 18:37:56', '2026-11-03 18:37:56');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1105, 65, 1, 1, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1106, 65, 2, 1, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1107, 65, 3, 1, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1108, 65, 2, 2, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1109, 65, 3, 2, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1110, 65, 1, 3, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1111, 65, 2, 3, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1112, 65, 3, 3, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1113, 65, 1, 4, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1114, 65, 2, 4, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1115, 65, 3, 4, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1116, 65, 1, 5, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1117, 65, 2, 5, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1118, 65, 3, 5, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1119, 65, 1, 6, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1120, 65, 2, 6, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1121, 65, 3, 6, 'UNAVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1122, 65, 1, 7, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1123, 65, 2, 7, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1124, 65, 3, 7, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1125, 65, 1, 2, 'AVAILABLE', '2026-11-04 06:47:34', '2026-11-04 06:47:34');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1126, 49, 1, 1, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1127, 49, 2, 2, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1128, 49, 1, 4, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1129, 49, 2, 6, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1130, 49, 1, 7, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1131, 49, 2, 7, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1132, 49, 3, 7, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1133, 49, 3, 6, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1134, 49, 2, 5, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1135, 49, 3, 5, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1136, 49, 3, 4, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1137, 49, 2, 4, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1138, 49, 1, 3, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1139, 49, 2, 3, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1140, 49, 3, 3, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1141, 49, 1, 2, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1142, 49, 3, 2, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1143, 49, 2, 1, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1144, 49, 3, 1, 'UNAVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1145, 49, 1, 5, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');
INSERT INTO `dang_ky_ca_kha_dungs` VALUES (1146, 49, 1, 6, 'AVAILABLE', '2026-11-04 08:22:10', '2026-11-04 08:22:10');

-- ----------------------------
-- Table structure for dang_ky_ca_trongs
-- ----------------------------
DROP TABLE IF EXISTS `dang_ky_ca_trongs`;
CREATE TABLE `dang_ky_ca_trongs`  (
  `dang_ky_ca_trong_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ca_trong_id` bigint UNSIGNED NOT NULL,
  `nhan_vien_id` bigint UNSIGNED NOT NULL,
  `thoi_gian_dang_ky` datetime NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ghi_chu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `ly_do_tu_choi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`dang_ky_ca_trong_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 33 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dang_ky_ca_trongs
-- ----------------------------
INSERT INTO `dang_ky_ca_trongs` VALUES (1, 1, 2, '2026-10-18 09:01:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (2, 2, 3, '2026-10-18 09:02:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (3, 3, 4, '2026-10-18 09:03:00', 'APPROVED', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (4, 4, 5, '2026-10-18 09:04:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (5, 5, 6, '2026-10-18 09:05:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (6, 6, 7, '2026-10-18 09:06:00', 'APPROVED', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (7, 7, 8, '2026-10-18 09:07:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (8, 8, 9, '2026-10-18 09:08:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (9, 9, 10, '2026-10-18 09:09:00', 'APPROVED', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (10, 10, 11, '2026-10-18 09:10:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (11, 11, 12, '2026-10-18 09:11:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (12, 12, 13, '2026-10-18 09:12:00', 'APPROVED', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (13, 13, 14, '2026-10-18 09:13:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 08:02:23');
INSERT INTO `dang_ky_ca_trongs` VALUES (14, 14, 15, '2026-10-18 09:14:00', 'PENDING', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (15, 15, 1, '2026-10-18 09:15:00', 'APPROVED', NULL, NULL, '2026-11-04 07:26:50', '2026-11-04 07:26:50');
INSERT INTO `dang_ky_ca_trongs` VALUES (32, 38, 26, '2026-11-04 11:15:04', 'APPROVED', NULL, NULL, '2026-11-04 11:15:04', '2026-11-04 11:15:25');

-- ----------------------------
-- Table structure for failed_jobs
-- ----------------------------
DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `failed_jobs_uuid_unique`(`uuid` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of failed_jobs
-- ----------------------------

-- ----------------------------
-- Table structure for job_batches
-- ----------------------------
DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `cancelled_at` int NULL DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of job_batches
-- ----------------------------

-- ----------------------------
-- Table structure for jobs
-- ----------------------------
DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint UNSIGNED NOT NULL,
  `reserved_at` int UNSIGNED NULL DEFAULT NULL,
  `available_at` int UNSIGNED NOT NULL,
  `created_at` int UNSIGNED NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `jobs_queue_index`(`queue` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of jobs
-- ----------------------------

-- ----------------------------
-- Table structure for lich_lam_viecs
-- ----------------------------
DROP TABLE IF EXISTS `lich_lam_viecs`;
CREATE TABLE `lich_lam_viecs`  (
  `lich_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `tu_ngay` date NOT NULL,
  `den_ngay` date NOT NULL,
  `phien_ban` int UNSIGNED NOT NULL DEFAULT 1,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tao_boi` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`lich_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 16 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of lich_lam_viecs
-- ----------------------------
INSERT INTO `lich_lam_viecs` VALUES (1, '2026-10-19', '2026-10-25', 1, 'APPROVED', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (2, '2026-10-26', '2026-11-01', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (3, '2026-11-02', '2026-11-08', 6, 'CONFIRMED', 1, NULL, '2026-11-04 13:29:24');
INSERT INTO `lich_lam_viecs` VALUES (4, '2026-11-09', '2026-11-15', 5, 'CONFIRMED', 1, NULL, '2026-11-04 13:56:32');
INSERT INTO `lich_lam_viecs` VALUES (5, '2026-11-16', '2026-11-22', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (6, '2026-11-23', '2026-11-29', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (7, '2026-11-30', '2026-12-06', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (8, '2026-12-07', '2026-12-13', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (9, '2026-12-14', '2026-12-20', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (10, '2026-12-21', '2026-12-27', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (11, '2026-12-28', '2027-01-03', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (12, '2027-01-04', '2027-01-10', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (13, '2027-01-11', '2027-01-17', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (14, '2027-01-18', '2027-01-24', 1, 'DRAFT', 1, NULL, NULL);
INSERT INTO `lich_lam_viecs` VALUES (15, '2027-01-25', '2027-01-31', 1, 'DRAFT', 1, NULL, NULL);

-- ----------------------------
-- Table structure for migrations
-- ----------------------------
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 29 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of migrations
-- ----------------------------
INSERT INTO `migrations` VALUES (1, '0001_01_01_000000_create_users_table', 1);
INSERT INTO `migrations` VALUES (2, '0001_01_01_000001_create_cache_table', 1);
INSERT INTO `migrations` VALUES (3, '0001_01_01_000002_create_jobs_table', 1);
INSERT INTO `migrations` VALUES (4, '2026_09_20_105318_create_personal_access_tokens_table', 1);
INSERT INTO `migrations` VALUES (5, '2026_10_13_140456_create_tai_khoans_table', 1);
INSERT INTO `migrations` VALUES (6, '2026_10_13_140508_create_nhan_viens_table', 1);
INSERT INTO `migrations` VALUES (7, '2026_10_13_140537_create_nhu_cau_cas_table', 1);
INSERT INTO `migrations` VALUES (8, '2026_10_13_140548_create_phan_cong_cas_table', 1);
INSERT INTO `migrations` VALUES (9, '2026_10_13_140605_create_lich_lam_viecs_table', 1);
INSERT INTO `migrations` VALUES (10, '2026_10_13_140626_create_dang_ky_ca_kha_dungs_table', 1);
INSERT INTO `migrations` VALUES (11, '2026_10_13_140642_create_role_tags_table', 1);
INSERT INTO `migrations` VALUES (12, '2026_10_13_140658_create_ca_maus_table', 1);
INSERT INTO `migrations` VALUES (13, '2026_10_13_140710_create_bang_luongs_table', 1);
INSERT INTO `migrations` VALUES (14, '2026_10_13_140722_create_cham_congs_table', 1);
INSERT INTO `migrations` VALUES (15, '2026_10_13_140732_create_ca_trongs_table', 1);
INSERT INTO `migrations` VALUES (16, '2026_10_13_140744_create_dang_ky_ca_trongs_table', 1);
INSERT INTO `migrations` VALUES (17, '2026_10_13_140801_create_tuan_dang_kis_table', 1);
INSERT INTO `migrations` VALUES (18, '2026_10_13_140813_create_yeu_cau_nghis_table', 1);
INSERT INTO `migrations` VALUES (19, '2026_10_13_140824_create_yeu_cau_doi_cas_table', 1);
INSERT INTO `migrations` VALUES (20, '2026_10_20_135111_create_rang_buoc_table', 2);
INSERT INTO `migrations` VALUES (21, '2026_10_20_140206_update_rang_buoc_table', 3);
INSERT INTO `migrations` VALUES (22, '2026_10_20_215500_add_he_so_luong_to_ca_maus_table', 4);
INSERT INTO `migrations` VALUES (24, '2026_10_23_153507_update_dang_ky_ca_kha_dungs_table', 5);
INSERT INTO `migrations` VALUES (25, '2026_11_04_000001_add_must_change_password_to_tai_khoans_table', 6);
INSERT INTO `migrations` VALUES (28, '2026_11_04_000004_enhance_ca_trongs_and_dang_ky_ca_trongs_table', 7);

-- ----------------------------
-- Table structure for nhan_viens
-- ----------------------------
DROP TABLE IF EXISTS `nhan_viens`;
CREATE TABLE `nhan_viens`  (
  `nhan_vien_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `hinh_anh` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `role_tag_id` bigint UNSIGNED NOT NULL,
  `tai_khoan_id` bigint UNSIGNED NULL DEFAULT NULL,
  `ho_ten` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `so_dien_thoai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `ngay_sinh` date NULL DEFAULT NULL,
  `loai_hop_dong` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `muc_luong_gio` decimal(12, 2) NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`nhan_vien_id`) USING BTREE,
  UNIQUE INDEX `nhan_viens_tai_khoan_id_unique`(`tai_khoan_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 30 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of nhan_viens
-- ----------------------------
INSERT INTO `nhan_viens` VALUES (1, NULL, 1, 1, 'Nguyễn Minh Quân', '0900000001', '1991-02-02', 'PART_TIME', 40000.00, 'ACTIVE', NULL, '2026-10-21 04:49:23');
INSERT INTO `nhan_viens` VALUES (2, NULL, 2, 2, 'Trần Minh Anh', '0900000002', '1992-03-03', 'PART_TIME', 24000.00, 'ACTIVE', NULL, '2026-11-04 10:50:17');
INSERT INTO `nhan_viens` VALUES (3, NULL, 3, 3, 'Lê Hoàng Nam', '0900000003', '1993-04-04', 'PART_TIME', 25000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (4, NULL, 2, 4, 'Phạm Ngọc Linh', '0900000004', '1994-05-05', 'PART_TIME', 26000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (5, NULL, 3, 5, 'Võ Gia Huy', '0900000005', '1995-06-06', 'PART_TIME', 22000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (6, NULL, 2, 6, 'Đặng Thu Hà', '0900000006', '1996-07-07', 'PART_TIME', 23000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (7, NULL, 3, 7, 'Bùi Quốc Bảo', '0900000007', '1997-08-08', 'PART_TIME', 24000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (8, NULL, 2, 8, 'Đỗ Khánh Vy', '0900000008', '1998-09-09', 'PART_TIME', 25000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (9, NULL, 3, 9, 'Phan Đức Minh', '0900000009', '1999-10-10', 'PART_TIME', 26000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (10, NULL, 2, 10, 'Ngô Thảo My', '0900000010', '1990-11-11', 'PART_TIME', 22000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (11, NULL, 3, 11, 'Huỳnh Nhật Long', '0900000011', '1991-12-12', 'PART_TIME', 23000.00, 'ACTIVE', NULL, '2026-11-04 11:08:04');
INSERT INTO `nhan_viens` VALUES (12, NULL, 2, 12, 'Dương Bảo Trân', '0900000012', '1992-01-13', 'PART_TIME', 24000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (13, NULL, 3, 13, 'Trương Thành Đạt', '0900000013', '1993-02-14', 'PART_TIME', 25000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (14, NULL, 2, 14, 'Lý Phương Nhi', '0900000014', '1994-03-15', 'PART_TIME', 26000.00, 'ACTIVE', NULL, '2026-10-21 05:02:20');
INSERT INTO `nhan_viens` VALUES (15, NULL, 3, 15, 'Mai Anh Tuấn', '0900000015', '1995-04-16', 'PART_TIME', 22000.00, 'ACTIVE', NULL, NULL);
INSERT INTO `nhan_viens` VALUES (16, NULL, 4, 21, 'bảo lê', '0988888888', '2000-10-14', 'PART_TIME', 28000.00, 'ACTIVE', '2026-10-18 16:29:17', '2026-10-21 05:13:24');
INSERT INTO `nhan_viens` VALUES (17, NULL, 4, 17, 'Nguyễn Văn Test', '0912345678', '2026-10-21', 'PART_TIME', 25000.00, 'ACTIVE', '2026-10-18 16:31:26', '2026-11-03 13:03:16');
INSERT INTO `nhan_viens` VALUES (18, NULL, 4, 18, 'Tuấn Lê', '0852830905', '2005-10-08', 'PART_TIME', 28000.00, 'ACTIVE', '2026-10-18 16:40:21', '2026-11-03 13:05:01');
INSERT INTO `nhan_viens` VALUES (19, NULL, 4, 19, 'Tuấn Lê Hà Đức', '0912345678', '2000-10-14', 'PART_TIME', 28000.00, 'ACTIVE', '2026-10-20 16:38:36', '2026-10-20 16:38:36');
INSERT INTO `nhan_viens` VALUES (20, NULL, 4, 22, 'tôi là ai', '0905123458', '2000-10-20', 'PART_TIME', 28000.00, 'ACTIVE', '2026-10-21 05:14:08', '2026-10-21 05:14:39');
INSERT INTO `nhan_viens` VALUES (25, NULL, 4, 26, 'Lê Văn C', '0912345677', '2000-02-22', 'PART_TIME', 20000.00, 'ACTIVE', '2026-11-04 06:45:18', '2026-11-04 06:45:18');
INSERT INTO `nhan_viens` VALUES (26, NULL, 4, 27, 'Trần Văn A', '0852830905', '2005-02-22', 'PART_TIME', 28000.00, 'ACTIVE', '2026-11-04 08:11:47', '2026-11-04 08:11:47');
INSERT INTO `nhan_viens` VALUES (29, NULL, 4, 29, 'Hà THị Nhi', '0912345678', '2000-10-22', 'PART_TIME', 25000.00, 'ACTIVE', '2026-11-05 05:30:19', '2026-11-05 05:30:46');

-- ----------------------------
-- Table structure for nhu_cau_cas
-- ----------------------------
DROP TABLE IF EXISTS `nhu_cau_cas`;
CREATE TABLE `nhu_cau_cas`  (
  `nhu_cau_ca_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ca_mau_id` bigint UNSIGNED NOT NULL,
  `ngay_lam` date NOT NULL,
  `so_luong_can` int UNSIGNED NOT NULL,
  `role_tag_id` bigint UNSIGNED NOT NULL,
  `ghi_chu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`nhu_cau_ca_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1000441 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of nhu_cau_cas
-- ----------------------------
INSERT INTO `nhu_cau_cas` VALUES (1, 1, '2026-10-19', 2, 3, 'Nhu cầu nhân sự mẫu #1', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (2, 2, '2026-10-20', 3, 2, 'Nhu cầu nhân sự mẫu #2', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (3, 3, '2026-10-21', 1, 3, 'Nhu cầu nhân sự mẫu #3', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (4, 4, '2026-10-22', 2, 2, 'Nhu cầu nhân sự mẫu #4', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (5, 5, '2026-10-23', 3, 3, 'Nhu cầu nhân sự mẫu #5', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (6, 6, '2026-10-24', 1, 2, 'Nhu cầu nhân sự mẫu #6', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (7, 7, '2026-10-25', 2, 3, 'Nhu cầu nhân sự mẫu #7', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (8, 8, '2026-10-19', 3, 2, 'Nhu cầu nhân sự mẫu #8', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (9, 9, '2026-10-20', 1, 3, 'Nhu cầu nhân sự mẫu #9', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (10, 10, '2026-10-21', 2, 2, 'Nhu cầu nhân sự mẫu #10', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (11, 11, '2026-10-22', 3, 3, 'Nhu cầu nhân sự mẫu #11', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (12, 12, '2026-10-23', 1, 2, 'Nhu cầu nhân sự mẫu #12', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (13, 13, '2026-10-24', 2, 3, 'Nhu cầu nhân sự mẫu #13', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (14, 14, '2026-10-25', 3, 2, 'Nhu cầu nhân sự mẫu #14', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (15, 15, '2026-10-19', 1, 3, 'Nhu cầu nhân sự mẫu #15', NULL, NULL);
INSERT INTO `nhu_cau_cas` VALUES (541, 1, '2026-11-16', 3, 4, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (542, 1, '2026-11-16', 2, 2, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (543, 1, '2026-11-16', 1, 3, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (544, 1, '2026-11-17', 3, 4, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (545, 1, '2026-11-17', 2, 2, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (546, 1, '2026-11-17', 1, 3, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (547, 1, '2026-11-18', 3, 4, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (548, 1, '2026-11-18', 2, 2, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (549, 1, '2026-11-18', 1, 3, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (550, 1, '2026-11-19', 3, 4, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (551, 1, '2026-11-19', 2, 2, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (552, 1, '2026-11-19', 1, 3, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (553, 1, '2026-11-20', 3, 4, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (554, 1, '2026-11-20', 2, 2, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (555, 1, '2026-11-20', 1, 3, 'Nhu cầu tuần 2026-11-16 - Ngày thường', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (556, 1, '2026-11-21', 3, 4, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (557, 1, '2026-11-21', 2, 2, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (558, 1, '2026-11-21', 1, 3, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (559, 1, '2026-11-22', 3, 4, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (560, 1, '2026-11-22', 2, 2, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (561, 1, '2026-11-22', 1, 3, 'Nhu cầu tuần 2026-11-16 - Cuối tuần (dùng chung)', '2026-11-03 15:37:44', '2026-11-03 15:37:44');
INSERT INTO `nhu_cau_cas` VALUES (1000315, 1, '2026-11-09', 2, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:32', '2026-11-04 13:55:32');
INSERT INTO `nhu_cau_cas` VALUES (1000316, 1, '2026-11-09', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:32', '2026-11-04 13:55:32');
INSERT INTO `nhu_cau_cas` VALUES (1000317, 1, '2026-11-09', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000318, 2, '2026-11-09', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000319, 2, '2026-11-09', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000320, 2, '2026-11-09', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000321, 3, '2026-11-09', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000322, 3, '2026-11-09', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000323, 3, '2026-11-09', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000324, 1, '2026-11-10', 2, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000325, 1, '2026-11-10', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000326, 1, '2026-11-10', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000327, 2, '2026-11-10', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000328, 2, '2026-11-10', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000329, 2, '2026-11-10', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000330, 3, '2026-11-10', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000331, 3, '2026-11-10', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000332, 3, '2026-11-10', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000333, 1, '2026-11-11', 2, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000334, 1, '2026-11-11', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000335, 1, '2026-11-11', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000336, 2, '2026-11-11', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000337, 2, '2026-11-11', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000338, 2, '2026-11-11', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000339, 3, '2026-11-11', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000340, 3, '2026-11-11', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000341, 3, '2026-11-11', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000342, 1, '2026-11-12', 2, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000343, 1, '2026-11-12', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000344, 1, '2026-11-12', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000345, 2, '2026-11-12', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000346, 2, '2026-11-12', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000347, 2, '2026-11-12', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000348, 3, '2026-11-12', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000349, 3, '2026-11-12', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000350, 3, '2026-11-12', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000351, 1, '2026-11-13', 2, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000352, 1, '2026-11-13', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000353, 1, '2026-11-13', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000354, 2, '2026-11-13', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000355, 2, '2026-11-13', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000356, 2, '2026-11-13', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000357, 3, '2026-11-13', 3, 4, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000358, 3, '2026-11-13', 2, 2, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000359, 3, '2026-11-13', 1, 3, 'Nhu cầu tuần 2026-11-09 - Ngày thường', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000360, 1, '2026-11-14', 2, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000361, 1, '2026-11-14', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000362, 1, '2026-11-14', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000363, 2, '2026-11-14', 3, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000364, 2, '2026-11-14', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000365, 2, '2026-11-14', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000366, 3, '2026-11-14', 3, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000367, 3, '2026-11-14', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000368, 3, '2026-11-14', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000369, 1, '2026-11-15', 2, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000370, 1, '2026-11-15', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000371, 1, '2026-11-15', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000372, 2, '2026-11-15', 3, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000373, 2, '2026-11-15', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000374, 2, '2026-11-15', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000375, 3, '2026-11-15', 3, 4, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000376, 3, '2026-11-15', 2, 2, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000377, 3, '2026-11-15', 1, 3, 'Nhu cầu tuần 2026-11-09 - Cuối tuần (dùng chung)', '2026-11-04 13:55:33', '2026-11-04 13:55:33');
INSERT INTO `nhu_cau_cas` VALUES (1000378, 1, '2026-11-02', 2, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000379, 1, '2026-11-02', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000380, 1, '2026-11-02', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000381, 2, '2026-11-02', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000382, 2, '2026-11-02', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000383, 2, '2026-11-02', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000384, 3, '2026-11-02', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000385, 3, '2026-11-02', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000386, 3, '2026-11-02', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000387, 1, '2026-11-03', 2, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000388, 1, '2026-11-03', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000389, 1, '2026-11-03', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000390, 2, '2026-11-03', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000391, 2, '2026-11-03', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000392, 2, '2026-11-03', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000393, 3, '2026-11-03', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000394, 3, '2026-11-03', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000395, 3, '2026-11-03', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000396, 1, '2026-11-04', 2, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000397, 1, '2026-11-04', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000398, 1, '2026-11-04', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000399, 2, '2026-11-04', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000400, 2, '2026-11-04', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000401, 2, '2026-11-04', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000402, 3, '2026-11-04', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000403, 3, '2026-11-04', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000404, 3, '2026-11-04', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000405, 1, '2026-11-05', 2, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000406, 1, '2026-11-05', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000407, 1, '2026-11-05', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000408, 2, '2026-11-05', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000409, 2, '2026-11-05', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000410, 2, '2026-11-05', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000411, 3, '2026-11-05', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000412, 3, '2026-11-05', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000413, 3, '2026-11-05', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000414, 1, '2026-11-06', 2, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000415, 1, '2026-11-06', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000416, 1, '2026-11-06', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000417, 2, '2026-11-06', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000418, 2, '2026-11-06', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000419, 2, '2026-11-06', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000420, 3, '2026-11-06', 3, 4, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000421, 3, '2026-11-06', 2, 2, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000422, 3, '2026-11-06', 1, 3, 'Nhu cầu tuần 2026-11-02 - Ngày thường', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000423, 1, '2026-11-07', 2, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000424, 1, '2026-11-07', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000425, 1, '2026-11-07', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000426, 2, '2026-11-07', 3, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000427, 2, '2026-11-07', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000428, 2, '2026-11-07', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000429, 3, '2026-11-07', 3, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000430, 3, '2026-11-07', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000431, 3, '2026-11-07', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000432, 1, '2026-11-08', 2, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000433, 1, '2026-11-08', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000434, 1, '2026-11-08', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000435, 2, '2026-11-08', 3, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000436, 2, '2026-11-08', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000437, 2, '2026-11-08', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000438, 3, '2026-11-08', 3, 4, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000439, 3, '2026-11-08', 2, 2, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');
INSERT INTO `nhu_cau_cas` VALUES (1000440, 3, '2026-11-08', 1, 3, 'Nhu cầu tuần 2026-11-02 - Cuối tuần (dùng chung)', '2026-11-05 11:43:56', '2026-11-05 11:43:56');

-- ----------------------------
-- Table structure for password_reset_tokens
-- ----------------------------
DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens`  (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of password_reset_tokens
-- ----------------------------

-- ----------------------------
-- Table structure for personal_access_tokens
-- ----------------------------
DROP TABLE IF EXISTS `personal_access_tokens`;
CREATE TABLE `personal_access_tokens`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint UNSIGNED NOT NULL,
  `name` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `personal_access_tokens_token_unique`(`token` ASC) USING BTREE,
  INDEX `personal_access_tokens_tokenable_type_tokenable_id_index`(`tokenable_type` ASC, `tokenable_id` ASC) USING BTREE,
  INDEX `personal_access_tokens_expires_at_index`(`expires_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 63 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of personal_access_tokens
-- ----------------------------
INSERT INTO `personal_access_tokens` VALUES (1, 'App\\Models\\TaiKhoan', 1, 'token_auth', '9b2f6fc755a7ee1372eee226a6fbc400742d39ecd4a49d24259c2d8556a037bc', '[\"*\"]', NULL, NULL, '2026-10-18 16:34:49', '2026-10-18 16:34:49');
INSERT INTO `personal_access_tokens` VALUES (3, 'App\\Models\\TaiKhoan', 2, 'token_auth', 'ee0fb6ea9fb4cc554ea94d816a693d802d2b140e13f2e620c94c7e6fca4c8bda', '[\"*\"]', '2026-10-20 13:06:33', NULL, '2026-10-20 13:06:33', '2026-10-20 13:06:33');
INSERT INTO `personal_access_tokens` VALUES (4, 'App\\Models\\TaiKhoan', 1, 'token_auth', '00b0a381cd8cf404253b97eb31d535ac7191b69814fcb21526b2bbc0d388072d', '[\"*\"]', '2026-10-20 13:06:34', NULL, '2026-10-20 13:06:34', '2026-10-20 13:06:34');
INSERT INTO `personal_access_tokens` VALUES (6, 'App\\Models\\TaiKhoan', 1, 'token_auth', '60a6b9a5ecf694874cf48a815c5f3c587accd77620535392d52e4537750d3c33', '[\"*\"]', '2026-10-20 15:03:52', NULL, '2026-10-20 15:03:48', '2026-10-20 15:03:52');
INSERT INTO `personal_access_tokens` VALUES (7, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'fb0271096bf9bb65b4edfd120c235569ad9e4f15c3460a4c0d048a780b957d92', '[\"*\"]', '2026-10-20 15:05:20', NULL, '2026-10-20 15:05:19', '2026-10-20 15:05:20');
INSERT INTO `personal_access_tokens` VALUES (8, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'e6ea23204bd572beae800e6a94194ae4c9691de8a5eec760954116351681b5f2', '[\"*\"]', '2026-10-20 15:05:53', NULL, '2026-10-20 15:05:52', '2026-10-20 15:05:53');
INSERT INTO `personal_access_tokens` VALUES (11, 'App\\Models\\TaiKhoan', 1, 'token_auth', '8c13601d0aeeda36d058dfce5cc4796a589e1aab4c768df47c453053e37863b0', '[\"*\"]', '2026-10-20 16:47:31', NULL, '2026-10-20 16:24:14', '2026-10-20 16:47:31');
INSERT INTO `personal_access_tokens` VALUES (12, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'c589a702380d99872b942394f46233023be5f31486a303b09ab2aecbeb4d5c55', '[\"*\"]', '2026-10-20 17:14:20', NULL, '2026-10-20 16:48:39', '2026-10-20 17:14:20');
INSERT INTO `personal_access_tokens` VALUES (13, 'App\\Models\\TaiKhoan', 23, 'token_auth', '5d54defb2eb66c2bbc57df89231f910850a36651af6908daeadff7b0db878471', '[\"*\"]', NULL, NULL, '2026-10-21 05:19:01', '2026-10-21 05:19:01');
INSERT INTO `personal_access_tokens` VALUES (15, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'bdde02c6fbb6b93edc7a0dc6a5e3122c89d05c4b864d176fd9c16bf9854d1274', '[\"*\"]', '2026-10-23 02:43:58', NULL, '2026-10-23 02:14:03', '2026-10-23 02:43:58');
INSERT INTO `personal_access_tokens` VALUES (17, 'App\\Models\\TaiKhoan', 1, 'token_auth', '70286f6f84738b5991aa15b74c799bddbadf9f7bd9a372f73fa52f85ce5a72c2', '[\"*\"]', '2026-10-24 14:28:28', NULL, '2026-10-23 15:28:24', '2026-10-24 14:28:28');
INSERT INTO `personal_access_tokens` VALUES (18, 'App\\Models\\TaiKhoan', 1, 'token_auth', '7e1b60d8103f635770f206fbcd9c5e10404a18c76a08feb93738bb8ea6c58548', '[\"*\"]', NULL, NULL, '2026-11-03 13:03:13', '2026-11-03 13:03:13');
INSERT INTO `personal_access_tokens` VALUES (19, 'App\\Models\\TaiKhoan', 18, 'token_auth', 'bae8f86bbe6093f095ed10995631bc2c1255cd84018af1a9b78321233e2b18a7', '[\"*\"]', NULL, NULL, '2026-11-03 13:03:14', '2026-11-03 13:03:14');
INSERT INTO `personal_access_tokens` VALUES (21, 'App\\Models\\TaiKhoan', 18, 'token_auth', '4eee28604f68f87a54bb297b8d81e92fa5c33cfe71027c0645580d5f14d4cca3', '[\"*\"]', NULL, NULL, '2026-11-03 13:03:15', '2026-11-03 13:03:15');
INSERT INTO `personal_access_tokens` VALUES (22, 'App\\Models\\TaiKhoan', 18, 'token_auth', 'a7a8067102be74468178dd9c5d5d1875fd353e9061e4b805b7d05205793ad277', '[\"*\"]', NULL, NULL, '2026-11-03 13:03:16', '2026-11-03 13:03:16');
INSERT INTO `personal_access_tokens` VALUES (23, 'App\\Models\\TaiKhoan', 1, 'token_auth', '7aac3ed1805f56d4a24db37411800213fa47293995b98b3b458d751ed5bd4170', '[\"*\"]', NULL, NULL, '2026-11-03 13:04:58', '2026-11-03 13:04:58');
INSERT INTO `personal_access_tokens` VALUES (24, 'App\\Models\\TaiKhoan', 18, 'token_auth', 'b1b2436b8464bf92e2f63b484c03d202685690b9cb3223471544bf9ae644afbc', '[\"*\"]', NULL, NULL, '2026-11-03 13:04:59', '2026-11-03 13:04:59');
INSERT INTO `personal_access_tokens` VALUES (26, 'App\\Models\\TaiKhoan', 18, 'token_auth', 'e56c14b0215ccec29c408d39741f01363f5a517f96d745aa08ae5d94026844f2', '[\"*\"]', NULL, NULL, '2026-11-03 13:04:59', '2026-11-03 13:04:59');
INSERT INTO `personal_access_tokens` VALUES (27, 'App\\Models\\TaiKhoan', 18, 'token_auth', '9ae25ab5cff833ff33a1a8a4bc84a6e1c1bc99c93542929bf2bb335ce99d54d4', '[\"*\"]', '2026-11-03 13:05:01', NULL, '2026-11-03 13:05:01', '2026-11-03 13:05:01');
INSERT INTO `personal_access_tokens` VALUES (30, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'a9405d81f42dbf62e60c4c3fb43c45ec1eef7b574405e2435c55c8a667f40c80', '[\"*\"]', '2026-11-03 16:21:31', NULL, '2026-11-03 13:11:13', '2026-11-03 16:21:31');
INSERT INTO `personal_access_tokens` VALUES (31, 'App\\Models\\TaiKhoan', 7, 'token_auth', 'cd8bd206ed63368528d1160591b37d37849853e99c0904e4ec7a1d07fc16bf6c', '[\"*\"]', '2026-11-03 14:45:30', NULL, '2026-11-03 13:15:55', '2026-11-03 14:45:30');
INSERT INTO `personal_access_tokens` VALUES (32, 'App\\Models\\TaiKhoan', 1, 'test_mgr', '2ed6152b13bcdc5ccb732b4ec278d8152fda4d1427503d5d649e7eb8e12a1bae', '[\"*\"]', NULL, NULL, '2026-11-03 13:47:12', '2026-11-03 13:47:12');
INSERT INTO `personal_access_tokens` VALUES (33, 'App\\Models\\TaiKhoan', 2, 'test_staff', '12e242e7878a4e8ed537943deec42ff916a2c2748715a2aa564d3690827ca848', '[\"*\"]', NULL, NULL, '2026-11-03 13:47:12', '2026-11-03 13:47:12');
INSERT INTO `personal_access_tokens` VALUES (34, 'App\\Models\\TaiKhoan', 1, 'live_mgr', 'e64d8cfa864e3bc0685ae81346bf824b5d5e4bf56652e242471d072874816b14', '[\"*\"]', NULL, NULL, '2026-11-03 14:21:04', '2026-11-03 14:21:04');
INSERT INTO `personal_access_tokens` VALUES (35, 'App\\Models\\TaiKhoan', 2, 'live_staff', 'b564bafaa6c5feefeae7fda424e109e251d141505f686eba9ef63c90f4419362', '[\"*\"]', NULL, NULL, '2026-11-03 14:21:04', '2026-11-03 14:21:04');
INSERT INTO `personal_access_tokens` VALUES (36, 'App\\Models\\TaiKhoan', 1, 'live_mgr', 'd1ecbb5fc7a241c0c039a3d0c0e6822547ca2977fe73f8d7ac7a68e428202f04', '[\"*\"]', NULL, NULL, '2026-11-03 14:21:24', '2026-11-03 14:21:24');
INSERT INTO `personal_access_tokens` VALUES (37, 'App\\Models\\TaiKhoan', 2, 'live_staff', '3d906465eca05827f628f483cc964de350cbc51fcf163ea1e5f6d9c0862f19be', '[\"*\"]', NULL, NULL, '2026-11-03 14:21:24', '2026-11-03 14:21:24');
INSERT INTO `personal_access_tokens` VALUES (38, 'App\\Models\\TaiKhoan', 1, 'live_mgr', '204bbbed9763bf447fcaff346360d3135f38a168d9d8f8eac2c0991cd6eec85b', '[\"*\"]', NULL, NULL, '2026-11-03 14:22:03', '2026-11-03 14:22:03');
INSERT INTO `personal_access_tokens` VALUES (39, 'App\\Models\\TaiKhoan', 2, 'live_staff', '51bc654b9d639556857613cc22f84f9d21c67005597b0c43e22b13ecd0964d6d', '[\"*\"]', NULL, NULL, '2026-11-03 14:22:03', '2026-11-03 14:22:03');
INSERT INTO `personal_access_tokens` VALUES (40, 'App\\Models\\TaiKhoan', 1, 'live_mgr', 'd98b0248f3cd1a66217c3bf62f21a8e8b0bd260dda9ac374afbe9dd7e0a75d11', '[\"*\"]', NULL, NULL, '2026-11-03 14:22:38', '2026-11-03 14:22:38');
INSERT INTO `personal_access_tokens` VALUES (41, 'App\\Models\\TaiKhoan', 2, 'live_staff', '7cf0f6d9595b03a20f297bf922d90335c28f3d668faf608fdd12a535359f9c05', '[\"*\"]', NULL, NULL, '2026-11-03 14:22:38', '2026-11-03 14:22:38');
INSERT INTO `personal_access_tokens` VALUES (42, 'App\\Models\\TaiKhoan', 1, 'live_mgr', '5fc790d11c0fc7a24dde9d79f051af49fab3b35c568fa58cce3e08fe2e954bd9', '[\"*\"]', NULL, NULL, '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `personal_access_tokens` VALUES (43, 'App\\Models\\TaiKhoan', 2, 'live_staff', 'c8809fca901ae5fe41c8072644ab0ef0179768a633e4878f0459ae25a272a6af', '[\"*\"]', NULL, NULL, '2026-11-03 14:26:15', '2026-11-03 14:26:15');
INSERT INTO `personal_access_tokens` VALUES (44, 'App\\Models\\TaiKhoan', 1, 'test_mgr', '892c7af89418b95056f1c4f4b3cbcea421e4d02b532673a4ac4534752fed3200', '[\"*\"]', NULL, NULL, '2026-11-03 14:44:24', '2026-11-03 14:44:24');
INSERT INTO `personal_access_tokens` VALUES (45, 'App\\Models\\TaiKhoan', 2, 'token_auth', 'e3b3b634ec3a6ce87162aab0b4483697c51d2d4e8aa8aab789530c70768ec948', '[\"*\"]', '2026-11-03 15:17:44', NULL, '2026-11-03 15:16:57', '2026-11-03 15:17:44');
INSERT INTO `personal_access_tokens` VALUES (46, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'fe3291944a2b2e0727185b7bc0b773f9a2cfc8174790eac6e39e6f9ecec8d94c', '[\"*\"]', '2026-11-03 17:23:20', NULL, '2026-11-03 16:22:09', '2026-11-03 17:23:20');
INSERT INTO `personal_access_tokens` VALUES (47, 'App\\Models\\TaiKhoan', 1, 'token_auth', '7948296873e9a689751dbc164246166deb4765f4bd07d7f25c124af9680ed9a6', '[\"*\"]', '2026-11-03 18:41:24', NULL, '2026-11-03 17:25:39', '2026-11-03 18:41:24');
INSERT INTO `personal_access_tokens` VALUES (48, 'App\\Models\\TaiKhoan', 15, 'token_auth', 'afbb723562fe7a736e8833a889fbf638738554ee04c209b6706f88512f6e587f', '[\"*\"]', '2026-11-03 18:37:59', NULL, '2026-11-03 18:37:41', '2026-11-03 18:37:59');
INSERT INTO `personal_access_tokens` VALUES (50, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'd84527f7432fc61db96aed347f8a0497ac818603706facb3e61d21b8703b2f98', '[\"*\"]', '2026-11-04 13:59:32', NULL, '2026-11-04 05:47:11', '2026-11-04 13:59:32');
INSERT INTO `personal_access_tokens` VALUES (51, 'App\\Models\\TaiKhoan', 24, 'token_auth', 'a78a4c267226a4cf830d03d7e0f6c517291e94b8de183806f8c929d56fcc86ed', '[\"*\"]', NULL, NULL, '2026-11-04 06:38:13', '2026-11-04 06:38:13');
INSERT INTO `personal_access_tokens` VALUES (52, 'App\\Models\\TaiKhoan', 24, 'token_auth', '02dfe4e6ca33aba0941950d2139447ce44743507e118d93829f96f8933273189', '[\"*\"]', NULL, NULL, '2026-11-04 06:38:15', '2026-11-04 06:38:15');
INSERT INTO `personal_access_tokens` VALUES (56, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'cbbb12cb8e32b049736775280eb265c8a23cba7942e670c0ca58bd75b5b4d06a', '[\"*\"]', '2026-11-04 11:34:55', NULL, '2026-11-04 10:57:23', '2026-11-04 11:34:55');
INSERT INTO `personal_access_tokens` VALUES (57, 'App\\Models\\TaiKhoan', 27, 'token_auth', '6a78daa53f805139fa1f6eb789ccb6a8e72dc7bf3d600207838af203f0d77a9a', '[\"*\"]', '2026-11-04 16:49:55', NULL, '2026-11-04 11:14:54', '2026-11-04 16:49:55');
INSERT INTO `personal_access_tokens` VALUES (58, 'App\\Models\\TaiKhoan', 18, 'token_auth', '5986d1af038eb9223104fcae6b8d574404c7e9480ad153a0aaa150df27f4f3ef', '[\"*\"]', '2026-11-05 11:42:54', NULL, '2026-11-05 03:47:40', '2026-11-05 11:42:54');
INSERT INTO `personal_access_tokens` VALUES (59, 'App\\Models\\TaiKhoan', 1, 'token_auth', 'fb9d43a3d1e18733267ae8c5f9bf5b5b91481591611dca2a2cbfb9deb0d17cf0', '[\"*\"]', '2026-11-05 14:02:25', NULL, '2026-11-05 03:49:53', '2026-11-05 14:02:25');
INSERT INTO `personal_access_tokens` VALUES (60, 'App\\Models\\TaiKhoan', 17, 'token_auth', 'b8440c6c42b88323534c181211f5f0b9f4804b0c8d7bda3cbb4e007272af74d8', '[\"*\"]', '2026-11-05 11:43:10', NULL, '2026-11-05 04:47:14', '2026-11-05 11:43:10');
INSERT INTO `personal_access_tokens` VALUES (61, 'App\\Models\\TaiKhoan', 27, 'token_auth', '62b72642388c94212323762b5fbd61912862db832093d3c5547283eb28c5ac46', '[\"*\"]', '2026-11-05 05:38:44', NULL, '2026-11-05 05:38:39', '2026-11-05 05:38:44');
INSERT INTO `personal_access_tokens` VALUES (62, 'App\\Models\\TaiKhoan', 29, 'token_auth', '6531534b830d5b1788b2186016f6e606d03f32a9750526310ef9b9f647beb367', '[\"*\"]', '2026-11-05 11:42:37', NULL, '2026-11-05 05:39:21', '2026-11-05 11:42:37');

-- ----------------------------
-- Table structure for phan_cong_cas
-- ----------------------------
DROP TABLE IF EXISTS `phan_cong_cas`;
CREATE TABLE `phan_cong_cas`  (
  `phan_cong_ca_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `lich_id` bigint UNSIGNED NOT NULL,
  `nhu_cau_ca_id` bigint UNSIGNED NOT NULL,
  `nhan_vien_id` bigint UNSIGNED NOT NULL,
  `ca_mau_id` bigint UNSIGNED NOT NULL,
  `ngay_lam` date NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `xac_nhan` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`phan_cong_ca_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1495 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of phan_cong_cas
-- ----------------------------
INSERT INTO `phan_cong_cas` VALUES (1, 1, 1, 1, 1, '2026-10-19', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (2, 1, 2, 2, 2, '2026-10-20', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (3, 1, 3, 3, 3, '2026-10-21', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (4, 1, 4, 4, 4, '2026-10-22', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (5, 1, 5, 5, 5, '2026-10-23', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (6, 1, 6, 6, 6, '2026-10-24', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (7, 1, 7, 7, 7, '2026-10-25', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (8, 1, 8, 8, 8, '2026-10-19', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (9, 1, 9, 9, 9, '2026-10-20', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (10, 1, 10, 10, 10, '2026-10-21', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (11, 1, 11, 11, 11, '2026-10-22', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (12, 1, 12, 12, 12, '2026-10-23', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (13, 1, 13, 13, 13, '2026-10-24', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (14, 1, 14, 14, 14, '2026-10-25', 'ASSIGNED', 1, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (15, 1, 15, 15, 15, '2026-10-19', 'ASSIGNED', 0, NULL, NULL);
INSERT INTO `phan_cong_cas` VALUES (1138, 3, 1000130, 2, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1139, 3, 1000136, 2, 1, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1140, 3, 1000145, 2, 1, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1141, 3, 1000154, 2, 1, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1142, 3, 1000163, 2, 1, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1143, 3, 1000181, 2, 1, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1144, 3, 1000128, 3, 1, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1145, 3, 1000137, 3, 1, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1146, 3, 1000149, 3, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1147, 3, 1000152, 3, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1148, 3, 1000158, 3, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1149, 3, 1000127, 4, 1, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1150, 3, 1000142, 4, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1151, 3, 1000148, 4, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1152, 3, 1000169, 4, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1153, 3, 1000175, 4, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1154, 3, 1000178, 4, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1155, 3, 1000140, 5, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1156, 3, 1000164, 5, 1, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1157, 3, 1000179, 5, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1158, 3, 1000136, 6, 1, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1159, 3, 1000145, 6, 1, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1160, 3, 1000157, 6, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1161, 3, 1000163, 6, 1, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1162, 3, 1000172, 6, 1, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1163, 3, 1000181, 6, 1, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1164, 3, 1000146, 7, 1, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1165, 3, 1000173, 7, 1, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1166, 3, 1000182, 7, 1, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1167, 3, 1000133, 8, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1168, 3, 1000151, 8, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1169, 3, 1000160, 8, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1170, 3, 1000166, 8, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-05 11:33:35');
INSERT INTO `phan_cong_cas` VALUES (1171, 3, 1000172, 8, 1, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1172, 3, 1000184, 8, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1173, 3, 1000130, 10, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1174, 3, 1000133, 10, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1175, 3, 1000142, 10, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1176, 3, 1000154, 10, 1, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1177, 3, 1000166, 10, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1178, 3, 1000187, 10, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1179, 3, 1000139, 12, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1180, 3, 1000148, 12, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1181, 3, 1000157, 12, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1182, 3, 1000160, 12, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1183, 3, 1000175, 12, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1184, 3, 1000178, 12, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1185, 3, 1000131, 13, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1186, 3, 1000143, 13, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1187, 3, 1000161, 13, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1188, 3, 1000176, 13, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1189, 3, 1000185, 13, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1190, 3, 1000127, 14, 1, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1191, 3, 1000139, 14, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1192, 3, 1000151, 14, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1193, 3, 1000169, 14, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1194, 3, 1000184, 14, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1195, 3, 1000187, 14, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1196, 3, 1000134, 15, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1197, 3, 1000155, 15, 1, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1198, 3, 1000167, 15, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1199, 3, 1000170, 15, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1200, 3, 1000188, 15, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1201, 3, 1000129, 16, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1202, 3, 1000132, 16, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1203, 3, 1000138, 16, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1204, 3, 1000144, 16, 1, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1205, 3, 1000156, 16, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1206, 3, 1000162, 16, 1, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1207, 3, 1000174, 16, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1208, 3, 1000177, 16, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1209, 3, 1000129, 17, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1210, 3, 1000132, 17, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1211, 3, 1000141, 17, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1212, 3, 1000147, 17, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1213, 3, 1000150, 17, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1214, 3, 1000165, 17, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1215, 3, 1000168, 29, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-05 11:37:51');
INSERT INTO `phan_cong_cas` VALUES (1216, 3, 1000183, 17, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1217, 3, 1000186, 17, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1218, 3, 1000138, 18, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1219, 3, 1000141, 18, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1220, 3, 1000147, 18, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1221, 3, 1000150, 18, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1222, 3, 1000159, 17, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-05 04:48:16');
INSERT INTO `phan_cong_cas` VALUES (1223, 3, 1000165, 18, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1224, 3, 1000168, 18, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1225, 3, 1000174, 18, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1226, 3, 1000177, 18, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1227, 3, 1000132, 19, 3, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1228, 3, 1000144, 19, 1, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1229, 3, 1000156, 19, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1230, 3, 1000159, 19, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1231, 3, 1000165, 19, 2, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1232, 3, 1000168, 19, 3, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1233, 3, 1000174, 19, 2, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1234, 3, 1000180, 19, 1, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1235, 3, 1000129, 20, 2, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1236, 3, 1000138, 20, 2, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1237, 3, 1000141, 20, 3, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1238, 3, 1000150, 20, 3, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1239, 3, 1000156, 20, 2, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1240, 3, 1000159, 20, 3, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1241, 3, 1000177, 20, 3, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1242, 3, 1000183, 20, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1243, 3, 1000186, 20, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1244, 3, 1000126, 25, 1, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1245, 3, 1000135, 25, 1, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1246, 3, 1000147, 25, 2, '2026-11-04', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1247, 3, 1000153, 25, 1, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1248, 3, 1000171, 25, 1, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1249, 3, 1000183, 25, 2, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1250, 3, 1000186, 25, 3, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1251, 3, 1000126, 26, 1, '2026-11-02', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1252, 3, 1000135, 26, 1, '2026-11-03', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1253, 3, 1000153, 26, 1, '2026-11-05', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1254, 3, 1000162, 26, 1, '2026-11-06', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1255, 3, 1000171, 26, 1, '2026-11-07', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1256, 3, 1000180, 26, 1, '2026-11-08', 'ASSIGNED', 0, '2026-11-04 13:29:07', '2026-11-04 13:29:07');
INSERT INTO `phan_cong_cas` VALUES (1376, 4, 1000319, 2, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1377, 4, 1000328, 2, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1378, 4, 1000334, 2, 1, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1379, 4, 1000349, 2, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1380, 4, 1000361, 2, 1, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1381, 4, 1000376, 2, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1382, 4, 1000335, 3, 1, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-05 04:14:15');
INSERT INTO `phan_cong_cas` VALUES (1383, 4, 1000359, 3, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1384, 4, 1000365, 3, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1385, 4, 1000316, 4, 1, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1386, 4, 1000331, 4, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1387, 4, 1000343, 4, 1, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1388, 4, 1000352, 4, 1, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1389, 4, 1000367, 4, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1390, 4, 1000376, 4, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1391, 4, 1000332, 5, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1392, 4, 1000344, 5, 1, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1393, 4, 1000374, 5, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1394, 4, 1000325, 6, 1, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1395, 4, 1000337, 6, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1396, 4, 1000343, 6, 1, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1397, 4, 1000358, 6, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1398, 4, 1000367, 6, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1399, 4, 1000373, 6, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1400, 4, 1000320, 7, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1401, 4, 1000350, 7, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1402, 4, 1000362, 7, 1, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1403, 4, 1000316, 8, 1, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1404, 4, 1000331, 8, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1405, 4, 1000340, 8, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1406, 4, 1000346, 8, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1407, 4, 1000352, 8, 1, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1408, 4, 1000373, 8, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1409, 4, 1000323, 9, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1410, 4, 1000338, 9, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1411, 4, 1000371, 9, 1, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1412, 4, 1000319, 10, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1413, 4, 1000322, 10, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1414, 4, 1000328, 10, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1415, 4, 1000337, 10, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1416, 4, 1000364, 10, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1417, 4, 1000370, 10, 1, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1418, 4, 1000326, 11, 1, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1419, 4, 1000347, 11, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1420, 4, 1000377, 11, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1421, 4, 1000325, 12, 1, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1422, 4, 1000340, 12, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1423, 4, 1000346, 12, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1424, 4, 1000349, 12, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1425, 4, 1000355, 12, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1426, 4, 1000361, 12, 1, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1427, 4, 1000329, 13, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1428, 4, 1000353, 13, 1, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1429, 4, 1000368, 13, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1430, 4, 1000322, 14, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1431, 4, 1000334, 14, 1, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1432, 4, 1000355, 14, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1433, 4, 1000358, 14, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1434, 4, 1000364, 14, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1435, 4, 1000370, 14, 1, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1436, 4, 1000317, 15, 1, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1437, 4, 1000341, 15, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1438, 4, 1000356, 15, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1439, 4, 1000324, 16, 1, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1440, 4, 1000336, 16, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1441, 4, 1000339, 16, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1442, 4, 1000345, 16, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1443, 4, 1000351, 16, 1, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1444, 4, 1000366, 16, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1445, 4, 1000372, 16, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1446, 4, 1000375, 16, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1447, 4, 1000321, 17, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1448, 4, 1000327, 17, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1449, 4, 1000330, 17, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1450, 4, 1000336, 17, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1451, 4, 1000339, 17, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1452, 4, 1000357, 17, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1453, 4, 1000366, 17, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1454, 4, 1000372, 17, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1455, 4, 1000375, 17, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1456, 4, 1000318, 18, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1457, 4, 1000321, 18, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1458, 4, 1000327, 18, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1459, 4, 1000333, 18, 1, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1460, 4, 1000342, 18, 1, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1461, 4, 1000357, 18, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1462, 4, 1000363, 18, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1463, 4, 1000366, 18, 3, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1464, 4, 1000318, 19, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1465, 4, 1000321, 19, 3, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1466, 4, 1000333, 19, 1, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1467, 4, 1000348, 19, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1468, 4, 1000354, 19, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1469, 4, 1000357, 19, 3, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1470, 4, 1000363, 19, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1471, 4, 1000369, 19, 1, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1472, 4, 1000315, 20, 1, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1473, 4, 1000330, 20, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1474, 4, 1000336, 20, 2, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1475, 4, 1000339, 20, 3, '2026-11-11', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1476, 4, 1000345, 20, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1477, 4, 1000348, 20, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1478, 4, 1000354, 20, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1479, 4, 1000360, 20, 1, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1480, 4, 1000315, 25, 1, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1481, 4, 1000324, 25, 1, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1482, 4, 1000342, 25, 1, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1483, 4, 1000351, 25, 1, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1484, 4, 1000360, 25, 1, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1485, 4, 1000372, 25, 2, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1486, 4, 1000375, 25, 3, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1487, 4, 1000318, 26, 2, '2026-11-09', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1488, 4, 1000327, 26, 2, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1489, 4, 1000330, 26, 3, '2026-11-10', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1490, 4, 1000345, 26, 2, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1491, 4, 1000348, 26, 3, '2026-11-12', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1492, 4, 1000354, 26, 2, '2026-11-13', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1493, 4, 1000363, 26, 2, '2026-11-14', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');
INSERT INTO `phan_cong_cas` VALUES (1494, 4, 1000369, 26, 1, '2026-11-15', 'ASSIGNED', 0, '2026-11-04 13:56:24', '2026-11-04 13:56:24');

-- ----------------------------
-- Table structure for rang_buoc
-- ----------------------------
DROP TABLE IF EXISTS `rang_buoc`;
CREATE TABLE `rang_buoc`  (
  `id_rang_buoc` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `ma_rang_buoc` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_rang_buoc` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loai_rang_buoc` enum('HARD','SOFT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `gia_tri` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id_rang_buoc`) USING BTREE,
  UNIQUE INDEX `rang_buoc_ma_rang_buoc_unique`(`ma_rang_buoc` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of rang_buoc
-- ----------------------------
INSERT INTO `rang_buoc` VALUES (1, NULL, '2026-11-03 17:02:03', 'MIN_REST_HOURS', 'Thời gian nghỉ tối thiểu giữa 2 ngày làm', 'HARD', '{\"enabled\":true,\"value\":12}');
INSERT INTO `rang_buoc` VALUES (2, NULL, '2026-11-04 05:49:22', 'NO_NIGHT_TO_MORNING', 'Không xếp ca tối rồi ca sáng hôm sau', 'HARD', '{\"enabled\":false}');
INSERT INTO `rang_buoc` VALUES (3, NULL, '2026-11-04 05:49:22', 'MAX_SHIFTS_PER_DAY', 'Số ca tối đa trong một ngày', 'HARD', '{\"enabled\":true,\"value\":2}');
INSERT INTO `rang_buoc` VALUES (4, NULL, '2026-11-04 05:49:22', 'MAX_HOURS_PER_DAY', 'Số giờ làm tối đa mỗi ngày', 'HARD', '{\"enabled\":true,\"value\":9}');
INSERT INTO `rang_buoc` VALUES (5, NULL, '2026-11-04 05:49:22', 'MAX_HOURS_PER_WEEK', 'Số giờ làm tối đa mỗi tuần', 'HARD', '{\"enabled\":true,\"value\":48}');
INSERT INTO `rang_buoc` VALUES (6, NULL, '2026-11-03 15:42:14', 'MAX_CONSECUTIVE_DAYS', 'Số ngày làm liên tiếp tối đa', 'HARD', '{\"enabled\":true,\"value\":6}');
INSERT INTO `rang_buoc` VALUES (7, NULL, '2026-11-03 15:42:14', 'NO_SHIFT_ON_APPROVED_LEAVE', 'Không xếp ca vào ngày nghỉ đã duyệt', 'HARD', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (8, NULL, '2026-11-03 15:42:14', 'MATCH_ROLE_TAG', 'Đúng vai trò chuyên môn (Role_Tag)', 'HARD', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (9, NULL, '2026-11-03 15:42:14', 'FAIR_WORKING_HOURS', 'Phân bổ giờ làm công bằng', 'SOFT', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (10, NULL, '2026-10-20 17:04:56', 'BALANCE_WEEKEND_SHIFTS', 'Chia đều ca cuối tuần', 'SOFT', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (11, NULL, '2026-10-20 17:04:56', 'PREFER_STAFF_AVAILABILITY', 'Ưu tiên nguyện vọng của nhân viên', 'SOFT', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (12, '2026-10-20 16:49:42', '2026-10-20 17:04:56', 'NO_OVERLAP', 'Không xếp trùng ca', 'HARD', '{\"enabled\":true}');
INSERT INTO `rang_buoc` VALUES (13, '2026-11-03 13:51:45', '2026-11-03 13:51:45', 'GENERAL_SETTINGS', 'Cấu hình chung hệ thống', 'SOFT', '{\"availabilityDeadlineDay\":\"friday\",\"availabilityDeadlineTime\":\"23:59\",\"gracePeriodMin\":5,\"holidayMultiplier\":1.5,\"holidays\":[{\"id\":\"h1\",\"date\":\"2026-01-01\",\"name\":\"T\\u1ebft D\\u01b0\\u01a1ng L\\u1ecbch\",\"multiplier\":1.5},{\"id\":\"h2\",\"date\":\"2026-04-30\",\"name\":\"Ng\\u00e0y Gi\\u1ea3i ph\\u00f3ng mi\\u1ec1n Nam\",\"multiplier\":1.5},{\"id\":\"h3\",\"date\":\"2026-05-01\",\"name\":\"Ng\\u00e0y Qu\\u1ed1c t\\u1ebf Lao \\u0111\\u1ed9ng\",\"multiplier\":1.5},{\"id\":\"h4\",\"date\":\"2026-09-02\",\"name\":\"Qu\\u1ed1c kh\\u00e1nh\",\"multiplier\":1.5}]}');
INSERT INTO `rang_buoc` VALUES (14, '2026-11-03 15:36:09', '2026-11-04 13:55:32', 'WEEKLY_DEMAND_2026-11-09', 'Cấu hình nhu cầu nhân sự tuần 2026-11-09', 'SOFT', '{\"useSameConfigForWeekend\":true,\"weekdayDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng\",\"phucVu\":2,\"phaChe\":2,\"thuNgan\":1,\"total\":5},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":1,\"total\":6},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":1,\"total\":6}],\"weekendDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng\",\"phucVu\":4,\"phaChe\":2,\"thuNgan\":2,\"total\":8},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":2,\"total\":7},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i\",\"phucVu\":4,\"phaChe\":2,\"thuNgan\":2,\"total\":8}],\"saturdayDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng (06:00 - 12:00)\",\"shortName\":\"S\\u00e1ng\",\"time\":\"06:00 - 12:00\",\"phucVu\":2,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":5,\"color\":\"blue\"},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u (12:00 - 17:00)\",\"shortName\":\"Chi\\u1ec1u\",\"time\":\"12:00 - 17:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"amber\"},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i (17:00 - 21:00)\",\"shortName\":\"T\\u1ed1i\",\"time\":\"17:00 - 21:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"indigo\"}],\"sundayDemand\":null,\"updated_at\":\"2026-11-04T13:55:32+00:00\"}');
INSERT INTO `rang_buoc` VALUES (15, '2026-11-03 15:36:09', '2026-11-03 15:37:44', 'WEEKLY_DEMAND_2026-11-16', 'Cấu hình nhu cầu nhân sự tuần 2026-11-16', 'SOFT', '{\"useSameConfigForWeekend\":true,\"weekdayDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":1,\"total\":6}],\"weekendDemand\":[],\"saturdayDemand\":null,\"sundayDemand\":null,\"updated_at\":\"2026-11-03T15:37:44+00:00\"}');
INSERT INTO `rang_buoc` VALUES (16, '2026-11-03 15:43:31', '2026-11-05 11:43:56', 'WEEKLY_DEMAND_2026-11-02', 'Cấu hình nhu cầu nhân sự tuần 2026-11-02', 'SOFT', '{\"useSameConfigForWeekend\":true,\"weekdayDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng (06:00 - 12:00)\",\"shortName\":\"S\\u00e1ng\",\"time\":\"06:00 - 12:00\",\"phucVu\":2,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":1,\"3\":1,\"4\":2,\"phach\\u1ebf\":1,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":2},\"total\":5,\"color\":\"blue\"},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u (12:00 - 17:00)\",\"shortName\":\"Chi\\u1ec1u\",\"time\":\"12:00 - 17:00\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":1,\"3\":1,\"4\":2,\"phach\\u1ebf\":1,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":2},\"total\":6,\"color\":\"amber\"},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i (17:00 - 21:00)\",\"shortName\":\"T\\u1ed1i\",\"time\":\"17:00 - 21:00\",\"phucVu\":3,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":1,\"3\":1,\"4\":2,\"phach\\u1ebf\":1,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":2},\"total\":6,\"color\":\"indigo\"}],\"weekendDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng (06:00 - 12:00)\",\"shortName\":\"S\\u00e1ng\",\"time\":\"06:00 - 12:00\",\"phucVu\":2,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":5,\"color\":\"blue\"},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u (12:00 - 17:00)\",\"shortName\":\"Chi\\u1ec1u\",\"time\":\"12:00 - 17:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"amber\"},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i (17:00 - 21:00)\",\"shortName\":\"T\\u1ed1i\",\"time\":\"17:00 - 21:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"indigo\"}],\"saturdayDemand\":[{\"id\":\"morning\",\"shiftId\":1,\"name\":\"Ca s\\u00e1ng (06:00 - 12:00)\",\"shortName\":\"S\\u00e1ng\",\"time\":\"06:00 - 12:00\",\"phucVu\":2,\"phaChe\":2,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":5,\"color\":\"blue\"},{\"id\":\"afternoon\",\"shiftId\":2,\"name\":\"Ca chi\\u1ec1u (12:00 - 17:00)\",\"shortName\":\"Chi\\u1ec1u\",\"time\":\"12:00 - 17:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"amber\"},{\"id\":\"evening\",\"shiftId\":3,\"name\":\"Ca t\\u1ed1i (17:00 - 21:00)\",\"shortName\":\"T\\u1ed1i\",\"time\":\"17:00 - 21:00\",\"phucVu\":1,\"phaChe\":1,\"thuNgan\":1,\"roles\":{\"2\":2,\"3\":1,\"4\":3,\"phach\\u1ebf\":2,\"thung\\u00e2n\":1,\"ph\\u1ee5cv\\u1ee5\":3},\"total\":3,\"color\":\"indigo\"}],\"sundayDemand\":null,\"updated_at\":\"2026-11-05T11:43:56+00:00\"}');

-- ----------------------------
-- Table structure for role_tags
-- ----------------------------
DROP TABLE IF EXISTS `role_tags`;
CREATE TABLE `role_tags`  (
  `role_tag_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten_role` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mo_ta` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`role_tag_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_tags
-- ----------------------------
INSERT INTO `role_tags` VALUES (1, 'Quản lý', 'Vai trò mẫu: Quản lý', 'ACTIVE', NULL, NULL);
INSERT INTO `role_tags` VALUES (2, 'Pha chế', 'Vai trò mẫu: Pha chế', 'ACTIVE', NULL, NULL);
INSERT INTO `role_tags` VALUES (3, 'Thu ngân', 'Vai trò mẫu: Thu ngân', 'ACTIVE', NULL, NULL);
INSERT INTO `role_tags` VALUES (4, 'Phục vụ', 'Vai trò mẫu: Phục vụ', 'ACTIVE', NULL, NULL);

-- ----------------------------
-- Table structure for sessions
-- ----------------------------
DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions`  (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED NULL DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `sessions_user_id_index`(`user_id` ASC) USING BTREE,
  INDEX `sessions_last_activity_index`(`last_activity` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sessions
-- ----------------------------
INSERT INTO `sessions` VALUES ('53Ap3FjbL344z52kWjypnO3P3Vy7d769qcfGCTRe', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiWUV5NXpxRTBEVlEyZXpLUkFKVzFxUk5oS3U3ajlpeHBHZmJHQXZqZCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792852086);
INSERT INTO `sessions` VALUES ('94E94iBXc0MLyhn4xk3VKGVC8bHxw1FHPmmpa2hJ', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiajJrTGNYdHYzdTlRSWc0N1kyUGlKb1kzNnV3bmxyUzNJcEdXT3ZMRCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792341554);
INSERT INTO `sessions` VALUES ('aUppEUa1O8wmWdnpNJkzwniwgPTGDI0Xzu3vZ2F3', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.145.0 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoic2pzZWtQYnBCakEyRTROd2RnMkJyZGNtbGttQXY2dm9MNHpnQWRkbCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793849824);
INSERT INTO `sessions` VALUES ('d3wCxFOGqcPEWb1fDh4eNR0MxNBLuo6lNo9FPCTB', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.144.0 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiNUFXdGpEYVlSQ3VFWU1jVWJySWRONUVBb0tHb1JtSmtqcTdQSVpWNiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793707065);
INSERT INTO `sessions` VALUES ('LKbyoD767NWdtD38SeBjcenOD98ZEWDbILogGSsI', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoibGw0TjJHOHQ0N1hJNFJZN1BXdlZoZlR4VWYxMldCeGZUQVJiMThQYyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792769110);
INSERT INTO `sessions` VALUES ('Mcw5BRJt8TvXrbIPElm2mGdnG4XGQbSRxZrGEMGS', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoid1p6VTNZZ2NnVjZFWFJNY0FMSnlENUVXSzFnTGZ1NWt0RDZrV3dNYyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793850356);
INSERT INTO `sessions` VALUES ('o8XdWZ1qeV76aYxaA7sDkkq72WpjQcoXAbngMViv', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.142.0 Chrome/150.0.7871.250 Electron/43.7.7 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZ0RKWXNmb2VOdVBjSk14RDZHSGlzcXJnNHdSRGZ6UTBCaFIwQ0swUSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792500874);
INSERT INTO `sessions` VALUES ('O9JEuul1YAGfnrkcqe59cIBCFufxD81JzcAPWjyB', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.142.0 Chrome/150.0.7871.250 Electron/43.7.7 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoid1FjZ09QaEdJYXJ3V2xDMDFqMEx6R3Z5RnhzM2M5WlR0ME1hdkNXTiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792512711);
INSERT INTO `sessions` VALUES ('ob0JMqLQcEIFtUYHghwSnvu5eDIIWLTDaDeN0Hu9', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoieWh2QUtaa0lGaXBBcmFtWU5jdmlpb2IxSm9aNTd0OFIzQnExMlJkdiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792569725);
INSERT INTO `sessions` VALUES ('OMyDvbcozRk4fFdRhkPBpdZINRtwTBjh6cEDwBAz', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.143.0 Chrome/150.0.7871.250 Electron/43.7.7 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiRjYzQjVTWjk4eVBJZ25HZ3luanM1MzJiWGpFN0RwUzBTSE9wZG1UcSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792721597);
INSERT INTO `sessions` VALUES ('q2U0uhq6m9orF4bjFaV2sWo6rv2uFAs6x1i15Dw9', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.144.1 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiekp6bVBpb054amVxZ3VZVWZpNllJOGVOSlMwT09EZDFKTFZVbGpqTSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793722739);
INSERT INTO `sessions` VALUES ('quuVoE7zj0KlRyYrD5cSWrP83on9qIpR9x052qH1', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.142.0 Chrome/150.0.7871.250 Electron/43.7.7 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiVXNXc0JaVk1hUGRndWd6YjZmMWF1c1BCcnY5T1dqbFg2MDFkRHhobSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1792555789);
INSERT INTO `sessions` VALUES ('whKIlZgE8pIJtiqCiRJCGddmWj6lF8UqLh3yz1Lk', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.144.1 Chrome/150.0.7871.250 Electron/43.8.3 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoibG56R2VkcVVzM0J3QzM4eHcyUmF0RUpFWk5lWXEzcGh5R20wenNBWSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793771171);
INSERT INTO `sessions` VALUES ('ziZy1jo8wU4Ah8vxaFcVYRD5dEJXhAgbXttDfthH', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiSUR4TzVVSFRIQW13Q3BMTXk4VFRRRlVmVHNzdU5SbTJ4dmg4SWRMNyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1793771177);

-- ----------------------------
-- Table structure for tai_khoans
-- ----------------------------
DROP TABLE IF EXISTS `tai_khoans`;
CREATE TABLE `tai_khoans`  (
  `tai_khoan_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mat_khau` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `vai_tro` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `must_change_password` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`tai_khoan_id`) USING BTREE,
  UNIQUE INDEX `tai_khoans_email_unique`(`email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 30 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tai_khoans
-- ----------------------------
INSERT INTO `tai_khoans` VALUES (1, 'lehaductuan05@gmail.com', '$2y$12$3k7Hv0qRXntmE3zqP9XHvOBXUiUX6g9a.TFG77FNJig8ZNMBHZd5a', 'MANAGER', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (2, 'nhanvien1@example.com', '$2y$12$cVDTHesnrwqoLXJJ0GQ07eUX2nyh6JXMuctRNL4DQ.FjRUhP5s5.K', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (3, 'nhanvien2@example.com', '$2y$12$SxiPBqjk.NphvBSGFmay9uOXEEWkV8Uu7z8dgMyh9S.EIaExoFQee', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (4, 'nhanvien3@example.com', '$2y$12$IeEe3Fz3gtA0LUpI5QUh8uY7Sy5mkqlHuVqQIiCGWKM2P83zPMLOa', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (5, 'nhanvien4@example.com', '$2y$12$jz9Xi.TzHMCaqM4qwS08MO0RF1BH5duze3Dz/88mJQuAIV1OvzaTO', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (6, 'nhanvien5@example.com', '$2y$12$cWQr1re1FXLcYPLSKrm/rexOcnosT5Uwp7fXLbHtS3Dj.Y/mJmYwm', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (7, 'nhanvien6@example.com', '$2y$12$m9S6tfXEjV5OcjE9IEqMieaekEHE/ftFQaemMxa1MSq4lGGW6ewxy', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (8, 'nhanvien7@example.com', '$2y$12$QoYSdlaikhPY/QaGPXylBeLpPigGVLED3SBU.dBsWjG9kvstGLSN2', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (9, 'nhanvien8@example.com', '$2y$12$1rrjUdH4ULFNGW//9.GPW.QC6pE9GduFFbUxmw/uDlzpMba7.j.VO', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (10, 'nhanvien9@example.com', '$2y$12$eIe/6TkQKsLpDmsH1HHvX.DkHAwECgJf6SLLmHW0bHOXE3VLELzOy', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (11, 'nhanvien10@example.com', '$2y$12$olVbM8QUEFAAoseN6RC1.euZ2l6J229jm237NHTah..wHI/7OS0W2', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (12, 'nhanvien11@example.com', '$2y$12$OC/wWcz68T.DYrwcLCsiT.IXL92NSh3QJdjrKyGMC6teHs2UJA2cy', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (13, 'nhanvien12@example.com', '$2y$12$8f2TovdJ1dCdNimK3Ky9vec6qHNUAR4/juaIjQ1uSBUGjrj1qtomK', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (14, 'nhanvien13@example.com', '$2y$12$jutgI/NhPLdaWqJWRpbCIu95JOi2QMY2T0L42B9XwsZTKnyrtbifS', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (15, 'nhanvien14@example.com', '$2y$12$gYoqCORL/tJ6MrpYOIt0KuZ1m5rXCX5AtlGbuddmx5H9xynkp6k66', 'STAFF', 'ACTIVE', 0, NULL, NULL);
INSERT INTO `tai_khoans` VALUES (17, 'test_nv_1@example.com', '$2y$12$4qAkiHG5tNC7G7QgjJBrJePwAB4M1fmaG51P1ZZXConirBMMqmCIm', 'STAFF', 'ACTIVE', 0, '2026-10-18 16:31:26', '2026-11-03 13:03:15');
INSERT INTO `tai_khoans` VALUES (18, 'nhanvien@gmail.com', '$2y$12$5YlVFX.gr..0trRcasUQJuyNEK935FfJFB0dJ9bXbvR4RiA8Tv2Rm', 'STAFF', 'ACTIVE', 0, '2026-10-18 16:40:21', '2026-11-03 13:05:00');
INSERT INTO `tai_khoans` VALUES (19, 'tuanlehaduc@gmail.com', '$2y$12$M85fsrcQub7x5a6vuzyNdOQEvBI.vmR4iVx7uLJNDITTGBj9T.Z7u', 'STAFF', 'ACTIVE', 0, '2026-10-20 16:38:36', '2026-10-21 04:50:55');
INSERT INTO `tai_khoans` VALUES (21, 'huuphuc2812005@gmail.com', '$2y$12$yUrNjqny.iUuA3/k3/n0quZS1.pXqj0l/nNCnskFWi0jx.6f63W7O', 'STAFF', 'ACTIVE', 0, '2026-10-21 05:13:24', '2026-10-21 05:13:24');
INSERT INTO `tai_khoans` VALUES (22, 'huuphuc28125@gmail.com', '$2y$12$ycVB9nitnjBUqWQLLPvpJOoplkERCHrm1nqhuT9Aj9Oe1QAUE.qey', 'STAFF', 'ACTIVE', 0, '2026-10-21 05:14:08', '2026-11-04 06:43:28');
INSERT INTO `tai_khoans` VALUES (26, 'nhanvien21@gmail.com', '$2y$12$MCT04h7Mlcsup2LVpmrmgu5BpTwcOdlzOW1tcQojJMNOzbWHKwp/C', 'STAFF', 'ACTIVE', 0, '2026-11-04 06:45:18', '2026-11-04 06:47:03');
INSERT INTO `tai_khoans` VALUES (27, 'nhanvien22@gmail.com', '$2y$12$2fSuRtvAztlgdiUjkSSuguqF4cq48gHZX7aZYj4XkFS6BvJU5a9na', 'STAFF', 'ACTIVE', 0, '2026-11-04 08:11:47', '2026-11-05 05:14:34');
INSERT INTO `tai_khoans` VALUES (29, 'nhanvien29@gmail.com', '$2y$12$kqLD7t6NDFDOVRViP.rHvephSA06jmTnwXQYOC51MtXEeOdpZbWg6', 'STAFF', 'ACTIVE', 0, '2026-11-05 05:30:19', '2026-11-05 05:40:29');

-- ----------------------------
-- Table structure for tuan_dang_kis
-- ----------------------------
DROP TABLE IF EXISTS `tuan_dang_kis`;
CREATE TABLE `tuan_dang_kis`  (
  `tuan_dang_ky_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `nhan_vien_id` bigint UNSIGNED NOT NULL,
  `tu_ngay` date NOT NULL,
  `den_ngay` date NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `thoi_gian_gui` datetime NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`tuan_dang_ky_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 66 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tuan_dang_kis
-- ----------------------------
INSERT INTO `tuan_dang_kis` VALUES (1, 1, '2026-10-19', '2026-10-25', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (2, 2, '2026-10-26', '2026-11-01', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (3, 3, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-10-18 09:00:00', NULL, '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (4, 4, '2026-10-19', '2026-10-25', 'DRAFT', NULL, NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (5, 5, '2026-10-26', '2026-11-01', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (6, 6, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-10-18 09:00:00', NULL, '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (7, 7, '2026-10-19', '2026-10-25', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (8, 8, '2026-10-26', '2026-11-01', 'DRAFT', NULL, NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (9, 9, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-10-18 09:00:00', NULL, '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (10, 10, '2026-10-19', '2026-10-25', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (11, 11, '2026-10-26', '2026-11-01', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (12, 12, '2026-11-02', '2026-11-08', 'DRAFT', NULL, NULL, '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (13, 13, '2026-10-19', '2026-10-25', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (14, 14, '2026-10-26', '2026-11-01', 'SUBMITTED', '2026-10-18 09:00:00', NULL, NULL);
INSERT INTO `tuan_dang_kis` VALUES (15, 15, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-10-18 09:00:00', NULL, '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (18, 3, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (19, 4, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (20, 5, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (21, 6, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (22, 7, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (23, 8, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (24, 9, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (25, 10, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (26, 11, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (27, 12, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (28, 13, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (29, 14, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (30, 15, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 18:37:56', '2026-11-03 21:47:13', '2026-11-03 18:37:56');
INSERT INTO `tuan_dang_kis` VALUES (31, 17, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (32, 18, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (33, 19, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (34, 16, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (35, 20, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-03 21:47:13', '2026-11-03 21:47:13', '2026-11-03 21:47:13');
INSERT INTO `tuan_dang_kis` VALUES (49, 2, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-04 08:22:10', '2026-11-03 15:17:41', '2026-11-04 08:22:10');
INSERT INTO `tuan_dang_kis` VALUES (50, 2, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (51, 4, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (52, 5, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (53, 7, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (54, 8, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (55, 10, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (56, 11, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (57, 13, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (58, 14, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (59, 16, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (60, 17, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (61, 18, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (62, 19, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (63, 20, '2026-11-02', '2026-11-08', 'SUBMITTED', '2026-11-04 00:40:45', '2026-11-04 00:40:45', '2026-11-04 00:40:45');
INSERT INTO `tuan_dang_kis` VALUES (65, 25, '2026-11-09', '2026-11-15', 'SUBMITTED', '2026-11-04 06:47:34', '2026-11-04 06:47:34', '2026-11-04 06:47:34');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `users_email_unique`(`email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'Test User', 'test@example.com', '2026-10-18 14:29:32', '$2y$12$hBVS57Ghre7kLKG59PAAKud2z3SXgl7k8rRI/.SzygwSZktUNua2S', 's5xnBnCtIY', '2026-10-18 14:29:33', '2026-10-18 14:29:33');

-- ----------------------------
-- Table structure for yeu_cau_doi_cas
-- ----------------------------
DROP TABLE IF EXISTS `yeu_cau_doi_cas`;
CREATE TABLE `yeu_cau_doi_cas`  (
  `doi_ca_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `nguoi_gui_id` bigint UNSIGNED NOT NULL,
  `nguoi_nhan_id` bigint UNSIGNED NOT NULL,
  `ca_gui_id` bigint UNSIGNED NOT NULL,
  `ca_nhan_id` bigint UNSIGNED NOT NULL,
  `ly_do` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `thoi_gian_phan_hoi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `nguoi_duyet_id` bigint UNSIGNED NULL DEFAULT NULL,
  `thoi_gian_duyet` datetime NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`doi_ca_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 21 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of yeu_cau_doi_cas
-- ----------------------------
INSERT INTO `yeu_cau_doi_cas` VALUES (1, 1, 2, 1, 2, 'Yêu cầu đổi ca mẫu #1', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (2, 2, 3, 2, 3, 'Yêu cầu đổi ca mẫu #2', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (3, 3, 4, 3, 4, 'Yêu cầu đổi ca mẫu #3', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (4, 4, 5, 4, 5, 'Yêu cầu đổi ca mẫu #4', 'APPROVED', NULL, 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (5, 5, 6, 5, 6, 'Yêu cầu đổi ca mẫu #5', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (6, 6, 7, 6, 7, 'Yêu cầu đổi ca mẫu #6', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (7, 7, 8, 7, 8, 'Yêu cầu đổi ca mẫu #7', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (8, 8, 9, 8, 9, 'Yêu cầu đổi ca mẫu #8', 'APPROVED', NULL, 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (9, 9, 10, 9, 10, 'Yêu cầu đổi ca mẫu #9', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (10, 10, 11, 10, 11, 'Yêu cầu đổi ca mẫu #10', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (11, 11, 12, 11, 12, 'Yêu cầu đổi ca mẫu #11', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (12, 12, 13, 12, 13, 'Yêu cầu đổi ca mẫu #12', 'APPROVED', NULL, 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (13, 13, 14, 13, 14, 'Yêu cầu đổi ca mẫu #13', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (14, 14, 15, 14, 15, 'Yêu cầu đổi ca mẫu #14', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (15, 15, 1, 15, 1, 'Yêu cầu đổi ca mẫu #15', 'PENDING', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_doi_cas` VALUES (16, 3, 7, 1382, 0, 'Nhờ bạn trực giúp ca này do có việc bận gia đình', 'APPROVED', '05/11/2026 04:14', 1, '2026-11-05 04:14:15', '2026-11-05 04:14:15', '2026-11-05 04:14:15');
INSERT INTO `yeu_cau_doi_cas` VALUES (20, 18, 17, 1222, 0, 'bạn làm giúp tôi tôi bị ốm hôm nay bạn ơi', 'APPROVED', '05/11/2026 04:47', 1, '2026-11-05 04:48:16', '2026-11-05 04:45:19', '2026-11-05 04:48:16');

-- ----------------------------
-- Table structure for yeu_cau_nghis
-- ----------------------------
DROP TABLE IF EXISTS `yeu_cau_nghis`;
CREATE TABLE `yeu_cau_nghis`  (
  `yeu_cau_nghi_id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `nhan_vien_id` bigint UNSIGNED NOT NULL,
  `tu_ngay` date NOT NULL,
  `den_ngay` date NOT NULL,
  `ly_do` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `trang_thai` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nguoi_duyet_id` bigint UNSIGNED NULL DEFAULT NULL,
  `thoi_gian_duyet` datetime NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`yeu_cau_nghi_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 24 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of yeu_cau_nghis
-- ----------------------------
INSERT INTO `yeu_cau_nghis` VALUES (2, 2, '2026-10-21', '2026-10-21', 'Lý do nghỉ mẫu #2', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (3, 3, '2026-10-22', '2026-10-22', 'Lý do nghỉ mẫu #3', 'APPROVED', 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (4, 4, '2026-10-23', '2026-10-23', 'Lý do nghỉ mẫu #4', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (5, 5, '2026-10-24', '2026-10-24', 'Lý do nghỉ mẫu #5', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (6, 6, '2026-10-25', '2026-10-25', 'Lý do nghỉ mẫu #6', 'APPROVED', 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (7, 7, '2026-10-26', '2026-10-26', 'Lý do nghỉ mẫu #7', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (8, 8, '2026-10-27', '2026-10-27', 'Lý do nghỉ mẫu #8', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (9, 9, '2026-10-28', '2026-10-28', 'Lý do nghỉ mẫu #9', 'APPROVED', 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (10, 10, '2026-10-29', '2026-10-29', 'Lý do nghỉ mẫu #10', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (11, 11, '2026-10-30', '2026-10-30', 'Lý do nghỉ mẫu #11', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (12, 12, '2026-10-31', '2026-10-31', 'Lý do nghỉ mẫu #12', 'APPROVED', 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (13, 13, '2026-11-01', '2026-11-01', 'Lý do nghỉ mẫu #13', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (14, 14, '2026-11-02', '2026-11-02', 'Lý do nghỉ mẫu #14', 'PENDING', NULL, NULL, NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (15, 15, '2026-11-03', '2026-11-03', 'Lý do nghỉ mẫu #15', 'APPROVED', 1, '2026-10-18 12:00:00', NULL, NULL);
INSERT INTO `yeu_cau_nghis` VALUES (18, 17, '2026-11-06', '2026-11-06', 'bị ốm bệnh đang nằm viện\n---\n{\"reason\":\"bị ốm bệnh đang nằm viện\",\"note\":\"chưa có ai để nhờ làm thay ca\",\"shift_id\":1215,\"leave_type\":\"sick\",\"is_urgent\":false,\"manager_note\":\"Quản lý đã phê duyệt đơn xin nghỉ.\",\"reject_reason\":\"\",\"replacement_id\":29,\"replacement_name\":\"Hà THị Nhi\",\"replacement_role\":\"Phục vụ\",\"replacement_assigned_at\":\"2026-11-05 11:37:51\",\"replacement_requested_at\":null,\"open_shift_created\":false}', 'APPROVED', NULL, '2026-11-05 11:37:48', '2026-11-05 11:01:06', '2026-11-05 11:37:51');

-- ----------------------------
-- View structure for tuan_dang_kies
-- ----------------------------
DROP VIEW IF EXISTS `tuan_dang_kies`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `tuan_dang_kies` AS SELECT * FROM tuan_dang_kis ;

SET FOREIGN_KEY_CHECKS = 1;
