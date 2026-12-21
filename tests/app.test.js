const request = require('supertest');
const app = require('../src/app');

describe('Todo API', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /todos creates a todo', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'Learn CI/CD' });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Learn CI/CD');
    expect(res.body.completed).toBe(false);
  });

  test('POST /todos without title returns 400', async () => {
    const res = await request(app).post('/todos').send({});
    expect(res.statusCode).toBe(400);
  });

  test('GET /todos returns the list of todos', async () => {
    // First create a todo
    await request(app).post('/todos').send({ title: 'Test todo' });

    const res = await request(app).get('/todos');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('DELETE /todos/:id deletes a todo', async () => {
    // Create a todo first
    const createRes = await request(app)
      .post('/todos')
      .send({ title: 'To be deleted' });

    const id = createRes.body.id;

    const deleteRes = await request(app).delete(`/todos/${id}`);
    expect(deleteRes.statusCode).toBe(204);

    // Confirm it is gone
    const listRes = await request(app).get('/todos');
    const stillExists = listRes.body.find(t => t.id === id);
    expect(stillExists).toBeUndefined();
  });

  test('DELETE /todos/:id returns 404 for non-existent todo', async () => {
    const res = await request(app).delete('/todos/9999');
    expect(res.statusCode).toBe(404);
  });

});
