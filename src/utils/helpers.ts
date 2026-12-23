/**
 * Utility helper functions
 */

/**
 * Generate a unique ID
 */
let idCounter = 0;

export const generateId = (): string => {
  const cryptoObj = (globalThis as { crypto?: Crypto }).crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  idCounter = (idCounter + 1) % 0x10000;
  return (
    Date.now().toString(36) +
    idCounter.toString(36).padStart(3, '0') +
    Math.random().toString(36).slice(2, 10)
  );
};

/**
 * Format timestamp for display
 */
export const formatTimestamp = (date: Date): string => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return 'Unknown time';
  }

  const now = new Date();
  const diff = Math.max(0, now.getTime() - date.getTime());
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!Number.isFinite(maxLength) || maxLength <= 0) return '';
  const limit = Math.floor(maxLength);
  if (text.length <= limit) return text;
  if (limit <= 3) return text.slice(0, limit);
  return text.slice(0, limit - 3) + '...';
};

/**
 * Debounce function calls
 */
export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel: () => void;
}

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): DebouncedFunction<T> => {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const delay = Number.isFinite(wait) ? Math.max(0, wait) : 0;

  const debounced = ((...args: Parameters<T>) => {
    if (timeout !== undefined) clearTimeout(timeout);
    timeout = setTimeout(() => {
      timeout = undefined;
      func(...args);
    }, delay);
  }) as DebouncedFunction<T>;

  debounced.cancel = () => {
    if (timeout !== undefined) {
      clearTimeout(timeout);
      timeout = undefined;
    }
  };

  return debounced;
};

const formatFinite = (value: number, formatter: (v: number) => string): string => {
  if (!Number.isFinite(value) || value < 0) return '—';
  return formatter(value);
};

/**
 * Format performance metrics
 */
export const formatTokensPerSecond = (tps: number): string => {
  return formatFinite(tps, value => `${value.toFixed(1)} tok/s`);
};

export const formatResponseTime = (ms: number): string => {
  return formatFinite(ms, value =>
    value < 1000 ? `${value.toFixed(0)}ms` : `${(value / 1000).toFixed(1)}s`
  );
};

export const formatMemoryUsage = (bytes: number): string => {
  return formatFinite(bytes, value => {
    const mb = value / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(1)} GB`;
  });
};
