import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 4000,
  env: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'changeme',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '3600'
};
