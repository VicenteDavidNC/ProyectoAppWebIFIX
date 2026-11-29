import { redirect } from "next/navigation";

// Redirección directa al Dashboard para desarrollo y pruebas del módulo
export default function HomePage() {
  redirect("/dashboard");
}
