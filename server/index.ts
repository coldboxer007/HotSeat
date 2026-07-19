import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { createApp } from './app';

export { createApp } from './app';

const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  const configuredPort = Number(process.env.PORT || 8787);
  const port = Number.isInteger(configuredPort) && configuredPort > 0 && configuredPort < 65_536
    ? configuredPort
    : 8787;
  const host = process.env.HOST?.trim() || '0.0.0.0';
  const app = createApp();
  const server = app.listen(port, host, () => {
    console.log(`[hotseat] API listening on http://${host}:${port}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`[hotseat] received ${signal}; closing server`);
    server.close(() => process.exit(0));
    const forceExit = setTimeout(() => process.exit(1), 8_000);
    forceExit.unref();
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}
