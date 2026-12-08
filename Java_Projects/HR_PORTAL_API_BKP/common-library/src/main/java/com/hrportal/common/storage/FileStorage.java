package com.hrportal.common.storage;

import java.io.IOException;
import java.io.InputStream;

/**
 * Configurable file-storage abstraction. Metadata lives in MySQL, bytes live behind this interface (local disk
 * today; an S3 / Azure implementation can replace {@link LocalFileStorage} without touching callers).
 */
public interface FileStorage {

    record StoredFile(String relativePath, long sizeBytes, String sha256) { }

    StoredFile store(String directory, String originalName, InputStream content) throws IOException;

    InputStream open(String relativePath) throws IOException;

    boolean exists(String relativePath);

    void delete(String relativePath) throws IOException;
}
