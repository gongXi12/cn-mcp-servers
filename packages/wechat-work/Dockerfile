# packages/wechat-work/Dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 构建项目
RUN npm run build

# 生产阶段
FROM node:22-alpine AS production

WORKDIR /app

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S wechatwork -u 1001

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm ci --omit=dev

# 复制构建产物
COPY --chown=wechatwork:nodejs --from=builder /app/dist ./dist

# 切换到非 root 用户
USER wechatwork

# 暴露端口（如果需要）
# EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD pgrep -f "node dist/index.js" > /dev/null || exit 1

# 启动命令
CMD ["node", "dist/index.js"]
