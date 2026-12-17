import { StatusDot } from "@/components/applications/status-badge";
import { STATUS_META, type ApplicationStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SAMPLE: { status: ApplicationStatus; cards: [string, string, string][] }[] = [
  {
    status: "applied",
    cards: [
      ["Amazon", "SDE Intern", "₹80,000/month"],
      ["Razorpay", "Backend Intern", "Intern + PPO"],
    ],
  },
  { status: "oa", cards: [["Google", "STEP Intern", "OA in 2 days"]] },
  {
    status: "interview",
    cards: [
      ["Flipkart", "SDE 1", "₹18–24 LPA"],
      ["Atlassian", "Grad SDE", "Round 2 tomorrow"],
    ],
  },
  { status: "offer", cards: [["Microsoft", "SWE Intern", "PPO ₹52 LPA"]] },
];

/** Static, decorative mini-board for the landing page. */
export function BoardPreview() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-2 gap-2 rounded-2xl border bg-background/80 p-2 shadow-xl shadow-primary/5 backdrop-blur sm:grid-cols-4 sm:gap-3 sm:p-3"
    >
      {SAMPLE.map(({ status, cards }) => (
        <div key={status} className={cn("flex flex-col gap-2 rounded-xl border p-2", STATUS_META[status].column)}>
          <div className="flex items-center gap-1.5 px-1 text-xs font-medium">
            <StatusDot status={status} />
            <span className="truncate">{STATUS_META[status].label}</span>
          </div>
          {cards.map(([company, role, meta]) => (
            <div key={company} className="rounded-lg border bg-card p-2.5 text-left shadow-xs">
              <p className="truncate text-sm font-medium">{company}</p>
              <p className="truncate text-xs text-muted-foreground">{role}</p>
              <p className="mt-1.5 truncate text-[11px] text-muted-foreground">{meta}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
