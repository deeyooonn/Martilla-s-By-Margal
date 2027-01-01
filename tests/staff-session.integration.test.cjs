require('./register-typescript.cjs');
const {test}=require('node:test'); const assert=require('node:assert/strict'); const {randomUUID,randomBytes,createHash}=require('node:crypto');
test('staff sessions enforce expiry, permissions, origin checks, transfer and removal', {skip:process.env.FIRESTORE_INTEGRATION!=='1',timeout:120000},async()=>{
 process.env.MARTILAS_DATABASE='firestore';process.env.MARTILAS_FIRESTORE_NAMESPACE='integration_'+randomUUID().replaceAll('-','');
 const {getFirestore,venueDocument}=require('../src/lib/firestore.ts');
 const {initialAccess,bindIdentity}=require('../src/lib/staff-access.ts');
 const {getStaffSession,requireStaff,revokeStaffSession,STAFF_SESSION_COOKIE}=require('../src/lib/staff-session.ts');
 const {POST}=require('../src/app/api/admin/accounts/route.ts');const {NextRequest}=require('next/server');
 const root=venueDocument();const owner={email:'owner@example.com',uid:'owner',verified:true,provider:'google.com'};
 const staff={email:'staff@example.com',uid:'staff',verified:true,provider:'google.com'};
 let ownerToken=randomBytes(32).toString('hex'),staffToken=randomBytes(32).toString('hex');
 const doc=token=>root.collection('staffSessions').doc(createHash('sha256').update(token).digest('hex'));
 const req=(token,body,origin='https://venue.example')=>new NextRequest('https://venue.example/api/admin/accounts',{method:'POST',headers:{origin,'content-type':'application/json',cookie:STAFF_SESSION_COOKIE+'='+token},body:JSON.stringify(body)});
 try {
  const state=initialAccess(owner.email);const m=bindIdentity(state,owner);await root.collection('config').doc('staffAccess').set(state);
  await doc(ownerToken).set({uid:owner.uid,email:owner.email,grant:m.grant,expiresAt:Date.now()+60000,authTime:Math.floor(Date.now()/1000)});
  assert.equal((await getStaffSession(ownerToken)).role,'owner');assert.equal(await getStaffSession('invalid'),null);
  assert.equal((await requireStaff(req(ownerToken,{},'https://other.example'))).status,403);
  assert.equal((await POST(req(ownerToken,{action:'invite',email:staff.email}))).status,200);
  const s=(await root.collection('config').doc('staffAccess').get()).data();const sm=bindIdentity(s,staff);await root.collection('config').doc('staffAccess').set(s);
  await doc(staffToken).set({uid:staff.uid,email:staff.email,grant:sm.grant,expiresAt:Date.now()+60000,authTime:Math.floor(Date.now()/1000)});
  assert.equal(await requireStaff(req(staffToken,{})),null);
  assert.equal((await requireStaff(req(staffToken,{}),true)).status,403);
  assert.equal((await POST(req(staffToken,{action:'invite',email:'attacker@example.com'}))).status,403);
  assert.equal((await POST(req(ownerToken,{action:'transfer',email:staff.email}))).status,200);
  assert.equal((await POST(req(staffToken,{action:'accept'}))).status,200);
  assert.equal((await getStaffSession(staffToken)).role,'owner');assert.equal((await getStaffSession(ownerToken)).role,'staff');
  assert.equal((await POST(req(staffToken,{action:'remove',email:owner.email}))).status,200);assert.equal(await getStaffSession(ownerToken),null);
  await doc(staffToken).update({expiresAt:Date.now()-1000});assert.equal(await getStaffSession(staffToken),null);
  await revokeStaffSession(staffToken);assert.equal((await doc(staffToken).get()).exists,false);
 } finally {assert.match(root.path,/^venues\/integration_[a-f0-9]{32}$/);await getFirestore().recursiveDelete(root);await getFirestore().terminate();}
});
