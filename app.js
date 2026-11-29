import twilio from "twilio";

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

console.log("Twilio Account:", process.env.TWILIO_ACCOUNT_SID);
console.log("Twilio From:", process.env.TWILIO_PHONE_NUMBER);
console.log("Twilio To:", process.env.MY_PHONE_NUMBER);

export async function sendTextMessage(message = "sms_internal_alerts") {

    const response = await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: process.env.MY_PHONE_NUMBER
    });

    console.log("SMS submitted:", response.sid);

    return response.sid;
}
