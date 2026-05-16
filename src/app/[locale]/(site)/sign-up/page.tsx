import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthLayout from "@/components/auth/AuthLayout";
import { PatientRegisterForm } from "@/components/auth/PatientRegisterForm";
import { UserRegisterForm } from "@/components/auth/UserRegisterForm";

export default function SignUpPage() {
  return (
    <AuthLayout 
      title="Create Account" 
      subtitle="Register for a new account."
    >
      <Tabs defaultValue="user" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="user">User</TabsTrigger>
          <TabsTrigger value="patient">Patient</TabsTrigger>
        </TabsList>
        <TabsContent value="user">
          <UserRegisterForm />
        </TabsContent>
        <TabsContent value="patient">
          <PatientRegisterForm />
        </TabsContent>
      </Tabs>
    </AuthLayout>
  );
}
