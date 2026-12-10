export const topicCategories = ["educațional", "inspirațional", "reflexiv", "storytelling", "promoțional", "știri", "antreprenorial"] as const;
export const topicFormats = ["postare statică", "carousel", "video", "articol"] as const;
export function validateTopic(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Idee invalidă.");
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some(k => !["title", "brief", "state", "topicCategory", "format"].includes(k)) || typeof body.title !== "string" || body.title.trim().length < 2 || body.title.length > 200 || typeof body.brief !== "string" || body.brief.trim().length < 2 || body.brief.length > 3000 || (body.state !== "saved" && body.state !== "rejected") || typeof body.topicCategory !== "string" || !topicCategories.includes(body.topicCategory as typeof topicCategories[number]) || typeof body.format !== "string" || !topicFormats.includes(body.format as typeof topicFormats[number])) throw new Error("Idee invalidă.");
  return { title:body.title.trim(), brief:body.brief.trim(), state:body.state, topicCategory:body.topicCategory, format:body.format };
}
