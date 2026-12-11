import { Application, STATUSES } from '../models/Application.js';
import { getNextAction } from '../utils/nextAction.js';
import { isRealDate, todayString } from '../utils/dates.js';
import { HttpError } from '../middleware/errors.js';

const EDITABLE = ['company', 'role', 'status', 'stipend', 'link', 'deadline', 'notes'];

// Copy only the fields a user is allowed to set, so a request cannot change anything else.
function pickEditable(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send the application as a JSON object');
  }
  return Object.fromEntries(EDITABLE.filter((key) => key in body).map((key) => [key, body[key]]));
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOr404(id) {
  const application = await Application.findById(id);
  if (!application) throw new HttpError(404, 'Application not found');
  return application;
}

// The browser sends its own date, because the server may run in another time zone.
function readToday(query) {
  if (query.today === undefined) return todayString();
  if (typeof query.today !== 'string' || !isRealDate(query.today)) {
    throw new HttpError(400, 'today must be a real date in the form YYYY-MM-DD');
  }
  return query.today;
}

export async function listApplications(req, res) {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status filter');
    filter.status = status;
  }
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  res.json(await Application.find(filter).sort({ updatedAt: -1 }));
}

export async function getSummary(req, res) {
  const today = readToday(req.query);
  const [grouped, open] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.find({ status: { $nin: ['offer', 'rejected'] } }),
  ]);

  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const { _id, count } of grouped) counts[_id] = count;

  const actions = open
    .map((application) => ({ application, action: getNextAction(application, today) }))
    .filter((item) => item.action)
    .sort(
      (a, b) =>
        a.action.priority - b.action.priority ||
        (a.action.type === 'due-soon' ? a.action.days - b.action.days : b.action.days - a.action.days)
    );

  res.json({ today, counts, actions });
}

export async function getApplication(req, res) {
  res.json(await findOr404(req.params.id));
}

export async function createApplication(req, res) {
  const application = await Application.create(pickEditable(req.body));
  res.status(201).json(application);
}

export async function updateApplication(req, res) {
  const changes = pickEditable(req.body);
  const application = await findOr404(req.params.id);
  // Moving to a new stage is activity, so it restarts the follow-up timer.
  if (changes.status && changes.status !== application.status) {
    application.lastActivity = todayString();
  }
  application.set(changes);
  await application.save();
  res.json(application);
}

// Called when the user has chased a company: restarts the follow-up timer.
export async function markFollowedUp(req, res) {
  const application = await findOr404(req.params.id);
  application.lastActivity = todayString();
  await application.save();
  res.json(application);
}

export async function deleteApplication(req, res) {
  const application = await findOr404(req.params.id);
  await application.deleteOne();
  res.status(204).end();
}
