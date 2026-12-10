import random
from locust import HttpUser, task, between

QUERIES = ["website", "mobile", "marketing", "team"]


class Teammate(HttpUser):
    """A user of FlowBoard: logs in, looks at the projects and tasks, sometimes adds a task."""
    wait_time = between(0.5, 1.5)

    def on_start(self):
        self.ids = []
        self.headers = {}
        self.ensure_ready()

    def ensure_ready(self):
        """Log in and load the project ids. Retried later if the app was down at the start."""
        try:
            if not self.headers:
                r = self.client.post("/api/auth/login", json={"email": "demo@flowboard.test", "password": "demo123"}, timeout=300, name="/api/auth/login")
                self.headers = {"Authorization": "Bearer " + r.json()["token"]}
            if not self.ids:
                self.ids = [p["_id"] for p in self.client.get("/api/projects", headers=self.headers, timeout=300, name="/api/projects").json()]
        except Exception:
            pass

    @task(5)
    def projects(self):
        self.ensure_ready()
        self.client.get("/api/projects", headers=self.headers, timeout=300, name="/api/projects")

    def typed_query(self):
        # real users type all kinds of words, so most searches are different
        if random.random() < 0.2:
            return random.choice(QUERIES)
        return "".join(random.choices("abcdefghijklmnopqrstuvwxyz", k=random.randint(3, 9)))

    @task(2)
    def search(self):
        self.ensure_ready()
        self.client.get("/api/projects", params={"q": self.typed_query()}, headers=self.headers, timeout=300, name="/api/projects?q")

    @task(5)
    def project(self):
        self.ensure_ready()
        if self.ids:
            self.client.get("/api/projects/" + random.choice(self.ids), headers=self.headers, timeout=300, name="/api/projects/:id")

    @task(1)
    def stats(self):
        self.client.get("/api/stats", timeout=300, name="/api/stats")

    @task(1)
    def add_task(self):
        self.ensure_ready()
        if self.ids:
            self.client.post("/api/projects/" + random.choice(self.ids) + "/tasks", json={"title": "Load test task"}, headers=self.headers, timeout=300, name="/api/projects/:id/tasks (add)")
