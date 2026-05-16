import { Badge } from "@/components/ui/primitives";
import { formatNgn, formatDate } from "@/lib/format";
import type { Gift, GiftStatus } from "@/types";

const statusVariant: Record<GiftStatus, "default" | "info" | "warning" | "success" | "error"> = {
  pending_payment: "default",
  funded: "info",
  unlocked: "warning",
  claimed: "success",
  refunded: "default",
  expired: "error",
};

const statusLabel: Record<GiftStatus, string> = {
  pending_payment: "Pending payment",
  funded: "Locked",
  unlocked: "Ready to claim",
  claimed: "Claimed",
  refunded: "Refunded",
  expired: "Expired",
};

export default function GiftCard({ gift }: { gift: Gift }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <span className="text-2xl font-bold">{formatNgn(gift.amountNgn)}</span>
        <Badge variant={statusVariant[gift.status]}>{statusLabel[gift.status]}</Badge>
      </div>
      {gift.message && <p className="mb-3 text-sm text-gray-400 italic">&ldquo;{gift.message}&rdquo;</p>}
      <div className="flex flex-col gap-1 text-xs text-gray-500">
        <span>Unlocks: {formatDate(gift.unlockAt)}</span>
        <span>Sent: {formatDate(gift.createdAt)}</span>
      </div>
    </div>
  );
}
