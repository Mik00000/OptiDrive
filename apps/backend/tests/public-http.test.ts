import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { isPublicAddress, requestPublicUrl } from '../src/utils/public-http';

describe('isPublicAddress', () => {
  it.each(['8.8.8.8', '172.32.0.1', '2606:4700:4700::1111'])('allows %s', (address) => {
    expect(isPublicAddress(address)).toBe(true);
  });

  it.each([
    '0.0.0.0', '10.1.2.3', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.1', '224.0.0.1',
    '::1', '::ffff:127.0.0.1', 'fc00::1', 'fe80::1', '64:ff9b::7f00:1', '2002:7f00:1::', 'not-an-address',
  ])('blocks %s', (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });
});

describe('requestPublicUrl', () => {
  const onRequest = vi.fn();
  let server: Server;
  let port: number;

  beforeAll(async () => {
    server = createServer((_req, res) => {
      onRequest();
      res.end('internal data');
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise((resolve) => server.close(resolve)));
  afterEach(() => vi.unstubAllEnvs());

  it.each(['127.0.0.1', '2130706433', '0x7f.1', '[::ffff:127.0.0.1]', 'localhost'])(
    'never connects to a private address written as %s',
    async (host) => {
      await expect(requestPublicUrl({ url: `http://${host}:${port}/` })).rejects.toThrow('This address is not allowed');
      expect(onRequest).not.toHaveBeenCalled();
    },
  );

  it('rejects other protocols', async () => {
    await expect(requestPublicUrl({ url: 'file:///etc/passwd' })).rejects.toThrow('This address is not allowed');
  });

  it('reaches localhost during development', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const response = await requestPublicUrl({ url: `http://127.0.0.1:${port}/` });
    expect(response.data).toBe('internal data');
  });
});
