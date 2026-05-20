# 配置示例

本目录包含各客户端的配置示例，帮助您快速配置 CN MCP Servers。

## 配置文件

- [claude-desktop.json](claude-desktop.json) - Claude Desktop 配置
- [cursor-ide.json](cursor-ide.json) - Cursor IDE 配置
- [chatgpt.json](chatgpt.json) - ChatGPT 配置
- [vs-code.json](vs-code.json) - VS Code 配置

## 使用方法

### 1. 复制配置文件

根据您使用的客户端，复制对应的配置文件到相应位置。

### 2. 修改配置

将配置文件中的占位符替换为您的实际配置：

- `your_app_id` - 飞书应用 ID
- `your_app_secret` - 飞书应用密钥
- `your_app_key` - 钉钉应用 Key
- `your_app_secret` - 钉钉应用密钥
- `your_corp_id` - 企业微信企业 ID
- `your_agent_id` - 企业微信应用 ID
- `your_secret` - 企业微信应用密钥
- `your_notion_api_key` - Notion API Key
- `your_github_token` - GitHub Personal Access Token
- `your_gitlab_token` - GitLab Personal Access Token
- `your_password` - 数据库密码
- `your_database` - 数据库名称

### 3. 修改路径

将 `/path/to/cn-mcp-servers` 替换为您的实际项目路径。

### 4. 重启客户端

修改配置后，重启客户端以使配置生效。

## 注意事项

- 请确保所有环境变量都已正确配置
- 请确保项目路径正确
- 请确保各服务的应用已申请所需的权限范围
- 请确保数据库连接信息正确

## 更多信息

- [总体 README](../../README.md)
- [飞书 MCP Server](../../packages/feishu/README.md)
- [钉钉 MCP Server](../../packages/dingtalk/README.md)
- [企业微信 MCP Server](../../packages/wechat-work/README.md)
- [Notion MCP Server](../../packages/notion/README.md)
- [GitHub MCP Server](../../packages/github/README.md)
- [GitLab MCP Server](../../packages/gitlab/README.md)
- [MySQL MCP Server](../../packages/mysql/README.md)
- [PostgreSQL MCP Server](../../packages/postgresql/README.md)
