import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Add it to server/.env');
  mongoose.set('strictQuery', true);
  mongoose.connection.on('error', e => console.error('MongoDB error:', e));
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || 'roster' });
  console.log(`MongoDB connected (${mongoose.connection.host}/${mongoose.connection.name})`);
}