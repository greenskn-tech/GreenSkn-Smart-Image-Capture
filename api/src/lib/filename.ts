export function getFormattedDateString(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function generateStandardFilename(
  fruitType: string,
  trialCode: string,
  formulationCode: string,
  sequenceNo: number,
  dateObj: Date = new Date()
): string {
  const sanitizedFruit = fruitType.replace(/[^a-zA-Z0-9]/g, "");
  const sanitizedTrial = trialCode.replace(/[^a-zA-Z0-9]/g, "");
  const sanitizedForm = formulationCode.replace(/[^a-zA-Z0-9]/g, "");
  const dateStr = getFormattedDateString(dateObj);
  const seqPadded = String(sequenceNo).padStart(3, "0");
  return `${sanitizedFruit}_${sanitizedTrial}_${sanitizedForm}_${dateStr}_${seqPadded}.jpg`;
}

export async function resolveEntityUuid(
  supabase: ReturnType<typeof import("./supabase.js").getSupabaseAdmin>,
  table: "projects" | "trials" | "formulations",
  id: string
): Promise<string | null> {
  if (/^[0-9a-f-]{36}$/i.test(id)) return id;

  const { data } = await supabase.from(table).select("id").eq("legacy_id", id).maybeSingle();
  return data?.id ?? null;
}
