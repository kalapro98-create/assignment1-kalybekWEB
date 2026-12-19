const crypto = require('crypto');
const storage = require('./storage');
const validate = require('./validate');
const utils = require('./utils');

async function readBody(req, res) {
  try {
    return await utils.parseBody(req);
  } catch (err) {
    if (err.message === 'INVALID_JSON') {
      utils.sendError(res, 400, 'Invalid JSON');
      return null;
    }
    if (err.message === 'NOT_OBJECT') {
      utils.sendError(res, 400, 'Body must be a JSON object');
      return null;
    }
    throw err;
  }
}

function info(req, res) {
  utils.sendJson(res, 200, {
    data: {
      fullName: 'Kalybek Zhumbekov',
      group: 'SE-2533',
      variant: 0,
      resource: 'tasks',
      endpoints: [
        'GET /',
        'GET /api/tasks',
        'GET /api/tasks/:id',
        'POST /api/tasks',
        'PUT /api/tasks/:id',
        'PATCH /api/tasks/:id',
        'DELETE /api/tasks/:id'
      ]
    }
  });
}

async function listTasks(req, res, url) {
  let tasks = await storage.readAll();
  const status = url.searchParams.get('status');

  if (status !== null) {
    tasks = tasks.filter((task) => task.status.toLowerCase() === status.toLowerCase());
  }

  utils.sendJson(res, 200, { count: tasks.length, data: tasks });
}

async function getTask(req, res, id) {
  const tasks = await storage.readAll();
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    utils.sendError(res, 404, 'Task not found');
    return;
  }

  utils.sendJson(res, 200, { data: task });
}

async function createTask(req, res) {
  const body = await readBody(req, res);
  if (body === null) {
    return;
  }

  const result = validate.validateTask(body, false);
  if (result.errors.length > 0) {
    utils.sendError(res, 400, 'Validation failed', result.errors);
    return;
  }

  const now = new Date().toISOString();
  const task = Object.assign(
    { id: crypto.randomUUID() },
    result.data,
    { createdAt: now, updatedAt: now }
  );

  const tasks = await storage.readAll();
  tasks.push(task);
  await storage.writeAll(tasks);

  utils.sendJson(res, 201, { data: task }, { Location: '/api/tasks/' + task.id });
}

async function replaceTask(req, res, id) {
  const tasks = await storage.readAll();
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    utils.sendError(res, 404, 'Task not found');
    return;
  }

  const body = await readBody(req, res);
  if (body === null) {
    return;
  }

  const result = validate.validateTask(body, false);
  if (result.errors.length > 0) {
    utils.sendError(res, 400, 'Validation failed', result.errors);
    return;
  }

  const old = tasks[index];
  const task = Object.assign(
    { id: old.id },
    result.data,
    { createdAt: old.createdAt, updatedAt: new Date().toISOString() }
  );

  tasks[index] = task;
  await storage.writeAll(tasks);

  utils.sendJson(res, 200, { data: task });
}

async function updateTask(req, res, id) {
  const tasks = await storage.readAll();
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    utils.sendError(res, 404, 'Task not found');
    return;
  }

  const body = await readBody(req, res);
  if (body === null) {
    return;
  }

  const result = validate.validateTask(body, true);
  if (result.errors.length > 0) {
    utils.sendError(res, 400, 'Validation failed', result.errors);
    return;
  }

  const task = Object.assign({}, tasks[index], result.data, {
    updatedAt: new Date().toISOString()
  });

  tasks[index] = task;
  await storage.writeAll(tasks);

  utils.sendJson(res, 200, { data: task });
}

async function deleteTask(req, res, id) {
  const tasks = await storage.readAll();
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    utils.sendError(res, 404, 'Task not found');
    return;
  }

  tasks.splice(index, 1);
  await storage.writeAll(tasks);

  res.writeHead(204);
  res.end();
}

module.exports = {
  info,
  listTasks,
  getTask,
  createTask,
  replaceTask,
  updateTask,
  deleteTask
};