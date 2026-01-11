package com.fragger.core.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Demo file entity tracking uploaded demos.
 */
@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "demos", schema = "fragger")
public class Demo {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "file_path", nullable = false)
    private String filePath;

    @Column(name = "file_size")
    private Long fileSize;

    @Column(name = "upload_date")
    @Builder.Default
    private OffsetDateTime uploadDate = OffsetDateTime.now();

    @Column(name = "parsing_status")
    @Builder.Default
    private String parsingStatus = "pending";

    @Column(name = "map_name")
    private String mapName;

    @Column(name = "match_date")
    private OffsetDateTime matchDate;

    @Column(name = "parsed_at")
    private OffsetDateTime parsedAt;
}
