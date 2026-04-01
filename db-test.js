const { Client } = require('pg');

const client = new Client({
  host: '111.228.5.198',
  port: 15342,
  database: 'pingpang',
  user: 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

async function runQuery(title, query, params = []) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`📊 ${title}`);
  console.log('='.repeat(80));
  try {
    const res = await client.query(query, params);
    if (res.rows.length === 0) {
      console.log('✅ No rows returned (PASS)');
      return [];
    }
    console.log(`Rows: ${res.rows.length}`);
    console.table(res.rows);
    return res.rows;
  } catch (err) {
    console.error(`❌ ERROR: ${err.message}`);
    return [];
  }
}

async function runAllTests() {
  await client.connect();
  console.log('✅ Connected to PostgreSQL @ 111.228.5.198:15342/pingpang\n');

  // A1. Article view_count sanity
  await runQuery(
    'A1. Article view_count, like_count, comment_count',
    `SELECT id, title, view_count, like_count, comment_count FROM pp_article ORDER BY view_count DESC`
  );

  // A2. Article like_count vs actual likes
  await runQuery(
    'A2. Article like_count vs actual pp_article_like count',
    `SELECT a.id, a.like_count, (SELECT count(*) FROM pp_article_like al WHERE al.article_id = a.id) as actual_likes FROM pp_article a`
  );

  // A3. Article comment_count vs actual comments
  await runQuery(
    'A3. Article comment_count vs actual pp_comment count',
    `SELECT a.id, a.comment_count, (SELECT count(*) FROM pp_comment c WHERE c.article_id = a.id) as actual_comments FROM pp_article a`
  );

  // A4. Match scores consistency
  await runQuery(
    'A4. Match scores consistency',
    `SELECT ms.match_id, ms.set_number, ms.player1_score, ms.player2_score, m.status FROM pp_match_score ms JOIN pp_match m ON ms.match_id = m.id ORDER BY ms.match_id, ms.set_number`
  );

  // A5. Orphaned article_tag records
  const orphans = await runQuery(
    'A5. Orphaned pp_article_tag records',
    `SELECT at.article_id, at.tag_id FROM pp_article_tag at WHERE at.article_id NOT IN (SELECT id FROM pp_article) OR at.tag_id NOT IN (SELECT id FROM pp_tag)`
  );
  if (orphans.length === 0) console.log('✅ No orphaned article_tag records');

  // A6. Duplicate usernames
  const dupUsers = await runQuery(
    'A6. Duplicate usernames',
    `SELECT username, count(*) FROM pp_user GROUP BY username HAVING count(*) > 1`
  );
  if (dupUsers.length === 0) console.log('✅ No duplicate usernames');

  // A7. Duplicate emails
  const dupEmails = await runQuery(
    'A7. Duplicate emails',
    `SELECT email, count(*) FROM pp_user GROUP BY email HAVING count(*) > 1`
  );
  if (dupEmails.length === 0) console.log('✅ No duplicate emails');

  // A8. Timestamp consistency
  const badTimestamps = await runQuery(
    'A8. Timestamp consistency (updated_at < created_at)',
    `SELECT id, created_at, updated_at FROM pp_article WHERE updated_at < created_at`
  );
  if (badTimestamps.length === 0) console.log('✅ All timestamps consistent');

  // A9. Negative counts
  const negCounts = await runQuery(
    'A9. Negative counts',
    `SELECT id, view_count, like_count, comment_count FROM pp_article WHERE view_count < 0 OR like_count < 0 OR comment_count < 0`
  );
  if (negCounts.length === 0) console.log('✅ No negative counts');

  // D1. Schema verification - pp_article columns
  await runQuery(
    'D1. pp_article columns',
    `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'pp_article' ORDER BY ordinal_position`
  );

  // D2. Schema verification - pp_user columns
  await runQuery(
    'D2. pp_user columns',
    `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'pp_user' ORDER BY ordinal_position`
  );

  // D3. Schema verification - pp_match columns
  await runQuery(
    'D3. pp_match columns',
    `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'pp_match' ORDER BY ordinal_position`
  );

  // D4. All indexes
  await runQuery(
    'D4. All indexes',
    `SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname = 'public' ORDER BY tablename, indexname`
  );

  // D5. All constraints
  await runQuery(
    'D5. All constraints',
    `SELECT conname, contype, conrelid::regclass FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY conrelid::regclass::text, contype`
  );

  // Summary
  console.log(`\n${'='.repeat(80)}`);
  console.log('📋 DATA CONSISTENCY SUMMARY');
  console.log('='.repeat(80));

  // Count mismatches
  const likeMismatch = await client.query(
    `SELECT count(*) FROM (SELECT a.id, a.like_count, (SELECT count(*) FROM pp_article_like al WHERE al.article_id = a.id) as actual FROM pp_article a) sub WHERE like_count != actual`
  );
  console.log(`Like count mismatches: ${likeMismatch.rows[0].count}`);

  const commentMismatch = await client.query(
    `SELECT count(*) FROM (SELECT a.id, a.comment_count, (SELECT count(*) FROM pp_comment c WHERE c.article_id = a.id) as actual FROM pp_article a) sub WHERE comment_count != actual`
  );
  console.log(`Comment count mismatches: ${commentMismatch.rows[0].count}`);

  await client.end();
  console.log('\n✅ All SQL tests completed');
}

runAllTests().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
