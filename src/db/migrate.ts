import { databasePath, sqlite } from "./index.js";

// Importing `./index.js` applies any pending migrations as a side effect.
console.log(`Database ready at ${databasePath}`);
sqlite.close();
