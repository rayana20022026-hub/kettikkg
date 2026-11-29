export async function POST() {
  return new Response(null, {
    status: 204,
    headers: {
      "Set-Cookie": "admin_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
    },
  });
}
