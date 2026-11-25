"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin-api";
import { QueryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { TableSkeleton } from "@/components/common/TableSkeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { RoleGate } from "@/components/rbac/RoleGate";
import { toast } from "sonner";
import type { ReferralProgramConfig } from "@/types";

const EMPTY: ReferralProgramConfig = {
  enabled: false,
  inviterRewardNaira: 0,
  inviteeRewardNaira: 0,
};

export default function ReferralProgramPage() {
  const client = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const config = useQuery({
    queryKey: QueryKeys.referralProgram(),
    queryFn: adminApi.getReferralConfig,
  });
  const activity = useQuery({
    queryKey: ["referralActivity"],
    queryFn: adminApi.listReferrals,
  });

  useEffect(() => {
    if (config.data) setForm(config.data);
  }, [config.data]);

  const save = useMutation({
    mutationFn: () => adminApi.setReferralConfig(form),
    onSuccess: (saved) => {
      setForm(saved);
      client.setQueryData(QueryKeys.referralProgram(), saved);
      toast.success("Referral program settings saved");
    },
    onError: (error: Error) => toast.error(error.message || "Could not save settings"),
  });

  if (config.isLoading || activity.isLoading) return <TableSkeleton />;
  if (config.error) return <ErrorState error={config.error as Error} />;
  if (activity.error) return <ErrorState error={activity.error as Error} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Refer and Earn"
        description="Invitees qualify after at least five successful airtime, data, or electricity payments totaling ₦20,000. Rewards are credited once to each eligible account."
      />
      <Card>
        <CardHeader><CardTitle>Program controls</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between rounded-md border p-4">
            <div>
              <Label htmlFor="referrals-enabled">Enable referral rewards</Label>
              <p className="text-sm text-muted-foreground">New rewards remain off until enabled here.</p>
            </div>
            <Switch
              id="referrals-enabled"
              checked={form.enabled}
              onCheckedChange={(enabled) => setForm({ ...form, enabled })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="inviter-reward">Inviter reward (₦)</Label>
              <Input
                id="inviter-reward"
                type="number"
                min={0}
                max={1000000}
                value={form.inviterRewardNaira}
                onChange={(e) => setForm({ ...form, inviterRewardNaira: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invitee-reward">New user reward (₦)</Label>
              <Input
                id="invitee-reward"
                type="number"
                min={0}
                max={1000000}
                value={form.inviteeRewardNaira}
                onChange={(e) => setForm({ ...form, inviteeRewardNaira: Number(e.target.value) })}
              />
            </div>
          </div>
          <RoleGate allow={["SUPER_ADMIN"]}>
            <Button disabled={save.isPending} onClick={() => save.mutate()}>
              {save.isPending ? "Saving…" : "Save referral settings"}
            </Button>
          </RoleGate>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Referral activity</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left">
              <th className="p-3">Inviter</th><th className="p-3">Code</th>
              <th className="p-3">New user</th><th className="p-3">Joined</th>
              <th className="p-3">Rewarded</th>
            </tr></thead>
            <tbody>
              {(activity.data?.referrals ?? []).map((row) => (
                <tr key={row.inviteeId ?? ""} className="border-b">
                  <td className="p-3">{row.inviterEmail ?? "—"}</td>
                  <td className="p-3 font-mono">{row.referralCode ?? "—"}</td>
                  <td className="p-3">{row.inviteeEmail ?? "—"}</td>
                  <td className="p-3">{row.joinedAt ? new Date(row.joinedAt).toLocaleDateString() : "—"}</td>
                  <td className="p-3">{row.rewardedAt ? new Date(row.rewardedAt).toLocaleDateString() : "Not yet"}</td>
                </tr>
              ))}
              {(activity.data?.referrals.length ?? 0) === 0 && (
                <tr><td className="p-6 text-center text-muted-foreground" colSpan={5}>No referrals yet.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
