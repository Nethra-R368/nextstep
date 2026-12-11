// Runs against a separate database, which is dropped before and after the tests.
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';

const app = createApp();
const url = '/api/applications';
const add = (body) => request(app).post(url).send(body);

// These tests delete everything, so stop before connecting unless this is a test database.
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nextstep_test';
if (!new URL(uri).pathname.endsWith('_test')) {
  throw new Error('TEST_MONGODB_URI must point to a database whose name ends in "_test"');
}

before(() => connectDB(uri));
beforeEach(() => Application.deleteMany({}));
after(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

test('creates, reads, updates and deletes an application', async () => {
  const created = await add({ company: '  Acme ', role: 'Intern', stipend: 20000 }).expect(201);
  assert.equal(created.body.company, 'Acme');
  assert.equal(created.body.status, 'saved');
  const one = `${url}/${created.body._id}`;

  await request(app).get(one).expect(200);
  const updated = await request(app).patch(one).send({ status: 'applied' }).expect(200);
  assert.equal(updated.body.status, 'applied');
  assert.equal(updated.body.stipend, 20000);

  await request(app).delete(one).expect(204);
  await request(app).get(one).expect(404);
});

test('rejects bad input with a message for each field', async () => {
  const res = await add({ role: 'Intern', status: 'maybe', stipend: -5, link: 'javascript:alert(1)', deadline: '2026-02-30' }).expect(400);
  assert.deepEqual(Object.keys(res.body.fields).sort(), ['company', 'deadline', 'link', 'status', 'stipend']);
  const wrongType = await add({ company: 'A', role: 'B', stipend: 'lots' }).expect(400);
  assert.equal(wrongType.body.fields.stipend, 'stipend has the wrong type of value');
  assert.equal(await Application.countDocuments(), 0);
});

test('validation also applies to updates', async () => {
  const { body } = await add({ company: 'Acme', role: 'Intern' });
  await request(app).patch(`${url}/${body._id}`).send({ company: '' }).expect(400);
  assert.equal((await Application.findById(body._id)).company, 'Acme');
});

test('ignores fields the user may not set', async () => {
  const { body } = await add({ company: 'Acme', role: 'Intern', lastActivity: '2000-01-01', createdAt: '2000-01-01' });
  assert.notEqual(body.lastActivity, '2000-01-01');
  assert.ok(!body.createdAt.startsWith('2000'));
});

test('filters by status and searches company or role', async () => {
  await add({ company: 'Acme (India)', role: 'React Intern', status: 'applied' });
  await add({ company: 'Globex', role: 'Python Intern' });
  const names = async (query) => (await request(app).get(url).query(query).expect(200)).body.map((a) => a.company);

  assert.deepEqual(await names({ status: 'applied' }), ['Acme (India)']);
  assert.deepEqual(await names({ search: 'python' }), ['Globex']);
  assert.deepEqual(await names({ search: '(india' }), ['Acme (India)']);
  assert.deepEqual(await names({ search: '.*' }), []);
  await request(app).get(url).query({ status: 'unknown' }).expect(400);
});

test('summary counts every status and lists the most urgent action first', async () => {
  await Application.create([
    { company: 'Quiet', role: 'r', status: 'applied', lastActivity: '2026-12-01' },
    { company: 'Soon', role: 'r', status: 'saved', deadline: '2026-12-13' },
    { company: 'Late', role: 'r', status: 'assessment', deadline: '2026-12-10' },
    { company: 'Done', role: 'r', status: 'offer', deadline: '2026-12-10' },
  ]);
  const { body } = await request(app).get(`${url}/summary`).query({ today: '2026-12-11' }).expect(200);
  assert.deepEqual(body.actions.map((item) => item.application.company), ['Late', 'Soon', 'Quiet']);
  assert.deepEqual(body.counts, { saved: 1, applied: 1, assessment: 1, interview: 0, offer: 1, rejected: 0 });
  await request(app).get(`${url}/summary`).query({ today: 'tomorrow' }).expect(400);
});

test('following up removes the reminder', async () => {
  const { id } = await Application.create({ company: 'Quiet', role: 'r', status: 'applied', lastActivity: '2020-01-01' });
  const actions = async () => (await request(app).get(`${url}/summary`)).body.actions.length;
  assert.equal(await actions(), 1);
  await request(app).post(`${url}/${id}/follow-up`).expect(200);
  assert.equal(await actions(), 0);
});

test('handles bad ids, bad JSON and unknown routes', async () => {
  await request(app).get(`${url}/not-an-id`).expect(400);
  await request(app).get(`${url}/64b000000000000000000000`).expect(404);
  await request(app).post(url).set('Content-Type', 'application/json').send('{oops').expect(400);
  await request(app).post(url).send([]).expect(400);
  await request(app).get('/api/nothing').expect(404);
});
