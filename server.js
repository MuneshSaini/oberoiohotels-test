const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const express = require("express");

const root = __dirname;
const dataDirectory = path.resolve(root, process.env.DATA_DIR || "data");
const dataFile = path.join(dataDirectory, "submissions.json");
const app = express();
const emptyStore = {
  profiles: [],
  newsletterSignups: [],
  bookings: []
};
let writeQueue = Promise.resolve();

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use(function (request, response, next) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

function isEmail(value) {
  return typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function readStore() {
  return fs.readFile(dataFile, "utf8").then(function (content) {
    const store = JSON.parse(content);
    if (!store || !Array.isArray(store.profiles) ||
        !Array.isArray(store.newsletterSignups) ||
        !Array.isArray(store.bookings)) {
      throw new Error("Submission store has an invalid format.");
    }
    return store;
  });
}

function updateStore(update) {
  const operation = writeQueue.then(async function () {
    const store = await readStore();
    const result = update(store);
    const temporaryFile = dataFile + "." + process.pid + ".tmp";
    await fs.writeFile(temporaryFile, JSON.stringify(store, null, 2) + "\n", "utf8");
    await fs.rename(temporaryFile, dataFile);
    return result;
  });
  writeQueue = operation.then(function () {}, function () {});
  return operation;
}

function validEmailOrReject(email, response) {
  if (!isEmail(email)) {
    response.status(400).json({ error: "Enter a valid email address." });
    return false;
  }
  return true;
}

app.get("/api/summary", async function (request, response) {
  try {
    const store = await readStore();
    response.json({
      profiles: store.profiles.length,
      newsletterSignups: store.newsletterSignups.length,
      bookings: store.bookings.length
    });
  } catch (error) {
    console.error("Could not read the submission store:", error);
    response.status(500).json({ error: "Could not read saved demo data." });
  }
});

app.post("/api/profiles", async function (request, response) {
  const body = request.body || {};
  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!validEmailOrReject(email, response)) return;
  if (!firstName || firstName.length > 80) {
    response.status(400).json({ error: "Enter a first name of 1 to 80 characters." });
    return;
  }

  try {
    const result = await updateStore(function (store) {
      if (store.profiles.some(function (profile) { return profile.email === email; })) {
        return null;
      }
      const profile = {
        id: "demo-" + crypto.randomUUID(),
        email: email,
        firstName: firstName,
        member: true,
        createdAt: new Date().toISOString()
      };
      store.profiles.push(profile);
      return profile;
    });
    if (!result) {
      response.status(409).json({ error: "A demo profile already exists for this email. Log in instead." });
      return;
    }
    response.status(201).json({ profile: result });
  } catch (error) {
    console.error("Could not save the demo profile:", error);
    response.status(500).json({ error: "Could not save the demo profile." });
  }
});

app.post("/api/profiles/login", async function (request, response) {
  const body = request.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!validEmailOrReject(email, response)) return;
  try {
    const store = await readStore();
    const profile = store.profiles.find(function (item) { return item.email === email; });
    if (!profile) {
      response.status(401).json({ error: "No demo profile found for this email. Join first." });
      return;
    }
    response.json({ profile: profile });
  } catch (error) {
    console.error("Could not read the demo profile:", error);
    response.status(500).json({ error: "Could not log in to the demo profile." });
  }
});

app.post("/api/newsletter", async function (request, response) {
  const body = request.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!validEmailOrReject(email, response)) return;
  try {
    const result = await updateStore(function (store) {
      const existing = store.newsletterSignups.find(function (item) { return item.email === email; });
      if (existing) return { signup: existing, created: false };
      const signup = { id: crypto.randomUUID(), email: email, createdAt: new Date().toISOString() };
      store.newsletterSignups.push(signup);
      return { signup: signup, created: true };
    });
    response.status(result.created ? 201 : 200).json({ saved: true });
  } catch (error) {
    console.error("Could not save the newsletter signup:", error);
    response.status(500).json({ error: "Could not save the newsletter signup." });
  }
});

app.post("/api/bookings", async function (request, response) {
  const body = request.body || {};
  const guestName = typeof body.guestName === "string" ? body.guestName.trim() : "";
  const guestEmail = typeof body.guestEmail === "string" ? body.guestEmail.trim().toLowerCase() : "";
  const hotel = typeof body.hotel === "string" ? body.hotel.trim() : "";
  const roomName = typeof body.roomName === "string" ? body.roomName.trim() : "";
  const checkIn = typeof body.checkIn === "string" ? body.checkIn : "";
  const checkOut = typeof body.checkOut === "string" ? body.checkOut : "";
  const guests = Number(body.guests);
  const total = Number(body.total);
  const requestNote = typeof body.request === "string" ? body.request.trim() : "";
  const validCheckIn = isDate(checkIn);
  const validCheckOut = isDate(checkOut);

  if (!guestName || guestName.length > 120 || !roomName || roomName.length > 120 ||
      !hotel || hotel.length > 80 || !validCheckIn || !validCheckOut ||
      Date.parse(checkOut) <= Date.parse(checkIn) ||
      !Number.isInteger(guests) || guests < 1 || guests > 10 ||
      !Number.isFinite(total) || total < 0 || total > 100000000 ||
      requestNote.length > 160) {
    response.status(400).json({ error: "Check the booking details and try again." });
    return;
  }
  if (!validEmailOrReject(guestEmail, response)) return;

  const confirmation = "D" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const booking = {
    id: crypto.randomUUID(),
    confirmation: confirmation,
    hotel: hotel,
    roomName: roomName,
    checkIn: checkIn,
    checkOut: checkOut,
    guests: guests,
    total: total,
    guestName: guestName,
    guestEmail: guestEmail,
    request: requestNote,
    createdAt: new Date().toISOString()
  };
  try {
    await updateStore(function (store) {
      store.bookings.push(booking);
    });
    response.status(201).json({ confirmation: confirmation });
  } catch (error) {
    console.error("Could not save the demo booking:", error);
    response.status(500).json({ error: "Could not save the demo booking." });
  }
});

app.use("/data", function (request, response) {
  response.status(404).json({ error: "Not found." });
});

app.use(express.static(root, {
  dotfiles: "ignore",
  index: "index.html"
}));

app.use(function (error, request, response, next) {
  const status = error.status && error.status < 500 ? error.status : 500;
  if (status === 500) console.error("Unhandled server error:", error);
  response.status(status).json({
    error: status === 413 ? "Request body is too large." : "Request could not be processed."
  });
});

async function start() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await fs.writeFile(dataFile, JSON.stringify(emptyStore, null, 2) + "\n", { flag: "wx" });
  }

  const port = Number(process.env.PORT) || 8000;
  app.listen(port, "0.0.0.0", function () {
    console.log("Demo available at http://localhost:" + port);
  });
}

if (require.main === module) {
  start().catch(function (error) {
    console.error("Could not start the demo server:", error);
    process.exitCode = 1;
  });
}

module.exports = { app: app, start: start };
