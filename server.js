const express = require("express");
const fetch = require("node-fetch"); 
const sql = require("mssql");        
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;


const dbConfig ={
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

app.post("/query", async (req, res) => {
  const userPrompt = req.body.prompt;

  

const tableSchema = `
  Table: Users(id INT, name VARCHAR(100), email VARCHAR(100), password VARCHAR(255), date_joined DATE, subscription_type VARCHAR(50))
  Table: Profiles(id INT, user_id INT, name VARCHAR(100), age_limit INT)
  Table: Content(id INT, title VARCHAR(255), description TEXT, type VARCHAR(10), release_year INT, duration INT, language VARCHAR(50))
  Table: WatchHistory(id INT, profile_id INT, content_id INT, watched_at DATETIME, progress INT)
  Table: Genres(id INT, name VARCHAR(100))
`;
  


  const fullPrompt = `
    Based on the following table schema:
    ${tableSchema}

    Generate an SQL query for this user request:
    "${userPrompt}"

   make sure that you give only the query in text form as output and no other text because I will be using the output directly
   as a SQL query from a database.

  `;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "mistralai/devstral-small:free",
        messages: [
          { role: "user", content: fullPrompt }
        ]
      })
    });

    const result = await response.json();
    // const result = "SELECT * FROM MOVIES";
    // const sqlQuery = result;
    console.log("🔍 Full API response:", result);
    const sqlQuery = result.choices[0].message.content;
    // const sqlQuery = "Select * from books";
    console.log("🧠 SQL from AI:", sqlQuery);

    await sql.connect(dbConfig);
    const data = await sql.query(sqlQuery);

    res.json({
      sql: sqlQuery,
      result: data.recordset
    });

  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});



app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

