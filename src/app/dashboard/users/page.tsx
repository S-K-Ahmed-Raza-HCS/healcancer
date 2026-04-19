import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default async function UsersPage() {
  const user = await currentUser();
  const dbUser = await prisma.user.findUnique({ where: { clerkId: user?.id } });

  if (dbUser?.role !== "SUPERADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });

  async function updateUserRole(formData: FormData) {
    "use server";
    const userId = formData.get("userId") as string;
    const newRole = formData.get("role") as string;
    await prisma.user.update({
        where: { id: userId },
        data: { role: newRole as any }
    });
    
    revalidatePath("/dashboard/users");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">User & Staff Management</h1>
      </div>

      {/* Staff Creation Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Staff (Doctor/Nurse/Lab)</h2>
        <form className="grid grid-cols-1 md:grid-cols-3 gap-4" action={async (formData) => {
            "use server";
            const firstName = formData.get("firstName") as string;
            const lastName = formData.get("lastName") as string;
            const email = formData.get("email") as string;
            const password = formData.get("password") as string;
            const role = formData.get("role") as any;
            const qualification = formData.get("qualification") as string;
            const experience = parseInt(formData.get("experience") as string) || 0;

            const argon2 = await import("argon2");
            const hashedPassword = await argon2.hash(password);

            await prisma.user.create({
                data: {
                    firstName,
                    lastName,
                    email,
                    password: hashedPassword,
                    role,
                    qualification,
                    experience,
                    mustChangePassword: true
                }
            });
            revalidatePath("/dashboard/users");
        }}>
          <input name="firstName" placeholder="First Name" className="p-2 border rounded" required />
          <input name="lastName" placeholder="Last Name" className="p-2 border rounded" required />
          <input name="email" type="email" placeholder="Email" className="p-2 border rounded" required />
          <PasswordInput name="password" placeholder="Temp Password" className="p-2 border rounded w-full" required />
          <select name="role" className="p-2 border rounded" required>
            <option value="DOCTOR">Doctor</option>
            <option value="NURSE">Nurse</option>
            <option value="LAB_OWNER">Lab Owner</option>
          </select>
          <input name="qualification" placeholder="Qualification (MD, BSC...)" className="p-2 border rounded" />
          <input name="experience" type="number" placeholder="Experience (Years)" className="p-2 border rounded" />
          <button type="submit" className="bg-blue-600 text-white rounded font-bold hover:bg-blue-700">Add Staff Member</button>
        </form>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-slate-200 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                        <div>
                            <div className="text-sm font-medium text-slate-900">{u.firstName} {u.lastName}</div>
                            <div className="text-sm text-slate-500">{u.email}</div>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      u.role === 'SUPERADMIN' ? 'bg-purple-100 text-purple-800' : 
                      u.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 
                      u.role === 'DOCTOR' ? 'bg-green-100 text-green-800' :
                      u.role === 'NURSE' ? 'bg-teal-100 text-teal-800' :
                      u.role === 'LAB_OWNER' ? 'bg-orange-100 text-orange-800' :
                      'bg-slate-100 text-slate-800'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {u.role !== 'SUPERADMIN' && (
                      <form action={updateUserRole} className="flex justify-end space-x-2">
                        <input type="hidden" name="userId" value={u.id} />
                        {u.role !== 'ADMIN' && (
                            <button name="role" value="ADMIN" className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 px-3 py-1 rounded">Make Admin</button>
                        )}
                        {u.role === 'ADMIN' && (
                            <button name="role" value="PENDING" className="text-orange-600 hover:text-orange-900 hover:bg-orange-50 px-3 py-1 rounded">Revoke Admin</button>
                        )}
                      </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
