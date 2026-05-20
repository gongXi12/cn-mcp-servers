import { PostgreSQLMCPServer } from './server';

async function main() {
  const server = new PostgreSQLMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动 PostgreSQL MCP Server 失败:', error);
  process.exit(1);
});
