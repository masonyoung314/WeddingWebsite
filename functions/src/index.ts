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
 * @param {boolean} attending - Whether the attendee is attending.
 */
async function sendEmail(name: string, total: number, attending: boolean) {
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

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: [process.env.EMAIL_RECEIVER_ONE!, process.env.EMAIL_RECEIVER_TWO!],
      subject: "NEW WEDDING RSVP",
      text: `${name} has now ${attending ? "confirmed" : "declined"} 
      their spot at the wedding.
       There are now ${total} confirmed guests.`,
    });
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

exports.notifyOnUpdate = onDocumentUpdated("attendees/{attendeeId}",
  async (event: any) => {
  // const userId: string = event.params.userId;

    const userInfoBefore = event.data?.before.data();
    const userInfoAfter = event.data?.after.data();

    if (!userInfoBefore || !userInfoAfter) return;

    if (userInfoBefore.attending == userInfoAfter.attending) return;

    const name: string = userInfoAfter.name;

    let total = 0;

    const guests = db.collection("attendees");

    const q = guests.where("attending", "==", true);

    const snapshot = await q.count().get();

    total = snapshot.data().count;

    console.log(total);

    await sendEmail(name, total, userInfoAfter.attending);
  });
