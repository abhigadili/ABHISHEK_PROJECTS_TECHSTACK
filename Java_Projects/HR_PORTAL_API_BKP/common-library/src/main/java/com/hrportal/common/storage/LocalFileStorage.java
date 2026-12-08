package com.hrportal.common.storage;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

import com.hrportal.common.exception.BadRequestException;

/**
 * Local-disk storage. Secure file access: stored names are random UUIDs (the client file name is only metadata),
 * every resolved path must stay inside the storage root (path-traversal guard) and files above the size limit are refused.
 */
@Component
@EnableConfigurationProperties(StorageProperties.class)
public class LocalFileStorage implements FileStorage {
    private final Path root;
    private final long maxBytes;

    public LocalFileStorage(StorageProperties props) {
        this.root = Path.of(props.getRoot()).toAbsolutePath().normalize();
        this.maxBytes = props.getMaxFileBytes();
    }

    @Override
    public StoredFile store(String directory, String originalName, InputStream content) throws IOException {
        String ext = extensionOf(originalName);
        String relative = sanitizeSegment(directory) + "/" + UUID.randomUUID() + ext;
        Path target = resolveSafe(relative);
        Files.createDirectories(target.getParent());
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (DigestInputStream in = new DigestInputStream(content, md)) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
            long size = Files.size(target);
            if (size > maxBytes) {
                Files.deleteIfExists(target);
                throw new BadRequestException("File exceeds the maximum size of " + maxBytes + " bytes");
            }
            return new StoredFile(relative, size, HexFormat.of().formatHex(md.digest()));
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override
    public InputStream open(String relativePath) throws IOException {
        return Files.newInputStream(resolveSafe(relativePath));
    }

    @Override
    public boolean exists(String relativePath) {
        return Files.isRegularFile(resolveSafe(relativePath));
    }

    @Override
    public void delete(String relativePath) throws IOException {
        Files.deleteIfExists(resolveSafe(relativePath));
    }

    private Path resolveSafe(String relative) {
        Path p = root.resolve(relative).normalize();
        if (!p.startsWith(root)) throw new BadRequestException("Illegal storage path");
        return p;
    }

    private static String sanitizeSegment(String dir) {
        String cleaned = dir == null ? "misc" : dir.replaceAll("[^A-Za-z0-9/_-]", "_").replaceAll("/+", "/");
        return cleaned.startsWith("/") ? cleaned.substring(1) : cleaned;
    }

    private static String extensionOf(String name) {
        if (name == null) return "";
        int i = name.lastIndexOf('.');
        String ext = i < 0 ? "" : name.substring(i).toLowerCase();
        return ext.matches("\\.[a-z0-9]{1,8}") ? ext : "";
    }
}
