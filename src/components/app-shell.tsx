"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import TemperaturePanel from "@/components/temperature/temperature-panel";
import MetricDisabled from "@/components/metric-disabled";
import { Thermometer, Droplets, Waves, Fish, LayoutDashboard } from "lucide-react";

type TabKey = "temperature" | "ph" | "salinity";

export default function AppShell() {
  const [tab, setTab] = useState<TabKey>("temperature");

  const aquariumId = useMemo(
    () => process.env.NEXT_PUBLIC_AQUARIUM_ID ?? "default",
    []
  );

  const content = (
    <>
      {tab === "temperature" && <TemperaturePanel aquariumId={aquariumId} />}
      {tab === "ph" && (
        <MetricDisabled
          title="pH"
          description="Ainda não temos dados de pH disponíveis."
          icon={<Droplets className="h-6 w-6" />}
        />
      )}
      {tab === "salinity" && (
        <MetricDisabled
          title="Salinidade"
          description="Ainda não temos dados de salinidade disponíveis."
          icon={<Waves className="h-6 w-6" />}
        />
      )}
    </>
  );

  return (
    <div className="min-h-dvh bg-background">
      {/* ======= DESKTOP (md+) ======= */}
      <div className="hidden md:flex min-h-dvh">
        {/* Sidebar */}
        <aside className="w-72 border-r bg-background">
          <div className="p-5">
            <div className="flex items-center gap-2">
              <Fish className="h-6 w-6" />
              <div className="text-lg font-semibold tracking-tight">Aquarium Monitor</div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Badge variant="secondary" className="rounded-full">
                <LayoutDashboard className="h-3.5 w-3.5 mr-1" />
                Sistema
              </Badge>
              <span className="text-sm text-muted-foreground">
                ID: <span className="text-foreground">{aquariumId}</span>
              </span>
            </div>
          </div>

          <Separator />

          <nav className="p-3 space-y-2">
            <Button
              variant={tab === "temperature" ? "default" : "ghost"}
              className="w-full justify-start gap-2 rounded-xl cursor-pointer"
              onClick={() => setTab("temperature")}
            >
              <Thermometer className="h-5 w-5" />
              Temperatura
            </Button>

            <Button
              variant={tab === "ph" ? "default" : "ghost"}
              className="w-full justify-start gap-2 rounded-xl cursor-pointer"
              onClick={() => setTab("ph")}
            >
              <Droplets className="h-5 w-5" />
              pH
              <Badge variant="secondary" className="ml-auto rounded-full">indisponível</Badge>
            </Button>

            <Button
              variant={tab === "salinity" ? "default" : "ghost"}
              className="w-full justify-start gap-2 rounded-xl cursor-pointer"
              onClick={() => setTab("salinity")}
            >
              <Waves className="h-5 w-5" />
              Salinidade
              <Badge variant="secondary" className="ml-auto rounded-full">indisponível</Badge>
            </Button>
          </nav>
        </aside>

        {/* Main */}
        <div className="flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="px-6 py-4">
              <div className="text-sm text-muted-foreground">Aquário</div>
              <div className="text-2xl font-semibold tracking-tight">
                {tab === "temperature" ? "Temperatura" : tab === "ph" ? "pH" : "Salinidade"}
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="px-6 py-6">
            <div className="mx-auto w-full max-w-5xl">
              {content}
            </div>
          </main>
        </div>
      </div>

      {/* ======= MOBILE (até md) ======= */}
      <div className="md:hidden mx-auto flex min-h-dvh w-full max-w-md flex-col">
        {/* Header mobile */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="px-4 py-4">
            <div className="text-sm text-muted-foreground">Aquarium Monitor</div>
            <div className="text-xl font-semibold tracking-tight">
              Aquário: <span className="text-primary">{aquariumId}</span>
            </div>
          </div>
          <Separator />
        </header>

        {/* Content mobile */}
        <main className="flex-1 px-4 py-4 pb-24">{content}</main>

        {/* Bottom tabs mobile */}
        <nav className="fixed bottom-0 left-0 right-0 z-20 mx-auto w-full max-w-md border-t bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <div className="grid grid-cols-3 gap-1 p-2">
            <Button
              variant={tab === "temperature" ? "default" : "ghost"}
              className="h-14 flex-col gap-1 cursor-pointer"
              onClick={() => setTab("temperature")}
            >
              <Thermometer className="h-5 w-5" />
              <span className="text-xs">Temp</span>
            </Button>

            <Button
              variant={tab === "ph" ? "default" : "ghost"}
              className="h-14 flex-col gap-1 cursor-pointer"
              onClick={() => setTab("ph")}
            >
              <Droplets className="h-5 w-5" />
              <span className="text-xs">pH</span>
            </Button>

            <Button
              variant={tab === "salinity" ? "default" : "ghost"}
              className="h-14 flex-col gap-1 cursor-pointer"
              onClick={() => setTab("salinity")}
            >
              <Waves className="h-5 w-5" />
              <span className="text-xs">Sal</span>
            </Button>
          </div>
        </nav>
      </div>
    </div>
  );
}
