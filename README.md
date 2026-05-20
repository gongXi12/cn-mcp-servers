# CN MCP Servers

中文生态 MCP Server 合集，提供飞书、钉钉、企业微信、Notion、GitHub、GitLab、MySQL、PostgreSQL 等服务的 MCP Server 实现。

## 功能特性

- **飞书 MCP Server**：消息管理、文档管理、日程管理、任务管理
- **钉钉 MCP Server**：消息管理（发送、获取、撤回）
- **企业微信 MCP Server**：消息管理（发送、获取、撤回）
- **Notion MCP Server**：数据库管理、页面管理、块管理
- **GitHub MCP Server**：仓库管理、Issue 管理、PR 管理
- **GitLab MCP Server**：项目管理、Issue 管理、MR 管理
- **MySQL MCP Server**：数据库查询、表结构管理、数据操作
- **PostgreSQL MCP Server**：数据库查询、表结构管理、数据操作

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- Docker 和 Docker Compose（可选）

### 2. 克隆项目

```bash
git clone https://github.com/your-username/cn-mcp-servers.git
cd cn-mcp-servers
```

### 3. 安装依赖

```bash
npm install
```

### 4. 配置环境变量

复制环境变量示例文件：

```bash
cp docker/.env.example docker/.env
```

编辑 `docker/.env` 文件，填入您的配置信息。

### 5. 启动服务

#### 使用 Docker Compose（推荐）

```bash
cd docker
docker-compose up -d
```

#### 手动启动

```bash
# 启动飞书 MCP Server
cd packages/feishu
npm install
npm run build
npm start

# 启动钉钉 MCP Server
cd packages/dingtalk
npm install
npm run build
npm start

# 启动其他 MCP Server...
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    },
    "dingtalk": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
      "env": {
        "DINGTALK_APP_KEY": "your_app_key",
        "DINGTALK_APP_SECRET": "your_app_secret"
      }
    },
    "github": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token"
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
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      },
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_KEY": "your_app_key",
          "DINGTALK_APP_SECRET": "your_app_secret"
        }
      },
      "github": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

## MCP Server 详情

### 飞书 MCP Server

提供飞书消息、文档、日程、任务管理功能。

**工具列表：**
- 消息管理：6 个工具
- 文档管理：7 个工具
- 日程管理：10 个工具
- 任务管理：6 个工具

**详细文档：** [packages/feishu/README.md](packages/feishu/README.md)

### 钉钉 MCP Server

提供钉钉消息管理功能。

**工具列表：**
- 消息管理：3 个工具

**详细文档：** [packages/dingtalk/README.md](packages/dingtalk/README.md)

### 企业微信 MCP Server

提供企业微信消息管理功能。

**工具列表：**
- 消息管理：3 个工具

**详细文档：** [packages/wechat-work/README.md](packages/wechat-work/README.md)

### Notion MCP Server

提供 Notion 数据库、页面、块管理功能。

**工具列表：**
- 数据库管理：4 个工具
- 页面管理：8 个工具

**详细文档：** [packages/notion/README.md](packages/notion/README.md)

### GitHub MCP Server

提供 GitHub 仓库、Issue、PR 管理功能。

**工具列表：**
- 仓库管理：6 个工具
- Issue 管理：6 个工具
- PR 管理：6 个工具

**详细文档：** [packages/github/README.md](packages/github/README.md)

### GitLab MCP Server

提供 GitLab 项目、Issue、MR 管理功能。

**工具列表：**
- 项目管理：6 个工具
- Issue 管理：6 个工具
- MR 管理：6 个工具

**详细文档：** [packages/gitlab/README.md](packages/gitlab/README.md)

### MySQL MCP Server

提供 MySQL 数据库查询和管理功能。

**工具列表：**
- 查询工具：11 个工具

**详细文档：** [packages/mysql/README.md](packages/mysql/README.md)

### PostgreSQL MCP Server

提供 PostgreSQL 数据库查询和管理功能。

**工具列表：**
- 查询工具：11 个工具

**详细文档：** [packages/postgresql/README.md](packages/postgresql/README.md)

## 安全说明

- 本项目不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保所有必需的配置项都已填写。

### 2. 权限不足

确保各服务的应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问各服务的 API。

### 4. Docker 部署问题

确保 Docker 和 Docker Compose 已正确安装，并检查容器日志：

```bash
docker-compose logs -f
```

## 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 项目
2. 创建功能分支
3. 提交代码
4. 创建 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue 或联系维护者。
