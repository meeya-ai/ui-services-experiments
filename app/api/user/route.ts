// app/api/user/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route"; // Import directly from route.ts

export async function GET() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    return NextResponse.json({ user: session.user });
  } else {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
}