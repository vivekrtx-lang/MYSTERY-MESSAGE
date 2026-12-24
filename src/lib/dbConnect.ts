import mongoose from 'mongoose';

// 1. TypeScript ke liye return type define kiya
type ConnectionObject = {
  isConnected?: number;
};

// 2. Ek empty object banaya jo connection ka status yaad rakhega
const connection: ConnectionObject = {};

// 3. dbConnect function (Promise<void> matlab yeh async hai aur kuch specific return nahi karega)
async function dbConnect(): Promise<void> {
  // Check karo: kya pehle se connected hai?
  if (connection.isConnected) {
    console.log('Already connected to the database');
    return; // Yहीं se wapas laut jao, naya connection mat banao!
  }

  try {
    // Agar connected nahi hai, toh naya connection banao
    const db = await mongoose.connect(process.env.MONGODB_URI || '', {});

    // MongoDB ke readyState number ko save kar lo (1 = connected)
    connection.isConnected = db.connections[0].readyState;

    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error);

    // Agar DB hi connect nahi hua, toh app aage badhne ka koi fayda nahi—process band kar do
    process.exit(1);
  }
}

export default dbConnect;