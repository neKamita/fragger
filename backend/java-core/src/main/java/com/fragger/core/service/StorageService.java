package com.fragger.core.service;

import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

public interface StorageService {
    /**
     * Upload a file to storage.
     * @param file The file to upload
     * @param objectName Unique name for the object (e.g. UUID.dem)
     * @return Path to the locally cached file or direct reference if needed
     */
    CompletableFuture<Path> uploadFile(MultipartFile file, String objectName);
}
