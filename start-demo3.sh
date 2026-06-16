#!/bin/bash

echo "🚀 Starting Demo 3 - REST API with Redis, RabbitMQ, and Elasticsearch"
echo "================================================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating one with placeholder..."
    echo "GOOGLE_CLIENT_ID=your-google-client-id-here" > .env
    echo "📝 Please edit .env file with your actual Google Client ID"
fi

# Build and start services
echo "🔨 Building Docker containers..."
docker-compose build

echo "🚀 Starting all services..."
docker-compose up -d

echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

echo ""
echo "✅ Demo 3 is starting up!"
echo ""
echo "📊 Service URLs:"
echo "   API: http://localhost:3000"
echo "   Kibana: http://localhost:5601"
echo "   RabbitMQ Management: http://localhost:15672 (admin/admin123)"
echo "   Elasticsearch: http://localhost:9200"
echo ""
echo "🔧 Useful commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart: docker-compose restart"
echo ""
echo "🧪 Test the API:"
echo "   curl http://localhost:3000/health"
echo ""
echo "📚 See DOCKER_README.md for detailed instructions" 