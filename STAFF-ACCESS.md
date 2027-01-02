# Staff access

Staff use Google sign-in through Firebase Authentication. The first verified sign-in from diondeguzman0@gmail.com initializes the super admin. After initialization, the durable Firestore access document controls ownership; transferring ownership does not re-enable the original owner.

The super admin can add approved Google account emails, remove staff, edit venue settings, and nominate a new owner under /admin/accounts. Staff can manage bookings and schedules. The recipient must sign in and accept ownership; the old owner becomes staff and can then be removed. No invitation email is sent: share /admin/login with the approved person.

Ownership nomination and acceptance require a Google sign-in within the previous five minutes. Sign out and back in if prompted. Removal takes effect on the next server request, including existing sessions. Re-adding an account creates a new access grant; older sessions do not regain access.

Firebase web configuration is public. All server sessions are opaque random cookies, HttpOnly and Secure in production, with a 30-day expiry and server-side logout. Database documents contain session hashes, not raw cookies. Every protected route reads current access. Account mutations are recorded in the staffAccess audit subcollection. Firestore client rules still deny direct database access.

Authentication providers and permitted domains are configured in firebase.json; deploy with firebase deploy --only auth. No shared password or staff session secret is used. Firebase popup sign-in keeps browser credentials in memory and signs out of the browser SDK after creating the server session.

Before handover: have the new owner sign in, accept the nominated transfer, then decide whether to retain the previous owner as staff. App ownership does not transfer the Firebase, Google Cloud, GitHub or Vercel projects; those hosting accounts need separate handover.

The footer staff link remains available to visitors. Signed-in staff see additional navigation in the public hub and the shared staff layout. Existing sessions retain their original expiry; sign in again to start a 30-day session.
