# Demo 3 - Docker Setup

This Docker Compose setup includes all services needed for Demo 3:
- **Redis**: Key-value storage
- **RabbitMQ**: Message queuing
- **Elasticsearch**: Search and parent-child indexing
- **Kibana**: Elasticsearch management UI
- **Node.js App**: Your REST API

## Prerequisites

- Docker and Docker Compose installed
- Google OAuth Client ID configured

## Quick Start

### 1. Set Environment Variables
Create a `.env` file in the project root:
```bash
GOOGLE_CLIENT_ID=your-google-client-id-here
```

### 2. Build and Start All Services
```bash
# Build all containers
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### 3. Verify Services Are Running
```bash
# Check all containers
docker-compose ps

# Test the API
curl http://localhost:3000/health
```

## Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| **API** | http://localhost:3000 | Your REST API |
| **Kibana** | http://localhost:5601 | Elasticsearch management |
| **RabbitMQ Management** | http://localhost:15672 | Queue management (admin/admin123) |
| **Elasticsearch** | http://localhost:9200 | Search API |
| **Redis** | localhost:6379 | Key-value store |

## Service Details

### Redis (Key-Value Store)
- **Port**: 6379
- **Purpose**: Primary data storage
- **Persistence**: Enabled with AOF

### RabbitMQ (Message Queue)
- **Port**: 5672 (AMQP), 15672 (Management)
- **Credentials**: admin/admin123
- **Purpose**: Async processing, cascaded operations

### Elasticsearch (Search & Indexing)
- **Port**: 9200 (HTTP), 9300 (Transport)
- **Purpose**: Search, parent-child relationships
- **Memory**: 512MB allocated

### Kibana (Optional)
- **Port**: 5601
- **Purpose**: Elasticsearch visualization and management

## Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# View logs for specific service
docker-compose logs -f app

# Execute commands in container
docker-compose exec app node -v

# Clean up everything
docker-compose down -v
```

## Development

### Local Development
```bash
# Install dependencies
npm install

# Start Redis, RabbitMQ, Elasticsearch
docker-compose up -d redis rabbitmq elasticsearch

# Run app locally
npm run dev
```

### Production
```bash
# Build and run everything
docker-compose up -d --build
```

## Troubleshooting

### Common Issues

1. **Port Conflicts**
   ```bash
   # Check what's using the ports
   lsof -i :3000
   lsof -i :6379
   lsof -i :5672
   lsof -i :9200
   ```

2. **Elasticsearch Not Starting**
   ```bash
   # Check logs
   docker-compose logs elasticsearch
   
   # Increase memory if needed
   # Edit docker-compose.yml ES_JAVA_OPTS
   ```

3. **Redis Connection Issues**
   ```bash
   # Test Redis
   docker-compose exec redis redis-cli ping
   ```

4. **RabbitMQ Connection Issues**
   ```bash
   # Test RabbitMQ
   docker-compose exec rabbitmq rabbitmqctl status
   ```

### Health Checks

```bash
# API Health
curl http://localhost:3000/health

# Elasticsearch Health
curl http://localhost:9200/_cluster/health

# Redis Health
docker-compose exec redis redis-cli ping

# RabbitMQ Health
curl -u admin:admin123 http://localhost:15672/api/overview
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Required |
| `REDIS_URL` | Redis connection string | `redis://redis:6379` |
| `RABBITMQ_URL` | RabbitMQ connection string | `amqp://admin:admin123@rabbitmq:5672` |
| `ELASTICSEARCH_URL` | Elasticsearch URL | `http://elasticsearch:9200` |
| `NODE_ENV` | Node environment | `production` |

## Data Persistence

All data is persisted in Docker volumes:
- `redis_data`: Redis data
- `rabbitmq_data`: RabbitMQ data
- `elasticsearch_data`: Elasticsearch data

To backup data:
```bash
# Backup Redis
docker-compose exec redis redis-cli BGSAVE

# Backup Elasticsearch
curl -X PUT "localhost:9200/_snapshot/backup_repo/snapshot_1"
```

## Security Notes

- RabbitMQ management UI is exposed (admin/admin123)
- Elasticsearch security is disabled for demo
- Google OAuth is required for API access
- All services are on internal Docker network

## Next Steps

1. Configure your Google OAuth Client ID
2. Start the services: `docker-compose up -d`
3. Test the API endpoints
4. Implement Elasticsearch indexing
5. Add RabbitMQ queuing
6. Test cascaded operations

Your application will be fully functional with all Demo 3 requirements! 