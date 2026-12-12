/*
 * SAMS · Nhóm 8 · Khởi động Spring Boot
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 */
package com.acv.sams;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
@EnableAsync
public class SamsApplication {

    public static void main(String[] args) {
        SpringApplication.run(SamsApplication.class, args);
    }
}
