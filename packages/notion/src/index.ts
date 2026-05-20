import { NotionMCPServer } from './server';

async function main() {
  const server = new NotionMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动 Notion MCP Server 失败:', error);
  process.exit(1);
});
