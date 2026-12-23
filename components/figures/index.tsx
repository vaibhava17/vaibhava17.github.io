import { DiffCommitFigure } from "./diffcommit"
import { HortipriseFigure } from "./hortiprise"
import { InvestmentFigure } from "./investment"
import { JojiFigure } from "./joji"
import { NovaFigure } from "./nova"
import { SyntraFigure } from "./syntra"

/** Figures by project title (lib/data.ts). A flagship project without one simply shows its text. */
export const FIGURES: Record<string, React.ComponentType | undefined> = {
  Nova: NovaFigure,
  Joji: JojiFigure,
  Hortiprise: HortipriseFigure,
  "DiffCommit AI": DiffCommitFigure,
  Syntra: SyntraFigure,
  "AI Investment Pipeline": InvestmentFigure,
}
