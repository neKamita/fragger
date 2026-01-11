package com.fragger.core.service;

import java.nio.file.Path;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

public interface DemoParserService {
    /**
     * Parse a .dem file and store results.
     * @param filePath Path to the local .dem file
     * @param matchId Unique ID for the match
     * @return CompletableFuture that completes when parsing is done
     */
    CompletableFuture<Void> parseDemo(Path filePath, UUID matchId);
}
