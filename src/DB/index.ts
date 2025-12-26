import { Sequelize } from 'sequelize-typescript';
import config from '../config/config';
import path from 'path';
import ContractorProfile from '../models/ContractorProfile';
import User from '../models/User';
import Task from '../models/Task';
import Message from '../models/Message';
import Bid from '../models/Bid';

export const sequelize = new Sequelize(config.databaseUrl, {
  dialect: 'postgres',
  models: [User, ContractorProfile,Task, Message,Bid], // ✅ EXPLICIT MODELS
  logging: false,
});

export async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    // In dev: sync models; in prod you should use migrations
    await sequelize.sync({ alter: true });
    console.log('✅ Models synced');
  } catch (err) {
    console.error('DB connection error:', err);
    throw err;
  }
}
