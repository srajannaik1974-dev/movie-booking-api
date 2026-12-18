import prisma from "../config/database.js";
import bcrypt from "bcryptjs";

const createAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
}

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            console.log("Admin already exists!");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const admin = await prisma.user.create({
            data: {
                name: "Movie Admin",
                email,
                passwordHash,
                role: "ADMIN"
            }
        });

        console.log("Admin created successfully!");
        console.log("Admin email:", admin.email);

    } catch (error) {
        console.error("Error creating admin:", error);
    } finally {
        await prisma.$disconnect();
    }
};

createAdmin();