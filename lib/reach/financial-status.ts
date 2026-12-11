export function financialBlockMessage(status: unknown): string | null {
  switch (status) {
    case "ready": return null;
    case "in_progress": return "Generarea este blocată: există o rezervare în curs sau întreruptă, care necesită verificare.";
    case "unknown_cost": return "Generarea este blocată: o rezervare are cost necunoscut și necesită verificare.";
    case "budget_exhausted": return "Generarea este blocată: plafonul financiar este atins.";
    case "daily_limit": return "Generarea este blocată: limita zilnică este atinsă.";
    case "disabled": return "Generarea este blocată: controlul financiar este dezactivat.";
    default: return "Generarea este blocată: starea controlului financiar nu poate fi verificată.";
  }
}

export function creativeErrorDisposition(status: unknown): "show_creative" | "show_both" | "show_block" {
  if (status === "ready") return "show_creative";
  if (status === "daily_limit" || status === "budget_exhausted") return "show_both";
  return "show_block";
}

export function reconciledCreativeResponse(status: unknown, message: string): { error: string; nextAttemptBlock?: string } | null {
  const disposition = creativeErrorDisposition(status);
  if (disposition === "show_block") return null;
  if (disposition === "show_both") return { error: message, nextAttemptBlock: financialBlockMessage(status)! };
  return { error: message };
}

export function reservationErrorMessage(code: string | undefined): string {
  switch (code) {
    case "P7501": return financialBlockMessage("in_progress")!;
    case "P7502": return financialBlockMessage("unknown_cost")!;
    case "P7503": return "Generarea este blocată: limita financiară sau zilnică este atinsă.";
    case "P7504": return financialBlockMessage("disabled")!;
    default: return "Bugetul nu poate fi rezervat; generarea a fost blocată.";
  }
}
