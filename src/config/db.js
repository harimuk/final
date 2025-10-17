import { Pool } from 'pg';

// Koneksi ke PostgreSQL
const pool = new Pool({
  user: 'postgres',        // Ganti dengan username PostgreSQL kamu
  host: 'localhost',       // Jika kamu menjalankan PostgreSQL di localhost
  database: 'portofolio', // Ganti dengan nama database kamu
  password: 'hari123', // Ganti dengan password PostgreSQL kamu
  port: 5432,              // Default port PostgreSQL
});

pool.connect()
  .then(() => console.log(" Connected to PostgreSQL"))
  .catch(err => console.error(" Database connection error:", err));

export default pool;
