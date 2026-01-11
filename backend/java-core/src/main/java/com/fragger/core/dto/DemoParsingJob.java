package com.fragger.core.dto;

import java.util.UUID;

/**
 * DTO for demo parsing job message.
 * Sent to RabbitMQ queue when demo is uploaded.
 */
public record DemoParsingJob(
    UUID matchId,
    UUID demoId,
    String filePath,
    Long uploadedBy
) {}
