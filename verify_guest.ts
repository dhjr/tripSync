
import { strict as assert } from 'assert';

async function verifyFlow() {
  const baseUrl = "http://localhost:3000";

  console.log("1. Creating Guest User...");
  const userRes = await fetch(`${baseUrl}/api/user/guest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "VerifyBot" })
  });
  
  if (!userRes.ok) throw new Error(`Guest User Create Failed: ${userRes.status}`);
  const user = await userRes.json();
  console.log("Guest User Created:", user);
  assert(user.id, "User ID missing");
  assert.equal(user.name, "VerifyBot");

  console.log("2. Creating Session...");
  const createRes = await fetch(`${baseUrl}/api/session/create`, {
    method: "POST",
    headers: { 
        "Content-Type": "application/json", 
        "x-user-id": user.id 
    },
    body: JSON.stringify({ name: "Test Session" })
  });

  if (!createRes.ok) throw new Error(`Session Create Failed: ${createRes.status}`);
  const session = await createRes.json();
  console.log("Session Created:", session);
  assert(session.sessionId || session.id, "Session ID missing");
  const sessionId = session.sessionId || session.id;

  console.log("3. Joining Session...");
  const joinRes = await fetch(`${baseUrl}/api/sessions/${sessionId}/join`, {
    method: "POST",
    headers: { 
        "Content-Type": "application/json",
        "x-user-id": user.id 
    }
  });

  if (!joinRes.ok) throw new Error(`Join Session Failed: ${joinRes.status}`);
  const joinData = await joinRes.json();
  console.log("Joined Session:", joinData);
  assert(joinData.participantId, "Participant ID missing");
  assert.equal(joinData.user.id, user.id, "User ID mismatch in join response");

  console.log("SUCCESS: Guest Flow Verified!");
}

verifyFlow().catch(console.error);
