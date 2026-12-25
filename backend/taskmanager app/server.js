
// 1. Load environment variables
require("dotenv").config();

// 2. Import packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// 3. Initialise Express
const app = express();
const PORT = process.env.PORT || 5000;

// 4. Middleware
app.use(express.json());

const corsOption = {
    origin: [
        "http://localhost:3000"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
};

app.use(cors(corsOption));

// 5. Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Atlas connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => {
    console.log("MongoDB connection error:", err);
});

// 6. Create Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, {
    timestamps: true
});

// 7. Create Task Model
const Task = mongoose.model("Task", taskSchema);

// 8. Health Check
app.get("/", (req, res) => {
    res.send("Task Management app is running successfully with MongoDB Atlas.");
});

// 9. Add Task
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();

        console.log(result);
        res.send("Task saved successfully");

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 10. Fetch All Tasks
app.get("/tasks", async (req, res) => {
    try {
        const output = await Task.find();
        res.send(output);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 11. Fetch Task by ID
app.get("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.send(task);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 12. Delete Task by ID
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 13. PATCH Task by ID
app.patch("/tasks/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        console.log(updatedTask);

        res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 14. Get Tasks by Status
// Example: /tasksbyStatus?status=Pending
app.get("/tasksbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                error: "Missing required query parameter: status"
            });
        }

        const result = await Task.find({ status: status });
        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 15. Get Tasks by Priority
// Example: /tasksbyPriority?priority=High
app.get("/tasksbyPriority", async (req, res) => {
    try {
        const priority = req.query.priority;

        if (!priority) {
            return res.status(400).json({
                error: "Missing required query parameter: priority"
            });
        }

        const result = await Task.find({ priority: priority });
        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 16. Sort Tasks
// Example: /tasksSort?sort=latest
// Example: /tasksSort?sort=oldest
app.get("/tasksSort", async (req, res) => {
    try {
        let tasks;

        if (req.query.sort === "latest") {
            tasks = await Task.find().sort({ createdAt: -1 });
        } else if (req.query.sort === "oldest") {
            tasks = await Task.find().sort({ createdAt: 1 });
        } else {
            tasks = await Task.find();
        }

        res.json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 17. Count Tasks
app.get("/tasksStats", async (req, res) => {
    try {
        const output = await Task.countDocuments();
        res.json(output);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 18. Limit Tasks
// Example: /tasksLimit?limit=5
app.get("/tasksLimit", async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 5;

        const tasks = await Task.find().limit(limit);
        res.json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
