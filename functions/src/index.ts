/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import nodemailer from "nodemailer";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({maxInstances: 10});

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });


import {onDocumentUpdated} from "firebase-functions/v2/firestore";
import {initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";


initializeApp();
const db = getFirestore();
/**
 * Sends an RSVP notification email.
 *
 * @param {string} name - Name of the attendee.
 * @param {number} total - Total number of confirmed guests.
 * @param {string} restrictions - Dietary restrictions or other
 * accommodations provided by the attendee.
 * @param {boolean} attending - Whether the attendee is attending.
 * @param {Map<string, string>} restrictionsMap - Map of attendee
 * IDs to their respective restrictions.
 * @param {boolean} change - Whether the RSVP update represents a change
 * in attendance.
 */
async function sendEmail(name: string, total: number, restrictions: string,
  attending: boolean, restrictionsMap: Map<string, string>, change: boolean) {
  // call functions with change == 1 for attendance, change == 0 for change
  // in restrictions
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    if (!process.env.EMAIL_RECEIVER_ONE || ! process.env.EMAIL_RECEIVER_TWO) {
      throw new Error("Missing email credentials.");
    }

    let message = "";
    if (change) {
      message = `${name} has now ${attending ? "confirmed" : "declined"} 
      their spot at the wedding.
       There are now ${total} confirmed guests.`;
    } else {
      message = `${name} has now set their dietary restrictions. 
      The current dietary restrictions are: `;
      const iterator = restrictionsMap.entries();
      for (const [name, restriction] of iterator) {
        message += `${name}: ${restriction}`;
        if (iterator.next().done === false) {
          message += ",";
        } else {
          message += ".";
        }
      }
    }
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: [process.env.EMAIL_RECEIVER_ONE!, process.env.EMAIL_RECEIVER_TWO!],
      subject: "NEW WEDDING RSVP",
      text: message,
    });
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

export const notifyOnUpdate = onDocumentUpdated("attendees/{attendeeId}",
  async (event) => {
  // const userId: string = event.params.userId;

    const userInfoBefore = event.data?.before.data();
    const userInfoAfter = event.data?.after.data();

    if (!userInfoBefore || !userInfoAfter) return;

    let total = 0;

    const guests = db.collection("attendees");
    let change: boolean;
    change = true;
    if (userInfoBefore.attending !== userInfoAfter.attending) change = true;

    const q = guests.where("attending", "==", true);

    const snapshot = await q.count().get();

    total = snapshot.data().count;

    console.log(total);
    if (userInfoBefore.restrictions !== userInfoAfter.restrictions) {
      change = false;
    }

    const userRestrictions = new Map<string, string>();
    if (!change) {
      const snapshot = await db
        .collection("attendees")
        .where("restrictions", "!=", "")
        .get();
      snapshot.forEach((doc:any) => {
        const data = doc.data();
        if (typeof data.name === "string" &&
          typeof data.restrictions === "string") {
          userRestrictions.set(data.name, data.restrictions);
        }
      });
    }
    const name: string = userInfoAfter.name;


    await sendEmail(name, total, userInfoAfter.attending,
      userInfoAfter.restrictions, userRestrictions, change);
  });

