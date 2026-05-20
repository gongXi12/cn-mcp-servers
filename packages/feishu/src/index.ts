import { FeishuMCPServer } from './server';

async function main() {
  const server = new FeishuMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动飞书 MCP Server 失败:', error);
  process.exit(1);
});
