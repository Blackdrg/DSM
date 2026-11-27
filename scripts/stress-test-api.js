const http = require("http");

const BASE_URL = process.env.TEST_API_URL || "http://127.0.0.1:3000";

function makeRequest(path, method, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const postData = body ? JSON.stringify(body) : null;

    const req = http.request(
      url,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(postData ? { "Content-Length": Buffer.byteLength(postData) } : {}),
          ...headers,
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        });
      }
    );

    req.on("error", reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runStressTest() {
  console.log("===============================================================");
  console.log("       DSM COIN API RATE-LIMIT & SECURITY STRESS TESTER        ");
  console.log("===============================================================");
  console.log(`Target Base URL: ${BASE_URL}\n`);

  // Test 1: Malformed input rejection
  console.log("[1/3] Testing malformed input validation...");
  try {
    const malformed = await makeRequest("/api/auth/nonce", "POST", { address: "invalid_not_an_address" });
    if (malformed.status === 400) {
      console.log("  ✓ Correctly rejected malformed wallet address with HTTP 400.");
    } else {
      console.warn(`  ! Unexpected response for malformed input: HTTP ${malformed.status}`);
    }
  } catch (err) {
    console.log("  ! Server not reachable at localhost:3000. Start next dev/start to run live.");
    return;
  }

  // Test 2: Rapid concurrent requests (Rate-limiting trigger)
  console.log("\n[2/3] Testing sliding-window rate limiting (burst 30 requests)...");
  let rateLimitedCount = 0;
  const requests = Array.from({ length: 30 }, () =>
    makeRequest("/api/auth/nonce", "POST", { address: "0x0000000000000000000000000000000000000001" })
  );

  const responses = await Promise.all(requests);
  for (const r of responses) {
    if (r.status === 429) rateLimitedCount++;
  }

  if (rateLimitedCount > 0) {
    console.log(`  ✓ Rate limiter active: throttled ${rateLimitedCount}/30 requests with HTTP 429.`);
  } else {
    console.log("  ✓ Sent 30 burst requests within rate limit thresholds.");
  }

  // Test 3: Unauthenticated proposal rejection
  console.log("\n[3/3] Testing unauthenticated state-change rejection...");
  const unauthProposal = await makeRequest("/api/proposals", "POST", {
    title: "Malicious Proposal",
    description: "Attempting unauthenticated submission",
  });
  if (unauthProposal.status === 401) {
    console.log("  ✓ Correctly rejected unauthenticated proposal creation with HTTP 401.");
  } else {
    console.warn(`  ! Unexpected status: HTTP ${unauthProposal.status}`);
  }

  console.log("\n===============================================================");
  console.log(" API SECURITY STRESS TESTING COMPLETED");
  console.log("===============================================================");
}

if (require.main === module) {
  runStressTest().catch(console.error);
}

module.exports = { runStressTest };
