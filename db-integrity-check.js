const { Client } = require('pg');

const client = new Client({
  host: '111.228.5.198',
  port: 15342,
  database: 'pingpang',
  user: 'postgres',
  password: 'postgres',
});

async function runQuery(desc, sql) {
  try {
    const res = await client.query(sql);
    return { desc, rows: res.rows, error: null };
  } catch (err) {
    return { desc, rows: [], error: err.message };
  }
}

async function main() {
  await client.connect();
  console.log('Connected to PostgreSQL @ 111.228.5.198:15342/pingpang\n');
  console.log('='.repeat(70));
  console.log('DATABASE INTEGRITY CHECK REPORT');
  console.log('='.repeat(70));

  // 1. Row Counts
  console.log('\n--- 1. TABLE ROW COUNTS ---');
  const counts = await runQuery('Row counts', `
    SELECT 'pp_user' as tbl, count(*)::int FROM pp_user
    UNION ALL SELECT 'pp_category', count(*)::int FROM pp_category
    UNION ALL SELECT 'pp_tag', count(*)::int FROM pp_tag
    UNION ALL SELECT 'pp_article', count(*)::int FROM pp_article
    UNION ALL SELECT 'pp_article_tag', count(*)::int FROM pp_article_tag
    UNION ALL SELECT 'pp_comment', count(*)::int FROM pp_comment
    UNION ALL SELECT 'pp_article_like', count(*)::int FROM pp_article_like
    UNION ALL SELECT 'pp_tournament', count(*)::int FROM pp_tournament
    UNION ALL SELECT 'pp_player', count(*)::int FROM pp_player
    UNION ALL SELECT 'pp_match', count(*)::int FROM pp_match
    UNION ALL SELECT 'pp_match_score', count(*)::int FROM pp_match_score
    UNION ALL SELECT 'pp_video', count(*)::int FROM pp_video
    UNION ALL SELECT 'pp_video_category', count(*)::int FROM pp_video_category
    ORDER BY tbl;
  `);
  let totalRows = 0;
  counts.rows.forEach(r => {
    console.log(`  ${r.tbl.padEnd(25)} ${r.count.toString().padStart(6)} rows`);
    totalRows += parseInt(r.count);
  });
  console.log(`  ${'TOTAL'.padEnd(25)} ${totalRows.toString().padStart(6)} rows`);

  // 2. Foreign Key Integrity
  console.log('\n--- 2. FOREIGN KEY INTEGRITY ---');
  let fkViolations = 0;

  const fkChecks = [
    ['Articles -> non-existent categories', `SELECT a.id, a.category_id FROM pp_article a LEFT JOIN pp_category c ON a.category_id = c.id WHERE c.id IS NULL`],
    ['Articles -> non-existent authors', `SELECT a.id, a.author_id FROM pp_article a LEFT JOIN pp_user u ON a.author_id = u.id WHERE u.id IS NULL`],
    ['Comments -> non-existent articles', `SELECT c.id, c.article_id FROM pp_comment c LEFT JOIN pp_article a ON c.article_id = a.id WHERE a.id IS NULL`],
    ['Comments -> non-existent users', `SELECT c.id, c.user_id FROM pp_comment c LEFT JOIN pp_user u ON c.user_id = u.id WHERE u.id IS NULL`],
    ['Matches -> non-existent tournaments', `SELECT m.id, m.tournament_id FROM pp_match m LEFT JOIN pp_tournament t ON m.tournament_id = t.id WHERE t.id IS NULL`],
    ['Matches -> non-existent player1', `SELECT m.id, m.player1_id FROM pp_match m LEFT JOIN pp_player p ON m.player1_id = p.id WHERE p.id IS NULL`],
    ['Matches -> non-existent player2', `SELECT m.id, m.player2_id FROM pp_match m LEFT JOIN pp_player p ON m.player2_id = p.id WHERE p.id IS NULL`],
    ['Match scores -> non-existent matches', `SELECT ms.id, ms.match_id FROM pp_match_score ms LEFT JOIN pp_match m ON ms.match_id = m.id WHERE m.id IS NULL`],
    ['Videos -> non-existent categories', `SELECT v.id, v.category_id FROM pp_video v LEFT JOIN pp_video_category vc ON v.category_id = vc.id WHERE vc.id IS NULL`],
    ['Article-tag -> non-existent articles', `SELECT at.article_id FROM pp_article_tag at LEFT JOIN pp_article a ON at.article_id = a.id WHERE a.id IS NULL`],
    ['Article-tag -> non-existent tags', `SELECT at.tag_id FROM pp_article_tag at LEFT JOIN pp_tag t ON at.tag_id = t.id WHERE t.id IS NULL`],
  ];

  for (const [label, sql] of fkChecks) {
    const result = await runQuery(label, sql);
    if (result.error) {
      console.log(`  [ERROR] ${label}: ${result.error}`);
      fkViolations++;
    } else if (result.rows.length > 0) {
      console.log(`  [FAIL] ${label}: ${result.rows.length} violation(s)`);
      result.rows.forEach(r => console.log(`    -> ${JSON.stringify(r)}`));
      fkViolations += result.rows.length;
    } else {
      console.log(`  [PASS] ${label}`);
    }
  }

  // 3. Data Quality
  console.log('\n--- 3. DATA QUALITY CHECKS ---');
  let dqIssues = 0;

  const dqChecks = [
    ['Users with NULL password_hash', `SELECT id, username, email FROM pp_user WHERE password_hash IS NULL`],
    ['Articles with empty title/content', `SELECT id, title, content FROM pp_article WHERE title = '' OR content = ''`],
    ['Matches with invalid status', `SELECT id, status FROM pp_match WHERE status NOT IN ('upcoming', 'live', 'finished')`],
    ['Players with duplicate rankings (same gender)', `SELECT gender, ranking, count(*) FROM pp_player GROUP BY gender, ranking HAVING count(*) > 1`],
    ['Comments with empty content', `SELECT id, content FROM pp_comment WHERE content = '' OR content IS NULL`],
    ['Duplicate article likes', `SELECT article_id, user_id, count(*) FROM pp_article_like GROUP BY article_id, user_id HAVING count(*) > 1`],
  ];

  for (const [label, sql] of dqChecks) {
    const result = await runQuery(label, sql);
    if (result.error) {
      console.log(`  [ERROR] ${label}: ${result.error}`);
      dqIssues++;
    } else if (result.rows.length > 0) {
      console.log(`  [FAIL] ${label}: ${result.rows.length} issue(s)`);
      result.rows.forEach(r => console.log(`    -> ${JSON.stringify(r)}`));
      dqIssues += result.rows.length;
    } else {
      console.log(`  [PASS] ${label}`);
    }
  }

  // 4. Index and Constraint Checks
  console.log('\n--- 4. INDEX & CONSTRAINT CHECKS ---');

  const constraintChecks = [
    ['pp_article_like constraints', `SELECT conname, contype FROM pg_constraint WHERE conrelid = 'pp_article_like'::regclass`],
    ['pp_match_score constraints', `SELECT conname, contype FROM pg_constraint WHERE conrelid = 'pp_match_score'::regclass`],
    ['pp_user constraints', `SELECT conname, contype FROM pg_constraint WHERE conrelid = 'pp_user'::regclass`],
    ['pp_article indexes', `SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'pp_article'`],
  ];

  for (const [label, sql] of constraintChecks) {
    const result = await runQuery(label, sql);
    if (result.error) {
      console.log(`  [ERROR] ${label}: ${result.error}`);
    } else {
      console.log(`  [INFO] ${label}:`);
      result.rows.forEach(r => console.log(`    -> ${JSON.stringify(r)}`));
    }
  }

  // 5. Overall Health Score
  console.log('\n' + '='.repeat(70));
  console.log('OVERALL DATABASE HEALTH SCORE');
  console.log('='.repeat(70));

  const totalTables = counts.rows.length;
  const emptyTables = counts.rows.filter(r => parseInt(r.count) === 0).length;
  const healthScore = Math.max(0, 100 - (fkViolations * 10) - (dqIssues * 5));

  console.log(`  Tables checked:       ${totalTables}`);
  console.log(`  Total rows:           ${totalRows}`);
  console.log(`  Empty tables:         ${emptyTables}`);
  console.log(`  FK violations:        ${fkViolations}`);
  console.log(`  Data quality issues:  ${dqIssues}`);
  console.log(`  Health Score:         ${healthScore}/100`);

  let grade = 'A+';
  if (healthScore < 60) grade = 'F';
  else if (healthScore < 70) grade = 'D';
  else if (healthScore < 80) grade = 'C';
  else if (healthScore < 90) grade = 'B';
  else if (healthScore < 100) grade = 'A';

  console.log(`  Grade:                ${grade}`);
  console.log('='.repeat(70));

  await client.end();
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
