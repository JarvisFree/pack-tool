#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const ignore = require('ignore');
const minimist = require('minimist');

const argv = minimist(process.argv.slice(2), {
  string: ['ignore', 'output', 'dir'],
  alias: { i: 'ignore', o: 'output', d: 'dir' },
  default: { dir: process.cwd() }
});

if (argv.help || argv.h) {
  console.log(`
用法: pack [选项]

选项:
  -d, --dir <目录>     要打包的根目录 (默认: 当前目录)
  -o, --output <文件>  输出zip文件名 (默认: 目录名.zip)
  -i, --ignore <模式>  额外忽略的模式，可多次使用
  --packignore         指定忽略规则文件 (默认: .packignore)
  -h, --help           显示帮助信息
  `);
  process.exit(0);
}

const rootDir = path.resolve(argv.dir);
const packignoreFile = argv.packignore || '.packignore';
const outputFile = argv.output || path.basename(rootDir) + '.zip';

// --- 确保输出目录存在 ---
const outputPath = path.resolve(outputFile);
const outputDir = path.dirname(outputPath);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}
// -----------------------

let ignoreRules = [];

const packignorePath = path.join(rootDir, packignoreFile);
if (fs.existsSync(packignorePath)) {
  const content = fs.readFileSync(packignorePath, 'utf-8');
  ignoreRules = ignoreRules.concat(
    content.split(/\r?\n/).filter(line => line && !line.startsWith('#'))
  );
}

if (argv.ignore) {
  const cmdIgnores = Array.isArray(argv.ignore) ? argv.ignore : [argv.ignore];
  ignoreRules = ignoreRules.concat(cmdIgnores);
}

const ig = ignore().add(ignoreRules);
const filesToPack = [];

function walkDir(currentDir, relativePath = '') {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.join(relativePath, entry.name);

    if (ig.ignores(relPath)) {
      continue;
    }

    if (entry.isDirectory()) {
      walkDir(fullPath, relPath);
    } else {
      filesToPack.push(relPath);
    }
  }
}

console.log(`🔍 扫描目录: ${rootDir}`);
walkDir(rootDir);

if (filesToPack.length === 0) {
  console.log('⚠️  没有文件需要打包');
  process.exit(0);
}

const output = fs.createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✅ 打包完成: ${outputFile} (${archive.pointer()} 字节)`);
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);

filesToPack.forEach(file => {
  const filePath = path.join(rootDir, file);
  archive.file(filePath, { name: file });
});

console.log(`📦 正在生成压缩包...`);
archive.finalize();