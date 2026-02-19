import { SignIn } from '@clerk/nextjs'
import AuthLayout from '@/components/auth/AuthLayout'

export default function Page() {
  return (
    <AuthLayout 
      title="Welcome Back" 
      subtitle="Sign in to access your dashboard and manage patient care efficiently."
    >
      <SignIn 
        appearance={{
          elements: {
            rootBox: "w-full",
            card: "bg-transparent shadow-none w-full",
            headerTitle: "hidden", // We have our own title
            headerSubtitle: "hidden", 
            formButtonPrimary: "bg-teal-600 hover:bg-teal-700 text-white",
            footerActionLink: "text-teal-600 hover:text-teal-700"
          }
        }}
      />
    </AuthLayout>
  )
}
