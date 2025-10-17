import express from "express";
import hbs from "hbs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./src/config/db.js";
import multer from "multer";
import session from 'express-session'; // Pastikan ini ada di bagian atas


const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// View Engine
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "src", "views"));

// Konfigurasi express-session
app.use(session({
  secret: 'secret-key', // Ganti dengan key yang lebih aman di production
  resave: false,
  saveUninitialized: true
}));
//  Tambahin ini LANGSUNG SETELAH view engine
hbs.registerHelper("isArray", function (value) {
  return Array.isArray(value);
});
// Static Files
app.use(express.static(path.join(__dirname, "src", "assets")));

// Middleware parsing form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// Middleware untuk mengirim status login ke semua template
app.use((req, res, next) => {
  res.locals.userLoggedIn = req.session.user ? true : false;
  next();
});
/* ========================
   KONFIGURASI MULTER (UPLOAD LOGO)
======================== */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "src/assets/img")); // folder penyimpanan logo
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

// Route untuk menampilkan halaman login
app.get("/login", (req, res) => {
  res.render("login", {
    title: "Login"
  });
});

// Route untuk memproses login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Cek apakah email dan password valid
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (result.rows.length === 0) {
      return res.send("Email tidak ditemukan");
    }

    const user = result.rows[0];

    // Periksa password (misalnya, menggunakan bcrypt)
    // Misalnya, kita cek password saja untuk contoh ini
    if (password === user.password) {
      req.session.user = user; // Simpan data user di session
      return res.redirect("/"); // Redirect ke halaman utama
    } else {
      return res.send("Password salah");
    }
  } catch (err) {
    console.error(err);
    res.send("Terjadi kesalahan saat login");
  }
});

// Route untuk logout
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.send("Gagal logout");
    }
    res.redirect("/"); // Redirect setelah logout
  });
});

/* ========================
   FORM TAMBAH EXPERIENCE
======================== */
app.get("/add-experience", (req, res) => {
  res.render("add-experience", { title: "Add Experience" });
});

/* ========================
   PROSES TAMBAH EXPERIENCE
======================== */
app.post("/add-experience", upload.single("logo"), async (req, res) => {
  const { company, title, tasks, technologies, date } = req.body;
  const logo = req.file ? req.file.filename : "default-logo.png";

  try {
    await pool.query(
      "INSERT INTO experiences (company, title, tasks, technologies, date, logo) VALUES ($1, $2, $3, $4, $5, $6)",
      [company, title, tasks.split("\n"), technologies.split(","), date, logo]
    );
    res.redirect("/");
  } catch (err) {
    console.error("Error adding experience:", err);
    res.send("Terjadi kesalahan saat menambahkan pengalaman.");
  }
});

/* ========================
   FORM TAMBAH PROJECT
======================== */
app.get("/add-project", (req, res) => {
  res.render("add-project", { title: "Add Project" });
});

/* ========================
   PROSES TAMBAH PROJECT
======================== */
/* ========================
   PROSES TAMBAH PROJECT (SAMA SEPERTI EXPERIENCE)
======================== */
app.post("/add-project", upload.single("image"), async (req, res) => {
  const { title, description, technologies } = req.body;
  const image = req.file ? req.file.filename : "default-image.png";

  try {
    await pool.query(
      "INSERT INTO projects (title, description, technologies, image) VALUES ($1, $2, $3, $4)",
      [title, description.split("\n"), technologies.split(","), image]
    );
    res.redirect("/");
  } catch (err) {
    console.error("Error adding project:", err);
    res.send("Terjadi kesalahan saat menambahkan project.");
  }
});
/* ========================
   HALAMAN MY PROJECTS
======================== */
app.get("/", async (req, res) => {
  try {
    const experiencesResult = await pool.query("SELECT * FROM experiences ORDER BY id DESC");
    const projectsResult = await pool.query("SELECT * FROM projects ORDER BY id DESC");

    // Parse array dari database agar HBS bisa baca
    const projects = projectsResult.rows.map(p => ({
      ...p,
      description: Array.isArray(p.description)
        ? p.description
        : (typeof p.description === "string"
            ? p.description.replace(/[{}"]/g, "").split(",")
            : []),
      technologies: Array.isArray(p.technologies)
        ? p.technologies
        : (typeof p.technologies === "string"
            ? p.technologies.replace(/[{}]/g, "").split(",")
            : [])
    }));

    res.render("index", {
      title: "My Portfolio",
      name: "Harimukti",
      job: "Full-Stack Developer",
      experiences: experiencesResult.rows,
      projects: projects
    });
  } catch (err) {
    console.error("Error fetching data:", err);
    res.send("Terjadi kesalahan saat mengambil data.");
  }
});
/* ========================
   JALANKAN SERVER
======================== */
app.listen(port, () => {
  console.log(` Server berjalan di http://localhost:${port}`);
});