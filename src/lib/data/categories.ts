export type CategoryGroup =
  | "Electronics"
  | "Home & Living"
  | "Mobility & Outdoors"
  | "Everyday & Study";

export type CategoryItem = {
  id: string;
  slug: string;
  name: string;
  group: CategoryGroup;
  description: string;
  listingCount: number;
  image?: string;
  imageAlt: string;
  subcategories: readonly string[];
  featured?: boolean;
};

export const CATEGORY_GROUPS: readonly CategoryGroup[] = [
  "Electronics",
  "Home & Living",
  "Mobility & Outdoors",
  "Everyday & Study",
] as const;

/**
 * Dummy category data for UI preview.
 * Replace this static list with backend API data when the Categories API is ready.
 */
export const CATEGORIES: readonly CategoryItem[] = [
  {
    id: "cat-phones",
    slug: "phones",
    name: "Phones & Tablets",
    group: "Electronics",
    description: "Smartphones, tablets, smartwatches, and everyday mobile gear.",
    listingCount: 148,
    image: "/images/categories/phones.jpg",
    imageAlt: "Pre-owned smartphone resting on a clean stone surface",
    subcategories: ["Smartphones", "Tablets", "Smartwatches"],
    featured: true,
  },
  {
    id: "cat-laptops",
    slug: "laptops",
    name: "Laptops & Computers",
    group: "Electronics",
    description: "Work laptops, monitors, mechanical keyboards, and desk hardware.",
    listingCount: 94,
    image: "/images/categories/laptops.jpg",
    imageAlt: "Aluminum laptop computer on a minimalist desk",
    subcategories: ["Laptops", "Monitors", "Accessories"],
    featured: true,
  },
  {
    id: "cat-furniture",
    slug: "furniture",
    name: "Furniture & Decor",
    group: "Home & Living",
    description: "Solid wood desks, chairs, shelving, and living-room essentials.",
    listingCount: 116,
    image: "/images/categories/furniture.jpg",
    imageAlt: "Oak armchair and wooden side table in a sunlit room",
    subcategories: ["Desks", "Chairs", "Shelving"],
    featured: true,
  },
  {
    id: "cat-bikes",
    slug: "bikes",
    name: "Bikes & Mobility",
    group: "Mobility & Outdoors",
    description: "Commuter bicycles, helmets, locks, and personal mobility gear.",
    listingCount: 61,
    image: "/images/categories/bikes.jpg",
    imageAlt: "Commuter hybrid bicycle parked against a clean light wall",
    subcategories: ["Hybrid Bikes", "Road Bikes", "Gear"],
  },
  {
    id: "cat-cameras",
    slug: "cameras",
    name: "Cameras & Audio",
    group: "Electronics",
    description: "Mirrorless bodies, prime lenses, studio headphones, and mics.",
    listingCount: 52,
    imageAlt: "Cameras and audio equipment",
    subcategories: ["Cameras", "Lenses", "Headphones"],
  },
  {
    id: "cat-appliances",
    slug: "appliances",
    name: "Home Appliances",
    group: "Home & Living",
    description: "Coffee makers, kettles, blenders, and compact home appliances.",
    listingCount: 73,
    imageAlt: "Home and kitchen appliances",
    subcategories: ["Kitchen", "Coffee", "Small Appliances"],
  },
  {
    id: "cat-books",
    slug: "books",
    name: "Books & Study",
    group: "Everyday & Study",
    description: "Academic textbooks, literature, technical guides, and study tools.",
    listingCount: 184,
    image: "/images/categories/books.jpg",
    imageAlt: "Neat stack of hardcover and paperback books on a wooden shelf",
    subcategories: ["Textbooks", "Fiction", "Tech & Design"],
  },
  {
    id: "cat-fashion",
    slug: "fashion",
    name: "Fashion & Carry",
    group: "Everyday & Study",
    description: "Outerwear, leather bags, backpacks, and lightly worn footwear.",
    listingCount: 89,
    image: "/images/categories/fashion.jpg",
    imageAlt: "Folded jacket, leather bag, and classic sneakers on a wooden bench",
    subcategories: ["Outerwear", "Bags", "Footwear"],
  },
];

export function getCategoryBySlug(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
