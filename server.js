const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.static("public"));

app.get("/api/images", (req, res) => {
  const folderPath = path.join(__dirname, "public", "images");

  fs.readdir(folderPath, (err, files) => {
    if (err) {
      res.status(500).json({ error: "Cannot read image folder.", detail: err.message });
      return;
    }

    const imageFiles = files
      .filter(file => file.toLowerCase().endsWith(".png"))
      // numeric sort: 2.png < 10.png issue solved; also ok for 01.png
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const data = imageFiles.map(file => ({
      filename: file,
      path: `images/${file}`
    }));

    res.json(data);
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});