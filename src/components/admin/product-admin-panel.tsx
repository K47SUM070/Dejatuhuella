"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  category: string;
  countInStock: number;
  description: string;
};

const emptyForm = {
  name: "",
  slug: "",
  price: "",
  image: "",
  category: "",
  countInStock: "",
  description: "",
};

export function ProductAdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const editingProduct = useMemo(
    () => products.find((item) => item._id === editingId) ?? null,
    [editingId, products],
  );

  async function loadProducts() {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/products", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudieron cargar los productos");
      }

      setProducts(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar los productos",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleStartEdit(product: Product) {
    setMessage(null);
    setError(null);
    setEditingId(product._id);
    setForm({
      name: product.name,
      slug: product.slug,
      price: String(product.price),
      image: product.image,
      category: product.category,
      countInStock: String(product.countInStock),
      description: product.description,
    });
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          price: Number(form.price),
          image: form.image,
          category: form.category,
          countInStock: Number(form.countInStock),
          description: form.description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudo crear el producto");
      }

      setMessage("Producto creado correctamente");
      resetForm();
      await loadProducts();
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "No se pudo crear el producto",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) {
      return;
    }

    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/products/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          price: Number(form.price),
          image: form.image,
          category: form.category,
          countInStock: Number(form.countInStock),
          description: form.description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudo actualizar el producto");
      }

      setMessage("Producto actualizado correctamente");
      resetForm();
      await loadProducts();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "No se pudo actualizar el producto",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "¿Seguro que querés eliminar este producto?",
    );
    if (!confirmed) {
      return;
    }

    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudo eliminar el producto");
      }

      setMessage("Producto eliminado correctamente");
      if (editingId === id) {
        resetForm();
      }
      await loadProducts();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar el producto",
      );
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4">
          <h3 className="font-display text-2xl text-white">
            {editingId ? "Editar producto" : "Crear producto"}
          </h3>

          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={editingId ? handleUpdate : handleCreate}
          >
            <Input
              placeholder="Nombre"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              required
            />
            <Input
              placeholder="Slug"
              value={form.slug}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, slug: event.target.value }))
              }
              required
            />
            <Input
              type="number"
              min={0}
              step="0.01"
              placeholder="Precio"
              value={form.price}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, price: event.target.value }))
              }
              required
            />
            <Input
              type="number"
              min={0}
              placeholder="Stock"
              value={form.countInStock}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  countInStock: event.target.value,
                }))
              }
              required
            />
            <Input
              placeholder="Categoría"
              value={form.category}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, category: event.target.value }))
              }
              required
            />
            <Input
              placeholder="URL de imagen"
              value={form.image}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, image: event.target.value }))
              }
              required
            />
            <div className="sm:col-span-2">
              <Textarea
                placeholder="Descripción"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "Guardando..."
                  : editingId
                    ? "Guardar cambios"
                    : "Crear producto"}
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar edición
                </Button>
              ) : null}
            </div>
          </form>

          {message ? <p className="text-sm text-emerald-300">{message}</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h3 className="font-display text-2xl text-white">Productos</h3>
          {loading ? <p className="text-sm text-stone-300">Cargando...</p> : null}
          {!loading && products.length === 0 ? (
            <p className="text-sm text-stone-300">
              No hay productos cargados en la base de datos.
            </p>
          ) : null}
          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product._id}
                className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-white">{product.name}</p>
                  <p className="text-sm text-stone-300">
                    ${product.price} | Stock: {product.countInStock}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleStartEdit(product)}
                  >
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleDelete(product._id)}
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
          {editingProduct ? (
            <p className="text-xs text-stone-400">
              Editando: {editingProduct.name}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
