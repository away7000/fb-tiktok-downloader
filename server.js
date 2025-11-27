const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/download", (req, res) => {
    const { url, format, quality } = req.body;

    if (!url) {
        return res.status(400).json({ error: "URL tidak boleh kosong" });
    }

    const timestamp = Date.now();
    let outputName = `download_${timestamp}`;
    let cmd = "";
    let ext = "mp4"; 

    // ----------- FORMAT HANDLING -----------
    if (format === "mp3") {
        ext = "mp3";
        outputName += ".mp3";

        cmd = `yt-dlp -x --audio-format mp3 -o "${outputName}" "${url}"`;

    } else if (format === "mp4") {
        outputName += ".mp4";

        // ------- QUALITY HANDLING -------
        let q = "";
        if (quality === "1080") q = "bestvideo[height<=1080]+bestaudio/best";
        else if (quality === "720") q = "bestvideo[height<=720]+bestaudio/best";
        else q = "best"; // default

        cmd = `yt-dlp -f "${q}" -o "${outputName}" "${url}"`;
    }

    console.log("RUN:", cmd);

    exec(cmd, (err, stdout, stderr) => {
        if (err) {
            console.log(stderr);
            return res.status(500).json({ error: "Gagal mengunduh video." });
        }

        const filePath = path.join(__dirname, outputName);

        // Download file
        res.download(filePath, () => {
            fs.unlinkSync(filePath); // hapus setelah dikirim
        });
    });
});

app.listen(3000, () => console.log("Server berjalan di port 3000"));
