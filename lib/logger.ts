import { env } from './env';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
  error?: Error;
}

/**
 * Logging service abstraction layer
 * Centralizes all logging to support future integrations (e.g., Sentry, external logging)
 */
class Logger {
  private logLevel: LogLevel;

  constructor(level: LogLevel = 'info') {
    this.logLevel = level as LogLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    return levels[level] >= levels[this.logLevel];
  }

  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, data } = entry;
    const dataStr = data ? ` | ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${dataStr}`;
  }

  private getConsoleMethod(level: LogLevel): (message: string, ...args: unknown[]) => void {
    switch (level) {
      case 'debug':
        return console.debug;
      case 'info':
        return console.info;
      case 'warn':
        return console.warn;
      case 'error':
        return console.error;
      default:
        return console.log;
    }
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: unknown,
    error?: Error,
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
      error,
    };
  }

  debug(message: string, data?: unknown): void {
    if (!this.shouldLog('debug')) return;
    const entry = this.createLogEntry('debug', message, data);
    this.getConsoleMethod('debug')(this.formatLog(entry));
  }

  info(message: string, data?: unknown): void {
    if (!this.shouldLog('info')) return;
    const entry = this.createLogEntry('info', message, data);
    this.getConsoleMethod('info')(this.formatLog(entry));
  }

  warn(message: string, data?: unknown): void {
    if (!this.shouldLog('warn')) return;
    const entry = this.createLogEntry('warn', message, data);
    this.getConsoleMethod('warn')(this.formatLog(entry));
  }

  error(message: string, error?: Error | unknown, data?: unknown): void {
    if (!this.shouldLog('error')) return;
    const err = error instanceof Error ? error : new Error(String(error));
    const entry = this.createLogEntry('error', message, data, err);
    this.getConsoleMethod('error')(this.formatLog(entry));
    if (err.stack && env.isDevelopment) {
      console.error(err.stack);
    }
  }
}

export const logger = new Logger((env.logLevel as LogLevel) || 'info');

/**
 * Request logging middleware data
 */
export interface RequestLog {
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  timestamp: string;
  userId?: string;
  error?: string;
}
