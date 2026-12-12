// categoryImages.js - Maps menu categories to lightweight placeholder photos
// Later, any item with its own `item.image` field will automatically override these.

const IMAGE_MAP = [
  {
    keywords: ["tea", "karak", "coffee", "hot"],
    url: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["burger", "zinker", "zinger"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["shawarma", "wrap", "poratta", "parotta", "sandwich", "club"],
    url: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["juice", "shake", "smoothie", "mojito", "cocktail", "avocado"],
    url: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["biryani", "rice", "mandi", "machboos", "meal", "plate"],
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["grill", "bbq", "tikka", "kebab", "broasted", "chicken"],
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["pasta", "noodle", "fried rice", "chinese"],
    url: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["breakfast", "egg", "omelette", "falafel", "hummus"],
    url: "https://images.unsplash.com/photo-1525351484163-7529414342d8?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["fries", "snack", "nugget", "samosa", "momos"],
    url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&q=75",
  },
  {
    keywords: ["sweet", "dessert", "ice cream", "falooda", "cake"],
    url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=300&q=75",
  },
];

// Default signature Tea World image if no keyword matches
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=300&q=75";

// Returns the item's custom image if provided, otherwise matches by category name
export function getItemImage(item) {
  if (item?.image) return item.image;

  const categoryText = String(item?.category || "").toLowerCase();
  const match = IMAGE_MAP.find((entry) =>
    entry.keywords.some((kw) => categoryText.includes(kw))
  );

  return match ? match.url : DEFAULT_IMAGE;
}

