import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, educationTable } from "@workspace/db";
import {
  ListEducationResponse,
  CreateEducationBody,
  UpdateEducationParams,
  UpdateEducationBody,
  UpdateEducationResponse,
  DeleteEducationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/education", async (req, res): Promise<void> => {
  const education = await db
    .select()
    .from(educationTable)
    .orderBy(asc(educationTable.sortOrder));
  res.json(ListEducationResponse.parse(education));
});

router.post("/education", async (req, res): Promise<void> => {
  const parsed = CreateEducationBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid education body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db.insert(educationTable).values({
    ...parsed.data,
    sortOrder: parsed.data.sortOrder ?? 0,
  }).returning();

  res.status(201).json(UpdateEducationResponse.parse(entry));
});

router.patch("/education/:id", async (req, res): Promise<void> => {
  const params = UpdateEducationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEducationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db
    .update(educationTable)
    .set(parsed.data)
    .where(eq(educationTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Education not found" });
    return;
  }

  res.json(UpdateEducationResponse.parse(entry));
});

router.delete("/education/:id", async (req, res): Promise<void> => {
  const params = DeleteEducationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .delete(educationTable)
    .where(eq(educationTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Education not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
