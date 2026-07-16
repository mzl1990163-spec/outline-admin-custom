# Outline Admin Custom

基于 [AmRo045/OutlineAdmin](https://github.com/AmRo045/OutlineAdmin) 的非官方定制版本，面向内部 Outline Server 管理场景。

本项目保留原项目的 MIT License 与版权声明。本仓库不是 Outline 官方项目，也不是原作者发布的官方版本。

## 主要功能

- 用户名和密码登录，首次启动通过 Web 创建首个超级管理员
- `SUPER_ADMIN` 与 `ADMIN` 两级角色
- 超级管理员管理服务器、管理员和服务器分配
- 普通管理员只能查看被分配的服务器并管理其访问密钥
- 服务端强制执行权限校验
- 访问密钥创建、编辑、分享、流量限制、有效期和删除
- 服务器标签及标签筛选
- Outline Server 健康检查
- 中文 / English 切换
- 响应式服务器卡片与访问密钥表格
- 精简的带宽指标页面

本定制版本不提供通知渠道和动态访问密钥功能。

## Docker 部署

创建 `.env`：

```env
SESSION_SECRET=请替换为至少32字节的随机字符串
```

可使用下面的命令生成：

```bash
openssl rand -hex 32
```

启动：

```bash
docker compose up -d
```

默认访问地址：

```text
http://服务器地址:3000
```

首次访问时，系统会要求创建首个超级管理员。镜像不包含默认用户名或默认密码。

## 直接运行镜像

```bash
docker run -d \
  --name outline-admin \
  --restart unless-stopped \
  -p 3000:3000 \
  -e SESSION_SECRET="$(openssl rand -hex 32)" \
  -e NODE_TLS_REJECT_UNAUTHORIZED=0 \
  -v outline-admin-data:/app/data \
  ghcr.io/mzl1990163-spec/outline-admin-custom:latest
```

> `NODE_TLS_REJECT_UNAUTHORIZED=0` 用于连接采用自签名证书的 Outline 管理 API。请仅在可信网络中使用，并通过防火墙限制管理端访问。

## 数据持久化

Outline Admin 的账号、服务器、权限、标签和管理副本保存在 `/app/data`。升级容器时不要删除数据卷。

真正生效的访问密钥保存在对应的 Outline Server（Shadowbox）中，客户端连接不经过 Outline Admin。

## 更新

```bash
docker compose pull
docker compose up -d
```

## 从源码构建

```bash
git clone https://github.com/mzl1990163-spec/outline-admin-custom.git
cd outline-admin-custom
docker build -t outline-admin-custom:local .
```

## 安全注意事项

- 不要提交 `.env`、SQLite 数据库、日志或备份
- 不要公开 Outline Server 管理 JSON
- 使用随机 `SESSION_SECRET`
- 建议通过防火墙、VPN 或反向代理限制管理页面访问
- 定期备份 Outline Admin 数据卷和 Shadowbox 持久化目录

## 开源许可与来源

本项目基于 `AmRo045/OutlineAdmin` 修改，并继续使用 MIT License。详见 [LICENSE](LICENSE)。

主要定制内容记录在 [CUSTOMIZATION.md](CUSTOMIZATION.md)。
