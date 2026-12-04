export const redisConfig = process.env.IS_LOCAL_SERVER === 'true' 
  ? null // Skip Redis entirely in local server mode
  : {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      username: process.env.REDIS_USERNAME || 'default',
      password: process.env.REDIS_PASSWORD,
      maxRetriesPerRequest: 5,
      enableReadyCheck: false,
      connectTimeout: 10000,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    };
