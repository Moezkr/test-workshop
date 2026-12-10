// Adds N old tasks that belong to thousands of other (old) projects, like a real database after a few years.
// It also removes the index on tasks.projectId, so the experiment always starts without it.
// "var N = ..." is added in front of this file by the lab command.
db.tasks.deleteMany({ projectId: /^old-/ });
try { db.tasks.dropIndex("projectId_1"); } catch (e) {}
var PROJECTS = 3000, BATCH = 20000, batch = [], total = 0;
for (var i = 0; i < N; i++) {
  batch.push({ projectId: "old-" + (i % PROJECTS), title: "Archived task " + i + " from an old project", priority: "medium", done: i % 3 === 0, createdAt: new Date() });
  if (batch.length === BATCH) { db.tasks.insertMany(batch, { ordered: false }); total += batch.length; batch = []; print("  inserted " + total + " tasks..."); }
}
if (batch.length) { db.tasks.insertMany(batch, { ordered: false }); total += batch.length; }
print("Done. Tasks in the database: " + db.tasks.estimatedDocumentCount() + ". No index on projectId.");
