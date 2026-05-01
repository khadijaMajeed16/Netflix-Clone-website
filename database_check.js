const sql = require("mssql");

// const dbConfig = {
//   user: "subhan_sandhu1",
//   password: "123",
//   server: "localhost",
//   database: "NETFLIX_CLONE",
//   options: {
//     port: 49172,
//     encrypt: false,
//     trustServerCertificate: true
//   }
// };

const dbConfig = {
  user: "subhan_sandhu1",
  password: "123",
  server: "localhost\\SQLEXPRESS", // ✅ double backslashes
  database: "NETLIX_CLONE",
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};


console.log("db config", dbConfig);

sql.connect(dbConfig).then(pool => {
  console.log("✅ Connected!");
  return pool.request().query("SELECT 1");
}).then(result => {
  console.log(result.recordset);
}).catch(err => {
  console.error("❌ Connection error:", err.message);
});
