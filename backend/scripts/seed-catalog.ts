import "dotenv/config";
import mongoose, { type Model } from "mongoose";
import { Activity } from "../models/Activity.js";
import { Topic } from "../models/Topic.js";

// Adds the shared catalog (topics and activities) WITHOUT deleting anything.
// Safe to run more than once: existing names are left alone.

type AnyModel = Model<any>;

const TOPICS = ["sleep", "mobility", "strength", "stress", "recovery", "beginners"];

const ACTIVITIES = [
  { name: "Bodyweight Squat", category: "strength", difficulty_level: "beginner", description: "Lower your hips back and down, then stand. Builds leg and core strength.", equipment: [] },
  { name: "Push-Up", category: "strength", difficulty_level: "intermediate", description: "Lower and press your body from the floor. Works chest, shoulders and arms.", equipment: [] },
  { name: "Plank", category: "strength", difficulty_level: "beginner", description: "Hold a straight line from head to heels on your forearms.", equipment: ["mat"] },
  { name: "Cat-Cow", category: "mobility", difficulty_level: "beginner", description: "Move between arching and rounding your spine on hands and knees.", equipment: ["mat"] },
  { name: "Child's Pose", category: "yoga", difficulty_level: "beginner", description: "Sit back on your heels with arms forward. A gentle resting stretch.", equipment: ["mat"] },
  { name: "Sun Salutation", category: "yoga", difficulty_level: "intermediate", description: "A flowing sequence linking breath and movement through several poses.", equipment: ["mat"] },
  { name: "Hamstring Stretch", category: "stretching", difficulty_level: "beginner", description: "Reach toward your toes with a straight leg.", equipment: ["mat"] },
  { name: "Easy Walk", category: "walking", difficulty_level: "beginner", description: "A relaxed 20 to 30 minute walk at a comfortable pace.", equipment: [] },
  { name: "Jump Rope", category: "cardio", difficulty_level: "intermediate", description: "Skip in short intervals to build stamina and coordination.", equipment: ["jump rope"] },
  { name: "Foam Rolling", category: "other", difficulty_level: "beginner", description: "Roll slowly over tight muscles to ease soreness.", equipment: ["foam roller"] },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  await mongoose.connect(uri);
  console.log(`Connected to "${mongoose.connection.name}"`);

  const topics = Topic as unknown as AnyModel;
  const activities = Activity as unknown as AnyModel;

  for (const name of TOPICS) {
    await topics.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  }
  for (const activity of ACTIVITIES) {
    await activities.updateOne({ name: activity.name }, { $setOnInsert: activity }, { upsert: true });
  }

  console.log(`Topics: ${await topics.countDocuments()}, Activities: ${await activities.countDocuments()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());