const base = process.env.BASE_URL || 'http://127.0.0.1:4123';

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  let body;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

async function main() {
  const checks = [];
  const health = await request('/api/health');
  checks.push(['GET /api/health', health.status === 200 && health.body?.ok === true]);

  for (const path of ['/api/buses', '/api/routes', '/api/announcements']) {
    const result = await request(path);
    checks.push([`GET ${path}`, result.status === 200 && Array.isArray(result.body)]);
  }

  const badLogin = await request('/api/auth/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'wrong', password: 'wrong' }),
  });
  checks.push(['POST /api/auth/admin/login (invalid)', badLogin.status === 401]);

  const goodLogin = await request('/api/auth/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin', password: 'admin1234' }),
  });
  checks.push(['POST /api/auth/admin/login (valid)', goodLogin.status === 200 && typeof goodLogin.body?.token === 'string']);

  if (goodLogin.body?.token) {
    const me = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${goodLogin.body.token}` },
    });
    checks.push(['GET /api/auth/me (Bearer token)', me.status === 200 && me.body?.user?.role === 'admin']);
  }

  for (const [name, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
  const failures = checks.filter(([, passed]) => !passed).length;
  console.log(`backend checks ${checks.length}, failures ${failures}`);
  process.exit(failures ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
