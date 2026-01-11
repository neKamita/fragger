# Fragger 🎯

CS2 Demo Analyzer with 2D Replay Viewer, Advanced Analytics, Heatmaps, and Player Statistics.

## Features

- **2D Demo Viewer** — Replay matches with player positions, kills, grenades
- **Advanced Analytics** — Aim stats, KAST, ADR, Rating 2.0
- **Heatmaps** — Kill/death position visualization
- **FRAGGER Score** — Custom performance metric
- **Role Detection** — AI-based role classification
- **Export** — GIF/Video clips generation

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React, TypeScript, Vite                         |
| Backend    | Go (analytics/match/replay/export), Java (core) |
| Databases  | PostgreSQL (metadata), ClickHouse (analytics)   |
| Cache      | Valkey (Redis-compatible)                       |
| Queue      | RabbitMQ                                        |
| Storage    | MinIO (S3-compatible)                           |
| Monitoring | Prometheus, Grafana                             |
| Proxy      | Nginx                                           |

## Quick Start

```bash
# Clone
git clone https://github.com/neKamita/fragger.git
cd fragger

# Start infrastructure
docker compose up -d

# Access
# Frontend: http://localhost:3001
# API Gateway: http://localhost:80
# Grafana: http://localhost:3000 (admin/password)
# Prometheus: http://localhost:9090
```

## Project Structure

```
├── frontend/           # React + TypeScript
├── backend/
│   ├── go-analytics/   # Statistics API
│   ├── go-match/       # Match data API
│   ├── go-replay/      # WebSocket replay
│   ├── go-export/      # GIF/Video export
│   └── java-core/      # Auth, demos, users
├── infra/
│   ├── k8s/            # Kubernetes manifests
│   ├── nginx/          # API gateway config
│   ├── prometheus/     # Monitoring config
│   └── grafana/        # Dashboards
└── docker-compose.yml
```

## License

MIT
