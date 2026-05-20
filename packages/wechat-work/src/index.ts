import { WechatWorkMCPServer } from './server';

async function main() {
  const server = new WechatWorkMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动企业微信 MCP Server 失败:', error);
  process.exit(1);
});
