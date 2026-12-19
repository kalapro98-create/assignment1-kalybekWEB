const http = require('http');
const router = require('./router');
const utils = require('./utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const start = Date.now();

  res.on('finish', () => {
    const time = Date.now() - start;
    console.log(
      '[' + new Date().toISOString() + '] ' + req.method + ' ' + req.url + ' ' + res.statusCode + ' - ' + time + 'ms'
    );
  });

  try {
    await router.route(req, res);
  } catch (err) {
    console.log(err);
    if (!res.headersSent) {
      utils.sendError(res, 500, 'Internal server error');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, () => {
  console.log('Server is running on port ' + PORT);
});