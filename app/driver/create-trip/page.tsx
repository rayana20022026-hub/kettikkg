import { redirect } from "next/navigation";

// /driver/create-trip was superseded by /driver/add-trip —
// keep the old URL working with a permanent redirect.
export default function DriverCreateTripPage() {
  redirect("/driver/add-trip");
}
