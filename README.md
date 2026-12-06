# PINORA — Visual Discovery & Social Gallery

A GitHub-ready starter monorepo for a Pinterest-inspired visual discovery platform.
Stack: Java 21, Spring Boot microservices, React + TypeScript, PostgreSQL, Redis,
Elasticsearch, Python FastAPI + CLIP, Docker Compose, and AWS deployment templates.

## What's included

- `auth-service`: registration/login, BCrypt password hashing, JWT issuance
- `pin-service`: pin creation/listing, metadata, image URL storage
- `social-service`: boards, saves, likes, comments, follows
- `api-gateway`: Spring Cloud Gateway routing
- `ai-service`: CLIP image/text embeddings and hybrid recommendation endpoint
- `frontend`: responsive masonry discovery feed, search, upload form, boards and auth UI
- PostgreSQL initialization + Flyway migrations
- Redis, Elasticsearch, MinIO local object storage
- Docker Compose local environment
- AWS ECS/Fargate deployment notes and task definition starter

> This is a runnable foundation, not a security-audited production deployment. Before public launch,
> add refresh-token rotation, email verification, abuse controls, malware scanning, signed uploads,
> observability, backups, secrets management, and load/security testing.

## Requirements

- Docker Desktop / Docker Engine + Compose plugin
- (Optional local development) Java 21, Maven 3.9+, Node 20+, Python 3.11+

## Run locally

```bash
cp .env.example .env
docker compose up --build
```

Open:
- Frontend: http://localhost:5173
- API gateway: http://localhost:8080
- Auth service health: http://localhost:8081/actuator/health
- Pin service health: http://localhost:8082/actuator/health
- Social service health: http://localhost:8083/actuator/health
- AI service: http://localhost:8090/health
- MinIO console: http://localhost:9001 (minioadmin / minioadmin123)

The app starts with an empty feed. Register a user and create pins. You can also use image URLs
from public image sources while testing. For a real deployment, use S3 presigned uploads.

## API quick start

Register:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","email":"demo@example.com","password":"ChangeMe123!"}'
```

Login:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"ChangeMe123!"}'
```

Create a pin (replace TOKEN):
```bash
curl -X POST http://localhost:8080/api/pins \
  -H 'Authorization: Bearer TOKEN' -H 'Content-Type: application/json' \
  -d '{"title":"Quiet architecture","description":"Minimal concrete forms","imageUrl":"https://images.unsplash.com/photo-1511818966892-d7d671e672a2","tags":["architecture","minimal"],"category":"Architecture"}'
```

## Architecture

```text
React + TypeScript
       |
 API Gateway :8080
  |       |       |
Auth    Pins    Social
:8081   :8082    :8083
  |       |       |
  +---- PostgreSQL ----+
  +------- Redis ------+
  +--- Elasticsearch --+
       |
 AI Service :8090 (FastAPI + OpenCLIP)
       |
 MinIO locally / S3 in AWS
```

Services use separate database schemas and Flyway migrations in one local PostgreSQL instance.
For production, use managed RDS PostgreSQL, ElastiCache Redis, OpenSearch, S3, ECR and ECS/Fargate.

## Environment

See `.env.example`. Never commit `.env` or production credentials.

## Tests

```bash
cd backend
mvn test
cd ../frontend
npm install && npm test
```

AI service:
```bash
cd ai-service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest
```

## 30-day delivery plan

1–3: design system, repo setup, schema and gateway
4–6: auth, JWT and profiles
7–10: pin upload and media storage
11–13: masonry feed and pagination
14–16: Elasticsearch search and filters
17–19: boards, likes, comments and follows
20–22: notifications and feed ranking
23–25: CLIP embeddings and hybrid recommendations
26–27: tests, security and performance
28–29: Docker and AWS deployment
30: docs, demo and release

## License

MIT — add your name and repository URL before publishing.
