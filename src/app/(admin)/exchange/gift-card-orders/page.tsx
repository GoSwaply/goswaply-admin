"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminApi } from "@/lib/api/admin-api";
import { QueryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableSkeleton } from "@/components/common/TableSkeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { RoleGate } from "@/components/rbac/RoleGate";
import { toast } from "sonner";

export default function GiftCardOrdersPage() {
  const client = useQueryClient();
  const [deliveryNotes, setDeliveryNotes] = useState<Record<string, string>>({});
  const orders = useQuery({
    queryKey: QueryKeys.giftCardBuyOrders(),
    queryFn: adminApi.giftCardBuyOrders,
  });
  const withdrawals = useQuery({
    queryKey: QueryKeys.giftCardWithdrawals(),
    queryFn: adminApi.giftCardWithdrawals,
  });
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: QueryKeys.giftCardBuyOrders() }),
    client.invalidateQueries({ queryKey: QueryKeys.giftCardWithdrawals() }),
  ]);
  const fulfill = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => adminApi.fulfillGiftCardBuy(id, note),
    onSuccess: () => { toast.success("Gift card delivered"); void refresh(); },
    onError: (error: Error) => toast.error(error.message),
  });
  const rejectBuy = useMutation({
    mutationFn: (id: string) => adminApi.rejectGiftCardBuy(id, "Unable to fulfill this gift card"),
    onSuccess: () => { toast.success("Purchase rejected and wallet refunded"); void refresh(); },
    onError: (error: Error) => toast.error(error.message),
  });
  const paid = useMutation({
    mutationFn: (id: string) => adminApi.markGiftCardWithdrawalPaid(id),
    onSuccess: () => { toast.success("Withdrawal marked paid"); void refresh(); },
    onError: (error: Error) => toast.error(error.message),
  });
  const rejectWithdrawal = useMutation({
    mutationFn: (id: string) => adminApi.rejectGiftCardWithdrawal(id, "Payout could not be completed"),
    onSuccess: () => { toast.success("Withdrawal rejected and wallet refunded"); void refresh(); },
    onError: (error: Error) => toast.error(error.message),
  });

  if (orders.isLoading || withdrawals.isLoading) return <TableSkeleton />;
  if (orders.error) return <ErrorState error={orders.error as Error} />;
  if (withdrawals.error) return <ErrorState error={withdrawals.error as Error} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Gift-card orders & payouts" description="Manually fulfill card purchase orders and pay gift-card sale proceeds to the customer's submitted bank account." />
      <Card>
        <CardHeader><CardTitle>Gift-card purchase orders</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {(orders.data ?? []).map((order) => (
            <div key={order.id} className="space-y-3 rounded-lg border p-4">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-semibold">{order.brand} · {order.cardAmount} {order.currency}</span>
                <span>Paid from wallet: ₦{Number(order.totalNaira).toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">{order.user?.email} · {order.reference} · {order.status}</p>
              <div className="flex flex-wrap gap-2">
                <Input
                  aria-label="Gift card delivery code or note"
                  placeholder="Gift card code / delivery details"
                  value={deliveryNotes[order.id] ?? ""}
                  onChange={(event) => setDeliveryNotes({ ...deliveryNotes, [order.id]: event.target.value })}
                />
                <RoleGate allow={["SUPER_ADMIN"]}>
                  <Button
                    disabled={fulfill.isPending || !deliveryNotes[order.id]?.trim()}
                    onClick={() => fulfill.mutate({ id: order.id, note: deliveryNotes[order.id].trim() })}
                  >Mark delivered</Button>
                  <Button variant="destructive" disabled={rejectBuy.isPending} onClick={() => rejectBuy.mutate(order.id)}>Reject & refund</Button>
                </RoleGate>
              </div>
            </div>
          ))}
          {(orders.data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No pending purchase orders.</p>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Gift-card sale withdrawals</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {(withdrawals.data ?? []).map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
              <div className="space-y-1 text-sm">
                <p className="font-semibold">₦{Number(item.amount).toLocaleString()} · {item.user?.email}</p>
                <p>{item.account.accountName} · {item.account.accountNumber} · {item.account.bankName}</p>
                <p className="text-xs text-muted-foreground">{item.reference}</p>
              </div>
              <RoleGate allow={["SUPER_ADMIN"]}>
                <div className="flex gap-2">
                  <Button disabled={paid.isPending} onClick={() => paid.mutate(item.id)}>Mark paid</Button>
                  <Button variant="destructive" disabled={rejectWithdrawal.isPending} onClick={() => rejectWithdrawal.mutate(item.id)}>Reject & refund</Button>
                </div>
              </RoleGate>
            </div>
          ))}
          {(withdrawals.data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No pending withdrawals.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
