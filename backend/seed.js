import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";
import Category from "./models/Category.js";
import Event from "./models/Event.js";

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Prisijungta prie MongoDB");

    // 1. SUKURIAMI VARTOTOJAI
    const users = [
      {
        name: "admin",
        email: "admin@gmail.com",
        password: process.env.ADMIN_PASSWORD,
        role: "admin"
      },
      {
        name: "Client",
        email: "client@gmail.com",
        password: "client123",
        role: "client"
      }
    ];

    for (const user of users) {
      const existing = await User.findOne({
        name: user.name
      });

      if (!existing) {
        const hashedPassword = await bcrypt.hash(user.password, 10);

        await User.create({
          ...user,
          password: hashedPassword
        });

        console.log(`Sukurtas vartotojas: ${user.name}`);
      } else {
        console.log(`Vartotojas ${user.name} jau egzistuoja`);
      }
    }

    // 2. SUKURIAMOS KATEGORIJOS
    const categoriesData = [
      { name: "Music" },
      { name: "Festival" },
      { name: "Holiday" },
      { name: "Competition" }
    ];

    const categoriesMap = {};

    for (const categories of categoriesData) {
      let existing = await Category.findOne({
        name: categories.name
      });

      if (!existing) {
        existing = await Category.create(categories);
        console.log(`Sukurta kategorija: ${categories.name}`);
      } else {
        console.log(`Kategorija ${categories.name} jau egzistuoja`);
      }

      categoriesMap[categories.name] = existing._id;
    }

    console.log("Pradinis duomenų užpildymas sėkmingai baigtas!");

  } catch (error) {
    console.error("Klaida pildant duomenų bazę:", error);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();