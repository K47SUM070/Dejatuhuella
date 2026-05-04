import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { getUserFromToken } from "@/lib/auth-server";
import { connectDB } from "@/lib/db";
import Product from "@/models/product";

type CreateProductInput = {
  name: string;
  slug: string;
  price: number;
  image: string;
  category: string;
  countInStock: number;
  description: string;
};

function normalizeCreateInput(body: Partial<CreateProductInput>) {
  return {
    name: body.name?.trim() ?? "",
    slug: body.slug?.trim().toLowerCase() ?? "",
    price: Number(body.price),
    image: body.image?.trim() ?? "",
    category: body.category?.trim() ?? "",
    countInStock: Number(body.countInStock),
    description: body.description?.trim() ?? "",
  };
}

function hasInvalidCreateInput(data: ReturnType<typeof normalizeCreateInput>) {
  return (
    !data.name ||
    !data.slug ||
    !data.image ||
    !data.category ||
    !data.description ||
    Number.isNaN(data.price) ||
    data.price < 0 ||
    Number.isNaN(data.countInStock) ||
    data.countInStock < 0
  );
}

async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const user = await getUserFromToken(token);

  if (!user) {
    return { ok: false as const, status: 401, error: "No autenticado" };
  }

  if (user.role !== "admin") {
    return { ok: false as const, status: 403, error: "No autorizado" };
  }

  return { ok: true as const, user };
}

export async function GET() {
  try {
    await connectDB();
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return NextResponse.json(
      { error: "Error al obtener productos" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = (await request.json()) as Partial<CreateProductInput>;
    const data = normalizeCreateInput(body);

    if (hasInvalidCreateInput(data)) {
      return NextResponse.json(
        { error: "Datos de producto inválidos" },
        { status: 400 },
      );
    }

    await connectDB();

    const exists = await Product.findOne({ slug: data.slug }).lean();
    if (exists) {
      return NextResponse.json(
        { error: "Ya existe un producto con ese slug" },
        { status: 409 },
      );
    }

    const product = await Product.create(data);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error al crear producto:", error);
    return NextResponse.json(
      { error: "Error al crear producto" },
      { status: 500 },
    );
  }
}
