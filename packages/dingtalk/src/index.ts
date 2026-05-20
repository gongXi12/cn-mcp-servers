import { DingtalkMCPServer } from './server';

async function main() {
  const server = new DingtalkMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动钉钉 MCP Server 失败:', error);
  process.exit(1);
});
