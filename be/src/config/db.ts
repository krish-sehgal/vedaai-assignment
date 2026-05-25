import mongoose from "mongoose";

export default async function connectDb() {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string)
        console.log('database connected');
    } catch (error) {
        console.log('something went wrong in database connection :', error);
        process.exit(1)
    }
}