import { GitHubMCPServer } from './server';

async function main() {
  const server = new GitHubMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动 GitHub MCP Server 失败:', error);
  process.exit(1);
});
