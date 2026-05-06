# pack-tool

一个简洁的命令行打包工具，将目录压缩为 `.zip` 文件，支持类 `.gitignore` 语法的忽略规则。

## 安装

```bash
# step1 克隆或解压项目后进入目录
cd pack-tool

# step2 安装依赖
npm install

# step3 全局安装，之后可在任意目录使用 pack 命令
npm install -g .
```

## 使用

```bash
pack [选项]
```

### 选项

| 选项 | 简写 | 说明 | 默认值 |
|------|------|------|--------|
| `--dir <目录>` | `-d` | 要打包的根目录 | 当前目录 |
| `--output <文件>` | `-o` | 输出 zip 文件路径 | `<目录名>.zip` |
| `--ignore <模式>` | `-i` | 临时追加忽略规则，可多次使用 | — |
| `--packignore <文件>` | — | 指定忽略规则文件路径 | `.packignore` |
| `--help` | `-h` | 显示帮助信息 | — |

### 示例

```bash
# 打包当前目录，生成 <目录名>.zip
pack

# 打包指定目录
pack -d ./my-project

# 指定输出文件名
pack -d ./my-project -o dist/release-v1.0.zip

# 临时追加忽略规则
pack -d ./my-project -i node_modules -i dist -i "*.log"

# 使用自定义忽略规则文件
pack -d ./my-project --packignore .customignore
```

## .packignore

在项目根目录创建 `.packignore` 文件，语法与 `.gitignore` 完全相同，工具会自动读取并过滤匹配的文件和目录。

```gitignore
# 依赖
node_modules

# 构建产物
dist
build

# 版本控制
.git

# 系统文件
.DS_Store
Thumbs.db

# 日志
*.log
```

## 依赖

| 包 | 用途 |
|----|------|
| [archiver](https://www.npmjs.com/package/archiver) | zip 压缩 |
| [ignore](https://www.npmjs.com/package/ignore) | `.gitignore` 语法解析 |
| [minimist](https://www.npmjs.com/package/minimist) | 命令行参数解析 |

## License

ISC