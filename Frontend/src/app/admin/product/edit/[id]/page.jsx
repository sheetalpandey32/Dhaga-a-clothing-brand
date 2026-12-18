"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductForm from "@/src/components/admin/ProductForm";
import api, { getErrorMessage } from "@/src/services/api";

export default function EditProductPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading product...</p>}>
      <Loader />
    </Suspense>
  );
}

function Loader() {
  const { id } = useParams();
  return <EditProduct key={id} id={id} />;
}

function EditProduct({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/product/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(getErrorMessage(err, "Could not load this product.")));
  }, [id]);

  if (error) return <p className="p-6">{error}</p>;
  if (!product) return <p className="p-6">Loading product...</p>;
  return <ProductForm product={product} />;
}
