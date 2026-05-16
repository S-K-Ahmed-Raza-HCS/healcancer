import { SignUp } from '@clerk/nextjs'

export default function AdminSignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Admin Portal</h1>
          <p className="mt-2 text-sm text-gray-600">Secure access for staff and administrators</p>
        </div>
        <SignUp 
          appearance={{
            elements: {
              rootBox: "w-full mx-auto",
              card: "w-full shadow-lg rounded-xl border border-gray-100",
            }
          }}
        />
      </div>
    </div>
  )
}
