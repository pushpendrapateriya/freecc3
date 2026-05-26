import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🚀 Starting Pinterest Clone API Verification...');

  let sessionCookie = '';

  // 1. Get initial pins
  console.log('\n--- Test 1: Get Initial Seeded Pins ---');
  const pinsRes = await fetch(`${BASE_URL}/pins`);
  assert.strictEqual(pinsRes.status, 200, 'Pins fetch should return 200');
  const pins = await pinsRes.json();
  console.log(`Successfully fetched ${pins.length} pins.`);
  assert.ok(pins.length >= 8, 'Should have at least 8 seeded pins');
  console.log('✅ Test 1 Passed');

  // 2. Check initial auth status (should be unauthenticated)
  console.log('\n--- Test 2: Check Initial Auth Status ---');
  const authRes = await fetch(`${BASE_URL}/auth/me`);
  assert.strictEqual(authRes.status, 200, 'Auth me should return 200');
  const authStatus = await authRes.json();
  console.log('Auth status:', authStatus);
  assert.strictEqual(authStatus.authenticated, false, 'Should not be authenticated initially');
  console.log('✅ Test 2 Passed');

  // 3. Login via Mock Route
  console.log('\n--- Test 3: Mock Login ---');
  const loginRes = await fetch(`${BASE_URL}/auth/mock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'TesterDeveloper',
      displayName: 'API Tester',
      avatarUrl: 'https://avatars.githubusercontent.com/u/1?v=4'
    })
  });
  assert.strictEqual(loginRes.status, 200, 'Login should return 200');
  const loggedInUser = await loginRes.json();
  console.log('Logged in user:', loggedInUser);
  assert.strictEqual(loggedInUser.username, 'TesterDeveloper');
  
  // Extract session cookie
  const cookieHeader = loginRes.headers.get('set-cookie');
  if (cookieHeader) {
    sessionCookie = cookieHeader.split(';')[0];
    console.log('Session Cookie retrieved:', sessionCookie);
  } else {
    throw new Error('Failed to retrieve session cookie from headers');
  }
  console.log('✅ Test 3 Passed');

  // 4. Verify auth status after login (with session cookie)
  console.log('\n--- Test 4: Verify Auth Status with Cookie ---');
  const authMeRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { 'Cookie': sessionCookie }
  });
  assert.strictEqual(authMeRes.status, 200);
  const currentAuth = await authMeRes.json();
  console.log('Current Auth status:', currentAuth);
  assert.strictEqual(currentAuth.authenticated, true);
  assert.strictEqual(currentAuth.user.id, loggedInUser.id);
  console.log('✅ Test 4 Passed');

  // 5. Link a new image (requires auth)
  console.log('\n--- Test 5: Create a new Pin ---');
  const newPinTitle = 'Stellar Nebula Concept';
  const newPinUrl = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80';
  
  const createPinRes = await fetch(`${BASE_URL}/pins`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': sessionCookie
    },
    body: JSON.stringify({
      title: newPinTitle,
      imageUrl: newPinUrl
    })
  });
  assert.strictEqual(createPinRes.status, 201, 'Pin creation should return 201');
  const createdPin = await createPinRes.json();
  console.log('Created Pin:', createdPin);
  assert.strictEqual(createdPin.title, newPinTitle);
  assert.strictEqual(createdPin.ownerId, loggedInUser.id);
  console.log('✅ Test 5 Passed');

  // 6. Verify pin is in user wall
  console.log('\n--- Test 6: Verify User Wall has new Pin ---');
  const userWallRes = await fetch(`${BASE_URL}/pins?ownerId=${loggedInUser.id}`);
  const userWallPins = await userWallRes.json();
  console.log(`Fetched ${userWallPins.length} pins for user ${loggedInUser.username}`);
  assert.strictEqual(userWallPins.length, 1);
  assert.strictEqual(userWallPins[0].id, createdPin.id);
  console.log('✅ Test 6 Passed');

  // 7. Delete the pin (requires auth)
  console.log('\n--- Test 7: Delete Pin ---');
  const deleteRes = await fetch(`${BASE_URL}/pins/${createdPin.id}`, {
    method: 'DELETE',
    headers: { 'Cookie': sessionCookie }
  });
  assert.strictEqual(deleteRes.status, 200, 'Pin deletion should return 200');
  const deleteStatus = await deleteRes.json();
  console.log('Delete status:', deleteStatus);
  assert.strictEqual(deleteStatus.success, true);
  console.log('✅ Test 7 Passed');

  // 8. Verify pin is removed from user wall
  console.log('\n--- Test 8: Verify Pin is Deleted ---');
  const userWallCheckRes = await fetch(`${BASE_URL}/pins?ownerId=${loggedInUser.id}`);
  const userWallCheckPins = await userWallCheckRes.json();
  assert.strictEqual(userWallCheckPins.length, 0, 'User wall should be empty after deleting the pin');
  console.log('✅ Test 8 Passed');

  // 9. Logout
  console.log('\n--- Test 9: Logout ---');
  const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
    headers: { 'Cookie': sessionCookie }
  });
  assert.strictEqual(logoutRes.status, 200);
  console.log('Logout result:', await logoutRes.json());
  
  // Verify auth status is unauthenticated
  const finalAuthRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { 'Cookie': sessionCookie }
  });
  const finalAuth = await finalAuthRes.json();
  assert.strictEqual(finalAuth.authenticated, false, 'Should be unauthenticated after logout');
  console.log('✅ Test 9 Passed');

  console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! The Pinterest backend is 100% functional! 🎉\n');
}

runTests().catch(err => {
  console.error('\n❌ Verification Failed:', err.message);
  process.exit(1);
});
