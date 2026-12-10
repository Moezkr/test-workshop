db.tasks.deleteMany({ projectId: /^old-/ });
try { db.tasks.dropIndex("projectId_1"); } catch (e) {}
print("Old tasks removed. Tasks in the database: " + db.tasks.estimatedDocumentCount());
