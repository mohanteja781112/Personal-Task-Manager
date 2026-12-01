const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error(
      'MongoDB Connection Error: Please set your real MONGO_URI in server/.env'
    );
    process.exit(1);
  }

  try {
    // If MONGO_URI omits a database name (e.g. ends with "/?retryWrites=true"),
    // default to "taskmanager" instead of MongoDB's shared "test" database.
    const parsed = new URL(mongoUri);
    const hasDbName = parsed.pathname && parsed.pathname !== '/';
    const options = hasDbName ? {} : { dbName: 'taskmanager' };

    const conn = await mongoose.connect(mongoUri, options);
    console.log(
      `MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`
    );
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Stop the app if DB connection fails
  }
};

module.exports = connectDB;
