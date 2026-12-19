function sendJson(res, status, body, headers = {}) {
  const allHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers
  };

  res.writeHead(status, allHeaders);
  res.end(JSON.stringify(body));
}
function sendError(res, status, message, details, headers = {}) {
  const error = {
    status,
    message
  };
  if (details !== undefined && details !== null) {
    error.details = details;
  }
  sendJson(res, status, { error }, headers);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let text = '';
    req.on('data', (chunk) => {
      text += chunk.toString();
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(text);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          Array.isArray(parsed)
        ){
          reject(new Error('NOT_OBJECT'));
          return;
        }
        resolve(parsed);
      } catch (err) {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}
module.exports = {
  sendJson,
  sendError,
  parseBody
};