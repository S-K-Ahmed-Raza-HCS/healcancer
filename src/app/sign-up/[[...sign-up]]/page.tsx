import { SignUp } from '@clerk/nextjs'
import AuthLayout from '@/components/auth/AuthLayout'

export default function Page() {
  return (
    <AuthLayout 
      title="Join Reframe Cancer" 
      subtitle="Create an account to start your journey towards better health management."
    >
      <SignUp 
        appearance={{
           elements: {
            rootBox: "w-full",
            card: "bg-transparent shadow-none w-full",
            headerTitle: "hidden",
            headerSubtitle: "hidden",
            formButtonPrimary: "bg-teal-600 hover:bg-teal-700 text-white",
            footerActionLink: "text-teal-600 hover:text-teal-700"
          }
        }}
      />
    </AuthLayout>
  )
}
