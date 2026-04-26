export interface PhotoEntry {
  id: number;
  image_url: string;
  caption: string;
}

// Add new entries here to grow the diary — one object per page.
export const mockPhotos: PhotoEntry[] = [
  { id: 1,  image_url: "", caption: "A quiet morning walk through the woods 🌲" },
  { id: 2,  image_url: "", caption: "Golden hour at the harbour — time stood still ☀️" },
  { id: 3,  image_url: "", caption: "Street food adventures: the best dumplings ever 🥟" },
  { id: 4,  image_url: "", caption: "Rainy afternoon, warm coffee, and a good book ☕" },
  { id: 5,  image_url: "", caption: "First snow of the season — everything felt new ❄️" },
  { id: 6,  image_url: "", caption: "Sunset summit after 4 hours of hiking 🏔️" },
  { id: 7,  image_url: "", caption: "Wildflowers along the country road 🌸" },
  { id: 8,  image_url: "", caption: "That little bookshop we stumbled upon 📚" },
  { id: 9,  image_url: "", caption: "Night market lights and the smell of rain 🌧️" },
  { id: 10, image_url: "", caption: "Morning pancakes before the long drive 🥞" },
  { id: 11, image_url: "", caption: "The old lighthouse at the edge of the cliff 🏮" },
  { id: 12, image_url: "", caption: "A hammock, a lake, and nothing to do 🏕️" },
  { id: 13, image_url: "", caption: "Cobblestone streets of the old quarter 🏙️" },
  { id: 14, image_url: "", caption: "Stargazing from the rooftop at midnight 🌌" },
  { id: 15, image_url: "", caption: "Freshly baked bread from the farmhouse kitchen 🍞" },
  { id: 16, image_url: "", caption: "The ferry crossing with the wind in our hair ⛴️" },
  { id: 17, image_url: "", caption: "Autumn leaves in every shade of gold 🍂" },
  { id: 18, image_url: "", caption: "Hidden waterfall at the end of the trail 💧" },
  { id: 19, image_url: "", caption: "That one perfect afternoon in the garden 🌻" },
  { id: 20, image_url: "", caption: "Home. The best destination of all 🏡" },
];
