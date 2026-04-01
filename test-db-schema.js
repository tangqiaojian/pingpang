/**
 * 乒乓球论坛项目 - 数据库Schema验证脚本
 * 验证SQL文件语法和结构完整性
 */

import fs from 'fs';
import path from 'path';

const SCHEMA_FILE = './backend/src/main/resources/db/schema.sql';

const results = {
  fileExists: false,
  tables: [],
  indexes: [],
  constraints: [],
  issues: [],
  warnings: [],
  stats: {}
};

function analyzeSchema(content) {
  const lines = content.split('\n');

  let currentTable = null;
  let inCreateTable = false;
  let lineNumber = 0;

  // 正则表达式
  const createTableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)/i;
  const columnRegex = /^\s+(\w+)\s+(\w+(?:\([^)]*\))?)/i;
  const primaryKeyRegex = /PRIMARY\s+KEY/i;
  const foreignKeyRegex = /REFERENCES\s+(\w+)/i;
  const createIndexRegex = /CREATE\s+(?:UNIQUE\s+)?INDEX\s+(\w+)/i;
  const insertRegex = /INSERT\s+INTO\s+(\w+)/i;

  const tables = new Map();
  const indexes = [];
  const inserts = new Map();
  const tableCreationOrder = [];

  for (const line of lines) {
    lineNumber++;
    const trimmed = line.trim();

    // 跳过注释和空行
    if (!trimmed || trimmed.startsWith('--')) continue;

    // 检测CREATE TABLE
    const tableMatch = trimmed.match(createTableRegex);
    if (tableMatch) {
      currentTable = {
        name: tableMatch[1],
        line: lineNumber,
        columns: [],
        constraints: [],
        foreignKeys: []
      };
      tables.set(currentTable.name, currentTable);
      tableCreationOrder.push({ name: currentTable.name, line: lineNumber });
      inCreateTable = true;
      continue;
    }

    // 检测CREATE INDEX
    const indexMatch = trimmed.match(createIndexRegex);
    if (indexMatch) {
      indexes.push({
        name: indexMatch[1],
        line: lineNumber,
        sql: trimmed.substring(0, 100)
      });
    }

    // 检测INSERT
    const insertMatch = trimmed.match(insertRegex);
    if (insertMatch) {
      const tableName = insertMatch[1];
      inserts.set(tableName, (inserts.get(tableName) || 0) + 1);
    }

    // 解析表内容
    if (inCreateTable && currentTable) {
      if (trimmed.startsWith(')')) {
        inCreateTable = false;
        currentTable = null;
        continue;
      }

      // 解析列定义
      const colMatch = trimmed.match(columnRegex);
      if (colMatch && !trimmed.includes('CONSTRAINT') && !trimmed.includes('PRIMARY') && !trimmed.includes('FOREIGN')) {
        currentTable.columns.push({
          name: colMatch[1],
          type: colMatch[2],
          line: lineNumber
        });
      }

      // 解析主键
      if (primaryKeyRegex.test(trimmed)) {
        currentTable.constraints.push({ type: 'PRIMARY KEY', line: lineNumber });
      }

      // 解析外键
      const fkMatch = trimmed.match(/REFERENCES\s+(\w+)\s*\(\s*(\w+)\s*\)/i);
      if (fkMatch) {
        currentTable.foreignKeys.push({
          references: fkMatch[1],
          column: fkMatch[2],
          line: lineNumber
        });
      }
    }
  }

  return { tables, indexes, inserts, tableCreationOrder };
}

function validateSchema(analysis) {
  const { tables, indexes, tableCreationOrder } = analysis;
  const issues = [];
  const warnings = [];

  // 检查索引定义是否在表创建之前
  for (const index of analysis.indexes) {
    // 从索引名推断目标表名 (如 idx_article_status -> pp_article)
    let targetTable = null;
    for (const tableName of tables.keys()) {
      if (index.name.includes(tableName.replace('pp_', ''))) {
        targetTable = tableName;
        break;
      }
    }

    if (targetTable) {
      const tableLine = tableCreationOrder.find(t => t.name === targetTable)?.line || 0;
      if (tableLine > index.line) {
        issues.push({
          type: 'ERROR',
          message: `索引 "${index.name}" 在表 "${targetTable}" 创建之前定义 (行 ${index.line})`,
          line: index.line,
          severity: 'HIGH'
        });
      }
    }
  }

  // 检查外键引用是否存在
  for (const [tableName, table] of tables) {
    for (const fk of table.foreignKeys) {
      if (!tables.has(fk.references)) {
        issues.push({
          type: 'ERROR',
          message: `表 "${tableName}" 的外键引用不存在的表 "${fk.references}"`,
          line: fk.line,
          severity: 'HIGH'
        });
      }
    }
  }

  // 检查必需的表是否存在
  const requiredTables = [
    'pp_user', 'pp_category', 'pp_tag', 'pp_article',
    'pp_comment', 'pp_tournament', 'pp_player', 'pp_match',
    'pp_match_score', 'pp_video', 'pp_video_category'
  ];

  for (const reqTable of requiredTables) {
    if (!tables.has(reqTable)) {
      issues.push({
        type: 'ERROR',
        message: `缺少必需的表: "${reqTable}"`,
        severity: 'HIGH'
      });
    }
  }

  // 检查常见最佳实践
  for (const [tableName, table] of tables) {
    // 检查是否有主键
    if (!table.constraints.some(c => c.type === 'PRIMARY KEY')) {
      warnings.push({
        type: 'WARNING',
        message: `表 "${tableName}" 可能没有显式主键约束`,
        severity: 'MEDIUM'
      });
    }

    // 检查created_at字段
    const hasCreatedAt = table.columns.some(c => c.name === 'created_at');
    if (!hasCreatedAt && !tableName.includes('_tag') && !tableName.includes('_like')) {
      warnings.push({
        type: 'WARNING',
        message: `表 "${tableName}" 缺少 created_at 字段`,
        severity: 'LOW'
      });
    }
  }

  return { issues, warnings };
}

function runTests() {
  console.log('='.repeat(70));
  console.log('乒乓球论坛项目 - 数据库Schema验证');
  console.log('='.repeat(70));
  console.log(`测试时间: ${new Date().toLocaleString()}`);
  console.log(`Schema文件: ${SCHEMA_FILE}`);
  console.log('='.repeat(70));
  console.log();

  // 检查文件是否存在
  if (!fs.existsSync(SCHEMA_FILE)) {
    console.log('❌ 错误: Schema文件不存在!');
    process.exit(1);
  }

  console.log('✅ Schema文件存在');
  results.fileExists = true;

  // 读取并分析
  const content = fs.readFileSync(SCHEMA_FILE, 'utf8');
  const analysis = analyzeSchema(content);

  console.log('\n' + '-'.repeat(70));
  console.log('表结构统计');
  console.log('-'.repeat(70));
  console.log(`发现表数量: ${analysis.tables.size}`);

  for (const [name, table] of analysis.tables) {
    console.log(`\n  📋 ${name}`);
    console.log(`     行号: ${table.line}`);
    console.log(`     字段数: ${table.columns.length}`);
    console.log(`     外键数: ${table.foreignKeys.length}`);

    results.tables.push({
      name: name,
      columns: table.columns.length,
      foreignKeys: table.foreignKeys.length,
      line: table.line
    });
  }

  console.log('\n' + '-'.repeat(70));
  console.log('索引统计');
  console.log('-'.repeat(70));
  console.log(`发现索引数量: ${analysis.indexes.length}`);
  for (const idx of analysis.indexes) {
    console.log(`  📇 ${idx.name} (行 ${idx.line})`);
    results.indexes.push({ name: idx.name, line: idx.line });
  }

  console.log('\n' + '-'.repeat(70));
  console.log('种子数据统计');
  console.log('-'.repeat(70));
  for (const [table, count] of analysis.inserts) {
    console.log(`  🌱 ${table}: ${count} 条记录`);
  }

  // 验证问题
  const validation = validateSchema(analysis);

  console.log('\n' + '='.repeat(70));
  console.log('验证结果');
  console.log('='.repeat(70));

  if (validation.issues.length === 0) {
    console.log('✅ 未发现严重问题');
  } else {
    console.log(`❌ 发现 ${validation.issues.length} 个严重问题:`);
    for (const issue of validation.issues) {
      console.log(`\n  [${issue.severity}] ${issue.message}`);
      results.issues.push(issue);
    }
  }

  if (validation.warnings.length > 0) {
    console.log(`\n⚠️  发现 ${validation.warnings.length} 个警告:`);
    for (const warning of validation.warnings) {
      console.log(`\n  [${warning.severity}] ${warning.message}`);
      results.warnings.push(warning);
    }
  }

  // 汇总
  results.stats = {
    totalTables: analysis.tables.size,
    totalIndexes: analysis.indexes.length,
    totalInserts: Array.from(analysis.inserts.values()).reduce((a, b) => a + b, 0),
    issues: validation.issues.length,
    warnings: validation.warnings.length
  };

  console.log('\n' + '='.repeat(70));
  console.log('汇总');
  console.log('='.repeat(70));
  console.log(`总表数: ${results.stats.totalTables}`);
  console.log(`总索引数: ${results.stats.totalIndexes}`);
  console.log(`种子记录数: ${results.stats.totalInserts}`);
  console.log(`严重问题: ${results.stats.issues}`);
  console.log(`警告: ${results.stats.warnings}`);
  console.log('='.repeat(70));

  // 保存结果
  fs.writeFileSync('./test-results-schema.json', JSON.stringify(results, null, 2));
  console.log('\n测试结果已保存到: ./test-results-schema.json');

  process.exit(results.issues.length > 0 ? 1 : 0);
}

runTests();
