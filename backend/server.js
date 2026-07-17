const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require('dns');
const http = require('http');
const path = require('path');
const { Server } = require("socket.io");

dns.setServers([
        '1.1.1.1',
    '8.8.8.8'
]);

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("Client connected via WebSocket", socket.id);
  
  // Clients join a room named after their workflowId
  socket.on("join_workflow", (workflowId) => {
    socket.join(workflowId);
    console.log(`Socket ${socket.id} joined workflow room: ${workflowId}`);
  });

  // Phase 19: Real-time task approval via WebSocket
  socket.on("approve_task", async ({ taskId }) => {
    try {
      const Task = require('./models/Task');
      const task = await Task.findById(taskId);
      if (!task) return;
      task.approved = true;
      task.status = 'Pending';
      await task.save();
      // Broadcast to all clients in this workflow room
      io.to(task.workflowId.toString()).emit('task_status', {
        taskId: taskId.toString(),
        status: 'Pending'
      });
      io.to(task.workflowId.toString()).emit('workflow_log', {
        message: `✅ Human approval granted for task: ${task.name}`,
        type: 'success',
        timestamp: new Date()
      });
      console.log(`[WS] Task ${taskId} approved by client ${socket.id}`);
    } catch (e) {
      console.error('[WS] approve_task error:', e.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected", socket.id);
  });
});

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  req.io = io;
  next();
});

mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => {
    console.log("MongoDB Connected");
    console.log("Connected Database:", mongoose.connection.name);
  })
  .catch((err) => console.log(err));

// Preload all models so Mongoose registers them for relationships
require('./models/Agent');
require('./models/AgentMemory');
require('./models/Task');
require('./models/WorkflowSession');
require('./models/ExecutionLog');
require('./models/PromptHistory');
require('./models/ApiKey');
require('./models/ProviderConfig');

const authRoutes = require("./routes/authRoutes");
const workflowRoutes = require("./routes/workflowRoutes");
const agentRoutes = require("./routes/agentRoutes");
const chatRoutes = require("./routes/chatRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const projectRoutes = require("./routes/projectRoutes");
const documentRoutes = require("./routes/documentRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/workflow", workflowRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running");
});

const PORT = process.env.PORT||3000;

server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});