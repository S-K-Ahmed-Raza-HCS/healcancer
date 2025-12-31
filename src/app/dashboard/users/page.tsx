import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function UsersPage() {
  const user = await currentUser();
  const dbUser = await prisma.user.findUnique({ where: { clerkId: user?.id } });

  if (dbUser?.role !== "superadmin") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });

  async function updateUserRole(formData: FormData) {
    "use server";
    const userId = formData.get("userId") as string;
    const newRole = formData.get("role") as string;
    
    await prisma.user.update({
        where: { id: userId },
        data: { role: newRole }
    });
    
    revalidatePath("/dashboard/users");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">User Management (Superadmin)</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-slate-200 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Current Role</th>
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
                      u.role === 'superadmin' ? 'bg-purple-100 text-purple-800' : 
                      u.role === 'admin' ? 'bg-blue-100 text-blue-800' : 
                      'bg-slate-100 text-slate-800'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {u.role !== 'superadmin' && (
                      <form action={updateUserRole} className="flex justify-end space-x-2">
                        <input type="hidden" name="userId" value={u.id} />
                        {u.role !== 'admin' && (
                            <button name="role" value="admin" className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 px-3 py-1 rounded">Make Admin</button>
                        )}
                        {u.role === 'admin' && (
                            <button name="role" value="pending" className="text-orange-600 hover:text-orange-900 hover:bg-orange-50 px-3 py-1 rounded">Revoke Admin</button>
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
