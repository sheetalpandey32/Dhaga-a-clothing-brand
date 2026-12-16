
"use client";

import { useEffect, useState } from "react";

import axios from "axios";

export default function AddProduct() {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    gender:"unisex",
    price: "",
    stock: 0,
    categoryName: "",
    status: "ships_later",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/category`)
      .then((res) => setCategories(res.data))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append("image", image);
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/product`,
        data,
        {
          withCredentials: true,
          
        }
      );

      alert(response.data.message);

      setFormData({
        name: "",
        slug: "",
        description: "",
        gender:"unisex",
        price: "",
        stock: 0,
        categoryName: "",
        status: "ships_later",
      });

      setImage(null);

    } catch (error) {
      console.log("Server said:", error.response?.data);
      alert(
        error.response?.data?.message ||
        "Failed to add product"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        Add New Product
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="block mb-2">
            Product Name
          </label>

          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block mb-2">
            Product Slug
          </label>

          <input
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block mb-2">
            Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />
        </div>
         
         <div>
          <label className="block mb-2">
           Gender
          </label>

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="women">Women</option>
            <option value="men">Men</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block mb-2">
              Price
            </label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2">
              Stock
            </label>

            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              min="0"
              className="w-full border rounded-lg p-3"
            />
          </div>

        </div>

        <div>
          <label className="block mb-2">
            Category Name
          </label>

          <select
            name="categoryName"
            required
            value={formData.categoryName}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="" disabled>Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2">
            Product Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setImage(e.target.files?.[0] || null)
            }
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block mb-2">
            Status
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="instock">In Stock</option>
            <option value="outofstock">Out of Stock</option>
            <option value="ships_later">Ships Later</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Saving..." : "Add Product"}
        </button>

      </form>
    </div>
  );
}
