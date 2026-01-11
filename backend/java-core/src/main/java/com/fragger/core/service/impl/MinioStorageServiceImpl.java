package com.fragger.core.service.impl;

import com.fragger.core.service.StorageService;
import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
public class MinioStorageServiceImpl implements StorageService {

    private final MinioClient minioClient;
    private final String bucketName;

    public MinioStorageServiceImpl(
            @Value("${minio.url}") String url,
            @Value("${minio.access-key}") String accessKey,
            @Value("${minio.secret-key}") String secretKey,
            @Value("${minio.bucket-name:demos}") String bucketName) {
        this.minioClient = MinioClient.builder()
                .endpoint(url)
                .credentials(accessKey, secretKey)
                .build();
        this.bucketName = bucketName;
    }

    @Override
    public CompletableFuture<Path> uploadFile(MultipartFile file, String objectName) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                // cache file locally for parsing (Clarity needs local file usually, or input stream)
                // Clarity's MappedFileSource is fastest with local file.
                Path tempFile = Files.createTempFile("fragger-upload-", ".dem");
                try (InputStream is = file.getInputStream()) {
                    Files.copy(is, tempFile, StandardCopyOption.REPLACE_EXISTING);
                }

                // Ensure bucket exists
                boolean found = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build());
                if (!found) {
                    minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
                }

                // Upload to MinIO
                // We use the tempFile stream or the original MultipartFile stream?
                // Since we already saved to tempFile, we can upload from there or re-open.
                // Let's use the file stream for MinIO to avoid consuming the Multipart twice if logic changes.
                try (InputStream is = Files.newInputStream(tempFile)) {
                     minioClient.putObject(
                            PutObjectArgs.builder()
                                    .bucket(bucketName)
                                    .object(objectName)
                                    .stream(is, Files.size(tempFile), -1)
                                    .contentType(file.getContentType())
                                    .build());
                }

                log.info("Uploaded to MinIO: {}/{}", bucketName, objectName);
                return tempFile;

            } catch (Exception e) {
                log.error("Storage error", e);
                throw new RuntimeException("Failed to store file", e);
            }
        });
    }
}
