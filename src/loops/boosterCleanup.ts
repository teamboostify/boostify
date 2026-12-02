import { lt } from "drizzle-orm"
import { db } from "../db/index.js"
import { boosters } from "../db/schema.js"

export default {
  schedule: "*/30 * * * *", // every 30 minutes
  async execute() {
    await db.delete(boosters).where(lt(boosters.boostCounts, 1)).run()
  },
}
