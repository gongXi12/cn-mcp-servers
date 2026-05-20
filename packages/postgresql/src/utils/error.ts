export class PostgreSQLConnectionError extends Error {
  constructor(
    message: string,
    public code: string = 'CONNECTION_ERROR',
    public details?: unknown
  ) {
    super(message);
    this.name = 'PostgreSQLConnectionError';
  }
}

export class QueryError extends Error {
  constructor(
    message: string,
    public sqlState?: string,
    public errno?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'QueryError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string, details?: unknown) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public field?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class TableNotFoundError extends Error {
  constructor(tableName: string, details?: unknown) {
    super(`表 '${tableName}' 不存在`);
    this.name = 'TableNotFoundError';
    this.details = details;
  }

  details?: unknown;
}

export class DatabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}
