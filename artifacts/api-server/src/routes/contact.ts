import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import {
  SendContactMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = SendContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid contact message body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [message] = await db.insert(contactMessagesTable).values(parsed.data).returning();

  res.status(201).json(message);
});

export default router;
