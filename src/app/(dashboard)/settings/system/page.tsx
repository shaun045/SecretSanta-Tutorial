import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { activityDetail, activityLabel } from "@/lib/activity-format";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { activityLog, jobs } from "@/lib/db/schema";
import { getSystemStatus } from "@/lib/system-status";

export default async function SystemPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  if (session.user.role !== "admin") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Not available</CardTitle>
          <CardDescription>This page is only for the account that set up Secret Santa.</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  const db = getDb();
  const [status, activity, jobRows] = await Promise.all([
    getSystemStatus(),
    db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(100),
    db.select().from(jobs).orderBy(desc(jobs.createdAt)).limit(50),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">System</h1>
        <p className="text-muted-foreground">What&apos;s configured, what happened, and what ran in the background.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Configuration</CardTitle>
          <CardDescription>Names of settings only — values are never shown here.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {status.integrations.map((check) => (
            <div key={check.name} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
              <span>{check.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{check.hint}</span>
                <Badge variant={check.ready ? "secondary" : "outline"}>{check.ready ? "Ready" : "Not configured"}</Badge>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2">
            <span>Database connection</span>
            <Badge variant={status.database ? "secondary" : "outline"}>{status.database ? "Connected" : "Not connected"}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Background jobs</CardTitle>
          <CardDescription>Draws are recorded here before they are sent to Inngest.</CardDescription>
        </CardHeader>
        <CardContent>
          {jobRows.length === 0 ? <p className="text-sm text-muted-foreground">No jobs have run yet.</p> : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Job</TableHead><TableHead>Status</TableHead><TableHead>Time</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {jobRows.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>{job.kind}</TableCell>
                    <TableCell>{job.status}{job.error ? ` — ${job.error}` : ""}</TableCell>
                    <TableCell>{new Date(job.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Activity</CardTitle>
          <CardDescription>Recent changes in plain language.</CardDescription>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? <p className="text-sm text-muted-foreground">Nothing has happened yet.</p> : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Action</TableHead><TableHead>Detail</TableHead><TableHead>Time</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {activity.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{activityLabel(row.action)}</TableCell>
                    <TableCell>{activityDetail(row.detail)}</TableCell>
                    <TableCell>{new Date(row.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
