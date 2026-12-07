import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";

type Room = "All pieces" | "Living room" | "Dining room" | "Bedroom" | "Home office" | "Hallway";
type Drawer = "bag" | "saved" | "menu" | null;
type MenuName = "rooms" | "furniture" | null;

type Product = {
  id: string;
  name: string;
  range: string;
  image: string;
  price: number;
  originalPrice: number;
  rating?: number;
  reviews?: number;
  rooms: Room[];
  dimensions: string;
  description: string;
  badge?: string;
  url: string;
};

const products: Product[] = [
  {
    id: "crescent-sideboard",
    name: "Crescent Solid Oak Large Sideboard",
    range: "Crescent Oak",
    image: "/images/product-sideboard.jpg",
    price: 395,
    originalPrice: 551.25,
    rating: 4.9,
    reviews: 22,
    rooms: ["Living room", "Dining room"],
    dimensions: "H77 x W121 x D35 cm",
    description: "A beautifully practical sideboard with generous storage, smooth curves and the natural character of solid oak.",
    badge: "BESTSELLER",
    url: "https://www.madewithoak.co.uk/product/crescent-solid-oak-large-sideboard",
  },
  {
    id: "crescent-coffee-table",
    name: "Crescent Solid Oak Coffee Table",
    range: "Crescent Oak",
    image: "/images/product-coffee-table.jpg",
    price: 199,
    originalPrice: 278.25,
    rating: 4.9,
    reviews: 19,
    rooms: ["Living room"],
    dimensions: "H42 x W86 x D45 cm",
    description: "A solid oak centrepiece with a useful slatted shelf, made for slow mornings and everything in between.",
    badge: "CUSTOMER FAVOURITE",
    url: "https://www.madewithoak.co.uk/product/crescent-solid-oak-furniture-coffee-table",
  },
  {
    id: "arden-shoe-cupboard",
    name: "Arden Solid Oak Shoe Cupboard",
    range: "Arden Oak",
    image: "/images/product-shoe-cupboard.jpg",
    price: 350,
    originalPrice: 526,
    rating: 4.8,
    reviews: 31,
    rooms: ["Hallway"],
    dimensions: "H118 x W68 x D34 cm",
    description: "Give shoes a lovely place to live with an oak cupboard that brings a little calm to your hallway.",
    badge: "SAVE 33%",
    url: "https://www.madewithoak.co.uk/product/arden-solid-oak-shoe-cupboard",
  },
  {
    id: "harbour-desk",
    name: "Harbour Reclaimed Wood Computer Desk",
    range: "Harbour Reclaimed",
    image: "/images/product-desk.jpg",
    price: 315,
    originalPrice: 525,
    rating: 4.9,
    reviews: 9,
    rooms: ["Home office"],
    dimensions: "H77 x W151 x D60 cm",
    description: "A characterful reclaimed wood desk with room to spread out and storage for the everyday essentials.",
    badge: "SAVE 40%",
    url: "https://www.madewithoak.co.uk/product/harbour-indian-reclaimed-wood-computer-desk",
  },
  {
    id: "sutton-dining-table",
    name: "Sutton Oak Large Extending Dining Table",
    range: "Sutton Oak",
    image: "/images/category-dining.jpg",
    price: 475,
    originalPrice: 617.5,
    rooms: ["Dining room"],
    dimensions: "A generous extending dining table",
    description: "Make a little more room around the table with a warm oak design for everyday meals and special occasions.",
    url: "https://www.madewithoak.co.uk/range/sutton-oak",
  },
  {
    id: "opus-bed",
    name: "Opus Solid Oak Double Bed",
    range: "Opus Oak",
    image: "/images/category-bedroom.jpg",
    price: 580,
    originalPrice: 929,
    rating: 5,
    reviews: 3,
    rooms: ["Bedroom"],
    dimensions: "H105 x W146.5 x D211 cm",
    description: "A beautifully simple solid oak bed frame, made for restful evenings and unhurried mornings.",
    url: "https://www.madewithoak.co.uk/product/opus-solid-oak-46-double-bed",
  },
];

const rooms: { name: Room; image: string; subtitle: string }[] = [
  { name: "Living room", image: "/images/category-living.jpg", subtitle: "For the moments in between" },
  { name: "Dining room", image: "/images/category-dining.jpg", subtitle: "Gather round, stay a while" },
  { name: "Bedroom", image: "/images/category-bedroom.jpg", subtitle: "Make space for slow mornings" },
  { name: "Home office", image: "/images/category-office.jpg", subtitle: "A little room to think" },
];

const roomFilters: Room[] = ["All pieces", "Living room", "Dining room", "Bedroom", "Home office", "Hallway"];

const furnitureLinks = [
  { label: "Sideboards", query: "sideboard" },
  { label: "Coffee tables", query: "coffee table" },
  { label: "Dining tables", query: "dining table" },
  { label: "Beds", query: "bed" },
  { label: "Desks", query: "desk" },
  { label: "Shoe cupboards", query: "shoe cupboard" },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(price);

function productMatches(product: Product, query: string) {
  const searchable = `${product.name} ${product.range} ${product.rooms.join(" ")}`.toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean).every((word) => {
    const singular = word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word;
    return searchable.includes(word) || searchable.includes(singular);
  });
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a className={`brand ${light ? "brand--light" : ""}`} href="#top" aria-label="Made With Oak, home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="22" />
          <path d="M24 37V17M24 27l-7-6M24 24l6-7M24 32l8-6M24 31l-8-4M19 37h10" />
          <path d="M17 21c-4 0-6-3-5-6 4-1 7 1 7 4M30 17c0-4 3-6 6-5 1 4-1 7-4 7M32 26c1-4 4-5 7-3 0 4-3 6-6 5M16 27c-4 1-7-1-7-4 3-2 7-1 8 2M24 18c-3-3-2-7 0-9 3 2 4 6 1 9" />
        </svg>
      </span>
      <span className="brand-type"><span>MADE WITH</span><strong>OAK</strong></span>
    </a>
  );
}

function Rating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="rating" aria-label={`${rating} out of 5 stars, ${reviews} reviews`}>
      <span className="rating-stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <Star key={index} size={12} fill="currentColor" strokeWidth={1.3} />)}
      </span>
      <span>{rating.toFixed(1)} <span className="review-count">({reviews})</span></span>
    </div>
  );
}

function App() {
  const [activeMenu, setActiveMenu] = useState<MenuName>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<Room>("All pieces");
  const [saleOnly, setSaleOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<Record<string, number>>(() => readStored("mwo-bag", {}));
  const [saved, setSaved] = useState<string[]>(() => readStored("mwo-saved", []));
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { localStorage.setItem("mwo-bag", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("mwo-saved", JSON.stringify(saved)); }, [saved]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setSearchOpen(false);
        setDrawer(null);
        setActiveProduct(null);
      }
    };
    const handleOutside = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = drawer || activeProduct ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer, activeProduct]);

  useEffect(() => {
    if (!drawer && !activeProduct) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    const selector = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>(selector) || []).filter((element) => element.getClientRects().length > 0);
    const timer = window.setTimeout(() => focusable()[0]?.focus(), 0);
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault();
        elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault();
        elements[0].focus();
      }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", trapFocus);
      if (previous?.isConnected) previous.focus();
    };
  }, [drawer, activeProduct, checkoutNotice]);

  const bagCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const bagItems = products.filter((product) => (cart[product.id] || 0) > 0);
  const savedItems = products.filter((product) => saved.includes(product.id));
  const subtotal = bagItems.reduce((total, product) => total + product.price * cart[product.id], 0);
  const searchResults = searchInput.trim()
    ? products.filter((product) => productMatches(product, searchInput))
    : [];

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesRoom = selectedRoom === "All pieces" || product.rooms.includes(selectedRoom);
    const matchesSearch = !searchTerm || productMatches(product, searchTerm);
    return matchesRoom && matchesSearch && (!saleOnly || product.originalPrice > product.price);
  }), [selectedRoom, searchTerm, saleOnly]);

  const displayedProducts = showAll ? filteredProducts : filteredProducts.slice(0, 4);

  const scrollTo = (id: string) => {
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  const shopRoom = (room: Room) => {
    setSelectedRoom(room);
    setSearchTerm("");
    setSaleOnly(false);
    setShowAll(true);
    setActiveMenu(null);
    setSearchOpen(false);
    setDrawer(null);
    scrollTo("favourites");
  };

  const shopQuery = (query: string) => {
    setSelectedRoom("All pieces");
    setSearchTerm(query.trim());
    setSaleOnly(false);
    setShowAll(true);
    setActiveMenu(null);
    setSearchOpen(false);
    setDrawer(null);
    scrollTo("favourites");
  };

  const shopSale = () => {
    setSelectedRoom("All pieces");
    setSearchTerm("");
    setSaleOnly(true);
    setShowAll(true);
    setActiveMenu(null);
    setSearchOpen(false);
    setDrawer(null);
    scrollTo("favourites");
  };

  const navigateTo = (id: string) => {
    setActiveMenu(null);
    setSearchOpen(false);
    setDrawer(null);
    scrollTo(id);
  };

  const toggleSaved = (id: string) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const addToBag = (product: Product) => {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    setActiveProduct(null);
    setCheckoutNotice(false);
    setDrawer("bag");
  };

  const changeQuantity = (id: string, difference: number) => {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + difference;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };

  const openProduct = (product: Product) => {
    setDrawer(null);
    setSearchOpen(false);
    setActiveProduct(product);
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (searchInput.trim()) shopQuery(searchInput);
  };

  const submitNewsletter = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    localStorage.setItem("mwo-newsletter-preview", email.trim());
    setSubscribed(true);
  };

  return (
    <div id="top" className="site-shell">
      <div className="announcement">
        <span className="announcement-message">A little more love for your home</span>
        <span className="announcement-divider" aria-hidden="true" />
        <a href="https://www.madewithoak.co.uk/delivery-information" target="_blank" rel="noreferrer">Free delivery on all orders* <ArrowUpRight size={12} /></a>
      </div>

      <header className="site-header" ref={headerRef}>
        <div className="header-inner">
          <button className="icon-button mobile-menu-button" aria-label="Open navigation menu" onClick={() => { setSearchOpen(false); setDrawer("menu"); }}><Menu size={23} strokeWidth={1.5} /></button>
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            <button className={activeMenu === "rooms" ? "nav-active" : ""} aria-expanded={activeMenu === "rooms"} onClick={() => { setSearchOpen(false); setActiveMenu(activeMenu === "rooms" ? null : "rooms"); }}>Shop by room <ChevronDown size={14} /></button>
            <button className={activeMenu === "furniture" ? "nav-active" : ""} aria-expanded={activeMenu === "furniture"} onClick={() => { setSearchOpen(false); setActiveMenu(activeMenu === "furniture" ? null : "furniture"); }}>Furniture <ChevronDown size={14} /></button>
            <button onClick={() => navigateTo("collections")}>Our ranges</button>
            <button onClick={() => navigateTo("story")}>Our story</button>
            <button className="sale-nav" onClick={shopSale}>Sale</button>
          </nav>
          <div className="header-actions">
            <button className="icon-button" aria-label={searchOpen ? "Close search" : "Search"} aria-expanded={searchOpen} onClick={() => { setActiveMenu(null); setSearchOpen(!searchOpen); }}>{searchOpen ? <X size={21} /> : <Search size={21} strokeWidth={1.5} />}</button>
            <button className="icon-button saved-header" aria-label={`Saved pieces, ${saved.length} items`} onClick={() => { setActiveMenu(null); setSearchOpen(false); setDrawer("saved"); }}><Heart size={21} strokeWidth={1.5} />{saved.length > 0 && <span className="count-badge">{saved.length}</span>}</button>
            <button className="icon-button bag-button" aria-label={`Shopping bag, ${bagCount} items`} onClick={() => { setActiveMenu(null); setSearchOpen(false); setCheckoutNotice(false); setDrawer("bag"); }}><ShoppingBag size={21} strokeWidth={1.5} /><span className="bag-count">{bagCount}</span></button>
          </div>
        </div>

        {activeMenu && (
          <div className="mega-menu">
            <div className="mega-inner">
              <div className="mega-intro">
                <p className="eyebrow">A PLACE FOR EVERYTHING</p>
                <h3>Make room for<br />the good stuff.</h3>
                <button className="text-link" onClick={() => shopRoom("All pieces")}>Explore all furniture <ArrowRight size={16} /></button>
              </div>
              <div className="mega-link-group">
                <p className="mega-label">{activeMenu === "rooms" ? "SHOP BY ROOM" : "SHOP BY PIECE"}</p>
                <div className="mega-links">
                  {activeMenu === "rooms" ? <>
                    {roomFilters.filter((room) => room !== "All pieces").map((room) => (
                      <button key={room} onClick={() => shopRoom(room)}>{room}<ArrowRight size={15} /></button>
                    ))}
                    <a href="https://www.madewithoak.co.uk/room/kitchen" target="_blank" rel="noreferrer" aria-label="Kitchen, opens the original store">Kitchen<ArrowUpRight size={15} /></a>
                    <a href="https://www.madewithoak.co.uk/room/garden" target="_blank" rel="noreferrer" aria-label="Garden, opens the original store">Garden<ArrowUpRight size={15} /></a>
                  </> : furnitureLinks.map((item) => (
                    <button key={item.label} onClick={() => shopQuery(item.query)}>{item.label}<ArrowRight size={15} /></button>
                  ))}
                </div>
              </div>
              <button className="mega-feature" onClick={() => shopRoom("Dining room")}>
                <img src="/images/category-dining.jpg" alt="Oak dining table in a warm, light-filled room" />
                <span>Made for gathering <ArrowRight size={15} /></span>
              </button>
            </div>
          </div>
        )}

        {searchOpen && (
          <div className="search-panel">
            <form className="search-form" onSubmit={submitSearch}>
              <Search size={23} strokeWidth={1.5} />
              <input ref={searchRef} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="What are you looking for?" aria-label="Search furniture" />
              <button type="submit">Search <ArrowRight size={17} /></button>
            </form>
            <div className="search-suggestions">
              {searchInput.trim() ? (
                searchResults.length ? <>
                  <p className="mega-label">MATCHING PIECES</p>
                  {searchResults.slice(0, 4).map((product) => <button className="search-result" key={product.id} onClick={() => openProduct(product)}><span>{product.name}</span><span>{formatPrice(product.price)} <ArrowRight size={15} /></span></button>)}
                  <button className="text-link search-all" onClick={() => shopQuery(searchInput)}>See all results <ArrowRight size={15} /></button>
                </> : <p className="search-hint">No pieces found. Try "oak", "desk" or "sideboard".</p>
              ) : <p className="search-hint">Popular searches: <button onClick={() => shopQuery("sideboard")}>sideboards</button>, <button onClick={() => shopQuery("coffee table")}>coffee tables</button>, <button onClick={() => shopQuery("desk")}>desks</button></p>}
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <img className="hero-image" src="/images/oak-home-hero-v2.jpg" alt="" />
          <div className="hero-shade" />
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow">THOUGHTFULLY MADE FOR YOUR HOME</p>
              <h1 id="hero-title">Made with oak.<br /><em>Made for life.</em></h1>
              <p className="hero-description">Beautiful furniture for the spaces you love and the moments that make them yours.</p>
              <button className="button button-light" onClick={() => shopRoom("All pieces")}>Explore our furniture <ArrowRight size={18} strokeWidth={1.5} /></button>
            </div>
          </div>
        </section>

        <section className="room-section page-width" id="rooms">
          <div className="section-heading room-heading">
            <div>
              <p className="eyebrow">A LITTLE SOMETHING FOR EVERY SPACE</p>
              <h2>Feel at home, in every room.</h2>
            </div>
            <button className="text-link section-link" onClick={() => shopRoom("All pieces")}>View all furniture <ArrowRight size={17} /></button>
          </div>
          <div className="room-grid">
            {rooms.map((room) => (
              <button className="room-item" key={room.name} onClick={() => shopRoom(room.name)}>
                <span className="room-image-wrap"><img src={room.image} alt={`Oak furniture for the ${room.name.toLowerCase()}`} loading="lazy" /></span>
                <span className="room-name-row"><span className="room-name">{room.name}</span><span className="room-arrow"><ArrowRight size={19} strokeWidth={1.4} /></span></span>
                <span className="room-subtitle">{room.subtitle}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="favourites-section" id="favourites">
          <div className="page-width">
            <div className="section-heading favourites-heading">
              <div>
                <p className="eyebrow">LOVED BY YOU, MADE FOR YOU</p>
                <h2>{searchTerm ? `Results for "${searchTerm}"` : saleOnly ? "Good things, for a little less." : selectedRoom !== "All pieces" ? `Made for your ${selectedRoom.toLowerCase()}.` : "A few of your favourites."}</h2>
                <p className="section-description">{searchTerm ? `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"} found in our collection.` : "Timeless pieces to make everyday feel more like home."}</p>
              </div>
              {!showAll && <button className="text-link section-link" onClick={() => setShowAll(true)}>View all furniture <ArrowRight size={17} /></button>}
              {(searchTerm || saleOnly) && <button className="text-link section-link" onClick={() => { setSearchTerm(""); setSaleOnly(false); setSelectedRoom("All pieces"); setShowAll(true); }}>Clear filters <X size={15} /></button>}
            </div>
            <div className="product-tabs" aria-label="Filter furniture by room">
              {roomFilters.map((room) => <button key={room} className={selectedRoom === room && !searchTerm && !saleOnly ? "is-selected" : ""} aria-pressed={selectedRoom === room && !searchTerm && !saleOnly} onClick={() => { setSelectedRoom(room); setSearchTerm(""); setSaleOnly(false); setShowAll(true); }}>{room}</button>)}
            </div>
            {displayedProducts.length ? (
              <div className="product-grid" key={`${selectedRoom}-${searchTerm}-${saleOnly}`}>
                {displayedProducts.map((product) => (
                  <article className="product-card" key={product.id}>
                    <div className="product-image-wrap">
                      <button className="product-image-button" onClick={() => openProduct(product)} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} loading="lazy" /></button>
                      {product.badge && <span className="product-badge">{product.badge}</span>}
                      <button className={`product-save ${saved.includes(product.id) ? "is-saved" : ""}`} onClick={() => toggleSaved(product.id)} aria-label={`${saved.includes(product.id) ? "Remove" : "Save"} ${product.name} ${saved.includes(product.id) ? "from" : "to"} favourites`} aria-pressed={saved.includes(product.id)}><Heart size={19} fill={saved.includes(product.id) ? "currentColor" : "none"} strokeWidth={1.5} /></button>
                      <button className="quick-add" onClick={() => addToBag(product)}>Add to bag <Plus size={17} /></button>
                    </div>
                    <div className="product-info">
                      <p className="product-range">{product.range}</p>
                      <button className="product-name" onClick={() => openProduct(product)}>{product.name}</button>
                      {product.rating && product.reviews ? <Rating rating={product.rating} reviews={product.reviews} /> : <p className="product-stock">A piece for gathering</p>}
                      <div className="price-row"><span>{formatPrice(product.price)}</span><del>{formatPrice(product.originalPrice)}</del></div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-results"><h3>We couldn't find that piece.</h3><p>Try another search or explore all of our furniture.</p><button className="button button-dark" onClick={() => shopRoom("All pieces")}>Explore all furniture <ArrowRight size={17} /></button></div>
            )}
            <p className="catalogue-note">A little selection to inspire you. For current prices, availability and the full collection, visit <a href="https://www.madewithoak.co.uk/room" target="_blank" rel="noreferrer">Made With Oak <ArrowUpRight size={13} /></a>.</p>
          </div>
        </section>

        <section className="collection-section page-width" id="collections">
          <div className="collection-image"><img src="/images/category-living.jpg" alt="Oak coffee table and sideboard in a comfortable living room" loading="lazy" /></div>
          <div className="collection-copy">
            <p className="eyebrow">THE CRESCENT COLLECTION</p>
            <h2>Considered details.<br /><em>Everyday beauty.</em></h2>
            <p>Easy to live with and lovely to look at, our Crescent range brings the natural beauty of solid oak into every corner of your home.</p>
            <button className="button button-dark" onClick={() => shopQuery("Crescent")}>Explore the range <ArrowRight size={18} /></button>
          </div>
          <div className="range-links"><span>MORE RANGES TO LOVE</span>{["Arden Oak", "Harbour Reclaimed", "Sutton Oak", "Opus Oak"].map((range) => <button key={range} onClick={() => shopQuery(range)}>{range}</button>)}<a href="https://www.madewithoak.co.uk/ranges" target="_blank" rel="noreferrer">All ranges <ArrowUpRight size={14} /></a></div>
        </section>

        <section className="story-section" id="story">
          <div className="story-inner page-width">
            <div className="story-heading"><p className="eyebrow">A LITTLE ABOUT US</p><h2>Made for homes.<br /><em>Made for life.</em></h2></div>
            <div className="story-copy">
              <p>We believe the best furniture is made to be lived with. The pieces you gather around, grow with, and love a little more every day.</p>
              {storyExpanded && <p>From the warmth of natural wood to those thoughtful finishing touches, we bring together furniture that feels good to come home to, for every room and every kind of life.</p>}
              <button className="text-link" onClick={() => setStoryExpanded(!storyExpanded)}>{storyExpanded ? "A little less" : "More about us"} <ArrowRight size={17} className={storyExpanded ? "arrow-turned" : ""} /></button>
            </div>
          </div>
        </section>

        <section className="newsletter-section">
          <div className="newsletter-inner page-width">
            <div><p className="eyebrow">NOTES FROM HOME</p><h2>A little something in your inbox.</h2><p>Fresh inspiration, new arrivals and lovely offers. Nothing more, nothing less.</p></div>
            {subscribed ? <div className="newsletter-success" role="status"><Check size={20} /> Thanks! Your interest is saved in this preview.</div> : <form className="newsletter-form" onSubmit={submitNewsletter}><label htmlFor="newsletter-email">Your email address</label><div><input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit" aria-label="Sign up for the newsletter">Sign me up <ArrowRight size={18} /></button></div><small>Preview sign-up only. Read our <a href="https://www.madewithoak.co.uk/privacy-policy" target="_blank" rel="noreferrer">privacy policy</a>.</small></form>}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner page-width">
          <div className="footer-brand"><Brand light /><p>Furniture for the spaces<br />and moments you love.</p></div>
          <div className="footer-column"><h3>Explore</h3><button onClick={() => shopRoom("All pieces")}>All furniture</button><button onClick={() => navigateTo("rooms")}>Shop by room</button><button onClick={() => navigateTo("collections")}>Our ranges</button><button onClick={shopSale}>Sale</button></div>
          <div className="footer-column"><h3>Here to help</h3><a href="https://www.madewithoak.co.uk/delivery-information" target="_blank" rel="noreferrer">Delivery information</a><a href="https://www.madewithoak.co.uk/returns" target="_blank" rel="noreferrer">Returns</a><a href="https://www.madewithoak.co.uk/faqs" target="_blank" rel="noreferrer">FAQs</a><a href="https://www.madewithoak.co.uk/contact-us" target="_blank" rel="noreferrer">Contact us</a></div>
          <div className="footer-column footer-contact"><h3>Let's talk</h3><p>We're always happy to help you find the right piece.</p><a href="tel:08004337770">0800 433 7770</a><a href="mailto:sales@madewithoak.co.uk">sales@madewithoak.co.uk</a></div>
        </div>
        <div className="footer-bottom page-width"><span>Made With Oak. Made for life.</span><span>Made with care for your home.</span></div>
      </footer>

      {drawer && (
        <div className="overlay" onMouseDown={() => setDrawer(null)}>
          <aside className={`drawer ${drawer === "menu" ? "drawer-left" : ""}`} role="dialog" aria-modal="true" aria-label={drawer === "menu" ? "Navigation menu" : drawer === "bag" ? "Shopping bag" : "Saved pieces"} onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-header"><h2>{drawer === "menu" ? "Explore" : drawer === "bag" ? (checkoutNotice ? "Ready when you are" : `Your bag (${bagCount})`) : `Saved pieces (${saved.length})`}</h2><button className="icon-button" aria-label="Close panel" onClick={() => setDrawer(null)}><X size={23} strokeWidth={1.5} /></button></div>
            {drawer === "menu" ? (
              <div className="mobile-navigation">
                <p className="mega-label">SHOP BY ROOM</p>
                {roomFilters.filter((room) => room !== "All pieces").map((room) => <button key={room} onClick={() => shopRoom(room)}>{room}<ChevronRight size={18} /></button>)}
                <a href="https://www.madewithoak.co.uk/room/kitchen" target="_blank" rel="noreferrer">Kitchen <ArrowUpRight size={17} /></a>
                <a href="https://www.madewithoak.co.uk/room/garden" target="_blank" rel="noreferrer">Garden <ArrowUpRight size={17} /></a>
                <p className="mega-label">DISCOVER</p>
                <button onClick={() => shopRoom("All pieces")}>All furniture<ChevronRight size={18} /></button>
                <button onClick={() => navigateTo("collections")}>Our ranges<ChevronRight size={18} /></button>
                <button onClick={() => navigateTo("story")}>Our story<ChevronRight size={18} /></button>
                <button onClick={shopSale}>Sale<ChevronRight size={18} /></button>
                <button onClick={() => setDrawer("saved")}>Saved pieces ({saved.length})<Heart size={18} /></button>
              </div>
            ) : drawer === "bag" && checkoutNotice ? (
              <div className="checkout-notice"><p className="eyebrow">CONTINUE TO THE ORIGINAL STORE</p><h3>One more little step.</h3><p>To place an order, visit the Made With Oak website. This preview bag won't transfer, so you'll need to add your chosen pieces there.</p><div className="checkout-products"><span>YOUR CHOSEN PIECES</span>{bagItems.map((product) => <a key={product.id} href={product.url} target="_blank" rel="noreferrer">{product.name} {cart[product.id] > 1 && `(x${cart[product.id]})`} <ArrowUpRight size={15} /></a>)}</div><a className="button button-dark" href="https://www.madewithoak.co.uk/" target="_blank" rel="noreferrer">Visit Made With Oak <ArrowUpRight size={18} /></a><button className="text-link" onClick={() => setCheckoutNotice(false)}>Back to your bag <ArrowRight size={16} /></button></div>
            ) : (
              <>
                <div className="drawer-content">
                  {(drawer === "bag" ? bagItems : savedItems).length === 0 ? (
                    <div className="drawer-empty"><span className="drawer-empty-icon">{drawer === "bag" ? <ShoppingBag size={29} strokeWidth={1.2} /> : <Heart size={29} strokeWidth={1.2} />}</span><h3>{drawer === "bag" ? "Your bag is feeling a little empty." : "Save the pieces you love."}</h3><p>{drawer === "bag" ? "Let's find something lovely for your home." : "Tap the heart on any piece to keep it here for later."}</p><button className="button button-dark" onClick={() => shopRoom("All pieces")}>Explore furniture <ArrowRight size={17} /></button></div>
                  ) : (drawer === "bag" ? bagItems : savedItems).map((product) => (
                    <div className="drawer-item" key={product.id}>
                      <button className="drawer-item-image" onClick={() => openProduct(product)}><img src={product.image} alt={product.name} /></button>
                      <div className="drawer-item-details"><p className="product-range">{product.range}</p><button className="drawer-item-name" onClick={() => openProduct(product)}>{product.name}</button><strong>{formatPrice(product.price)}</strong>{drawer === "bag" ? <div className="quantity-control"><button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product.id, -1)}><Minus size={14} /></button><span>{cart[product.id]}</span><button aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(product.id, 1)}><Plus size={14} /></button></div> : <div className="saved-actions"><button onClick={() => addToBag(product)}>Add to bag</button><button onClick={() => toggleSaved(product.id)}>Remove</button></div>}</div>
                    </div>
                  ))}
                </div>
                {drawer === "bag" && bagItems.length > 0 && <div className="drawer-bottom"><div className="subtotal"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><p>Delivery is free on most orders. Surcharges may apply.</p><button className="button button-dark checkout-button" onClick={() => setCheckoutNotice(true)}>Continue to checkout <ArrowRight size={18} /></button><button className="continue-shopping" onClick={() => setDrawer(null)}>Continue shopping</button></div>}
              </>
            )}
          </aside>
        </div>
      )}

      {activeProduct && (
        <div className="overlay modal-overlay" onMouseDown={() => setActiveProduct(null)}>
          <div className="product-modal" role="dialog" aria-modal="true" aria-label={activeProduct.name} onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close icon-button" aria-label="Close product details" onClick={() => setActiveProduct(null)}><X size={23} strokeWidth={1.5} /></button>
            <div className="modal-image"><img src={activeProduct.image} alt={activeProduct.name} /></div>
            <div className="modal-details"><p className="eyebrow">{activeProduct.range.toUpperCase()}</p><h2>{activeProduct.name}</h2>{activeProduct.rating && activeProduct.reviews && <Rating rating={activeProduct.rating} reviews={activeProduct.reviews} />}<div className="modal-price price-row"><span>{formatPrice(activeProduct.price)}</span><del>{formatPrice(activeProduct.originalPrice)}</del></div><p className="modal-description">{activeProduct.description}</p><p className="modal-dimensions"><strong>Dimensions</strong><br />{activeProduct.dimensions}</p><div className="modal-actions"><button className="button button-dark" onClick={() => addToBag(activeProduct)}>Add to bag <Plus size={18} /></button><button className={`modal-save ${saved.includes(activeProduct.id) ? "is-saved" : ""}`} aria-label={saved.includes(activeProduct.id) ? "Remove from saved pieces" : "Save this piece"} aria-pressed={saved.includes(activeProduct.id)} onClick={() => toggleSaved(activeProduct.id)}><Heart size={20} fill={saved.includes(activeProduct.id) ? "currentColor" : "none"} /></button></div><p className="modal-delivery">Free delivery on most orders*</p><p className="product-disclaimer">Illustrative imagery. Check the latest price and details on the original store.</p><a className="original-link" href={activeProduct.url} target="_blank" rel="noreferrer">View full details on Made With Oak <ArrowUpRight size={14} /></a></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;