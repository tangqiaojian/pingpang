/**
 * 乒乓球论坛项目 - API连通性测试脚本
 * 测试所有后端API端点是否可访问
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const endpoints = [
  { method: 'GET', path: '/articles', name: '文章列表' },
  { method: 'GET', path: '/articles/1', name: '文章详情' },
  { method: 'GET', path: '/matches', name: '赛程列表' },
  { method: 'GET', path: '/matches/live', name: '直播中比赛' },
  { method: 'GET', path: '/videos', name: '视频列表' },
  { method: 'GET', path: '/players', name: '球员列表' },
  { method: 'GET', path: '/tournaments', name: '锦标赛列表' },
];

const results = {
  passed: [],
  failed: [],
  summary: { total: 0, success: 0, failed: 0 }
};

async function testEndpoint(endpoint) {
  const url = `${API_BASE_URL}${endpoint.path}`;
  const startTime = Date.now();

  try {
    const response = await axios({
      method: endpoint.method,
      url: url,
      timeout: 10000,
      validateStatus: () => true // 接受任何状态码
    });

    const duration = Date.now() - startTime;
    const success = response.status >= 200 && response.status < 300;

    const result = {
      name: endpoint.name,
      url: url,
      method: endpoint.method,
      status: response.status,
      duration: `${duration}ms`,
      hasData: response.data !== null && response.data !== undefined,
      responseCode: response.data?.code,
      success: success
    };

    if (success) {
      results.passed.push(result);
      results.summary.success++;
    } else {
      results.failed.push(result);
      results.summary.failed++;
    }

    results.summary.total++;
    return result;

  } catch (error) {
    const duration = Date.now() - startTime;
    const result = {
      name: endpoint.name,
      url: url,
      method: endpoint.method,
      status: error.response?.status || 'ERROR',
      duration: `${duration}ms`,
      error: error.message,
      success: false
    };

    results.failed.push(result);
    results.summary.total++;
    results.summary.failed++;
    return result;
  }
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('乒乓球论坛项目 - API连通性测试');
  console.log('='.repeat(60));
  console.log(`测试时间: ${new Date().toLocaleString()}`);
  console.log(`API基础地址: ${API_BASE_URL}`);
  console.log('='.repeat(60));
  console.log();

  for (const endpoint of endpoints) {
    process.stdout.write(`测试 ${endpoint.name}... `);
    const result = await testEndpoint(endpoint);

    if (result.success) {
      console.log(`✅ 通过 (${result.status}) ${result.duration}`);
    } else {
      console.log(`❌ 失败 (${result.status}) ${result.duration}`);
      if (result.error) {
        console.log(`   错误: ${result.error}`);
      }
    }
  }

  console.log();
  console.log('='.repeat(60));
  console.log('测试结果汇总');
  console.log('='.repeat(60));
  console.log(`总测试数: ${results.summary.total}`);
  console.log(`✅ 成功: ${results.summary.success}`);
  console.log(`❌ 失败: ${results.summary.failed}`);
  console.log(`成功率: ${((results.summary.success / results.summary.total) * 100).toFixed(1)}%`);
  console.log('='.repeat(60));

  // 详细结果
  if (results.failed.length > 0) {
    console.log();
    console.log('失败详情:');
    console.log('-'.repeat(60));
    results.failed.forEach((r, i) => {
      console.log(`${i + 1}. ${r.name}`);
      console.log(`   URL: ${r.method} ${r.url}`);
      console.log(`   状态: ${r.status}`);
      if (r.error) console.log(`   错误: ${r.error}`);
      console.log();
    });
  }

  // 成功详情
  if (results.passed.length > 0) {
    console.log();
    console.log('成功详情:');
    console.log('-'.repeat(60));
    results.passed.forEach((r, i) => {
      console.log(`${i + 1}. ${r.name}`);
      console.log(`   URL: ${r.method} ${r.url}`);
      console.log(`   状态: ${r.status}, 响应码: ${r.responseCode}`);
      console.log(`   耗时: ${r.duration}, 有数据: ${r.hasData ? '是' : '否'}`);
      console.log();
    });
  }

  // 保存结果到文件
  const fs = await import('fs');
  const reportPath = './test-results-api.json';
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`\n测试结果已保存到: ${reportPath}`);

  process.exit(results.failed.length > 0 ? 1 : 0);
}

runTests().catch(console.error);
