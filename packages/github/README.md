# GitHub MCP Server

GitHub MCP Server 是一个基于 MCP 协议的 GitHub 集成服务，提供仓库管理、Issue 管理、Pull Request 管理等功能。

## 功能特性

- **仓库管理**：获取、列表、创建、更新、删除 GitHub 仓库
- **Issue 管理**：获取、列表、创建、更新、关闭、重新打开 Issue
- **Pull Request 管理**：获取、列表、创建、更新、合并、关闭 Pull Request

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- GitHub Personal Access Token

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 GitHub 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
GITHUB_PERSONAL_ACCESS_TOKEN=your_personal_access_token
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
docker build -t cn-mcp-servers/github:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name github-mcp-server \
  -e GITHUB_PERSONAL_ACCESS_TOKEN=your_personal_access_token \
  cn-mcp-servers/github:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "github": {
      "command": "node",
      "args": ["/path/to/github/dist/index.js"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "your_personal_access_token"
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
      "github": {
        "command": "node",
        "args": ["/path/to/github/dist/index.js"],
        "env": {
          "GITHUB_PERSONAL_ACCESS_TOKEN": "your_personal_access_token"
        }
      }
    }
  }
}
```

## API 文档

### 仓库管理工具

#### github_repo_get

获取 GitHub 仓库详情。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称

#### github_repo_list

列出当前用户的 GitHub 仓库。

**参数：**
- `visibility`：仓库可见性过滤（all | public | private）
- `affiliation`：仓库归属过滤（owner | collaborator | organization_member）
- `type`：仓库类型过滤（all | owner | public | private | member）
- `sort`：排序方式（created | updated | pushed | full_name）
- `direction`：排序方向（asc | desc）
- `perPage`：每页数量
- `page`：页码

#### github_repo_create

创建 GitHub 仓库。

**参数：**
- `name`：仓库名称
- `description`：仓库描述（可选）
- `homepage`：项目主页 URL（可选）
- `private`：是否私有仓库（可选）
- `hasIssues`：是否启用 Issues（可选）
- `hasProjects`：是否启用 Projects（可选）
- `hasWiki`：是否启用 Wiki（可选）
- `autoInit`：是否自动初始化 README（可选）
- `gitignoreTemplate`：Gitignore 模板（可选）
- `licenseTemplate`：License 模板（可选）

#### github_repo_update

更新 GitHub 仓库信息。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `name`：新的仓库名称（可选）
- `description`：新的仓库描述（可选）
- `homepage`：新的项目主页 URL（可选）
- `private`：是否私有仓库（可选）
- `hasIssues`：是否启用 Issues（可选）
- `hasProjects`：是否启用 Projects（可选）
- `hasWiki`：是否启用 Wiki（可选）
- `defaultBranch`：默认分支名称（可选）

#### github_repo_delete

删除 GitHub 仓库（危险操作）。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称

#### github_repo_list_user

列出指定用户的 GitHub 仓库。

**参数：**
- `username`：用户名
- `perPage`：每页数量（可选）
- `page`：页码（可选）

### Issue 管理工具

#### github_issue_get

获取 GitHub Issue 详情。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `issueNumber`：Issue 编号

#### github_issue_list

列出 GitHub 仓库的 Issues。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `state`：Issue 状态过滤（open | closed | all）
- `labels`：标签过滤（逗号分隔）
- `sort`：排序方式（created | updated | comments）
- `direction`：排序方向（asc | desc）
- `since`：筛选此时间之后更新的 Issues
- `milestone`：里程碑过滤
- `assignee`：指派人过滤
- `creator`：创建者过滤
- `mentioned`：提及用户过滤
- `perPage`：每页数量
- `page`：页码

#### github_issue_create

创建 GitHub Issue。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `title`：Issue 标题
- `body`：Issue 内容（可选）
- `assignees`：指派用户列表（可选）
- `labels`：标签列表（可选）
- `milestone`：里程碑编号（可选）

#### github_issue_update

更新 GitHub Issue。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `issueNumber`：Issue 编号
- `title`：新的 Issue 标题（可选）
- `body`：新的 Issue 内容（可选）
- `state`：Issue 状态（open | closed）
- `assignees`：指派用户列表（可选）
- `labels`：标签列表（可选）
- `milestone`：里程碑编号（可选，null 取消里程碑）

#### github_issue_close

关闭 GitHub Issue。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `issueNumber`：Issue 编号

#### github_issue_reopen

重新打开 GitHub Issue。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `issueNumber`：Issue 编号

### Pull Request 管理工具

#### github_pr_get

获取 GitHub Pull Request 详情。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `pullNumber`：PR 编号

#### github_pr_list

列出 GitHub 仓库的 Pull Requests。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `state`：PR 状态过滤（open | closed | all）
- `head`：过滤 head 分支
- `base`：过滤 base 分支
- `sort`：排序方式（created | updated | popularity | long-running）
- `direction`：排序方向（asc | desc）
- `perPage`：每页数量
- `page`：页码

#### github_pr_create

创建 GitHub Pull Request。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `title`：PR 标题
- `body`：PR 描述内容（可选）
- `head`：源分支名称
- `base`：目标分支名称
- `draft`：是否为草稿 PR（可选）
- `maintainerCanModify`：维护者是否可修改（可选）

#### github_pr_update

更新 GitHub Pull Request。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `pullNumber`：PR 编号
- `title`：新的 PR 标题（可选）
- `body`：新的 PR 描述内容（可选）
- `state`：PR 状态（open | closed）
- `base`：新的目标分支（可选）
- `maintainerCanModify`：维护者是否可修改（可选）

#### github_pr_merge

合并 GitHub Pull Request。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `pullNumber`：PR 编号
- `commitTitle`：合并提交标题（可选）
- `commitMessage`：合并提交消息（可选）
- `mergeMethod`：合并方式（merge | squash | rebase）

#### github_pr_close

关闭 GitHub Pull Request。

**参数：**
- `owner`：仓库所有者用户名
- `repo`：仓库名称
- `pullNumber`：PR 编号

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 使用 GitHub Personal Access Token 进行认证
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `GITHUB_PERSONAL_ACCESS_TOKEN` 有效且未过期。

### 2. 权限不足

确保 Personal Access Token 具有所需的权限范围（如 `repo` 访问私有仓库）。

### 3. 请求频率超限

GitHub API 有请求频率限制，如遇到限制请稍后重试。

### 4. 网络连接问题

检查网络连接是否正常，确保可以访问 GitHub API（https://api.github.com）。

## 许可证

MIT License
