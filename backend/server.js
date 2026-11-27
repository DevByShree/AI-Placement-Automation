import "dotenv/config";
import express from "express";
import cors from "cors";

import router from "./routes/route.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api", router);

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, () => {
  console.log("================================");
  console.log("PLACEMENT AUTOMATION API");
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("================================");
});