import express from "express";
import jsonServer from "json-server";
import multer from "multer";
import path from "path";
import fs from "fs";
import AdmZip from "adm-zip";
import { fileURLToPath } from "url";

import dotenv from "dotenv";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

fs.rmSync(path.join(__dirname, "public", "videos", "temp"), {
  recursive: true,
  force: true,
});

const app = express();
const router = jsonServer.router("db.json");
const middlewares = jsonServer.defaults({ static: "public" });

app.use(middlewares);
app.use(express.json());

// Configure multer for zip uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "public", "uploads");
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "application/zip" ||
    file.mimetype === "application/x-zip-compressed"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only ZIP files are allowed!"), false);
  }
};

const upload = multer({ storage, fileFilter });

// Use distinct path to avoid collision with /content/:id DELETE
app.get("/content/by-topic/:topicId", (req, res) => {
  try {
    const { topicId } = req.params;
    const db = router.db;
    const filtered = db.get("content").filter({ topicId }).value();
    res.json(filtered);
  } catch (error) {
    console.error("Error fetching content by topicId:", error);
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

// Handle ZIP upload and extraction
// app.post("/upload", upload.single("file"), (req, res) => {
//   try {
//     const { topicId, name } = req.body;

//     if (!req.file) return res.status(400).json({ error: "No file uploaded" });
//     if (!topicId) return res.status(400).json({ error: "Missing topicId" });

//     const id = Date.now().toString();
//     const tempPath = req.file.path;
//     const contentPath = path.join(__dirname, "public", "content", topicId);

//     fs.mkdirSync(contentPath, { recursive: true });

//     const zip = new AdmZip(tempPath);
//     zip.extractAllTo(contentPath, true);
//     fs.unlinkSync(tempPath);

//     const db = router.db;
//     const newContent = {
//       id,
//       topicId,
//       name: name || req.file.originalname,
//       contentPath: `/content/${topicId}`,
//       uploadDate: new Date().toISOString(),
//     };

//     db.get("content").push(newContent).write();

//     res.json({
//       message: "Content uploaded and extracted successfully",
//       content: newContent,
//     });
//   } catch (error) {
//     console.error("Upload error:", error);
//     res.status(500).json({ error: "Failed to process upload" });
//   }
// });

// Handle ZIP upload and extraction
app.post("/upload", upload.single("file"), (req, res) => {
  try {
    const { topicId, name } = req.body;

    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (!topicId) return res.status(400).json({ error: "Missing topicId" });

    const id = Date.now().toString(); // Unique content ID
    const tempPath = req.file.path;

    // ⚠️ Instead of one folder per topic, we create a unique subfolder per content
    const contentPath = path.join(__dirname, "public", "content", topicId, id);
    fs.mkdirSync(contentPath, { recursive: true });

    const zip = new AdmZip(tempPath);
    zip.extractAllTo(contentPath, true);
    fs.unlinkSync(tempPath);

    const db = router.db;
    const newContent = {
      id,
      topicId,
      name: name || req.file.originalname,
      contentPath: `/content/${topicId}/${id}`, // Point to the unique subfolder
      uploadDate: new Date().toISOString(),
    };

    db.get("content").push(newContent).write();

    res.json({
      message: "Content uploaded and extracted successfully",
      content: newContent,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to process upload" });
  }
});

// Delete content by ID (and remove its folder)
// app.delete("/content/:id", (req, res) => {
//   try {
//     const { id } = req.params;
//     const db = router.db; // lowdb instance

//     // Find the content item by ID
//     const contentItem = db.get("content").find({ id }).value();

//     if (!contentItem) {
//       return res.status(404).json({ error: "Content not found" });
//     }

//     // Delete the corresponding folder
//     const folderPath = path.join(__dirname, "public", contentItem.contentPath);
//     if (fs.existsSync(folderPath)) {
//       fs.rmSync(folderPath, { recursive: true, force: true });
//     }

//     // Remove from db.json
//     db.get("content").remove({ id }).write();

//     res.json({ message: "Content deleted successfully", id });
//   } catch (error) {
//     console.error("Delete error:", error);
//     res.status(500).json({ error: "Failed to delete content" });
//   }
// });
app.delete("/content/:id", (req, res) => {
  try {
    const { id } = req.params;
    const db = router.db;

    // Find content item by ID
    const contentItem = db.get("content").find({ id }).value();

    if (!contentItem) {
      return res.status(404).json({ error: "Content not found" });
    }

    // Delete the content folder (e.g. /content/{topicId}/{contentId})
    const contentFolderPath = path.join(
      __dirname,
      "public",
      contentItem.contentPath
    );
    if (fs.existsSync(contentFolderPath)) {
      fs.rmSync(contentFolderPath, { recursive: true, force: true });
    }

    // Now check if the parent topic folder is empty
    const topicFolderPath = path.join(
      __dirname,
      "public",
      "content",
      contentItem.topicId
    );
    if (
      fs.existsSync(topicFolderPath) &&
      fs.readdirSync(topicFolderPath).length === 0
    ) {
      fs.rmSync(topicFolderPath, { recursive: true, force: true });
    }

    // Remove entry from db.json
    db.get("content").remove({ id }).write();

    res.json({ message: "Content deleted successfully", id });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ error: "Failed to delete content" });
  }
});

// Video upload handler — topic-based folder storage
const tempVideoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tempPath = path.join(__dirname, "public", "videos", "temp");
    fs.mkdirSync(tempPath, { recursive: true });
    cb(null, tempPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const videoFileFilter = (req, file, cb) => {
  const allowed = [
    "video/mp4",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-matroska",
  ];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only video files are allowed!"), false);
};

const uploadTempVideo = multer({
  storage: tempVideoStorage,
  fileFilter: videoFileFilter,
});

// New route: fetch videos by topicId
app.get("/videos/by-topic/:topicId", (req, res) => {
  try {
    const { topicId } = req.params;
    const db = router.db; // lowdb instance

    const allVideos = db.get("videos").value();
    const filteredVideos = allVideos.filter(
      (video) => video.topicId === topicId
    );

    res.json(filteredVideos);
  } catch (error) {
    console.error("Error fetching videos by topicId:", error);
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

// 🧠 New route: pre-parse topicId manually before multer runs
app.post("/upload-video", uploadTempVideo.single("file"), (req, res) => {
  try {
    const { topicId, name } = req.body;

    if (!req.file)
      return res.status(400).json({ error: "No video file uploaded" });
    if (!topicId) return res.status(400).json({ error: "Missing topicId" });

    // Create topic folder if missing
    const topicFolder = path.join(__dirname, "public", "videos", topicId);
    fs.mkdirSync(topicFolder, { recursive: true });

    // Move file from temp to topic folder
    const oldPath = req.file.path;
    const newPath = path.join(topicFolder, req.file.filename);
    fs.renameSync(oldPath, newPath);

    // Save metadata to db.json
    const db = router.db;
    const id = Date.now().toString();
    const newVideo = {
      id,
      topicId,
      name: name || req.file.originalname,
      videoPath: `/videos/${topicId}/${req.file.filename}`,
      uploadDate: new Date().toISOString(),
    };

    if (!db.has("videos").value()) db.set("videos", []).write();
    db.get("videos").push(newVideo).write();

    res.json({
      message: "Video uploaded successfully",
      video: newVideo,
    });
  } catch (error) {
    console.error("Video upload error:", error);
    res.status(500).json({ error: "Failed to upload video" });
  }
});

// Delete video by ID (and remove its file)
app.delete("/video/:id", (req, res) => {
  try {
    const { id } = req.params;
    const db = router.db; // lowdb instance

    // Find the video item by ID
    const videoItem = db.get("videos").find({ id }).value();

    if (!videoItem) {
      return res.status(404).json({ error: "Video not found" });
    }

    // Construct full file path
    const filePath = path.join(__dirname, "public", videoItem.videoPath);

    // Delete the file if it exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Clean up the topic folder if empty
    const topicFolder = path.dirname(filePath);
    if (
      fs.existsSync(topicFolder) &&
      fs.readdirSync(topicFolder).length === 0
    ) {
      fs.rmSync(topicFolder, { recursive: true, force: true });
    }

    // Remove from db.json
    db.get("videos").remove({ id }).write();

    res.json({ message: "Video deleted successfully", id });
  } catch (error) {
    console.error("Video delete error:", error);
    res.status(500).json({ error: "Failed to delete video" });
  }
});

app.use(router);

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));
app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
    // console.log(process.env.VITE_LLM_BACKEND_BASE_URL_REST);
});

// const PORT =
//   parseInt(process.env.VITE_LLM_BACKEND_BASE_URL_REST?.split(":").pop()) ||
//   3001;

// const DEFAULT_PORT = 3001;
// // const DEFAULT_HOST = "0.0.0.0";
// const backendUrl = process.env.VITE_LLM_BACKEND_BASE_URL_NODE;

// let PORT = DEFAULT_PORT;
// // let HOST = DEFAULT_HOST;

// if (backendUrl) {
//   try {
//     const url = new URL(backendUrl);
//     PORT = url.port ? parseInt(url.port) : DEFAULT_PORT;
//     // HOST = url.hostname || DEFAULT_HOST;
//   } catch (err) {
//     console.error("Invalid URL in VITE_LLM_BACKEND_BASE_URL_NODE:", err);
//   }
// }

// // app.listen(PORT, () => console.log(`Server running at ${backendUrl}`));
// app.listen(PORT, () => {
//   console.log(`✅ Server running at ${backendUrl}`);
// });



// const jsonServer = require('json-server');
// const express = require('express');
// const multer = require('multer');
// const path = require('path');
// const fs = require('fs');
// const AdmZip = require('adm-zip');

// const app = express();
// const router = jsonServer.router('db.json');
// const middlewares = jsonServer.defaults({ static: 'public' });

// app.use(middlewares);
// app.use(express.json());

// // Configure multer for zip uploads
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     const uploadPath = path.join(__dirname, 'public', 'uploads');
//     fs.mkdirSync(uploadPath, { recursive: true });
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     cb(null, file.originalname);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (
//     file.mimetype === 'application/zip' ||
//     file.mimetype === 'application/x-zip-compressed'
//   ) {
//     cb(null, true);
//   } else {
//     cb(new Error('Only ZIP files are allowed!'), false);
//   }
// };

// const upload = multer({ storage, fileFilter });

// // Handle ZIP upload and extraction
// app.post('/upload', upload.single('file'), (req, res) => {
//   try {
//     const { topicId, name } = req.body;

//     if (!req.file) {
//       return res.status(400).json({ error: 'No file uploaded' });
//     }
//     if (!topicId) {
//       return res.status(400).json({ error: 'Missing topicId' });
//     }

//     const id = Date.now().toString();
//     const tempPath = req.file.path;
//     const contentPath = path.join(__dirname, 'public', 'content', topicId, 'build');

//     // Ensure directory exists
//     fs.mkdirSync(contentPath, { recursive: true });

//     // Extract ZIP into the topic folder
//     const zip = new AdmZip(tempPath);
//     zip.extractAllTo(contentPath, true);

//     // Clean up temp file
//     fs.unlinkSync(tempPath);

//     const db = router.db; // LowDB instance
//     const newContent = {
//       id,
//       topicId,
//       name: name || req.file.originalname,
//       contentPath: `/content/${topicId}/build`,
//       uploadDate: new Date().toISOString(),
//     };

//     db.get('content').push(newContent).write();

//     res.json({
//       message: 'Content uploaded and extracted successfully',
//       content: newContent,
//     });
//   } catch (error) {
//     console.error('Upload error:', error);
//     res.status(500).json({ error: 'Failed to process upload' });
//   }
// });

// app.use(router);

// const PORT = 3001;
// app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
