const { createClient } = require('redis');

const client = createClient();

client.on('error', (err) => {
  console.error('❌ Redis Client Error:', err);
});

let isConnected = false;

async function connectRedis() {
  if (!isConnected) {
    await client.connect();
    isConnected = true;
  }
}

class KeyValueStore {
  async set(key, value) {
    await connectRedis();
    const data = {
      data: value,
      lastModified: new Date().toISOString()
    };
    await client.set(key, JSON.stringify(data));
    return data;
  }

  async get(key) {
    await connectRedis();
    const result = await client.get(key);
    return result ? JSON.parse(result) : null;
  }

  async delete(key) {
    await connectRedis();
    return await client.del(key);
  }

  async has(key) {
    await connectRedis();
    const exists = await client.exists(key);
    return exists === 1;
  }
}

module.exports = {
  store: new KeyValueStore(),
  redisClient: client
};
