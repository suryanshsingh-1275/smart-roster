import 'dotenv/config';
import { createApp } from './app';
import { connectDB } from './config/db';
import { seedIfEmpty } from './services/data.service';

const PORT = Number(process.env.PORT) || 4000;

connectDB()
  .then(seedIfEmpty)
  .then(() => createApp().listen(PORT, () => console.log(`Roster API on http://localhost:${PORT}`)))
  .catch(err => { console.error('Failed to start:', err.message); process.exit(1); });