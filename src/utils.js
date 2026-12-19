function sendJson(res, status, body, headers) {
  const allHeaders = Object.assign(
    { 'Content-Type': 'application/json; charset=utf-8' },
    headers
  );
  res.writeHead(status, allHeaders);
  res.end(JSON.stringify(body));
}

function sendError(res, status, message, details, headers) {
  const error = { status: status, message: message };
  if (details) {
    error.details = details;
  }
  sendJson(res, status, { error: error }, headers);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let text = '';

    req.on('data', (chunk) => {
      text += chunk;
    });

    req.on('end', () => {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        reject(new Error('INVALID_JSON'));
        return;
      }

      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        reject(new Error('NOT_OBJECT'));
        return;
      }

      resolve(parsed);
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

module.exports = { sendJson, sendError, parseBody };
