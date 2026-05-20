# 飞书 MCP Server

飞书 MCP Server 是一个基于 MCP 协议的飞书集成服务，提供消息管理、文档管理、日程管理、任务管理等功能。

## 功能特性

- **消息管理**：发送、获取、回复、更新、删除飞书消息
- **文档管理**：创建、获取、更新、删除飞书文档
- **日程管理**：创建、获取、更新、删除飞书日历和日程
- **任务管理**：创建、获取、更新、删除、完成飞书任务

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 飞书开放平台应用

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入飞书应用配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
FEISHU_APP_ID=your_app_id
FEISHU_APP_SECRET=your_app_secret
FEISHU_REDIRECT_URI=http://localhost:3000/callback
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
docker build -t cn-mcp-servers/feishu:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name feishu-mcp-server \
  -e FEISHU_APP_ID=your_app_id \
  -e FEISHU_APP_SECRET=your_app_secret \
  -e FEISHU_REDIRECT_URI=http://localhost:3000/callback \
  cn-mcp-servers/feishu:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret",
        "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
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
      "feishu": {
        "command": "node",
        "args": ["/path/to/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret",
          "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

## API 文档

### 消息管理工具

#### feishu_message_send

发送飞书消息。

**参数：**
- `receiveIdType`：接收者 ID 类型（open_id | user_id | union_id | email | chat_id）
- `receiveId`：接收者 ID
- `msgType`：消息类型（text | post | image | interactive | share_chat | share_user）
- `content`：消息内容
- `uuid`：幂等唯一标识（可选）

#### feishu_message_get

获取飞书消息详情。

**参数：**
- `messageId`：消息 ID

#### feishu_message_list

获取飞书消息列表。

**参数：**
- `containerId`：会话 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `sortOrder`：排序方式（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_message_reply

回复飞书消息。

**参数：**
- `messageId`：要回复的消息 ID
- `msgType`：消息类型
- `content`：回复内容
- `uuid`：幂等唯一标识（可选）

#### feishu_message_update

更新飞书消息。

**参数：**
- `messageId`：消息 ID
- `msgType`：消息类型（text | post | image | interactive）
- `content`：新的消息内容

#### feishu_message_delete

删除飞书消息。

**参数：**
- `messageId`：消息 ID

### 文档管理工具

#### feishu_document_create

创建飞书文档。

**参数：**
- `title`：文档标题
- `folderToken`：文件夹 Token（可选）

#### feishu_document_get

获取飞书文档详情。

**参数：**
- `documentId`：文档 ID

#### feishu_document_list

获取飞书文档列表。

**参数：**
- `folderToken`：文件夹 Token（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_document_update

更新飞书文档。

**参数：**
- `documentId`：文档 ID
- `title`：新的文档标题（可选）

#### feishu_document_delete

删除飞书文档。

**参数：**
- `documentId`：文档 ID

#### feishu_document_content_get

获取飞书文档内容。

**参数：**
- `documentId`：文档 ID

#### feishu_document_content_update

更新飞书文档内容。

**参数：**
- `documentId`：文档 ID
- `content`：新的文档内容

### 日程管理工具

#### feishu_calendar_create

创建飞书日历。

**参数：**
- `summary`：日历名称
- `description`：日历描述（可选）
- `color`：日历颜色（可选）
- `permissions`：日历权限（可选）

#### feishu_calendar_get

获取飞书日历详情。

**参数：**
- `calendarId`：日历 ID

#### feishu_calendar_list

获取飞书日历列表。

**参数：**
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_calendar_update

更新飞书日历。

**参数：**
- `calendarId`：日历 ID
- `summary`：新的日历名称（可选）
- `description`：新的日历描述（可选）
- `color`：新的日历颜色（可选）
- `permissions`：新的日历权限（可选）

#### feishu_calendar_delete

删除飞书日历。

**参数：**
- `calendarId`：日历 ID

#### feishu_calendar_event_create

创建飞书日程。

**参数：**
- `calendarId`：日历 ID
- `summary`：日程名称
- `description`：日程描述（可选）
- `startTime`：开始时间（对象，格式：`{timestamp: string, timezone?: string}`）
- `endTime`：结束时间（对象，格式：`{timestamp: string, timezone?: string}`）
- `attendees`：参与者列表（可选，数组，每项格式：`{type: 'user'|'group'|'resource', id: string}`）
- `location`：地点（可选，对象，格式：`{name: string, address?: string}`）
- `reminders`：提醒列表（可选，数组，每项格式：`{minutes: number}`）

#### feishu_calendar_event_get

获取飞书日程详情。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID

#### feishu_calendar_event_list

获取飞书日程列表。

**参数：**
- `calendarId`：日历 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_calendar_event_update

更新飞书日程。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID
- `summary`：新的日程名称（可选）
- `description`：新的日程描述（可选）
- `startTime`：新的开始时间（可选，对象，格式：`{timestamp: string, timezone?: string}`）
- `endTime`：新的结束时间（可选，对象，格式：`{timestamp: string, timezone?: string}`）
- `attendees`：新的参与者列表（可选）
- `location`：新的地点（可选）
- `reminders`：新的提醒列表（可选）

#### feishu_calendar_event_delete

删除飞书日程。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID

### 任务管理工具

#### feishu_task_create

创建飞书任务。

**参数：**
- `summary`：任务标题
- `description`：任务描述（可选）
- `due`：截止时间（可选，对象，格式：`{timestamp: string, timezone?: string}`）
- `members`：任务成员列表（可选，数组，每项格式：`{id: string, type: 'user', role: 'assignee'|'follower'}`）
- `origin`：来源（可选，对象，格式：`{platform_i18n_name: Record<string, string>, href?: {url: string, title: string}}`）
- `customComplete`：自定义完成（可选，对象，格式：`{platform_i18n_name: Record<string, string>, href?: {url: string, title: string}}`）
- `repeatRule`：重复规则（可选）
- `tasklists`：任务列表（可选，数组，每项格式：`{tasklist_guid: string, section_guid?: string}`）

#### feishu_task_get

获取飞书任务详情。

**参数：**
- `taskId`：任务 ID

#### feishu_task_list

获取飞书任务列表。

**参数：**
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_task_update

更新飞书任务。

**参数：**
- `taskId`：任务 ID
- `summary`：新的任务标题（可选）
- `description`：新的任务描述（可选）
- `due`：新的截止时间（可选，对象，格式：`{timestamp: string, timezone?: string}`）
- `members`：新的任务成员列表（可选，数组，每项格式：`{id: string, type: 'user', role: 'assignee'|'follower'}`）
- `origin`：新的来源（可选，对象，格式：`{platform_i18n_name: Record<string, string>, href?: {url: string, title: string}}`）
- `customComplete`：新的自定义完成（可选，对象，格式：`{platform_i18n_name: Record<string, string>, href?: {url: string, title: string}}`）
- `repeatRule`：新的重复规则（可选）
- `tasklists`：新的任务列表（可选，数组，每项格式：`{tasklist_guid: string, section_guid?: string}`）

#### feishu_task_delete

删除飞书任务。

**参数：**
- `taskId`：任务 ID

#### feishu_task_complete

完成飞书任务。

**参数：**
- `taskId`：任务 ID

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `FEISHU_APP_ID` 和 `FEISHU_APP_SECRET` 正确。

### 2. 权限不足

确保飞书应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问飞书 API。

## 许可证

MIT License
