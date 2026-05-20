# PostgreSQL MCP Server

PostgreSQL MCP Server 是一个基于 MCP 协议的 PostgreSQL 数据库服务，提供查询、表结构管理、数据操作等功能。

## 功能特性

- **查询功能**：执行 SQL 查询语句
- **表结构管理**：获取表结构、索引、外键等信息
- **数据操作**：插入、更新、删除数据
- **连接池管理**：使用连接池优化数据库连接
- **缓存支持**：可配置的查询缓存机制
- **Schema 支持**：支持多 schema 操作

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- PostgreSQL 数据库服务器

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入数据库配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=your_database
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/postgresql:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name postgresql-mcp-server \
  -e POSTGRES_HOST=your_host \
  -e POSTGRES_PORT=5432 \
  -e POSTGRES_USER=your_user \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DATABASE=your_database \
  cn-mcp-servers/postgresql:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "postgresql": {
      "command": "node",
      "args": ["/path/to/postgresql/dist/index.js"],
      "env": {
        "POSTGRES_HOST": "localhost",
        "POSTGRES_PORT": "5432",
        "POSTGRES_USER": "postgres",
        "POSTGRES_PASSWORD": "your_password",
        "POSTGRES_DATABASE": "your_database"
      }
    }
  }
}
```

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "postgresql": {
        "command": "node",
        "args": ["/path/to/postgresql/dist/index.js"],
        "env": {
          "POSTGRES_HOST": "localhost",
          "POSTGRES_PORT": "5432",
          "POSTGRES_USER": "postgres",
          "POSTGRES_PASSWORD": "your_password",
          "POSTGRES_DATABASE": "your_database"
        }
      }
    }
  }
}
```

## API 文档

### 查询工具

#### postgres_query

执行 SQL 查询语句（SELECT）。

**参数：**
- `sql`：要执行的 SQL 查询语句
- `params`：查询参数（可选）

#### postgres_execute

执行 SQL 语句（INSERT、UPDATE、DELETE）。

**参数：**
- `sql`：要执行的 SQL 语句
- `params`：语句参数（可选）

### 表结构工具

#### postgres_get_table_schema

获取指定表的结构信息，包括列、索引和外键。

**参数：**
- `tableName`：要查询的表名
- `schemaName`：Schema 名称（可选，默认为 public）

#### postgres_get_database_info

获取当前数据库的基本信息和表列表。

**参数：**
无

#### postgres_get_tables

获取数据库中所有表的列表。

**参数：**
- `schemaName`：Schema 名称（可选，默认为 public）

### 数据操作工具

#### postgres_insert

向指定表插入一条数据。

**参数：**
- `table`：目标表名
- `data`：要插入的数据，键为列名，值为列值
- `schemaName`：Schema 名称（可选，默认为 public）

#### postgres_batch_insert

向指定表批量插入多条数据。

**参数：**
- `table`：目标表名
- `data`：要插入的数据数组，每个元素是一个对象
- `schemaName`：Schema 名称（可选，默认为 public）

#### postgres_update

更新指定表中的数据。

**参数：**
- `table`：目标表名
- `data`：要更新的数据，键为列名，值为新值
- `condition`：WHERE 条件表达式（使用 $1, $2... 占位符）
- `params`：条件参数（可选）
- `schemaName`：Schema 名称（可选，默认为 public）

#### postgres_delete

删除指定表中的数据。

**参数：**
- `table`：目标表名
- `condition`：WHERE 条件表达式（使用 $1, $2... 占位符）
- `params`：条件参数（可选）
- `schemaName`：Schema 名称（可选，默认为 public）

### 缓存工具

#### postgres_clear_cache

清除查询缓存。

**参数：**
无

#### postgres_get_cache_stats

获取缓存统计信息。

**参数：**
无

## 安全说明

- 本服务通过环境变量配置数据库凭据，不在代码中硬编码
- 支持 SSL 连接（可选）
- 使用参数化查询防止 SQL 注入
- 连接池限制防止资源耗尽

## 故障排除

### 1. 连接失败

检查环境变量配置是否正确，确保数据库服务器可访问。

### 2. 认证失败

确保数据库用户名和密码正确，用户具有所需权限。

### 3. 查询失败

检查 SQL 语句语法是否正确，确保表和列存在。

## 许可证

MIT License
