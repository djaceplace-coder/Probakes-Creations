export const CAKES = Array.from({ length: 32 }, (_, i) => ({
  id: i + 1,
  type: ['Wedding', 'Birthday', 'Corporate', 'Baby Shower'][i % 4],
  img: `https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/PBCake${i + 1}.jpeg`,
  tiers: [3, 1, 2, 4, 2, 1, 1, 3][i % 8],
  frosting: ['Vanilla Buttercream', 'Berry Compote', 'Dark Chocolate Ganache', 'Fondant & Gold Leaf', 'Pastel Swirl', 'Confetti Buttercream', 'Swiss Meringue', 'Mirror Glaze', 'Rustic Buttercream', 'Rosette Piped'][i % 10],
  hours: [14, 4, 8, 24, 6, 5, 12, 16][i % 8],
}));
