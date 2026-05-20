import { MySQLMCPServer } from './server';

async function main() {
  const server = new MySQLMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动 MySQL MCP Server 失败:', error);
  process.exit(1);
});
