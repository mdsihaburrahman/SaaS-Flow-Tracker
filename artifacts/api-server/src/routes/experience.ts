import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, experienceTable } from "@workspace/db";
import {
  ListExperienceResponse,
  CreateExperienceBody,
  UpdateExperienceParams,
  UpdateExperienceBody,
  UpdateExperienceResponse,
  DeleteExperienceParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/experience", async (req, res): Promise<void> => {
  const experience = await db
    .select()
    .from(experienceTable)
    .orderBy(asc(experienceTable.sortOrder));
  res.json(ListExperienceResponse.parse(experience));
});

router.post("/experience", async (req, res): Promise<void> => {
  const parsed = CreateExperienceBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid experience body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db.insert(experienceTable).values({
    ...parsed.data,
    isCurrent: parsed.data.isCurrent ?? false,
    sortOrder: parsed.data.sortOrder ?? 0,
  }).returning();

  res.status(201).json(UpdateExperienceResponse.parse(entry));
});

router.patch("/experience/:id", async (req, res): Promise<void> => {
  const params = UpdateExperienceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateExperienceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db
    .update(experienceTable)
    .set(parsed.data)
    .where(eq(experienceTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Experience not found" });
    return;
  }

  res.json(UpdateExperienceResponse.parse(entry));
});

router.delete("/experience/:id", async (req, res): Promise<void> => {
  const params = DeleteExperienceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .delete(experienceTable)
    .where(eq(experienceTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Experience not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
