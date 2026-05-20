# 企业微信 MCP Server

企业微信 MCP Server 是一个基于 MCP 协议的企业微信集成服务，提供消息管理等功能。

## 功能特性

- **消息管理**：发送、获取、撤回企业微信消息
- **消息类型**：支持文本、图片、语音、视频、文件、图文、Markdown 等多种消息类型

> 更多功能正在开发中，敬请期待。

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 企业微信管理权限

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入企业微信配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
WECHAT_WORK_CORP_ID=your_corp_id
WECHAT_WORK_CORP_SECRET=your_corp_secret
WECHAT_WORK_AGENT_ID=your_agent_id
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
docker build -t cn-mcp-servers/wechat-work:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name wechat-work-mcp-server \
  -e WECHAT_WORK_CORP_ID=your_corp_id \
  -e WECHAT_WORK_CORP_SECRET=your_corp_secret \
  -e WECHAT_WORK_AGENT_ID=your_agent_id \
  cn-mcp-servers/wechat-work:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "wechat-work": {
      "command": "node",
      "args": ["/path/to/wechat-work/dist/index.js"],
      "env": {
        "WECHAT_WORK_CORP_ID": "your_corp_id",
        "WECHAT_WORK_CORP_SECRET": "your_corp_secret",
        "WECHAT_WORK_AGENT_ID": "your_agent_id"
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
      "wechat-work": {
        "command": "node",
        "args": ["/path/to/wechat-work/dist/index.js"],
        "env": {
          "WECHAT_WORK_CORP_ID": "your_corp_id",
          "WECHAT_WORK_CORP_SECRET": "your_corp_secret",
          "WECHAT_WORK_AGENT_ID": "your_agent_id"
        }
      }
    }
  }
}
```

## API 文档

### 消息管理工具

#### wechat_work_message_send

发送企业微信消息。

**参数：**
- `toUser`：指定接收消息的成员，多个接收者用"|"分隔，最多支持1000个（可选）
- `toParty`：指定接收消息的部门，多个部门用"|"分隔，最多支持100个（可选）
- `toTag`：指定接收消息的标签，多个标签用"|"分隔（可选）
- `agentId`：企业应用的 id，如果不传则使用默认应用（可选）
- `msgType`：消息类型（text | image | voice | video | file | textcard | news | mpnews | markdown）
- `content`：消息内容。对于 text 和 markdown 类型为文本，对于其他类型为 JSON 字符串
- `safe`：表示是否是保密消息，0 表示可对外分享，1 表示不能分享（可选）
- `enableIdTrans`：表示是否开启id转译，0 表示不转译，1 表示转译（可选）
- `enableDuplicateCheck`：表示是否开启重复消息检查，0 表示不开启，1 表示开启（可选）
- `duplicateCheckInterval`：表示是否重复消息检查的时间间隔，默认为1800秒（可选）

#### wechat_work_message_get

获取企业微信消息详情。

**参数：**
- `messageId`：消息 ID

#### wechat_work_message_recall

撤回企业微信消息。

**参数：**
- `messageId`：要撤回的消息 ID

## 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `WECHAT_WORK_CORP_ID` | 企业微信 CorpId | - |
| `WECHAT_WORK_CORP_SECRET` | 企业微信 CorpSecret | - |
| `WECHAT_WORK_AGENT_ID` | 企业微信应用 AgentId | - |
| `WECHAT_WORK_REDIRECT_URI` | OAuth 回调地址 | `http://localhost:3000/callback` |
| `WECHAT_WORK_API_BASE_URL` | API 基础地址 | `https://qyapi.weixin.qq.com/cgi-bin` |
| `WECHAT_WORK_API_TIMEOUT` | API 请求超时时间（毫秒） | `30000` |
| `WECHAT_WORK_LOG_LEVEL` | 日志级别 | `info` |
| `WECHAT_WORK_LOG_FILE` | 日志文件路径 | `./logs/wechat-work.log` |
| `WECHAT_WORK_CACHE_ENABLED` | 是否启用缓存 | `true` |
| `WECHAT_WORK_CACHE_TTL` | 缓存过期时间（毫秒） | `300000` |

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `WECHAT_WORK_CORP_ID` 和 `WECHAT_WORK_CORP_SECRET` 正确。

### 2. 权限不足

确保企业微信应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问企业微信 API。

## 许可证

MIT License
