import app from "./app.js";
import { sequelize } from "./config/db.js";
import { config } from "./config/env.js";

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    app.listen(config.port, () => {
      console.log(`✅ Server running on port ${config.port}`);
    });
  } catch (error) {
    console.error("❌ Unable to connect to DB:", error);
  }
})();
