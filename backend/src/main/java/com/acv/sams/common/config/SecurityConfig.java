/*
 * SAMS · Nhóm 8 · Cấu hình truy cập API
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
 // Local developer account only. Never expose this profile externally.
 @Bean @Profile("local") UserDetailsService localUsers(@Value("${SAMS_LOCAL_PASSWORD}") String password){
  if(password.length()<12)throw new IllegalArgumentException("SAMS_LOCAL_PASSWORD must be at least 12 characters");
  return new InMemoryUserDetailsManager(User.withUsername("local-dev").password("{bcrypt}"+new BCryptPasswordEncoder().encode(password)).roles("QTHT","NVVP","NVKT","NVMD","BGD").build());
 }
 @Bean @Profile("local") SecurityFilterChain localChain(HttpSecurity http)throws Exception{
  return http.csrf(csrf->csrf.disable()).authorizeHttpRequests(a->a.requestMatchers("/actuator/health").permitAll().anyRequest().authenticated()).httpBasic(Customizer.withDefaults()).build();
 }
 @Bean @Profile("!local") SecurityFilterChain closedChain(HttpSecurity http)throws Exception{
  return http.authorizeHttpRequests(a->a.anyRequest().denyAll()).build();
 }
}
