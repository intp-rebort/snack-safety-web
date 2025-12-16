# 零食安全智能体 - 部署指南

## 概述

本文档提供了完整的零食安全智能体应用的部署指南，包括Docker容器化部署、CI/CD流水线配置和生产环境设置。

## 系统要求

### 硬件要求
- **CPU**: 2核以上
- **内存**: 4GB以上
- **存储**: 20GB以上可用空间
- **网络**: 稳定的互联网连接

### 软件要求
- **操作系统**: Linux (Ubuntu 20.04+ / CentOS 8+)
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **Git**: 2.20+

## 快速开始

### 1. 克隆项目
```bash
git clone https://github.com/your-username/snack-safety-web.git
cd snack-safety-web
```

### 2. 环境配置
复制环境变量模板：
```bash
cp .env.example .env
```

编辑 `.env` 文件，设置必要的环境变量：
```bash
# 数据库配置
DB_HOST=mysql
DB_PORT=3306
DB_NAME=snack_safety_db
DB_USER=snacksafety
DB_PASSWORD=your_secure_password

# JWT密钥
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key

# Redis配置
REDIS_HOST=redis
REDIS_PORT=6379

# API配置
API_URL=http://localhost:3001
FRONTEND_URL=http://localhost:3000
```

### 3. Docker部署
```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 查看服务状态
docker-compose ps
```

### 4. 验证部署
访问以下URL验证服务是否正常运行：
- 前端应用: http://localhost:3000
- API文档: http://localhost:3001/api-docs
- 健康检查: http://localhost:3001/api/health

## 详细配置

### 数据库配置

#### MySQL配置
```yaml
# docker-compose.yml 中的 MySQL 服务
mysql:
  image: mysql:8.0
  environment:
    MYSQL_ROOT_PASSWORD: rootpassword
    MYSQL_DATABASE: snack_safety_db
    MYSQL_USER: snacksafety
    MYSQL_PASSWORD: your_secure_password
  volumes:
    - mysql_data:/var/lib/mysql
    - ./api/migrations:/docker-entrypoint-initdb.d
  ports:
    - "3306:3306"
```

#### 数据库初始化
系统会自动执行迁移文件：
```bash
# 手动执行迁移
cd api
node migrations/007-run-migrations.js up
```

### 反向代理配置

#### Nginx配置
主要的Nginx配置在 `nginx.conf` 文件中，包括：
- 前端静态资源代理
- API反向代理
- Gzip压缩
- CORS设置
- 健康检查

#### SSL证书配置（可选）
```bash
# 创建SSL目录
mkdir -p ssl

# 复制证书文件
cp your-cert.pem ssl/cert.pem
cp your-key.pem ssl/key.pem

# 更新nginx.conf中的SSL配置
```

### 环境变量详解

| 变量名 | 说明 | 示例 |
|--------|------|------|
| NODE_ENV | 运行环境 | production |
| DB_HOST | 数据库主机 | mysql |
| DB_PORT | 数据库端口 | 3306 |
| DB_NAME | 数据库名称 | snack_safety_db |
| DB_USER | 数据库用户 | snacksafety |
| DB_PASSWORD | 数据库密码 | your_secure_password |
| JWT_SECRET | JWT密钥 | your_super_secret_jwt_key |
| JWT_REFRESH_SECRET | JWT刷新密钥 | your_super_secret_refresh_key |
| REDIS_HOST | Redis主机 | redis |
| REDIS_PORT | Redis端口 | 6379 |

## 生产环境部署

### 1. 服务器准备
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. 应用部署
```bash
# 创建应用目录
sudo mkdir -p /opt/snack-safety
cd /opt/snack-safety

# 克隆项目
sudo git clone https://github.com/your-username/snack-safety-web.git .

# 设置权限
sudo chown -R $USER:$USER /opt/snack-safety

# 配置环境变量
cp .env.example .env
nano .env  # 编辑环境变量

# 启动服务
docker-compose up -d
```

### 3. 系统服务配置
创建systemd服务文件：
```bash
sudo nano /etc/systemd/system/snack-safety.service
```

内容如下：
```ini
[Unit]
Description=Snack Safety Web Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/snack-safety
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

启用服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable snack-safety
sudo systemctl start snack-safety
```

### 4. 防火墙配置
```bash
# 允许HTTP和HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 允许SSH
sudo ufw allow 22/tcp

# 启用防火墙
sudo ufw enable
```

### 5. SSL证书配置（使用Let's Encrypt）
```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot certonly --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加：0 12 * * * /usr/bin/certbot renew --quiet
```

## 监控和维护

### 健康检查
```bash
# 检查服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 健康检查端点
curl -f http://localhost:3001/api/health
```

### 性能监控
```bash
# 查看容器资源使用
docker stats

# 查看系统资源
top
htop
```

### 日志管理
```bash
# 配置日志轮转
sudo nano /etc/logrotate.d/snack-safety
```

内容如下：
```
/opt/snack-safety/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 root root
}
```

## 备份和恢复

### 数据库备份
```bash
# 手动备份
docker exec snack-safety-mysql mysqldump -u root -prootpassword snack_safety_db > backup_$(date +%Y%m%d).sql

# 自动备份脚本
#!/bin/bash
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
docker exec snack-safety-mysql mysqldump -u root -prootpassword snack_safety_db > $BACKUP_DIR/backup_$DATE.sql
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

### 文件备份
```bash
# 备份上传文件
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz uploads/
```

### 恢复数据
```bash
# 恢复数据库
docker exec -i snack-safety-mysql mysql -u root -prootpassword snack_safety_db < backup_file.sql

# 恢复上传文件
tar -xzf uploads_backup.tar.gz
```

## 故障排除

### 常见问题

#### 1. 容器启动失败
```bash
# 查看详细错误
docker-compose logs [service-name]

# 检查端口冲突
netstat -tulpn | grep :3000
```

#### 2. 数据库连接失败
```bash
# 检查MySQL容器状态
docker-compose logs mysql

# 检查数据库配置
.env文件中的数据库配置是否正确
```

#### 3. 前端构建失败
```bash
# 检查Node.js版本
node --version

# 清理缓存
npm cache clean --force
```

### 性能优化

#### 1. 数据库优化
```sql
-- 检查慢查询
SHOW PROCESSLIST;

-- 优化表
OPTIMIZE TABLE users, foods, chat_messages, knowledge;

-- 更新统计信息
ANALYZE TABLE users, foods, chat_messages, knowledge;
```

#### 2. 缓存配置
```bash
# Redis内存优化
docker exec snack-safety-redis redis-cli config set maxmemory 256mb
docker exec snack-safety-redis redis-cli config set maxmemory-policy allkeys-lru
```

#### 3. Nginx优化
```nginx
# 在nginx.conf中添加
worker_processes auto;
worker_connections 2048;
keepalive_timeout 65;
client_max_body_size 10M;
```

## 安全建议

### 1. 定期更新
```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 更新Docker镜像
docker-compose pull
docker-compose up -d
```

### 2. 访问控制
- 使用强密码
- 配置防火墙规则
- 定期审查用户权限
- 启用SSL/TLS加密

### 3. 监控和日志
- 配置日志聚合
- 设置异常告警
- 定期审查访问日志
- 监控系统资源使用

## 支持

如果遇到部署问题，请：

1. 检查日志文件
2. 验证配置文件
3. 查看系统资源
4. 联系技术支持

## 更新日志

### v1.0.0 (2024-12-16)
- 初始版本发布
- 完整的Docker容器化支持
- CI/CD流水线配置
- 生产环境部署指南