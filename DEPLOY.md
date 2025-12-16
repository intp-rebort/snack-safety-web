# 部署指南

## 1. 生产环境构建

在项目根目录下运行：

```bash
npm run build
```

这将生成一个 `dist` 目录，包含所有静态资源（HTML, CSS, JS）。

## 2. Nginx 部署

将 `dist` 目录上传到服务器，并配置 Nginx。

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/snack-safety-web/dist;
    index index.html;

    # 开启 Gzip 压缩
    gzip on;
    gzip_min_length 1k;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/javascript application/json application/javascript application/x-javascript application/xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存配置
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

## 3. Docker 部署 (可选)

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:stable-alpine as production-stage
COPY --from=build-stage /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 构建与运行 Docker 镜像

```bash
docker build -t snack-safety-web .
docker run -d -p 8080:80 snack-safety-web
```
访问 `http://localhost:8080` 即可。
