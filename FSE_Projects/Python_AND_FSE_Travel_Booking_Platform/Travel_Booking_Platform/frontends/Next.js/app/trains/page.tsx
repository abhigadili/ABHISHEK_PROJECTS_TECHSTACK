import type { Metadata } from "next";
import { TrainSearch } from "@/components/trains/TrainSearch";

export const metadata: Metadata = { title: "Train tickets", description: "Search simulated train timetables, classes, quotas and fares." };
export default function Page() {
  return <TrainSearch />;
}
