# 钉钉 MCP Server

钉钉 MCP Server 是一个基于 MCP 协议的钉钉集成服务，提供消息管理等功能。

## 功能特性

- **消息管理**：发送、获取、撤回钉钉机器人消息
- **消息类型**：支持文本、链接、Markdown、交互卡片、Feed 卡片等多种消息类型

> 更多功能正在开发中，敬请期待。

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 钉钉开放平台应用

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入钉钉应用配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
DINGTALK_APP_KEY=your_app_key
DINGTALK_APP_SECRET=your_app_secret
DINGTALK_REDIRECT_URI=http://localhost:3000/callback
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
docker build -t cn-mcp-servers/dingtalk:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name dingtalk-mcp-server \
  -e DINGTALK_APP_KEY=your_app_key \
  -e DINGTALK_APP_SECRET=your_app_secret \
  -e DINGTALK_REDIRECT_URI=http://localhost:3000/callback \
  cn-mcp-servers/dingtalk:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "dingtalk": {
      "command": "node",
      "args": ["/path/to/dingtalk/dist/index.js"],
      "env": {
        "DINGTALK_APP_KEY": "your_app_key",
        "DINGTALK_APP_SECRET": "your_app_secret",
        "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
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
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_KEY": "your_app_key",
          "DINGTALK_APP_SECRET": "your_app_secret",
          "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

## API 文档

### 消息管理工具

#### dingtalk_message_send

发送钉钉机器人消息。

**参数：**
- `chatId`：群聊的 chatId
- `msgType`：消息类型（text | link | markdown | actionCard | feedCard）
- `content`：消息内容。对于 text 类型为纯文本，对于其他类型为 JSON 字符串
- `at`：@配置（可选）
  - `atUserIds`：被 @ 的用户 userId 列表
  - `isAtAll`：是否 @ 全体成员

#### dingtalk_message_get

获取钉钉机器人消息详情。

**参数：**
- `messageId`：消息 ID

#### dingtalk_message_recall

撤回钉钉机器人消息。

**参数：**
- `messageId`：要撤回的消息 ID

## 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `DINGTALK_APP_KEY` | 钉钉应用 App Key | - |
| `DINGTALK_APP_SECRET` | 钉钉应用 App Secret | - |
| `DINGTALK_REDIRECT_URI` | OAuth 回调地址 | `http://localhost:3000/callback` |
| `DINGTALK_API_BASE_URL` | API 基础地址 | `https://oapi.dingtalk.com` |
| `DINGTALK_API_TIMEOUT` | API 请求超时时间（毫秒） | `30000` |
| `DINGTALK_LOG_LEVEL` | 日志级别 | `info` |
| `DINGTALK_LOG_FILE` | 日志文件路径 | `./logs/dingtalk.log` |
| `DINGTALK_CACHE_ENABLED` | 是否启用缓存 | `true` |
| `DINGTALK_CACHE_TTL` | 缓存过期时间（毫秒） | `300000` |

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `DINGTALK_APP_KEY` 和 `DINGTALK_APP_SECRET` 正确。

### 2. 权限不足

确保钉钉应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问钉钉 API。

## 许可证

MIT License
