"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, School } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("officer@northbridge.edu");
  const [password, setPassword] = React.useState("admission2026");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleLogin() {
    setIsSubmitting(true);
    try {
      const response = await apiRequest<{ access_token: string; refresh_token: string; token_type: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });

      window.localStorage.setItem("access_token", response.access_token);
      window.localStorage.setItem("refresh_token", response.refresh_token);
      toast({ title: "Signed in", description: "Dashboard session started for Admission Officer." });
      router.push("/dashboard");
    } catch (error) {
      toast({ title: "Sign in failed", description: error instanceof Error ? error.message : "Please check your credentials." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_520px]">
      <section className="relative hidden overflow-hidden bg-secondary p-10 text-white lg:block">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-45" />
        <div className="absolute inset-0 bg-secondary/70" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-secondary">
              <School className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-amber-200">Northbridge University</p>
              <h1 className="text-xl font-bold">Admission Command Center</h1>
            </div>
          </div>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase text-amber-200">Merit first. Auditable always.</p>
            <h2 className="mt-4 text-5xl font-bold leading-tight tracking-normal">
              Allocate technical seats with confidence and clarity.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-200">
              Review applications, enforce reservation matrices, run deterministic allocation, and publish officer-ready reports from one secure workspace.
            </p>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl">Sign in</CardTitle>
            <CardDescription>Use your admission office credentials to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              </div>
              <Button
                className="w-full"
                onClick={handleLogin}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing in..." : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" className="w-full" asChild>
                <Link href="/dashboard">Open dashboard without session</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
