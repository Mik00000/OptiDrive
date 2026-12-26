export const formatCount = (value: number) => value.toLocaleString('en-US');
export const formatGb = (bytes: number) => `${formatCount(bytes / 1024 ** 3)} GB`;
export const formatMb = (bytes: number) => `${bytes / 1024 ** 2} MB`;
