import { createFileRoute } from "@tanstack/react-router";
import { RadioApp } from "@/radio/RadioApp";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <RadioApp />;
}
