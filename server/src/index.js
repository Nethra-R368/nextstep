import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nextstep';

try {
  await connectDB(uri);
  createApp({ clientOrigin: process.env.CLIENT_ORIGIN }).listen(port, () => {
    console.log(`API ready on http://localhost:${port}`);
  });
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  process.exit(1);
}
