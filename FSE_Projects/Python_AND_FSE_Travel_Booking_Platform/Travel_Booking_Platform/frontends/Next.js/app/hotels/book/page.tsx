import type { Metadata } from "next";
import { HotelBook } from "@/components/hotels/HotelBook";

export const metadata: Metadata = { title: "Guest details" };
export default function Page() {
  return <HotelBook />;
}
