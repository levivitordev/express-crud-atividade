import dotenv from "dotenv";
import path from "path";
import Sequelize from "sequelize";

import getUserModel from "./user";
import getMessageModel from "./message";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

console.log("DATABASE_URL carregada?", !!process.env.DATABASE_URL);

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  protocol: "postgres",
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
  dialectModule: require("pg"),
});

const models = {
  User: getUserModel(sequelize, Sequelize),
  Message: getMessageModel(sequelize, Sequelize),
};

Object.keys(models).forEach((key) => {
  if ("associate" in models[key]) {
    models[key].associate(models);
  }
});

export { sequelize };
export default models;