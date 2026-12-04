const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { once } = require("node:events");
const { test } = require("node:test");

const dataDirectory = require("node:fs").mkdtempSync(path.join(os.tmpdir(), "oberoi-api-test-"));
process.env.DATA_DIR = dataDirectory;
require("node:fs").writeFileSync(
  path.join(dataDirectory, "submissions.json"),
  JSON.stringify({ profiles: [], newsletterSignups: [], bookings: [] })
);
const { app } = require("../server");

test("form APIs persist JSON records and only expose aggregate counts", async function (t) {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async function () {
    await new Promise(function (resolve) { server.close(resolve); });
    await fs.rm(dataDirectory, { recursive: true, force: true });
  });
  const address = server.address();
  const baseUrl = "http://127.0.0.1:" + address.port;
  const post = function (endpoint, body) {
    return fetch(baseUrl + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  };

  const profileResponse = await post("/api/profiles", { firstName: "Demo", email: "test@example.invalid" });
  assert.equal(profileResponse.status, 201);
  const profile = await profileResponse.json();
  assert.equal(profile.profile.email, "test@example.invalid");
  assert.equal((await post("/api/profiles", { firstName: "Demo", email: "test@example.invalid" })).status, 409);

  const loginResponse = await post("/api/profiles/login", { email: "TEST@example.invalid" });
  assert.equal(loginResponse.status, 200);
  assert.equal((await loginResponse.json()).profile.id, profile.profile.id);

  const newsletter = { email: "news@example.invalid" };
  assert.equal((await post("/api/newsletter", newsletter)).status, 201);
  assert.equal((await post("/api/newsletter", newsletter)).status, 200);

  const booking = {
    hotel: "mumbai",
    roomName: "Test room",
    checkIn: "2027-01-10",
    checkOut: "2027-01-12",
    guests: "2",
    total: 84000,
    guestName: "Demo Guest",
    guestEmail: "guest@example.invalid",
    request: ""
  };
  assert.equal((await post("/api/bookings", Object.assign({}, booking, { checkIn: "2027-02-31" }))).status, 400);
  const bookingResponse = await post("/api/bookings", booking);
  assert.equal(bookingResponse.status, 201);
  assert.match((await bookingResponse.json()).confirmation, /^D[A-F0-9]{8}$/);

  const summaryResponse = await fetch(baseUrl + "/api/summary");
  assert.deepEqual(await summaryResponse.json(), { profiles: 1, newsletterSignups: 1, bookings: 1 });
  assert.equal((await fetch(baseUrl + "/data/submissions.json")).status, 404);

  const saved = JSON.parse(await fs.readFile(path.join(dataDirectory, "submissions.json"), "utf8"));
  assert.equal(saved.profiles.length, 1);
  assert.equal(saved.newsletterSignups.length, 1);
  assert.equal(saved.bookings.length, 1);
});
