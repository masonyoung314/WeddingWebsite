import { useState, useEffect } from 'react';
// import type { ChangeEvent } from 'react';
import { collection, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase.ts';
import styles from "../styles/Attendance.module.css";
import NavBar from '../components/NavBar.tsx';


type Guest = {
  id: string;
  name: string;
  attending: boolean;
  restrictions: string;
};

const handleBoxChange = async (id: string, isChecked: boolean) => {
  try {
    const guest = doc(db, 'attendees', id);
    await updateDoc(guest, {
      attending: isChecked,
      lastUpdated: serverTimestamp()
    });
    console.log(`Updated ${id}'s attending status to: ${isChecked}`);
  }
  catch (err) {
    console.error("Error in updating guest attendance", err);
    return (<p>Error in updating attendance status</p>);
  }
};

//
// const getRestrictions = async (id: string) => {
//   try {
//     const guest = doc(db, 'attendees', id);
//     const snapshot = await getDoc(guest);
//     if (snapshot.exists()) {
//       const restriction: string = snapshot.get("restrictions");
//       const name: string = snapshot.get("name");
//       if (restriction !== undefined) {
//         console.log("Guest:", name, "has restriction(s)", restriction);
//         return restriction;
//       }
//       else {
//         console.log("Guest doesn't have any restrictions.");
//         return "Enter your dietary restriction(s): ";
//       }
//     }
//     else {
//       console.log("Guest doesn't exist");
//       return "Enter your dietary restriction(s): ";
//     }
//   }
//   catch (err) {
//     console.error("Error in fetching guest dietary restrictions", err);
//     return (<p>Error in updating dietary restrictions</p>);
//   }
// };



const Attendance = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'attendees'), orderBy('importOrder'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const guestData: Guest[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as DocumentData;
        guestData.push({
          id: doc.id,
          name: data.name,
          attending: data.attending,
          restrictions: data.restrictions ?? ""
        });
      });
      setGuests(guestData);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching data from database: ", err);
      setError("Failed to load guest data.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRestriction = async(id: string, restriction: string) => {
    setGuests(prev => 
      prev.map(guest =>
        guest.id === id
        ? {...guest, restrictions:restriction}
        : guest
      )
    );
  };

  const submitRestrictions = async (id: string) => {
    const guest = guests.find(g => g.id === id);

    if (!guest) return;
    
    await updateDoc(doc(db, 'attendees', id), {
      restrictions: guest.restrictions,
      lastUpdated: serverTimestamp()
    });
    alert("Thank you for submiting your dietary restriction!");
  };

  if (loading) {
    return (<p style={{minHeight: '100vh', marginTop:'0', backgroundColor: '#fff'}}>Page loading...</p>)
  }
  if (error) {
    return <p style={{color:'red', marginTop:'0'}}>Error: {error}</p>
  }
  return (
    <>
    <div className={styles.attendanceScreen}>
      <NavBar/>
      <h1 className={styles.guestHeader}>Guest List</h1>
      <p className={styles.guestInstructions}>(Just click the box next to your name to let us know you're coming!)</p>
      <p className={styles.guestInstructions}>(If you have any dietary restrictions, type them in the box below your name, and click submit.)</p>
      <div className={styles.actualAttendanceScreen} >

        <ul style={{listStyle: 'none'}} className={styles.checkboxesContainer}>
          {guests.map((guest) => (
            <li key={guest.id} className={styles.checkboxes}>
              <label className={styles.guestNameLabel} style={{color: "#542D3B"}}>
                {guest.name}
              </label>

              <label className={styles.checkboxLabel}>
                <input type='radio' checked={guest.attending === true} onChange={() => handleBoxChange(guest.id, true)}   />
                <span className={styles.checkbox}></span>
              </label>

              <label className={styles.checkboxLabel}>
                <input type='radio' checked={guest.attending === false} onChange={() => handleBoxChange(guest.id, false)}/>
                <span className={styles.checkboxTwo}></span>
              </label>
              <input className={styles.restrictions} type="text" onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleRestriction(guest.id, e.target.value)} placeholder={`${guest.name}'s restrictions`} value={guest.restrictions}/>
              <button className={styles.submitBtn} type="submit" onClick={() => submitRestrictions(guest.id)}>Submit</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
    </>
  )
}

export default Attendance
