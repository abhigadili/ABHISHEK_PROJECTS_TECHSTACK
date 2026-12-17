import type { Metadata } from "next";
import { TrainBook } from "@/components/trains/TrainBook";

export const metadata: Metadata = { title: "Select seats" };
export default function Page() {
  return <TrainBook />;
}
