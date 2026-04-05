import Fastify from 'fastify';

const server = Fastify({
  logger: true,
});

server.get('/health', async () => {
  return {
    status: 'ok',
    serverVersion: '0.1.0',
    dependencies: {
      latexdiff: false,
      latexPdfToolchain: false,
    },
  };
});

const port = Number(process.env.PORT ?? 43110);

server
  .listen({
    host: '127.0.0.1',
    port,
  })
  .catch((error: unknown) => {
    server.log.error(error);
    process.exit(1);
  });
