import React, { useEffect, useState } from "react";
import type { TabId, ProjectorConfig, TimerState } from "./types";

import {
    LuLayoutGrid,
    LuFileText,
    LuTimer,
    LuTrophy,
    LuSlidersHorizontal,
    LuMonitor,
    LuSun,
    LuMoon,
    LuPanelLeftOpen,
    LuPanelLeftClose,
    LuCamera,
    LuLoader,
} from "react-icons/lu";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "./ui/popover";

interface KursiGeneratorHeaderProps {
    matkul: string;
    kelas: string;
    assignedCount: number;
    activeSeatCount: number;
    activeTab: TabId;
    setActiveTab: (tab: TabId) => void;
    projectorConfig: ProjectorConfig;
    setProjectorConfig: React.Dispatch<React.SetStateAction<ProjectorConfig>>;
    theme: "light" | "dark";
    toggleTheme: () => void;
    showSidebar: boolean;
    setShowSidebar: (val: boolean) => void;
    countdownMode: "simple" | "advanced";
    setCountdownMode: (mode: "simple" | "advanced") => void;
    timer?: TimerState;
    activeBlockLabel?: string;
    onSaveImage?: () => void;
    isSavingImage?: boolean;
    hasSavedPhoto?: boolean;
}

const TAB_CONFIG: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "seats", label: "Kursi", icon: <LuLayoutGrid /> },
    { id: "notes", label: "Catatan", icon: <LuFileText /> },
    { id: "countdown", label: "Hitung Mundur", icon: <LuTimer /> },
    { id: "leaderboard", label: "Leaderboard", icon: <LuTrophy /> },
    { id: "others", label: "Lainnya", icon: <LuSlidersHorizontal /> },
];

export default function KursiGeneratorHeader({
    matkul,
    kelas,
    assignedCount,
    activeSeatCount,
    activeTab,
    setActiveTab,
    projectorConfig,
    setProjectorConfig,
    theme,
    toggleTheme,
    showSidebar,
    setShowSidebar,
    countdownMode,
    setCountdownMode,
    timer,
    activeBlockLabel,
    onSaveImage,
    isSavingImage,
    hasSavedPhoto = false,
}: KursiGeneratorHeaderProps) {
    const [showSavePrompt, setShowSavePrompt] = useState(false);

    useEffect(() => {
        if (hasSavedPhoto || isSavingImage) {
            setShowSavePrompt(false);
        }
    }, [hasSavedPhoto, isSavingImage]);

    useEffect(() => {
        if (!showSavePrompt) return;
        const timer = window.setTimeout(() => setShowSavePrompt(false), 4500);
        return () => window.clearTimeout(timer);
    }, [showSavePrompt]);

    const savePromptMessage = !matkul || !kelas
        ? "Pilih mata kuliah, kelas, lalu simpan foto kursi dulu."
        : assignedCount === 0
        ? "Generate kursi dan simpan foto dulu sebelum tampilkan proyektor."
        : "Simpan foto kursi dulu sebelum menampilkan proyektor.";


    return (
        <header className="w-full flex flex-col gap-3 mb-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 flex-wrap">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => setShowSidebar(!showSidebar)}
                        aria-label={showSidebar ? "Tutup sidebar konfigurasi" : "Buka sidebar konfigurasi"}
                        title={showSidebar ? "Tutup sidebar konfigurasi" : "Buka sidebar konfigurasi"}
                    >
                        {showSidebar ? <LuPanelLeftClose className="size-4" /> : <LuPanelLeftOpen className="size-4" />}
                    </Button>
                    <Badge variant="secondary" className="font-normal text-xs">
                        {assignedCount}/{activeSeatCount} kursi terisi
                    </Badge>
                </div>
                <div className="flex items-center gap-4">


                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={toggleTheme}
                        aria-label={theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
                        title={theme === "dark" ? "Tema Terang" : "Tema Gelap"}
                    >
                        {theme === "dark" ? <LuSun className="size-4" /> : <LuMoon className="size-4" />}
                    </Button>
                </div>
            </div>

            <div className="flex items-center justify-between gap-4 flex-wrap">
                {}
                <div className="flex items-center gap-3">
                    <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as TabId)}>
                        <TabsList>
                            {TAB_CONFIG.map(({ id, label, icon }) => (
                                <TabsTrigger key={id} value={id}>
                                    {icon}
                                    <span>{label}</span>
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>

                    {}
                    {activeTab === "countdown" && (
                        <Tabs
                            value={countdownMode}
                            onValueChange={(val) => setCountdownMode(val as "simple" | "advanced")}
                        >
                            <TabsList>
                                <TabsTrigger value="simple">Basic</TabsTrigger>
                                <TabsTrigger value="advanced">Advanced</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    )}
                </div>

                {}
                <div className="flex items-center gap-4 flex-wrap ml-auto">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground bg-muted/40 px-2.5 py-1 rounded-md border border-border/60">
                        <span className="font-medium text-foreground/80">Proyektor:</span>
                        {(["showSeats", "showNotes", "showCountdown"] as const).map((key) => (
                            <div key={key} className="flex items-center gap-1.5">
                                <Checkbox
                                    id={`proj-${key}`}
                                    checked={projectorConfig[key]}
                                    onCheckedChange={(checked) =>
                                        setProjectorConfig((p) => ({ ...p, [key]: !!checked }))
                                    }
                                />
                                <Label htmlFor={`proj-${key}`} className="text-xs font-normal cursor-pointer select-none">
                                    {key === "showSeats" ? "Kursi" : key === "showNotes" ? "Catatan" : "Waktu"}
                                </Label>
                            </div>
                        ))}
                    </div>
                    {onSaveImage && (
                        <>
                            {showSavePrompt && (
                                <div
                                    aria-hidden="true"
                                    onClick={() => setShowSavePrompt(false)}
                                    className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px]"
                                />
                            )}
                            <Popover
                                open={showSavePrompt}
                                onOpenChange={(open, details) => {
                                    if (details.reason === "trigger-press") return;
                                    setShowSavePrompt(open);
                                }}
                            >
                                <PopoverTrigger
                                    nativeButton={false}
                                    render={<div className={`inline-flex ${showSavePrompt ? "relative z-50" : ""}`} />}
                                >
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="default"
                                        className={`gap-1.5 transition-shadow ${
                                            showSavePrompt
                                                ? "bg-background ring-2 ring-primary ring-offset-2 ring-offset-background shadow-lg"
                                                : ""
                                        }`}
                                        onClick={onSaveImage}
                                        disabled={isSavingImage || !matkul || !kelas || assignedCount === 0}
                                        aria-label="Simpan susunan kursi"
                                        title={
                                            !matkul || !kelas
                                                ? "Pilih mata kuliah dan kelas terlebih dahulu"
                                                : assignedCount === 0
                                                ? "Generate kursi terlebih dahulu sebelum menyimpan foto"
                                                : `Simpan susunan kursi (${matkul} - ${kelas})`
                                        }
                                    >
                                        {isSavingImage ? (
                                            <>
                                                <LuLoader className="size-4 animate-spin" />
                                                <span>Menyimpan...</span>
                                            </>
                                        ) : (
                                            <>
                                                <LuCamera className="size-4" />
                                                <span>Simpan Kursi</span>
                                            </>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent side="bottom" align="center" sideOffset={12} className="w-72 p-3.5 shadow-xl border border-border">
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 size-3 rotate-45 border-t border-l border-border bg-popover"
                                    />
                                    <PopoverDescription className="text-sm font-medium text-popover-foreground text-center leading-relaxed">
                                        {savePromptMessage}
                                    </PopoverDescription>
                                </PopoverContent>
                            </Popover>
                        </>
                    )}
                    <Button
                        variant="default"
                        size="default"
                        className="gap-1.5"
                        title={
                            hasSavedPhoto
                                ? "Buka jendela proyektor"
                                : "Simpan foto kursi terlebih dahulu sebelum menampilkan proyektor"
                        }
                        onClick={() => {
                            if (!hasSavedPhoto) {
                                setShowSavePrompt(true);
                                return;
                            }
                            window.open(
                                "/projector",
                                "ProjectorWindow",
                                "width=1280,height=720,menubar=no,toolbar=no,location=no,status=no,resizable=yes"
                            );
                        }}
                    >
                        <LuMonitor className="size-4" />
                        <span>Tampilkan Window Proyektor</span>
                    </Button>
                </div>
            </div>
        </header>
    );
}
