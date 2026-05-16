import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthLayout from "@/components/auth/AuthLayout";
import { PatientLoginForm } from "@/components/auth/PatientLoginForm";
import { UserLoginForm } from "@/components/auth/UserLoginForm";

export default function SignInPage() {
  return (
    <AuthLayout 
      title="Welcome Back" 
      subtitle="Sign in to your account."
    >
      <Tabs defaultValue="user" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="user">User</TabsTrigger>
          <TabsTrigger value="patient">Patient</TabsTrigger>
        </TabsList>
        <TabsContent value="user">
          <UserLoginForm />
        </TabsContent>
        <TabsContent value="patient">
          <PatientLoginForm />
        </TabsContent>
      </Tabs>
    </AuthLayout>
  );
}
