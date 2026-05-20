# Notion MCP Server

Notion MCP Server 是一个基于 MCP 协议的 Notion 集成服务，提供数据库管理、页面管理、块管理等功能。

## 功能特性

- **数据库管理**：创建、获取、查询、更新 Notion 数据库
- **页面管理**：创建、获取、更新、归档 Notion 页面
- **块管理**：获取、追加、删除 Notion 块

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- Notion API Key（从 Notion Integration 获取）

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 Notion API 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
NOTION_API_KEY=your_api_key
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
docker build -t cn-mcp-servers/notion:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name notion-mcp-server \
  -e NOTION_API_KEY=your_api_key \
  cn-mcp-servers/notion:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/path/to/notion/dist/index.js"],
      "env": {
        "NOTION_API_KEY": "your_api_key"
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
      "notion": {
        "command": "node",
        "args": ["/path/to/notion/dist/index.js"],
        "env": {
          "NOTION_API_KEY": "your_api_key"
        }
      }
    }
  }
}
```

## API 文档

### 数据库管理工具

#### notion_database_create

创建 Notion 数据库。

**参数：**
- `parentType`：父级类型（page_id | workspace）
- `parentId`：父级页面 ID（当 parentType 为 page_id 时必填）
- `title`：数据库标题（可选）
- `description`：数据库描述（可选）
- `properties`：数据库属性定义（可选）
- `isInline`：是否为内联数据库（可选）

#### notion_database_get

获取 Notion 数据库详情。

**参数：**
- `databaseId`：数据库 ID

#### notion_database_query

查询 Notion 数据库内容。

**参数：**
- `databaseId`：数据库 ID
- `filter`：查询过滤条件（可选）
- `sorts`：排序条件（可选）
- `startCursor`：分页起始游标（可选）
- `pageSize`：每页数量（可选，最大 100）

#### notion_database_update

更新 Notion 数据库。

**参数：**
- `databaseId`：数据库 ID
- `title`：新的数据库标题（可选）
- `description`：新的数据库描述（可选）
- `properties`：更新的属性定义（可选）

### 页面管理工具

#### notion_page_create

创建 Notion 页面。

**参数：**
- `parentType`：父级类型（database_id | page_id）
- `parentId`：父级 ID
- `properties`：页面属性（可选）
- `content`：页面初始内容（可选）
- `iconEmoji`：页面图标 Emoji（可选）
- `coverUrl`：页面封面图片 URL（可选）

#### notion_page_get

获取 Notion 页面详情。

**参数：**
- `pageId`：页面 ID

#### notion_page_update

更新 Notion 页面属性。

**参数：**
- `pageId`：页面 ID
- `properties`：要更新的页面属性

#### notion_page_archive

归档（删除）Notion 页面。

**参数：**
- `pageId`：页面 ID

#### notion_page_blocks_get

获取 Notion 页面的所有块。

**参数：**
- `pageId`：页面 ID
- `startCursor`：分页起始游标（可选）
- `pageSize`：每页数量（可选，最大 100）

#### notion_page_blocks_append

向 Notion 页面追加块。

**参数：**
- `pageId`：页面 ID
- `blocks`：要追加的块数组

#### notion_block_get

获取单个块详情。

**参数：**
- `blockId`：块 ID

#### notion_block_delete

删除单个块。

**参数：**
- `blockId`：块 ID

## 安全说明

- 本服务使用 Notion Internal Integration Secret 进行认证
- 所有敏感信息通过环境变量配置
- API Key 只用于认证，不会存储或泄露

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `NOTION_API_KEY` 正确。

### 2. 权限不足

确保 Notion Integration 已连接到相应的页面，并具有所需的权限。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问 Notion API。

## 许可证

MIT License
