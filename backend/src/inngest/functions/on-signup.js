import { NonRetriableError } from "inngest";
import { prisma } from "../../utils/prisma.js";
import { sendMail } from "../../utils/resend.js";
import { inngest } from "../client.js";


export const onSignup = inngest.createFunction(
  { id: "on-user-signup", retries: 2 },
  { event: "user/signup" },
  async ({ event, step }) => {
    try {
      const { email } = event.data;

      const user = await step.run("get-user-mail", async () => {
        const userData = await prisma.user.findFirst({
          where: { email },
        });

        if (!userData) {
          throw new NonRetriableError("User doesn't exists in database");
        }

        return userData;
      });

      await step.run("send-welcome-mail", async () => {
        const subject = "Welcome to the app";
        const message = `Hi,
        \n\n

        Thanks for signing up with us.
        `;

        await sendMail(user.email, subject, message);
      });

      return { success: "true" };
    } catch (error) {
      console.error("Error Running Step", error.message);
      return {
        success: false,
      };
    }
  }
);