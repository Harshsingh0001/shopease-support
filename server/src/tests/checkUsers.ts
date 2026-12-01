import connectDB from "../config/db.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

async function check() {
  await connectDB();
  let superAdmin = await User.findOne({ email: "superadmin@shopease.ai" });
  if (!superAdmin) {
    const hash = await bcrypt.hash("bitmax#super", 10);
    superAdmin = await User.create({
      name: "Root SuperAdmin",
      email: "superadmin@shopease.ai",
      password: hash,
      role: "superadmin",
      preferredLanguage: "en",
      status: "active",
      isVerified: true,
    });
    console.log("✅ Seeded superadmin@shopease.ai successfully!");
  } else {
    console.log("✅ superadmin@shopease.ai exists.");
  }

  const users = await User.find({}, "name email role status");
  console.log("\nALL VERIFIED USERS IN DATABASE:");
  users.forEach((u) => {
    console.log(`- ${u.role.toUpperCase()}: ${u.name} (${u.email}) [status: ${u.status}]`);
  });
  process.exit(0);
}

check();
