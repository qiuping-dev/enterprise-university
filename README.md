# Enterprise University - 企业大学在线培训平台

> 企业一站式在线培训 SaaS 平台，支持企业自定义学院、课程管理、AI 辅助教学

![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3-6db33f?logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479a1?logo=mysql&logoColor=white)
![Mantine](https://img.shields.io/badge/Mantine-7-339af0?logo=mantine&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)

## 项目简介

企业大学是一个为企业提供在线培训解决方案的 SaaS 平台，包含三大端：

| 端 | 说明 | 技术栈 |
|----|------|--------|
| **管理端** | 平台运营方管理企业、课程、用户 | React + TypeScript + Mantine |
| **企业端** | 企业管理自己的学院、课程、学员 | React + TypeScript + Mantine |
| **用户端** | 员工在线学习、考试、获取证书 | React + TypeScript + Mantine |
| **官网** | 平台介绍与企业入驻入口 | React + TypeScript |
| **后端** | RESTful API 服务 | Java + Spring Boot + MySQL |

## 核心功能

- **企业入驻与认证** - 企业在线申请入驻，资质审核，自动生成认证证书（PDF）
- **可视化页面装修** - 拖拽式组件编排，企业自定义学院首页
- **动态表单引擎** - 可配置化的表单系统，支持多种字段类型与校验规则
- **课程管理** - 课程 CRUD、分类管理、学习进度追踪
- **AI 智能辅助** - 集成 AI 大模型，提供智能答疑与课程推荐
- **认证证书** - 前端 Canvas 渲染 + html2canvas + jsPDF 生成证书 PDF

## 项目结构

```
enterprise-university/
├── Frontend/                # 前端项目（Monorepo）
│   ├── apps/
│   │   ├── admin/           # 管理端
│   │   ├── company/         # 企业端
│   │   └── user/            # 用户端
│   ├── packages/            # 公共组件与工具
│   └── package.json
├── backend/                 # 后端服务
│   ├── src/main/java/
│   └── pom.xml
├── office/                  # 官网
└── README.md
```

## 技术亮点

### 前端
- 基于 **React 18 + TypeScript** 的多端应用架构
- **Mantine UI** 组件库 + 自定义企业级组件封装
- 前端 **PDF 生成方案**：html2canvas 截图 + jsPDF 导出
- 动态表单引擎：支持表单配置化生成与实时校验
- Vite 构建，开发环境秒级热更新

### 后端
- **Spring Boot 3** + MyBatis-Plus
- RESTful API 设计，统一响应格式与异常处理
- MySQL 数据库，合理的表结构设计与索引优化
- AI 大模型 API 集成（智能答疑 / 课程推荐）

## 快速开始

### 前端

```bash
cd Frontend
npm install
npm run dev        # 启动所有前端应用
```

### 后端

```bash
cd backend
mvn spring-boot:run
```

### 环境要求

- Node.js >= 18
- Java >= 17
- MySQL >= 8.0

## 项目截图

> 截图待补充（建议添加 3-5 张核心页面截图）

<!--
![管理端首页](./docs/screenshots/admin-home.png)
![课程管理](./docs/screenshots/course-manage.png)
![认证证书](./docs/screenshots/certificate.png)
-->

## 作者

**邱平** - 前端开发工程师

- GitHub: [@qiuping-dev](https://github.com/qiuping-dev)
- Email: 1533627228@qq.com
