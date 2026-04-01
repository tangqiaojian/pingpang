package com.pingpang.common.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.jdbc.datasource.init.ScriptUtils;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

@Slf4j
@Configuration
public class SchemaInitializerConfig {

    @Value("${spring.datasource.url}")
    private String datasourceUrl;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    @Bean
    @ConditionalOnProperty(name = "app.schema.init.enabled", havingValue = "true", matchIfMissing = false)
    public CommandLineRunner initSchema() {
        return args -> {
            log.info("=== Schema initialization starting ===");

            String dbName = "pingpang";
            String host = extractHost();
            String port = extractPort();
            String adminUrl = "jdbc:postgresql://" + host + ":" + port + "/postgres";

            // Step 1: Connect to default 'postgres' database, create 'pingpang' if missing
            try (Connection conn = DriverManager.getConnection(adminUrl, username, password);
                 Statement stmt = conn.createStatement()) {

                try (ResultSet rs = stmt.executeQuery(
                        "SELECT 1 FROM pg_database WHERE datname = '" + dbName + "'")) {
                    if (rs.next()) {
                        log.info("Database '{}' already exists.", dbName);
                    } else {
                        log.info("Database '{}' does not exist, creating...", dbName);
                        stmt.execute("CREATE DATABASE " + dbName);
                        log.info("Database '{}' created.", dbName);
                    }
                }
            }

            // Step 2: Create a temporary DataSource for 'pingpang' and run schema.sql
            var hikariConfig = new HikariConfig();
            hikariConfig.setJdbcUrl(datasourceUrl);
            hikariConfig.setUsername(username);
            hikariConfig.setPassword(password);
            hikariConfig.setMaximumPoolSize(1);
            hikariConfig.setPoolName("SchemaInitPool");
            try (var dataSource = new HikariDataSource(hikariConfig)) {
                var populator = new ResourceDatabasePopulator();
                populator.addScript(new ClassPathResource("db/schema.sql"));
                populator.setSeparator(";");
                populator.setContinueOnError(true);
                populator.execute(dataSource);
                log.info("Schema SQL executed successfully via ResourceDatabasePopulator.");
            }

            log.info("=== Schema initialization completed ===");
        };
    }

    private String extractHost() {
        int start = datasourceUrl.indexOf("//") + 2;
        int end = datasourceUrl.indexOf(":", start);
        return datasourceUrl.substring(start, end);
    }

    private String extractPort() {
        int start = datasourceUrl.indexOf(":", datasourceUrl.indexOf("//") + 2) + 1;
        int end = datasourceUrl.indexOf("/", start);
        return datasourceUrl.substring(start, end);
    }
}
