import { createServer } from './app';

const port = Number(process.env.PORT ?? 43110);
const server = createServer();

server
  .listen({
    host: '127.0.0.1',
    port,
  })
  .catch((error: unknown) => {
    server.log.error(error);
    process.exit(1);
  });
