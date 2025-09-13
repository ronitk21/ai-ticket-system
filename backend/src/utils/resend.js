import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendSignupMail = async (email, subject, text) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "Ronit no-reply@mail.buildwithronit.xyz",
      to: email,
      subject,
      html: text,
    });

    if (error) {
      throw new Error(error.message || "Unknown Resend error");
    }

    return { data };
  } catch (error) {
    console.error("Mail Error", error.message);
    throw error;
  }
};
