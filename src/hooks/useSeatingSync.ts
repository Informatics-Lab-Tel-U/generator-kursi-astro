import { useEffect, useRef } from "react";
import type { SeatData } from "../components/types";

interface UseSeatingSyncOptions {
    labId: string | null;
    matkul: string;
    kelas: string;
    isCaslab: boolean;
    seats: SeatData[];
}

const SYNC_DEBOUNCE_MS = 2000;

export function useSeatingSync({ labId, matkul, kelas, isCaslab, seats }: UseSeatingSyncOptions) {
    const hasSyncedRoomRef = useRef<string | null>(null);

    useEffect(() => {
        if (!labId) return;

        const seatMap: Record<string, { name: string; kelas: string | null; asprak: string | null }> = {};
        for (const seat of seats) {
            if (!seat.student) continue;
            seatMap[String(seat.seatNo)] = {
                name: seat.student.name,
                kelas: seat.student.kelas || null,
                asprak: seat.student.asprak || null,
            };
        }

        const hasAssigned = Object.keys(seatMap).length > 0;
        if (!hasAssigned && hasSyncedRoomRef.current !== labId) {
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => {
            if (!hasAssigned) {
                hasSyncedRoomRef.current = null;
                fetch("/api/iwan/seating", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ roomName: labId }),
                    signal: controller.signal,
                }).catch(() => {});
                return;
            }

            hasSyncedRoomRef.current = labId;
            fetch("/api/iwan/seating", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roomName: labId,
                    matkul: matkul || null,
                    kelas: kelas || null,
                    sourceMode: isCaslab ? "caslab" : "praktikan",
                    seats: seatMap,
                }),
                signal: controller.signal,
            }).catch(() => {});
        }, SYNC_DEBOUNCE_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [labId, matkul, kelas, isCaslab, seats]);
}
