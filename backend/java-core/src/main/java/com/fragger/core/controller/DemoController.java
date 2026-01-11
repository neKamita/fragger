package com.fragger.core.controller;

import com.fragger.core.service.DemoParserService;
import com.fragger.core.service.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/v1/demos")
@RequiredArgsConstructor
public class DemoController {

    private final StorageService storageService;
    private final DemoParserService parserService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadDemo(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        UUID matchId = UUID.randomUUID();
        String objectName = matchId + ".dem";

        log.info("Received upload request. MatchID: {}", matchId);

        // 1. Upload to Storage (Async)
        storageService.uploadFile(file, objectName)
                .thenCompose(localPath -> {
                    // 2. Trigger Parsing (Async) once upload/caching is done
                    return parserService.parseDemo(localPath, matchId);
                })
                .exceptionally(ex -> {
                    log.error("Async processing failed for match {}", matchId, ex);
                    return null;
                });

        // 3. Return immediate response
        return ResponseEntity.accepted().body(Map.of(
                "matchId", matchId,
                "status", "PROCESSING",
                "message", "File accepted, processing started."
        ));
    }
}
