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

export function reservationErrorMessage(code: string | undefined): string {
  switch (code) {
    case "P7501": return financialBlockMessage("in_progress")!;
    case "P7502": return financialBlockMessage("unknown_cost")!;
    case "P7503": return "Generarea este blocată: limita financiară sau zilnică este atinsă.";
    case "P7504": return financialBlockMessage("disabled")!;
    default: return "Bugetul nu poate fi rezervat; generarea a fost blocată.";
  }
}
