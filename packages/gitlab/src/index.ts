import { GitLabMCPServer } from './server';

async function main() {
  const server = new GitLabMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动 GitLab MCP Server 失败:', error);
  process.exit(1);
});