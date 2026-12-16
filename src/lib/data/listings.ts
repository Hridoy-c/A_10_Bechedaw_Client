export type ListingCondition = "Like new" | "Good" | "Gently used";

export type ListingFilterGroup = "Electronics" | "Home & Living" | "Mobility & Study";

export type ListingItem = {
  id: string;
  title: string;
  priceFormatted: string;
  categorySlug: string;
  categoryLabel: string;
  filterGroup: ListingFilterGroup;
  condition: ListingCondition;
  location: string;
  postedLabel: string;
  sellerName: string;
  image: string;
  imageAlt: string;
};

/**
 * Dummy listing data for home page UI preview.
 * Replace with backend API data when the Listings endpoint is connected.
 */
export const FEATURED_LISTINGS: readonly ListingItem[] = [
  {
    id: "listing-iphone-13",
    title: "iPhone 13, 128 GB (Unlocked)",
    priceFormatted: "৳58,000",
    categorySlug: "phones",
    categoryLabel: "Phones & Tablets",
    filterGroup: "Electronics",
    condition: "Like new",
    location: "Chattogram",
    postedLabel: "2 hours ago",
    sellerName: "Tanvir Hasan",
    image: "/images/categories/phones.jpg",
    imageAlt: "Smartphone resting on a clean stone surface",
  },
  {
    id: "listing-laptop-ultrabook",
    title: "Aluminum 14-inch Laptop, 16 GB RAM",
    priceFormatted: "৳64,500",
    categorySlug: "laptops",
    categoryLabel: "Laptops & Computers",
    filterGroup: "Electronics",
    condition: "Like new",
    location: "Dhaka",
    postedLabel: "5 hours ago",
    sellerName: "Nadia Rahman",
    image: "/images/categories/laptops.jpg",
    imageAlt: "Silver aluminum laptop open on an oak desk",
  },
  {
    id: "listing-oak-armchair",
    title: "Solid Oak Armchair & Side Table Set",
    priceFormatted: "৳14,200",
    categorySlug: "furniture",
    categoryLabel: "Furniture & Decor",
    filterGroup: "Home & Living",
    condition: "Good",
    location: "Dhaka",
    postedLabel: "Yesterday",
    sellerName: "Farhan Karim",
    image: "/images/categories/furniture.jpg",
    imageAlt: "Solid oak armchair next to a round wooden side table",
  },
  {
    id: "listing-hybrid-bike",
    title: "21-Speed Commuter Hybrid Bicycle",
    priceFormatted: "৳17,000",
    categorySlug: "bikes",
    categoryLabel: "Bikes & Mobility",
    filterGroup: "Mobility & Study",
    condition: "Good",
    location: "Sylhet",
    postedLabel: "Yesterday",
    sellerName: "Sadia Chowdhury",
    image: "/images/categories/bikes.jpg",
    imageAlt: "Dark teal commuter hybrid bicycle against a light wall",
  },
  {
    id: "listing-book-bundle",
    title: "Software Engineering & Design Book Bundle (6 Books)",
    priceFormatted: "৳2,800",
    categorySlug: "books",
    categoryLabel: "Books & Study",
    filterGroup: "Mobility & Study",
    condition: "Gently used",
    location: "Rajshahi",
    postedLabel: "2 days ago",
    sellerName: "Arif Mahmud",
    image: "/images/categories/books.jpg",
    imageAlt: "Stack of hardcover and paperback books on a wooden shelf",
  },
  {
    id: "listing-jacket-bag-set",
    title: "Olive Field Jacket & Leather Crossbody Bag",
    priceFormatted: "৳4,600",
    categorySlug: "fashion",
    categoryLabel: "Fashion & Carry",
    filterGroup: "Mobility & Study",
    condition: "Like new",
    location: "Dhaka",
    postedLabel: "3 days ago",
    sellerName: "Meher Afroz",
    image: "/images/categories/fashion.jpg",
    imageAlt: "Folded jacket, leather bag, and sneakers on a pale wooden bench",
  },
];
