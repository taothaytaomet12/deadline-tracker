const http = require('http');
const app = require('../index');
const { connectDB, closeDB, isFallbackMode } = require('../config/db');

const PORT = Number(process.env.PORT) || 3000;
const server = http.createServer(app);

async function startServer() {
  await connectDB();

  server.listen(PORT, () => {
    const modeLabel = isFallbackMode() ? 'JSON fallback mode' : 'MongoDB mode';
    console.log(`Server is running on http://localhost:${PORT} (${modeLabel})`);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    try {
      await closeDB();
    } finally {
      process.exit(0);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
