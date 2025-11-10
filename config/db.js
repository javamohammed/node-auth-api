import { Sequelize } from "sequelize";
import { config } from "./env.js";

export const sequelize = new Sequelize({
  dialect: config.db.dialect,
  storage: config.db.storage,
  logging: config.db.logging,
});
