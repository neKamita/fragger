package com.fragger.core.listener;

import com.fragger.core.config.RabbitMQConfig;
import com.fragger.core.dto.DemoParsingJob;
import com.fragger.core.repository.DemoRepository;
import com.fragger.core.service.DemoParserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.util.UUID;

/**
 * RabbitMQ listener for async demo parsing jobs.
 * Triggered when a demo file is uploaded and needs processing.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DemoParsingListener {

    private final DemoParserService demoParserService;
    private final DemoRepository demoRepository;

    @RabbitListener(queues = RabbitMQConfig.DEMO_PARSING_QUEUE)
    public void handleDemoParsingJob(DemoParsingJob job) {
        log.info("Received demo parsing job: matchId={}, filePath={}", job.matchId(), job.filePath());

        try {
            demoParserService.parseDemo(Path.of(job.filePath()), job.matchId())
                    .thenRun(() -> {
                        log.info("Demo parsing completed: matchId={}", job.matchId());
                        updateDemoStatus(job.demoId(), "completed");
                    })
                    .exceptionally(ex -> {
                        log.error("Demo parsing failed: matchId={}", job.matchId(), ex);
                        updateDemoStatus(job.demoId(), "failed");
                        return null;
                    });
        } catch (Exception e) {
            log.error("Error processing demo parsing job: matchId={}", job.matchId(), e);
            updateDemoStatus(job.demoId(), "failed");
            throw e; // Will trigger retry/DLQ
        }
    }

    @Transactional
    public void updateDemoStatus(UUID demoId, String status) {
        if (demoId == null) return;
        demoRepository.findById(demoId).ifPresent(demo -> {
            demo.setParsingStatus(status);
            demoRepository.save(demo);
            log.info("Updated demo status: demoId={}, status={}", demoId, status);
        });
    }
}

