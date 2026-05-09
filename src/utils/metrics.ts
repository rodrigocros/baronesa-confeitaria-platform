import { config } from './config.js';
import { logger } from './logger.js';

interface MetricEntry {
  name: string;
  value: number;
  labels: Record<string, string>;
  timestamp: Date;
}

class MetricsCollector {
  private readonly counters = new Map<string, number>();
  private readonly histograms = new Map<string, number[]>();
  private readonly entries: MetricEntry[] = [];

  increment(name: string, labels: Record<string, string> = {}, value = 1): void {
    if (!config.metricsEnabled) return;
    const key = `${name}:${JSON.stringify(labels)}`;
    this.counters.set(key, (this.counters.get(key) ?? 0) + value);
    this.entries.push({ name, value, labels, timestamp: new Date() });
  }

  recordDuration(name: string, durationMs: number, labels: Record<string, string> = {}): void {
    if (!config.metricsEnabled) return;
    const key = `${name}:${JSON.stringify(labels)}`;
    const existing = this.histograms.get(key) ?? [];
    existing.push(durationMs);
    this.histograms.set(key, existing);
    this.entries.push({ name: `${name}_ms`, value: durationMs, labels, timestamp: new Date() });
  }

  getCounter(name: string, labels: Record<string, string> = {}): number {
    const key = `${name}:${JSON.stringify(labels)}`;
    return this.counters.get(key) ?? 0;
  }

  getHistogramStats(name: string, labels: Record<string, string> = {}) {
    const key = `${name}:${JSON.stringify(labels)}`;
    const values = this.histograms.get(key) ?? [];
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    return {
      count: values.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
    };
  }

  dump(): void {
    logger.info('=== Métricas da Plataforma ===');
    this.counters.forEach((value, key) => {
      logger.info(`Counter: ${key} = ${value}`);
    });
    this.histograms.forEach((_, key) => {
      const stats = this.getHistogramStats(key.split(':')[0] ?? key);
      logger.info(`Histogram: ${key}`, stats ?? {});
    });
  }
}

export const metrics = new MetricsCollector();

export function measureTime<T>(
  fn: () => Promise<T>,
  metricName: string,
  labels?: Record<string, string>
): Promise<T> {
  const start = Date.now();
  return fn().then(
    (result) => {
      metrics.recordDuration(metricName, Date.now() - start, labels);
      return result;
    },
    (err) => {
      metrics.recordDuration(metricName, Date.now() - start, { ...labels, error: 'true' });
      throw err;
    }
  );
}
