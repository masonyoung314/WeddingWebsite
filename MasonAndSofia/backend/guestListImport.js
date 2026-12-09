const admin = require("firebase-admin");

const serviceAccount = require('./firebaseAdmin.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});


const db = admin.firestore();

const guests = [
    {name: "Adaya"},
    {name: "Alberto"},
    {name: "Amy"},
    {name: "Dan"},
    {name: "Sydney"},
    {name: "Ayshane"},
    {name: "Brandon"},
    {name: "Bri"},
    {name: "Brayden"},
    {name: "Emily"},
    {name: "B"},
    {name: "Hudson"},
    {name: "Kolter"},
    {name: "Bentor"},
    {name: "Carmen"},
    {name: "Henry"},
    {name: "Desi"},
    {name: "Drew"},
    {name: "Julia"},
    {name: "Dora"},
    {name: "Domingo"},
    {name: "Doris"},
    {name: "Fer"},
    {name: "Gladys"},
    {name: "Irma"},
    {name: "Isbe"},
    {name: "Ivanna"},
    {name: "Roxy"}, // ??????
    {name: "James"},
    {name: "Jessie Y."},
    {name: "Jim"},
    {name: "Jessie G."},
    {name: "Mike"},
    {name: "Jeysson"},
    {name: "Josue"},
    {name: "John"},
    {name: "Bobby"},
    {name: "José Ángel"},
    {name: "June"},
    {name: "Karina"},
    {name: "Kevin"},
    {name: "Lori"},
    {name: "Tío Domingo"},
    {name: "Sarah"},
    {name: "Leslie"},
    {name: "Jason"},
    {name: "Leser"},
    {name: "Joy"},
    {name: "Lucía"},
    {name: "Luis"},
    {name: "Aracelys"},
    {name: "Mercedes"},
    {name: "Mario"},
    {name: "Mariana"},
    {name: "Nora"},
    {name: "Maribel"},
    {name: "Mustafa"},
    {name: "Miguel Ángel"},
    {name: "Nicolás"},
    {name: "Isis"},
    {name: "Nicolás (padre de Nicolás)"},
    {name: "Lucas"},
    {name: "Reinaldo"},
    {name: "Nicol"},
    {name: "Ruth"},
    {name: "Brian"},
    {name: "Ricardo"},
    {name: "Ledys"},
    {name: "Roimy"},
    {name: "Gara"},
    {name: "Roma"},
    {name: "Rohan"},
    {name: "Trey"},
    {name: "Ty"},
    {name: "Toñy"},
    {name: "Phil"},
    {name: "Tom"},
    {name: "Denise"},
    {name: "Vero"},
    {name: "Vishal"},
    {name: "Zaida"}
    
];


async function importGuests() {
  console.log('Starting guest import...');
  const batch = db.batch();
  const collectionRef = db.collection('attendees'); // Name of your Firestore collection

  guests.forEach((guest, index) => {
    // You can set a custom document ID, e.g., based on email or a generated ID
    // For now, let Firestore generate a random ID
    const docRef = collectionRef.doc();
    batch.set(docRef, {
      name: guest.name,
      attending: false, // Default attendance status
      importOrder: index,
      timestamp: admin.firestore.FieldValue.serverTimestamp() // Optional: add a creation timestamp
    });
  });

  try {
    await batch.commit();
    console.log(`Successfully imported ${guests.length} guests.`);
  } catch (error) {
    console.error('Error importing guests:', error);
  }
}

importGuests();
