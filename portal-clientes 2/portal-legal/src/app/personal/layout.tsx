import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function PersonalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Obtenemos al usuario usando la importación correcta de servidor
  const user = await currentUser();

  // Si no hay sesión, lo mandamos al login
  if (!user) {
    redirect("/sign-in");
  }

  // Buscamos la credencial VIP
  const rol = user.unsafeMetadata?.rol as string;

  // Si no es personal, lo mandamos a su panel de cliente normal
  if (rol !== "personal") {
    redirect("/dashboard");
  }

  // Si tiene el rol, puede ver todo el panel del estudio
  return <>{children}</>;
}