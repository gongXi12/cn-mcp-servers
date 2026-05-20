// MySQL 查询结果类型
export interface QueryResult {
  rows: Record<string, unknown>[];
  fields: FieldInfo[];
  affectedRows?: number;
  insertId?: number;
  changedRows?: number;
}

// 字段信息类型
export interface FieldInfo {
  name: string;
  type: string;
  table: string;
  db: string;
  length: number;
  decimals: number;
  flags: number;
}

// 表结构类型
export interface TableSchema {
  tableName: string;
  tableType: string;
  engine: string;
  tableCollation: string;
  tableComment: string;
  columns: ColumnInfo[];
  indexes: IndexInfo[];
  foreignKeys: ForeignKeyInfo[];
}

// 列信息类型
export interface ColumnInfo {
  name: string;
  dataType: string;
  columnType: string;
  isNullable: boolean;
  defaultValue: string | null;
  isKey: boolean;
  extra: string;
  columnComment: string;
}

// 索引信息类型
export interface IndexInfo {
  name: string;
  unique: boolean;
  columns: string[];
  comment: string;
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
  charset: string;
  collation: string;
  tables: TableInfo[];
}

// 表基本信息类型
export interface TableInfo {
  name: string;
  type: string;
  engine: string;
  rows: number;
  dataLength: number;
  comment: string;
}

// 执行 SQL 语句结果类型
export interface ExecuteResult {
  command: string;
  affectedRows: number;
  insertId: number;
  changedRows: number;
  warningCount: number;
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
