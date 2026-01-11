package com.fragger.core.config;

import com.clickhouse.jdbc.ClickHouseDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.Properties;

/**
 * ClickHouse configuration for analytics data storage.
 * Separate from main PostgreSQL datasource.
 */
@Configuration
public class ClickHouseConfig {

    @Value("${clickhouse.url:jdbc:ch://localhost:8123/fragger}")
    private String clickhouseUrl;

    @Value("${clickhouse.user:default}")
    private String clickhouseUser;

    @Value("${clickhouse.password:}")
    private String clickhousePassword;

    @Bean(name = "clickhouseDataSource")
    public DataSource clickhouseDataSource() throws SQLException {
        Properties properties = new Properties();
        properties.setProperty("user", clickhouseUser);
        properties.setProperty("password", clickhousePassword);
        properties.setProperty("socket_timeout", "300000");
        properties.setProperty("compress", "true");

        return new ClickHouseDataSource(clickhouseUrl, properties);
    }

    @Bean(name = "clickhouseJdbcTemplate")
    public JdbcTemplate clickhouseJdbcTemplate() throws SQLException {
        return new JdbcTemplate(clickhouseDataSource());
    }
}
