window.DEMO_DATA = {
  hotels: [
    {
      slug: "mumbai",
      name: "The Oberoi, Mumbai",
      destination: "Mumbai, India",
      type: "City",
      short: "An elegant city retreat above Marine Drive and the Arabian Sea.",
      description: "Discover a calm, considered stay in the heart of Mumbai, with sea views, thoughtful dining and easy access to the city.",
      image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Deluxe Sea View Room", size: "42 m² · King bed · Sea view", rate: 42000 },
        { name: "Premier Suite", size: "82 m² · Separate living room · Sea view", rate: 69000 }
      ]
    },
    {
      slug: "vanyavilas",
      name: "The Oberoi Vanyavilas",
      destination: "Ranthambhore, India",
      type: "Wildlife",
      short: "A peaceful tented hideaway beside the landscapes of Ranthambhore.",
      description: "Slow down in a garden-set retreat inspired by the quiet rhythm of the forest. Spacious tented rooms make a memorable base for exploring the wilderness.",
      image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Luxury Tent", size: "55 m² · King bed · Private garden", rate: 56000 },
        { name: "Luxury Tent with Pool", size: "82 m² · Private pool · Garden view", rate: 83000 }
      ]
    },
    {
      slug: "udaivilas",
      name: "The Oberoi Udaivilas",
      destination: "Udaipur, India",
      type: "Palace",
      short: "Palace-inspired architecture beside the still waters of Lake Pichola.",
      description: "Set beside Lake Pichola, this palace-inspired escape pairs serene courtyards and intricate details with generous rooms and warm, attentive hospitality.",
      image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Premier Lake View Room", size: "54 m² · King bed · Lake view", rate: 51000 },
        { name: "Luxury Suite with Pool", size: "92 m² · Private pool · Courtyard", rate: 96000 }
      ]
    },
    {
      slug: "bengaluru",
      name: "The Oberoi, Bengaluru",
      destination: "Bengaluru, India",
      type: "City",
      short: "A leafy urban sanctuary tucked into the energy of Bengaluru.",
      description: "Find an unhurried city stay among mature gardens, with polished rooms and easy connections to Bengaluru's business and cultural districts.",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Luxury Room", size: "42 m² · King bed · Garden view", rate: 33000 },
        { name: "Premier Suite", size: "76 m² · Separate living room", rate: 57000 }
      ]
    },
    {
      slug: "amarvilas",
      name: "The Oberoi Amarvilas",
      destination: "Agra, India",
      type: "Heritage",
      short: "A gracious retreat surrounded by gardens and historic Agra.",
      description: "A heritage-inspired stay with tranquil outdoor spaces, warm service and a sense of occasion for exploring Agra.",
      image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Deluxe Room", size: "48 m² · King bed · Garden view", rate: 47000 },
        { name: "Premier Suite", size: "88 m² · Sitting area · Garden view", rate: 76000 }
      ]
    },
    {
      slug: "rajvilas",
      name: "The Oberoi Rajvilas",
      destination: "Jaipur, India",
      type: "Palace",
      short: "A garden resort inspired by the graceful architecture of Rajasthan.",
      description: "A serene Jaipur escape shaped by local craft, quiet gardens and spaces made for lingering.",
      image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Luxury Villa", size: "58 m² · Private courtyard · King bed", rate: 52000 },
        { name: "Premier Villa with Pool", size: "96 m² · Private pool · Garden", rate: 89000 }
      ]
    },
    {
      slug: "mauritius",
      name: "The Oberoi, Mauritius",
      destination: "Turtle Bay, Mauritius",
      type: "Beach",
      short: "A tropical hideaway set among gardens on the Indian Ocean.",
      description: "Enjoy a slower island pace with open skies, garden paths and calm oceanfront spaces.",
      image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85",
      roomImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85",
      rooms: [
        { name: "Luxury Pavilion", size: "70 m² · Garden view · Terrace", rate: 61000 },
        { name: "Luxury Villa with Pool", size: "120 m² · Private pool · Ocean view", rate: 104000 }
      ]
    }
  ],
  offers: [
    {
      title: "A little longer, a little more",
      label: "STAY LONGER",
      description: "Settle into your destination with a special rate on a multi-night stay.",
      memberOnly: false
    },
    {
      title: "More to enjoy as a member",
      label: "OBEROI ONE EXCLUSIVE",
      description: "Discover a preferred member rate and thoughtful extras on selected stays.",
      memberOnly: true
    },
    {
      title: "A suite made for slowing down",
      label: "SUITE ESCAPE",
      description: "Make room for a longer breakfast, an afternoon pause and a little more space.",
      memberOnly: false
    }
  ]
};
