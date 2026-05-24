import express from "express";
import { exec } from "child_process";
import cors from "cors"; // Foarte important pentru a evita erorile de CORS din frontend
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;
const host = "127.0.0.1";

// Permite cererile de la frontend-ul tău
app.use(cors());

// Servește fișierele statice (grafuri HTML generate de pyvis)
app.use(express.static(path.join(__dirname, "public")));

// Ruta ta pentru dosare
app.get("/dosare", (req, res) => {
  const nume = req.query.nume;

  if (!nume) {
    return res.status(400).json({ error: "Parametrul 'nume' este obligatoriu" });
  }

  // Folosește Python din venv-ul unde e instalat playwright
  const pythonPath = path.join(__dirname, "venv", "bin", "python");
  const scraperPath = path.join(__dirname, "scraper.py");

  exec(
    `"${pythonPath}" "${scraperPath}" "${nume}"`,
    { cwd: __dirname },
    (error, stdout, stderr) => {
      if (error) {
        console.error(`exec error: ${error}`);
        console.error(`stderr: ${stderr}`);
        return res.status(500).json({ error: error.message });
      }

      try {
        // Split pentru a izola JSON-ul
        const jsonString = stdout.split("REZULTATE EXTRASE LIVE (JSON):")[1];
        const data = JSON.parse(jsonString);
        res.json(data);
      } catch (e) {
        console.error("Eroare parsare JSON:", e);
        console.error("stdout:", stdout);
        res.json([]);
      }
    },
  );
});

// Ruta pentru caracatita (rețea conexiuni)
app.get("/caracatita/:cui", (req, res) => {
  const cui = req.params.cui;

  if (!cui) {
    return res.status(400).json({ error: "Parametrul 'cui' este obligatoriu" });
  }

  const pythonPath = path.join(__dirname, "venv", "bin", "python");
  const scriptPath = path.join(__dirname, "caracatita.py");

  // Timeout mai mare, datele ONRC sunt voluminoase
  exec(
    `"${pythonPath}" "${scriptPath}" "${cui}"`,
    { cwd: __dirname, timeout: 120000 },
    (error, stdout, stderr) => {
      if (stderr) console.error(`caracatita stderr: ${stderr}`);
      if (error) {
        console.error(`caracatita error: ${error}`);
        return res.status(500).json({ error: error.message });
      }

      try {
        const data = JSON.parse(stdout);
        res.json(data);
      } catch (e) {
        console.error("Eroare parsare JSON caracatita:", e);
        console.error("stdout:", stdout.substring(0, 500));
        res.status(500).json({ error: "Eroare la procesarea datelor" });
      }
    },
  );
});

app.listen(port, host, () => {
  console.log(`Serverul rulează pe http://${host}:${port}`);
});
