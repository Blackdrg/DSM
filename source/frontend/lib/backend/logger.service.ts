/**
 * Production Structured Logger for DSM Coin Backend
 */
export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

export class LoggerService {
  private static formatLog(level: LogLevel, message: string, context?: Record<string, any>) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(context ? { context } : {}),
    });
  }

  static debug(message: string, context?: Record<string, any>) {
    if (process.env.NODE_ENV !== "production") {
      console.debug(this.formatLog("DEBUG", message, context));
    }
  }

  static info(message: string, context?: Record<string, any>) {
    console.info(this.formatLog("INFO", message, context));
  }

  static warn(message: string, context?: Record<string, any>) {
    console.warn(this.formatLog("WARN", message, context));
  }

  static error(message: string, error?: any, context?: Record<string, any>) {
    console.error(
      this.formatLog("ERROR", message, {
        ...(error instanceof Error
          ? { errorName: error.name, errorMessage: error.message, stack: error.stack }
          : { error }),
        ...context,
      })
    );
  }
}
