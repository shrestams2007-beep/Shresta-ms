import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ limit: '20mb', extended: true }));

  // In-memory "database" for the demo session
  const db = {
    users: [] as any[],
    records: [] as any[],
  };

  // API Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password, role } = req.body;
    const user = db.users.find(u => u.email === email && u.role === role);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.post("/api/auth/signup", (req, res) => {
    const { email, password, role } = req.body;
    if (db.users.find(u => u.email === email)) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }
    const newUser = { id: Math.random().toString(36).substr(2, 9), email, password, role, onboarded: false };
    db.users.push(newUser);
    res.json({ success: true, user: newUser });
  });

  app.post("/api/users/onboard", (req, res) => {
    const { userId, data } = req.body;
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      // Ensure reminders is initialized if not present
      const existingUser = db.users[userIndex];
      db.users[userIndex] = { 
        ...existingUser, 
        ...data, 
        onboarded: true,
        reminders: data.reminders || existingUser.reminders || []
      };
      res.json({ success: true, user: db.users[userIndex] });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  });

  app.post("/api/users/reminders", (req, res) => {
    const { userId, reminders } = req.body;
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      db.users[userIndex].reminders = reminders;
      res.json({ success: true, user: db.users[userIndex] });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  });

  app.get("/api/users/:id", (req, res) => {
    const user = db.users.find(u => u.id === req.params.id);
    if (user) {
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });

  app.post("/api/records/upload", (req, res) => {
    const { patientId, fileName, fileData, type } = req.body;
    const newRecord = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      fileName,
      fileURL: fileData, // In this demo, we store base64 as the URL
      type,
      createdAt: new Date().toISOString(),
    };
    db.records.push(newRecord);
    res.json({ success: true, record: newRecord });
  });

  app.get("/api/records/patient/:patientId", (req, res) => {
    const patientRecords = db.records.filter(r => r.patientId === req.params.patientId);
    res.json(patientRecords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MedVault Server running on http://localhost:${PORT}`);
  });
}

startServer();
