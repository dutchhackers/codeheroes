import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { UsersController } from './users-controller';

// Express 5 leaves req.body undefined when no body parser matched the request, so the route
// must still answer a request without a body with its own 400, not a 500.
describe('POST /users/:userId/connect-github', () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    // Stand-in for authMiddleware
    app.use((req, _res, next) => {
      req.user = { uid: 'test-uid', customUserId: '1' } as unknown as DecodedIdToken;
      next();
    });
    app.use('/users', UsersController);

    server = app.listen(0);
    await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns 400 when the request has no body and no Content-Type', async () => {
    const res = await fetch(`${baseUrl}/users/1/connect-github`, { method: 'POST' });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Missing code' });
  });

  it('returns 400 when the JSON body has no code', async () => {
    const res = await fetch(`${baseUrl}/users/1/connect-github`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Missing code' });
  });
});
