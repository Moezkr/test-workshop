import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  role: { type: String, default: "member" }, // member | admin
  createdAt: { type: Date, default: Date.now },
});

const projectSchema = new mongoose.Schema({
  ownerId: String,
  name: String,
  description: String,
  color: { type: String, default: "#22d3ee" },
  status: { type: String, default: "active" }, // active | archived
  // Counters kept next to the data so the dashboard is fast. They must always match the tasks.
  taskCount: { type: Number, default: 0 },
  doneCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const taskSchema = new mongoose.Schema({
  projectId: String,
  title: String,
  priority: { type: String, default: "medium" }, // low | medium | high
  done: { type: Boolean, default: false },
  due: Date,
  createdAt: { type: Date, default: Date.now },
});

export const User = mongoose.model("User", userSchema);
export const Project = mongoose.model("Project", projectSchema);
export const Task = mongoose.model("Task", taskSchema);

const day = (n) => new Date(Date.now() + n * 86400000);
const DEMO = [
  ["Website redesign", "New landing page and a cleaner design system.", "#22d3ee", [
    ["Audit the current website", "medium", true, -6], ["Collect brand assets", "low", true, -5], ["Design the homepage", "high", true, -2],
    ["Build the pricing page", "high", false, 3], ["Write the new copy", "medium", false, 5], ["Test on mobile", "medium", false, 7], ["Launch day checklist", "high", false, 10]]],
  ["Mobile app v2", "Second version of the mobile app: offline mode and notifications.", "#a855f7", [
    ["Offline mode prototype", "high", true, -4], ["Push notifications", "high", false, 2], ["Fix login crash on Android", "high", false, 1],
    ["Update the onboarding", "medium", false, 6], ["Beta test with 20 users", "medium", false, 12], ["Release notes", "low", false, 14]]],
  ["Marketing campaign Q1", "Spring campaign: emails, social posts and one webinar.", "#f59e0b", [
    ["Pick the campaign theme", "medium", true, -7], ["Draft 4 email newsletters", "medium", true, -3], ["Schedule social posts", "low", false, 2],
    ["Book the webinar speaker", "high", false, 4], ["Prepare the slides", "medium", false, 8]]],
  ["Team onboarding", "Everything a new teammate needs in the first week.", "#34d399", [
    ["Create accounts and access", "high", true, -2], ["Welcome call", "low", true, -1], ["Assign a buddy", "medium", false, 1], ["First week plan", "medium", false, 2]]],
];

export async function seedIfEmpty() {
  // Fixed ids: after a reset the demo users get the SAME id again, so a browser that is still
  // logged in keeps working (a login token only contains the user id).
  const demoUsers = [
    ["Admin", "admin@flowboard.test", "admin123", "admin", "64f1a0000000000000000001"],
    ["Demo User", "demo@flowboard.test", "demo123", "member", "64f1a0000000000000000002"],
  ];
  for (const [name, email, pw, role, id] of demoUsers) {
    if (!(await User.findOne({ email }))) {
      await User.create({ _id: new mongoose.Types.ObjectId(id), name, email, role, passwordHash: bcrypt.hashSync(pw, 8) });
      console.log("[seed] created user", email);
    }
  }
  if ((await Project.countDocuments()) === 0) {
    const demo = await User.findOne({ email: "demo@flowboard.test" });
    for (const [name, description, color, tasks] of DEMO) {
      const p = await Project.create({ ownerId: String(demo._id), name, description, color, taskCount: tasks.length, doneCount: tasks.filter((t) => t[2]).length });
      await Task.insertMany(tasks.map(([title, priority, done, d]) => ({ projectId: String(p._id), title, priority, done, due: day(d) })));
    }
    console.log("[seed] inserted", DEMO.length, "demo projects");
  }
}

// FIX 5: the tasks of a project are read on every project page. Without this index the database
// has to read EVERY task in the table to find them.
export async function ensureIndexes() {
  const t0 = Date.now();
  await Task.collection.createIndex({ projectId: 1 });
  console.log(`[index] tasks.projectId ready in ${Date.now() - t0} ms`);
}
