/**
 * The Runs table's columns (DataTable). Kept apart from the screen so a test can check
 * them without the router.
 *
 * - Run is a plain text column: a `title` column draws a logo slot in front of each name, and
 *   runs have no logo, so it showed as an empty square beside each row's checkbox.
 * - Every column but Run has a width in pixels, wide enough for its header: a header cell spends
 *   about 50px on padding, the gap and the (hidden until hover) sort arrow before its label. In
 *   percentages the narrow columns fell under that at 1280px and their headers read "G…", "C…".
 *   Run takes whatever is left, so it is the column that grows with the window.
 * - Agent and Updated hold numbers (minutes, and a timestamp formatted against `now`), so they sort
 *   by time. As text, "3h 34m" sorted between "1m" and "3m", and "3d 0h ago" before "5m ago".
 */
import type { DataColumn } from "../components/ui/data-table.tsx";
import { minutes, money, relative } from "../lib/format.ts";

export const runsColumns = (now: number): DataColumn[] => [
  { key: "title", label: "Run", type: "text" },
  { key: "template", label: "Template", type: "tag", width: "120px" },
  { key: "state", label: "State", type: "tag", width: "156px" },
  { key: "risk", label: "Risk", type: "tag", width: "96px" },
  { key: "gates", label: "Gates", type: "text", width: "92px" },
  { key: "cost", label: "Cost", type: "number", format: (n) => money(n), width: "84px" },
  { key: "agent", label: "Agent", type: "number", format: minutes, width: "92px" },
  {
    key: "updated",
    label: "Updated",
    type: "number",
    format: (at) => relative(at, now),
    width: "112px",
  },
];
