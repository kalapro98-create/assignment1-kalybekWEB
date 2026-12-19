const handlers = require('./handlers');
const utils = require('./utils');
function methodNotAllowed(res, methods) {
  utils.sendError(res, 405, 'Method not allowed', null, {
    Allow: methods.join(', ')
  });
}
async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const method = req.method;
  let path = url.pathname;
  if (path !== '/' && path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  if (path === '/') {
    if (method !== 'GET') {
      return methodNotAllowed(res, ['GET']);
    }

    return handlers.info(req, res);
  }
  const parts = path.split('/');
  if (parts[1] === 'api' && parts[2] === 'tasks') {
    if (parts.length === 3) {
      if (method === 'GET') {
        return await handlers.listTasks(req, res, url);
      }
      if (method === 'POST') {
        return await handlers.createTask(req, res);
      }
      return methodNotAllowed(res, ['GET', 'POST']);
    }
    if (parts.length === 4 && parts[3]) {
      const taskId = parts[3];
      if (method === 'GET') {
        return await handlers.getTask(req, res, taskId);
      }
      if (method === 'PUT') {
        return await handlers.replaceTask(req, res, taskId);
      }
      if (method === 'PATCH') {
        return await handlers.updateTask(req, res, taskId);
      }
      if (method === 'DELETE') {
        return await handlers.deleteTask(req, res, taskId);
      }
      return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    }
  }
  utils.sendError(res, 404, 'Route not found');
}

module.exports = { route };