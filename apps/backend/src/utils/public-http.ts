import { lookup as dnsLookup } from 'dns';
import type { LookupAddress } from 'dns';
import { BlockList, isIP } from 'net';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

const blockedAddresses = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 3],
] as const) {
  blockedAddresses.addSubnet(network, prefix, 'ipv4');
}

// Only global unicast is public in IPv6; the exceptions below embed an IPv4 address.
const globalIPv6 = new BlockList();
globalIPv6.addSubnet('2000::', 3, 'ipv6');
blockedAddresses.addSubnet('2002::', 16, 'ipv6');
blockedAddresses.addSubnet('2001::', 32, 'ipv6');

export const isPublicAddress = (address: string): boolean => {
  const family = isIP(address);
  if (family === 4) return !blockedAddresses.check(address, 'ipv4');
  if (family === 6) return globalIPv6.check(address, 'ipv6') && !blockedAddresses.check(address, 'ipv6');
  return false;
};

export class BlockedAddressError extends Error {
  constructor() {
    super('This address is not allowed');
    this.name = 'BlockedAddressError';
  }
}

// Webhooks and images on localhost are needed during development.
const isPrivateNetworkAllowed = () => process.env.NODE_ENV === 'development';

// DNS is not consulted for a literal IP, so it has to be checked separately.
const assertAllowedHost = (hostname: string) => {
  const host = hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) && !isPublicAddress(host)) throw new BlockedAddressError();
};

/**
 * Checks the address that the socket is about to connect to. Resolving the name in advance would
 * leave a gap in which it can start pointing to a private address.
 */
const publicLookup: NonNullable<AxiosRequestConfig['lookup']> = (hostname, _options, callback) => {
  dnsLookup(hostname, { all: true }, (error: Error | null, addresses: LookupAddress[]) => {
    if (error) return callback(error, []);
    if (addresses.length === 0 || addresses.some(({ address }) => !isPublicAddress(address))) {
      return callback(new BlockedAddressError(), []);
    }
    callback(null, addresses.map(({ address, family }) => ({ address, family: family === 6 ? 6 : 4 })));
  });
};

const DEFAULTS: AxiosRequestConfig = {
  timeout: 10_000,
  maxRedirects: 3,
  maxContentLength: 10 * 1024 * 1024,
};

/** Sends a request to an address supplied by a user, and refuses anything inside a private network. */
export const requestPublicUrl = async (config: AxiosRequestConfig & { url: string }): Promise<AxiosResponse> => {
  const { protocol, hostname } = new URL(config.url);
  if (protocol !== 'http:' && protocol !== 'https:') throw new BlockedAddressError();
  if (isPrivateNetworkAllowed()) return axios.request({ ...DEFAULTS, ...config });

  assertAllowedHost(hostname);
  return axios.request({
    ...DEFAULTS,
    ...config,
    // A proxy from the environment would connect on our behalf and skip the check.
    proxy: false,
    lookup: publicLookup,
    beforeRedirect: (options) => assertAllowedHost(String(options.hostname)),
  });
};
