// What the database does to load ONE project page (the 'tasks of this project' query).
var p = db.projects.findOne({}, { _id: 1 });
var e = db.tasks.find({ projectId: p._id.toHexString() }).sort({ done: 1, createdAt: -1 }).explain("executionStats");
var plan = JSON.stringify(e.queryPlanner.winningPlan);
print("Plan                : " + (plan.indexOf("COLLSCAN") >= 0 ? "COLLSCAN  (reads EVERY task in the database)" : "IXSCAN  (jumps straight to this project's tasks)"));
print("Tasks in database   : " + db.tasks.estimatedDocumentCount());
print("Documents examined  : " + e.executionStats.totalDocsExamined);
print("Results returned    : " + e.executionStats.nReturned);
print("Time in the database: " + e.executionStats.executionTimeMillis + " ms");
