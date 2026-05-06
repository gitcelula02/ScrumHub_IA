db = db.getSiblingDB('scrumhub_docs');

// Create collections (optional but good for defining schemas/indexes)
db.createCollection('projects');
db.createCollection('epics');
db.createCollection('sprints');
db.createCollection('tasks');
db.createCollection('backlogs');
db.createCollection('comments');
db.createCollection('retrospectives');

// Indexes for common queries
db.projects.createIndex({ "slug": 1 }, { unique: true });
db.tasks.createIndex({ "project_id": 1 });
db.tasks.createIndex({ "sprint_id": 1 });
db.tasks.createIndex({ "status": 1 });
db.epics.createIndex({ "project_id": 1 });
db.sprints.createIndex({ "project_id": 1 });

console.log("MongoDB initialized with collections and indexes for ScrumHub.");
