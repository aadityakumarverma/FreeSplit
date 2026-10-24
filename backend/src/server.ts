import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import mongoose from 'mongoose';

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  const server = app.listen(env.PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 FreeSplit Backend running in [${env.NODE_ENV}] mode`);
    console.log(`📡 Listening on http://localhost:${env.PORT}`);
    console.log(`🩺 Health check: http://localhost:${env.PORT}/health`);
    console.log(`===============================================`);
  });

  // Graceful Shutdown
  const handleShutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      console.log('🔒 Closed out remaining HTTP connections.');
      try {
        await mongoose.connection.close(false);
        console.log('🔒 MongoDB connection closed.');
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });

    // Force close after 10 seconds if hanging
    setTimeout(() => {
      console.error('⚠️ Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
};

startServer().catch((error) => {
  console.error('❌ Server startup failure:', error);
  process.exit(1);
});
