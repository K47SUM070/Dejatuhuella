import mongoose from "mongoose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { getUserFromToken } from "@/lib/auth-server";
import { connectDB } from "@/lib/db";
import Product from "@/models/product";

type UpdateProductInput = {
  name?: string;
  slug?: string;
  price?: number;
  image?: string;
  category?: string;
  countInStock?: number;
  description?: string;
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

function normalizeUpdateInput(body: UpdateProductInput) {
  const update: Record<string, string | number> = {};

  if (typeof body.name === "string") {
    update.name = body.name.trim();
  }
  if (typeof body.slug === "string") {
    update.slug = body.slug.trim().toLowerCase();
  }
  if (typeof body.image === "string") {
    update.image = body.image.trim();
  }
  if (typeof body.category === "string") {
    update.category = body.category.trim();
  }
  if (typeof body.description === "string") {
    update.description = body.description.trim();
  }
  if (body.price !== undefined) {
    update.price = Number(body.price);
  }
  if (body.countInStock !== undefined) {
    update.countInStock = Number(body.countInStock);
  }

  return update;
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    const body = (await request.json()) as UpdateProductInput;
    const updateData = normalizeUpdateInput(body);

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No hay campos para actualizar" },
        { status: 400 },
      );
    }

    if (
      (typeof updateData.name === "string" && !updateData.name) ||
      (typeof updateData.slug === "string" && !updateData.slug) ||
      (typeof updateData.image === "string" && !updateData.image) ||
      (typeof updateData.category === "string" && !updateData.category) ||
      (typeof updateData.description === "string" && !updateData.description)
    ) {
      return NextResponse.json(
        { error: "No se permiten strings vacíos" },
        { status: 400 },
      );
    }

    if (
      (typeof updateData.price === "number" &&
        (Number.isNaN(updateData.price) || updateData.price < 0)) ||
      (typeof updateData.countInStock === "number" &&
        (Number.isNaN(updateData.countInStock) || updateData.countInStock < 0))
    ) {
      return NextResponse.json(
        { error: "Precio o stock inválido" },
        { status: 400 },
      );
    }

    await connectDB();

    if (typeof updateData.slug === "string") {
      const slugOwner = await Product.findOne({ slug: updateData.slug }).lean();
      if (slugOwner && slugOwner._id.toString() !== id) {
        return NextResponse.json(
          { error: "Ya existe un producto con ese slug" },
          { status: 409 },
        );
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updatedProduct) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json(
      { error: "Error al actualizar producto" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    await connectDB();

    const deletedProduct = await Product.findByIdAndDelete(id).lean();
    if (!deletedProduct) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return NextResponse.json(
      { error: "Error al eliminar producto" },
      { status: 500 },
    );
  }
}
