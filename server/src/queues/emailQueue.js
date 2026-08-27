const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const env = require('../config/env');

let emailQueue = null;
let redisClient = null;
let isRedisAvailable = false;

try {
  redisClient = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy: () => null, // Don't loop endlessly if redis not running locally
  });

  redisClient.on('connect', () => {
    isRedisAvailable = true;
    console.log('[Queue] Redis connection established for BullMQ');
  });

  redisClient.on('error', (err) => {
    isRedisAvailable = false;
    // Quietly fallback to in-memory async runner
  });

  emailQueue = new Queue('email-tasks', {
    connection: redisClient,
  });
} catch (e) {
  isRedisAvailable = false;
}

/**
 * Dispatches a background email sync or AI processing job.
 */
async function addEmailJob(name, data, options = {}) {
  if (isRedisAvailable && emailQueue) {
    try {
      return await emailQueue.add(name, data, options);
    } catch (err) {
      console.warn(`[Queue] Failed to enqueue to Redis, running in-memory: ${err.message}`);
    }
  }

  // In-memory async fallback runner
  setImmediate(async () => {
    try {
      if (name === 'sync-emails') {
        const { syncEmails } = require('../services/emailService');
        await syncEmails(data.userId);
      }
    } catch (jobErr) {
      console.error(`[Queue Fallback] Error running job ${name}:`, jobErr.message);
    }
  });

  return { id: `mem_${Date.now()}`, name, data };
}

module.exports = {
  addEmailJob,
  isRedisAvailable: () => isRedisAvailable,
};
