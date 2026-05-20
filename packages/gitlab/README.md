# GitLab MCP Server

GitLab MCP Server 是一个基于 MCP 协议的 GitLab 集成服务，提供项目管理、Issue 管理、Merge Request 管理等功能。

## 功能特性

- **项目管理**：获取、列表、创建、更新、删除 GitLab 项目
- **Issue 管理**：获取、列表、创建、更新、关闭、重新打开 Issue
- **Merge Request 管理**：获取、列表、创建、更新、合并、关闭 Merge Request

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- GitLab Personal Access Token

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 GitLab 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
GITLAB_PERSONAL_ACCESS_TOKEN=your_personal_access_token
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
docker build -t cn-mcp-servers/gitlab:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name gitlab-mcp-server \
  -e GITLAB_PERSONAL_ACCESS_TOKEN=your_personal_access_token \
  cn-mcp-servers/gitlab:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "gitlab": {
      "command": "node",
      "args": ["/path/to/gitlab/dist/index.js"],
      "env": {
        "GITLAB_PERSONAL_ACCESS_TOKEN": "your_personal_access_token"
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
      "gitlab": {
        "command": "node",
        "args": ["/path/to/gitlab/dist/index.js"],
        "env": {
          "GITLAB_PERSONAL_ACCESS_TOKEN": "your_personal_access_token"
        }
      }
    }
  }
}
```

## API 文档

### 项目管理工具

#### gitlab_project_get

获取 GitLab 项目详情。

**参数：**
- `projectId`：项目 ID 或项目路径（如 "namespace/project"）

#### gitlab_project_list

列出 GitLab 项目。

**参数：**
- `visibility`：项目可见性过滤（private | internal | public）
- `owned`：只显示自己拥有的项目（布尔值）
- `starred`：只显示已收藏的项目（布尔值）
- `membership`：只显示自己参与的项目（布尔值）
- `search`：搜索关键词
- `sort`：排序方向（asc | desc）
- `orderBy`：排序字段（id | name | path | created_at | updated_at | last_activity_at）
- `perPage`：每页数量
- `page`：页码

#### gitlab_project_create

创建 GitLab 项目。

**参数：**
- `name`：项目名称
- `description`：项目描述（可选）
- `visibility`：项目可见性（private | internal | public，可选）
- `namespaceId`：命名空间 ID（可选）
- `initializeWithReadme`：是否初始化 README 文件（可选）
- `defaultBranch`：默认分支名称（可选）
- `issuesEnabled`：是否启用 Issues（可选）
- `mergeRequestsEnabled`：是否启用 Merge Requests（可选）
- `wikiEnabled`：是否启用 Wiki（可选）

#### gitlab_project_update

更新 GitLab 项目信息。

**参数：**
- `projectId`：项目 ID 或项目路径
- `name`：新的项目名称（可选）
- `description`：新的项目描述（可选）
- `visibility`：项目可见性（可选）
- `defaultBranch`：默认分支名称（可选）
- `issuesEnabled`：是否启用 Issues（可选）
- `mergeRequestsEnabled`：是否启用 Merge Requests（可选）
- `wikiEnabled`：是否启用 Wiki（可选）

#### gitlab_project_delete

删除 GitLab 项目（危险操作）。

**参数：**
- `projectId`：项目 ID 或项目路径

#### gitlab_project_list_user

列出指定用户的 GitLab 项目。

**参数：**
- `userId`：用户 ID
- `perPage`：每页数量（可选）
- `page`：页码（可选）

#### gitlab_project_list_group

列出指定群组的 GitLab 项目。

**参数：**
- `groupId`：群组 ID 或群组路径
- `perPage`：每页数量（可选）
- `page`：页码（可选）

### Issue 管理工具

#### gitlab_issue_get

获取 GitLab Issue 详情。

**参数：**
- `projectId`：项目 ID 或项目路径
- `issueIid`：Issue 内部 ID（IID）

#### gitlab_issue_list

列出 GitLab 项目的 Issues。

**参数：**
- `projectId`：项目 ID 或项目路径
- `state`：Issue 状态过滤（opened | closed）
- `labels`：标签过滤（逗号分隔）
- `sort`：排序方向（asc | desc）
- `orderBy`：排序字段（created_at | updated_at）
- `milestone`：里程碑过滤
- `assigneeId`：指派人 ID 过滤
- `authorId`：创建者 ID 过滤
- `search`：搜索关键词
- `createdAfter`：筛选此时间之后创建的 Issues（ISO 8601 格式）
- `createdBefore`：筛选此时间之前创建的 Issues（ISO 8601 格式）
- `updatedAfter`：筛选此时间之后更新的 Issues（ISO 8601 格式）
- `updatedBefore`：筛选此时间之前更新的 Issues（ISO 8601 格式）
- `perPage`：每页数量
- `page`：页码

#### gitlab_issue_create

创建 GitLab Issue。

**参数：**
- `projectId`：项目 ID 或项目路径
- `title`：Issue 标题
- `description`：Issue 描述（可选）
- `assigneeIds`：指派用户 ID 列表（可选）
- `labelIds`：标签 ID 列表（可选）
- `labels`：标签名称（逗号分隔，可选）
- `milestoneId`：里程碑 ID（可选）
- `dueDate`：截止日期（YYYY-MM-DD 格式，可选）
- `confidential`：是否为机密 Issue（可选）

#### gitlab_issue_update

更新 GitLab Issue。

**参数：**
- `projectId`：项目 ID 或项目路径
- `issueIid`：Issue 内部 ID（IID）
- `title`：新的 Issue 标题（可选）
- `description`：新的 Issue 描述（可选）
- `stateEvent`：状态变更事件（close | reopen，可选）
- `assigneeIds`：指派用户 ID 列表（可选）
- `labelIds`：标签 ID 列表（可选）
- `labels`：标签名称（逗号分隔，可选）
- `milestoneId`：里程碑 ID（null 取消里程碑，可选）
- `dueDate`：截止日期（null 取消截止日期，可选）
- `confidential`：是否为机密 Issue（可选）

#### gitlab_issue_close

关闭 GitLab Issue。

**参数：**
- `projectId`：项目 ID 或项目路径
- `issueIid`：Issue 内部 ID（IID）

#### gitlab_issue_reopen

重新打开 GitLab Issue。

**参数：**
- `projectId`：项目 ID 或项目路径
- `issueIid`：Issue 内部 ID（IID）

### Merge Request 管理工具

#### gitlab_mr_get

获取 GitLab Merge Request 详情。

**参数：**
- `projectId`：项目 ID 或项目路径
- `mrIid`：Merge Request 内部 ID（IID）

#### gitlab_mr_list

列出 GitLab 项目的 Merge Requests。

**参数：**
- `projectId`：项目 ID 或项目路径
- `state`：MR 状态过滤（opened | closed | merged）
- `labels`：标签过滤（逗号分隔）
- `sort`：排序方向（asc | desc）
- `orderBy`：排序字段（created_at | updated_at）
- `milestone`：里程碑过滤
- `assigneeId`：指派人 ID 过滤
- `authorId`：创建者 ID 过滤
- `sourceBranch`：源分支过滤
- `targetBranch`：目标分支过滤
- `search`：搜索关键词
- `createdAfter`：筛选此时间之后创建的 MR（ISO 8601 格式）
- `createdBefore`：筛选此时间之前创建的 MR（ISO 8601 格式）
- `updatedAfter`：筛选此时间之后更新的 MR（ISO 8601 格式）
- `updatedBefore`：筛选此时间之前更新的 MR（ISO 8601 格式）
- `perPage`：每页数量
- `page`：页码

#### gitlab_mr_create

创建 GitLab Merge Request。

**参数：**
- `projectId`：项目 ID 或项目路径
- `sourceBranch`：源分支名称
- `targetBranch`：目标分支名称
- `title`：MR 标题
- `description`：MR 描述内容（可选）
- `assigneeIds`：指派用户 ID 列表（可选）
- `labelIds`：标签 ID 列表（可选）
- `labels`：标签名称（逗号分隔，可选）
- `milestoneId`：里程碑 ID（可选）
- `removeSourceBranch`：合并后是否删除源分支（可选）
- `squash`：是否压缩提交（可选）
- `draft`：是否为草稿 MR（可选）

#### gitlab_mr_update

更新 GitLab Merge Request。

**参数：**
- `projectId`：项目 ID 或项目路径
- `mrIid`：Merge Request 内部 ID（IID）
- `title`：新的 MR 标题（可选）
- `description`：新的 MR 描述内容（可选）
- `targetBranch`：新的目标分支（可选）
- `assigneeIds`：指派用户 ID 列表（可选）
- `labelIds`：标签 ID 列表（可选）
- `labels`：标签名称（逗号分隔，可选）
- `milestoneId`：里程碑 ID（null 取消里程碑，可选）
- `stateEvent`：状态变更事件（close | reopen，可选）
- `removeSourceBranch`：合并后是否删除源分支（可选）
- `squash`：是否压缩提交（可选）
- `discussionLocked`：是否锁定讨论（可选）

#### gitlab_mr_accept

合并 GitLab Merge Request。

**参数：**
- `projectId`：项目 ID 或项目路径
- `mrIid`：Merge Request 内部 ID（IID）
- `mergeCommitMessage`：合并提交消息（可选）
- `squashCommitMessage`：压缩提交消息（可选）
- `squash`：是否压缩提交（可选）
- `shouldRemoveSourceBranch`：是否删除源分支（可选）
- `mergeWhenPipelineSucceeds`：管道成功时自动合并（可选）

#### gitlab_mr_close

关闭 GitLab Merge Request。

**参数：**
- `projectId`：项目 ID 或项目路径
- `mrIid`：Merge Request 内部 ID（IID）

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 使用 GitLab Personal Access Token 进行认证
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `GITLAB_PERSONAL_ACCESS_TOKEN` 有效且未过期。

### 2. 权限不足

确保 Personal Access Token 具有所需的权限范围（如 `api` 和 `read_repository`）。

### 3. 请求频率超限

GitLab API 有请求频率限制，如遇到限制请稍后重试。

### 4. 网络连接问题

检查网络连接是否正常，确保可以访问 GitLab API（https://gitlab.com/api/v4）。

## 许可证

MIT License