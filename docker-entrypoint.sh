#!/bin/bash

# Docker容器启动脚本

set -e

echo "🚀 开始启动零食安全智能体应用..."

# 等待数据库准备就绪
echo "⏳ 等待数据库连接..."
max_attempts=30
attempt=1

while [ $attempt -le $max_attempts ]; do
    if curl -f http://mysql:3306 > /dev/null 2>&1 || mysql -h mysql -u root -prootpassword -e "SELECT 1" > /dev/null 2>&1; then
        echo "✅ 数据库连接成功"
        break
    fi
    
    echo "⏳ 等待数据库连接... (尝试 $attempt/$max_attempts)"
    sleep 2
    attempt=$((attempt + 1))
done

if [ $attempt -gt $max_attempts ]; then
    echo "❌ 数据库连接失败，应用启动中止"
    exit 1
fi

# 等待Redis准备就绪
echo "⏳ 等待Redis连接..."
attempt=1
while [ $attempt -le $max_attempts ]; do
    if redis-cli -h redis ping > /dev/null 2>&1; then
        echo "✅ Redis连接成功"
        break
    fi
    
    echo "⏳ 等待Redis连接... (尝试 $attempt/$max_attempts)"
    sleep 1
    attempt=$((attempt + 1))
done

if [ $attempt -gt $max_attempts ]; then
    echo "❌ Redis连接失败，应用启动中止"
    exit 1
fi

# 运行数据库迁移
echo "🔄 运行数据库迁移..."
cd /app/api
if node migrations/007-run-migrations.js up; then
    echo "✅ 数据库迁移成功"
else
    echo "⚠️  数据库迁移失败，继续启动应用"
fi

# 返回应用根目录
cd /app

# 启动应用
echo "🚀 启动应用..."
exec "$@"