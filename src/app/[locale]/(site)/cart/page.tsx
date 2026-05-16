import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CartContainer } from "@/components/cart/CartContainer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Cart | Heal Cancer",
};

export default async function CartPage() {
  const session = await auth();

  if (!session) {
    redirect("/patient/login");
  }

  return (
    <main className="min-h-screen bg-white">
       <CartContainer />
    </main>
  );
}
