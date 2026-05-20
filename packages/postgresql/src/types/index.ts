// PostgreSQL 查询结果类型
export interface QueryResult {
  rows: Record<string, unknown>[];
  fields: FieldInfo[];
  rowCount?: number;
}

// 字段信息类型
export interface FieldInfo {
  name: string;
  tableID: number;
  columnID: number;
  dataTypeID: number;
  dataTypeSize: number;
  dataTypeModifier: number;
  format: string;
}

// 表结构类型
export interface TableSchema {
  tableName: string;
  tableType: string;
  schemaName: string;
  hasPrimaryKey: boolean;
  columns: ColumnInfo[];
  indexes: IndexInfo[];
  foreignKeys: ForeignKeyInfo[];
}

// 列信息类型
export interface ColumnInfo {
  name: string;
  dataType: string;
  udtName: string;
  isNullable: boolean;
  defaultValue: string | null;
  isPrimaryKey: boolean;
  isUnique: boolean;
  maxLength: number | null;
  numericPrecision: number | null;
  numericScale: number | null;
  columnComment: string;
}

// 索引信息类型
export interface IndexInfo {
  name: string;
  unique: boolean;
  columns: string[];
  indexType: string;
}

// 外键信息类型
export interface ForeignKeyInfo {
  name: string;
  columns: string[];
  referencedTable: string;
  referencedColumns: string[];
  updateRule: string;
  deleteRule: string;
}

// 数据库信息类型
export interface DatabaseInfo {
  name: string;
  encoding: string;
  collation: string;
  ctype: string;
  tables: TableInfo[];
}

// 表基本信息类型
export interface TableInfo {
  name: string;
  type: string;
  schemaName: string;
  rowCount: number;
  tableSize: string;
  comment: string;
}

// 执行 SQL 语句结果类型
export interface ExecuteResult {
  command: string;
  rowCount: number;
}

// 工具接口定义
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface ToolHandler {
  getTools(): ToolDefinition[];
  handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown>;
}
