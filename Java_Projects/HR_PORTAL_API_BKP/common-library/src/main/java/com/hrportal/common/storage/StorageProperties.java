package com.hrportal.common.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@ConfigurationProperties("hr.storage")
public class StorageProperties {
    /** Root folder of the file store (local type). In Docker this is a shared volume. */
    private String root = "./storage";
    private long maxFileBytes = 10L * 1024 * 1024;
}
