const handlers = require('./handlers');
const utils = require('./utils');

function methodNotAllowed(res, allowed) {
  utils.sendError(res, 405, 'Method not allowed', null, { Allow: allowed.join(', ') });
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const method = req.method;
  let pathname = url.pathname;

  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  if (pathname === '/') {
    if (method === 'GET') {
      handlers.info(req, res);
    } else {
      methodNotAllowed(res, ['GET']);
    }
    return;
  }

  const parts = pathname.split('/');

  if (parts.length === 3 && parts[1] === 'api' && parts[2] === 'tasks') {
    if (method === 'GET') {
      await handlers.listTasks(req, res, url);
    } else if (method === 'POST') {
      await handlers.createTask(req, res);
    } else {
      methodNotAllowed(res, ['GET', 'POST']);
    }
    return;
  }

  if (parts.length === 4 && parts[1] === 'api' && parts[2] === 'tasks' && parts[3] !== '') {
    const id = parts[3];

    if (method === 'GET') {
      await handlers.getTask(req, res, id);
    } else if (method === 'PUT') {
      await handlers.replaceTask(req, res, id);
    } else if (method === 'PATCH') {
      await handlers.updateTask(req, res, id);
    } else if (method === 'DELETE') {
      await handlers.deleteTask(req, res, id);
    } else {
      methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
    }
    return;
  }

  utils.sendError(res, 404, 'Route not found');
}

module.exports = { route };