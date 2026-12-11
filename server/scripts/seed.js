// Fills an EMPTY database with made-up examples. It never deletes existing data.
import 'dotenv/config';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';
import { todayString } from '../src/utils/dates.js';

const inDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return todayString(date);
};

const examples = [
  { company: 'Bluefern Labs', role: 'Full Stack Intern', status: 'assessment', stipend: 25000, deadline: inDays(0), lastActivity: inDays(-2), notes: 'Build a small REST API' },
  { company: 'Kite & Co', role: 'Frontend Intern', status: 'saved', stipend: 18000, deadline: inDays(2), lastActivity: inDays(-1) },
  { company: 'Northwind Data', role: 'Python Intern', status: 'applied', stipend: 20000, lastActivity: inDays(-9) },
  { company: 'Marigold Health', role: 'Backend Intern', status: 'saved', stipend: 22000, deadline: inDays(-1), lastActivity: inDays(-6) },
  { company: 'Papertrail', role: 'Web Developer Intern', status: 'interview', stipend: 30000, deadline: inDays(6), lastActivity: inDays(-1) },
  { company: 'Tidal Robotics', role: 'Software Intern', status: 'applied', stipend: 28000, lastActivity: inDays(-3) },
  { company: 'Orchard Pay', role: 'React Intern', status: 'rejected', stipend: 15000, lastActivity: inDays(-12) },
  { company: 'Lumen Studio', role: 'Node.js Intern', status: 'offer', stipend: 24000, lastActivity: inDays(-4) },
];

await connectDB(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nextstep');
if ((await Application.countDocuments()) > 0) {
  console.log('The database already has applications, so nothing was added.');
} else {
  await Application.insertMany(examples);
  console.log(`Added ${examples.length} example applications.`);
}
await disconnectDB();
