// Concurrent Write & Transaction Integrity Tests

async function login(username, password) {
  const res = await fetch('http://localhost:8080/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const json = await res.json();
  if (!json.data?.token) {
    console.error('Login failed:', JSON.stringify(json));
    return null;
  }
  return json.data.token;
}

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function getArticle(id) {
  const res = await fetch(`http://localhost:8080/api/v1/articles/${id}`);
  return res.json();
}

async function likeArticle(id, headers) {
  const res = await fetch(`http://localhost:8080/api/v1/likes/article/${id}`, {
    method: 'POST',
    headers,
  });
  return res.json();
}

async function unlikeArticle(id, headers) {
  const res = await fetch(`http://localhost:8080/api/v1/likes/article/${id}`, {
    method: 'DELETE',
    headers,
  });
  return res.json();
}

async function commentArticle(id, content, headers) {
  const res = await fetch(`http://localhost:8080/api/v1/articles/${id}/comments`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ content }),
  });
  return res.json();
}

async function getComments(id) {
  const res = await fetch(`http://localhost:8080/api/v1/articles/${id}/comments`);
  return res.json();
}

async function runTests() {
  console.log('\n' + '='.repeat(80));
  console.log('🔐 LOGGING IN');
  console.log('='.repeat(80));

  const token = await login('round3_test', 'Round3Test!');
  if (!token) {
    console.error('❌ Cannot proceed without valid login');
    process.exit(1);
  }
  console.log('✅ Logged in successfully');
  const headers = authHeaders(token);

  // C. Transaction Integrity Test - Double Like
  console.log('\n' + '='.repeat(80));
  console.log('🔄 CONCURRENT WRITE TEST - Article 3');
  console.log('='.repeat(80));

  // Get initial state
  const initialArticle3 = await getArticle(3);
  const initialLikes3 = initialArticle3.data?.likeCount ?? 0;
  console.log(`\nInitial article 3 like_count: ${initialLikes3}`);

  // Concurrent likes
  console.log('\nSending 5 concurrent likes to article 3...');
  const likePromises = Array.from({ length: 5 }, (_, i) =>
    likeArticle(3, headers).then(r => ({ attempt: i + 1, result: r }))
      .catch(e => ({ attempt: i + 1, error: e.message }))
  );
  const likeResults = await Promise.all(likePromises);
  console.log('Like results:', JSON.stringify(likeResults, null, 2));

  // Check final state
  const finalArticle3 = await getArticle(3);
  const finalLikes3 = finalArticle3.data?.likeCount ?? 0;
  console.log(`\nFinal article 3 like_count: ${finalLikes3}`);
  console.log(`Like count increased by: ${finalLikes3 - initialLikes3}`);

  // Concurrent comments
  console.log('\n' + '='.repeat(80));
  console.log('💬 CONCURRENT COMMENTS TEST - Article 3');
  console.log('='.repeat(80));

  const initialComments3 = await getComments(3);
  const initialCommentCount = initialComments3.data?.length ?? 0;
  console.log(`\nInitial article 3 comment count: ${initialCommentCount}`);

  console.log('\nSending 5 concurrent comments to article 3...');
  const commentPromises = Array.from({ length: 5 }, (_, i) =>
    commentArticle(3, `Concurrent comment ${i + 1}`, headers)
      .then(r => ({ attempt: i + 1, result: r }))
      .catch(e => ({ attempt: i + 1, error: e.message }))
  );
  const commentResults = await Promise.all(commentPromises);
  console.log('Comment results:', JSON.stringify(commentResults, null, 2));

  // Check final comment state
  const finalComments3 = await getComments(3);
  const finalCommentCount = finalComments3.data?.length ?? 0;
  console.log(`\nFinal article 3 comment count: ${finalCommentCount}`);
  console.log(`Comments increased by: ${finalCommentCount - initialCommentCount}`);

  // C. Transaction Integrity - Idempotent Like
  console.log('\n' + '='.repeat(80));
  console.log('🔒 TRANSACTION INTEGRITY - Idempotent Like Test (Article 4)');
  console.log('='.repeat(80));

  const initialArticle4 = await getArticle(4);
  const initialLikes4 = initialArticle4.data?.likeCount ?? 0;
  console.log(`\nInitial article 4 like_count: ${initialLikes4}`);

  // Like 3 times
  console.log('\nLiking article 4 three times...');
  for (let i = 0; i < 3; i++) {
    const res = await likeArticle(4, headers);
    console.log(`  Like attempt ${i + 1}:`, JSON.stringify(res));
  }

  const finalArticle4 = await getArticle(4);
  const finalLikes4 = finalArticle4.data?.likeCount ?? 0;
  console.log(`\nFinal article 4 like_count: ${finalLikes4}`);
  console.log(`Like count increased by: ${finalLikes4 - initialLikes4}`);
  if (finalLikes4 - initialLikes4 === 1) {
    console.log('✅ IDEMPOTENT: Only 1 like counted despite 3 attempts');
  } else {
    console.log(`❌ NOT IDEMPOTENT: ${finalLikes4 - initialLikes4} likes counted`);
  }

  // C. Unlike without like
  console.log('\n' + '='.repeat(80));
  console.log('🔓 TRANSACTION INTEGRITY - Unlike Without Like (Article 5)');
  console.log('='.repeat(80));

  const initialArticle5 = await getArticle(5);
  const initialLikes5 = initialArticle5.data?.likeCount ?? 0;
  console.log(`\nInitial article 5 like_count: ${initialLikes5}`);

  const unlikeRes = await unlikeArticle(5, headers);
  console.log('Unlike result:', JSON.stringify(unlikeRes));

  const finalArticle5 = await getArticle(5);
  const finalLikes5 = finalArticle5.data?.likeCount ?? 0;
  console.log(`Final article 5 like_count: ${finalLikes5}`);
  if (finalLikes5 >= 0) {
    console.log('✅ Unlike without like handled gracefully');
  } else {
    console.log('❌ Negative like count after unlike!');
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📋 CONCURRENCY & INTEGRITY SUMMARY');
  console.log('='.repeat(80));
  console.log(`Article 3 concurrent likes: ${initialLikes3} → ${finalLikes3} (delta: ${finalLikes3 - initialLikes3})`);
  console.log(`Article 3 concurrent comments: ${initialCommentCount} → ${finalCommentCount} (delta: ${finalCommentCount - initialCommentCount})`);
  console.log(`Article 4 idempotent like: ${initialLikes4} → ${finalLikes4} (delta: ${finalLikes4 - initialLikes4})`);
  console.log(`Article 5 unlike without like: ${initialLikes5} → ${finalLikes5}`);

  console.log('\n✅ All concurrency tests completed');
}

runTests().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
