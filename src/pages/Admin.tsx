import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  Database,
  Download,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  Lock,
  LogOut,
  Megaphone,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Snowflake,
  Trash2,
} from 'lucide-react';
import ImageField from '../components/admin/ImageField';
import AdminBlogEditor from '../components/admin/AdminBlogEditor';
import AdminSectionsManager from '../components/admin/AdminSectionsManager';
import AdminPromosManager from '../components/admin/AdminPromosManager';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  BRAND_ASSETS,
  type BlogPost,
  type CakeItem,
  type CategoryItem,
  type FaqItem,
  type FlavorItem,
  type SiteConfig,
  type SocialLink,
  type TestimonialItem,
  type TreatItem,
} from '../data/cakes';
import {
  formatNaira,
  listAllOrdersForAdmin,
  removeBlogPost,
  removeCake,
  removeCategory,
  removeFaq,
  removeFlavor,
  removeOrderAdmin,
  removeTestimonial,
  removeTreat,
  seedCatalogToFirestore,
  updateOrderStatusAdmin,
  updateSiteConfigAdmin,
  upsertCake,
  upsertCategory,
  upsertFaq,
  upsertFlavor,
  upsertTestimonial,
  upsertTreat,
  type OrderInquiry,
  type OrderStatus,
} from '../lib/catalogService';
import { hashAdminPasscode } from '../lib/passcode';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'sections'
  | 'blog'
  | 'promos'
  | 'cms'
  | 'orders'
  | 'security'
  | 'export';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'sections', label: 'Sections', icon: LayoutTemplate },
  { id: 'blog', label: 'Blog & Events', icon: BookOpen },
  { id: 'promos', label: 'Promos', icon: Megaphone },
  { id: 'cms', label: 'Site & CMS', icon: Settings },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'security', label: 'Passcode', icon: ShieldCheck },
  { id: 'export', label: 'Export', icon: Download },
];

export default function Admin() {
  const { adminHash, isUnlocked, checking, unlockWithPasscode, lockAdmin, updateAdminPasscode } =
    useAuth();
  const {
    cakes,
    treats,
    flavors,
    categories,
    cakeCategories,
    treatCategories,
    blogCategories,
    blogs,
    faqs,
    testimonials,
    sections,
    siteConfig,
    firestoreStatus,
    refreshCatalog,
  } = useCatalog();

  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Products state
  const [productSubTab, setProductSubTab] = useState<'treats' | 'cakes'>('treats');
  const [editingTreat, setEditingTreat] = useState<Partial<TreatItem> | null>(null);
  const [isExistingTreat, setIsExistingTreat] = useState(false);
  const [editingCake, setEditingCake] = useState<Partial<CakeItem> | null>(null);
  const [isExistingCake, setIsExistingCake] = useState(false);

  // Categories state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryScope, setNewCategoryScope] = useState<CategoryItem['scope']>('treat');

  // Blog state
  const [blogEditorOpen, setBlogEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

  // CMS state
  const [siteDraft, setSiteDraft] = useState<SiteConfig>(siteConfig);
  const [newFlavor, setNewFlavor] = useState<FlavorItem>({
    id: '',
    name: '',
    kind: 'sponge',
    color: '#FFFDF7',
    accentColor: '#E8D5F7',
    description: '',
    sortOrder: 20,
  });
  const [newFaq, setNewFaq] = useState<FaqItem>({
    id: '',
    question: '',
    answer: '',
    sortOrder: 10,
  });
  const [newReview, setNewReview] = useState<TestimonialItem>({
    id: '',
    text: '',
    author: '',
    rating: 5,
    sortOrder: 10,
  });

  // Orders state
  const [orders, setOrders] = useState<OrderInquiry[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Security state
  const [currentPass, setCurrentPass] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  useEffect(() => {
    setSiteDraft(siteConfig);
  }, [siteConfig]);

  const notify = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4500);
  };

  const notifyError = (err: unknown, fallback = 'Something went wrong.') => {
    setStatusMessage('');
    setErrorMessage(err instanceof Error ? err.message : fallback);
  };

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const list = await listAllOrdersForAdmin();
      setOrders(list);
    } catch (err) {
      notifyError(err, 'Could not load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isUnlocked && activeTab === 'orders') {
      void loadOrders();
    }
  }, [isUnlocked, activeTab, loadOrders]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    const result = await unlockWithPasscode(passcodeInput);
    if (!result.ok) {
      setUnlockError(result.error || 'Incorrect passcode.');
      return;
    }
    setPasscodeInput('');
  };

  // Passcode Gate Screen (Zero Google Sign-In / Sign-Up)
  if (!isUnlocked || !adminHash) {
    return (
      <div className="min-h-[82vh] bg-gradient-to-b from-orchid via-blush-pop/40 to-white flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl bg-white border border-plum-border shadow-xl shadow-royal/10 p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-orchid border border-plum-border p-2 flex items-center justify-center">
              <img
                src={BRAND_ASSETS.iconLogo}
                alt="Probakes Creations"
                className="w-full h-full object-contain logo-blend"
              />
            </div>
            <h1 className="font-display text-3xl font-bold text-royal-deep">
              Admin <span className="font-calligraphy font-normal text-royal">Studio</span>
            </h1>
            <p className="text-sm text-ink-muted">
              Enter your studio passcode to manage products, categories, blog stories, site
              content, WhatsApp sync, and guest orders.
            </p>
          </div>

          <form onSubmit={(e) => void handleUnlock(e)} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-royal-deep mb-1.5">
                Studio Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-royal"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {unlockError && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {unlockError}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              {checking ? 'Verifying...' : 'Unlock Studio'}
            </button>
          </form>

          <p className="text-center text-xs text-ink-muted">
            <Link to="/" className="hover:text-royal underline">
              Return to Storefront
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const handleSeedDatabase = async () => {
    setBusy(true);
    try {
      const res = await seedCatalogToFirestore(adminHash);
      await refreshCatalog();
      notify(`Synced ${res.totalDocs} default documents to Firestore.`);
    } catch (err) {
      notifyError(err, 'Could not sync catalog.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTreat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTreat) return;
    setBusy(true);
    try {
      const priceNgn = Number(editingTreat.priceNgn) || 0;
      await upsertTreat(
        adminHash,
        {
          id: editingTreat.id,
          name: editingTreat.name || '',
          description: editingTreat.description || 'Box of 6',
          category: editingTreat.category || treatCategories[0]?.name || 'Donuts & Sweet',
          priceNgn,
          priceLabel: editingTreat.priceLabel?.trim() || formatNaira(priceNgn),
          image: editingTreat.image || '',
          available: editingTreat.available !== false,
          sortOrder: Number(editingTreat.sortOrder) || treats.length + 1,
        },
        isExistingTreat,
      );
      setEditingTreat(null);
      await refreshCatalog();
      notify('Treat product saved.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCake) return;
    setBusy(true);
    try {
      await upsertCake(
        adminHash,
        {
          docId: editingCake.docId,
          id: Number(editingCake.id) || cakes.length + 1,
          type: editingCake.type || cakeCategories[0]?.name || 'Birthday',
          img: editingCake.img || '',
          tiers: Number(editingCake.tiers) || 1,
          frosting: editingCake.frosting || 'Vanilla Buttercream',
          hours: Number(editingCake.hours) || 6,
          priceNgn: Number(editingCake.priceNgn) || 35000,
          featured: Boolean(editingCake.featured),
        },
        isExistingCake,
      );
      setEditingCake(null);
      await refreshCatalog();
      notify('Cake design saved.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim().length < 2) return;
    setBusy(true);
    try {
      await upsertCategory(adminHash, {
        id: `${newCategoryScope}-${newCategoryName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: newCategoryName.trim(),
        scope: newCategoryScope,
        sortOrder: categories.length + 1,
      });
      setNewCategoryName('');
      await refreshCatalog();
      notify('Category added.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSiteConfigAdmin(adminHash, siteDraft);
      await refreshCatalog();
      notify('Site settings & WhatsApp number synced globally.');
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleChristmasMode = async () => {
    const nextValue = !siteConfig.christmasMode;
    setBusy(true);
    try {
      await updateSiteConfigAdmin(adminHash, {
        ...siteConfig,
        christmasMode: nextValue,
      });
      setSiteDraft((prev) => ({ ...prev, christmasMode: nextValue }));
      await refreshCatalog();
      notify(
        nextValue
          ? 'Christmas Mode turned ON across the entire storefront!'
          : 'Christmas Mode turned OFF.',
      );
    } catch (err) {
      notifyError(err, 'Could not update Christmas Mode.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (nextPass.trim().length < 6) {
      setErrorMessage('New passcode must be at least 6 characters.');
      return;
    }
    if (nextPass.trim() !== confirmPass.trim()) {
      setErrorMessage('New passcode and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const currentCheck = await hashAdminPasscode(currentPass.trim());
      if (currentCheck !== adminHash) {
        setErrorMessage('Current passcode is incorrect.');
        setBusy(false);
        return;
      }
      const res = await updateAdminPasscode(nextPass);
      if (!res.ok) {
        setErrorMessage(res.error || 'Could not update passcode.');
      } else {
        setCurrentPass('');
        setNextPass('');
        setConfirmPass('');
        notify('Admin passcode updated across all devices!');
      }
    } catch (err) {
      notifyError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      site: siteConfig,
      categories,
      treats,
      cakes,
      flavors,
      faqs,
      testimonials,
      sections,
      blogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded fresh catalog.json snapshot.');
  };

  const syncedCount = Object.values(firestoreStatus).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#FAF5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Studio Header */}
        <div className="rounded-3xl bg-white border border-plum-border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orchid border border-plum-border p-1.5 shrink-0">
              <img
                src={BRAND_ASSETS.iconLogo}
                alt="Probakes"
                className="w-full h-full object-contain logo-blend"
              />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-royal-deep">
                Probakes <span className="font-calligraphy font-normal text-royal">Admin Studio</span>
              </h1>
              <p className="text-xs text-ink-muted">
                Firestore live collections: {syncedCount}/9 · WhatsApp: +{siteConfig.whatsappNumber}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              className="px-4 py-2 rounded-xl border border-plum-border text-xs font-semibold text-royal-deep hover:bg-orchid"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={lockAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-royal-deep text-white text-xs font-semibold hover:opacity-90"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock Studio
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setErrorMessage('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                activeTab === id
                  ? 'bg-royal border-royal text-white shadow-sm'
                  : 'bg-white border-plum-border text-ink-muted hover:text-royal hover:border-royal/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Cake Designs', count: cakes.length },
                { label: 'Everyday Treats', count: treats.length },
                { label: 'Blog Articles', count: blogs.length },
                { label: 'Categories', count: categories.length },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white border border-plum-border p-5">
                  <p className="text-xs text-ink-muted">{stat.label}</p>
                  <p className="font-display text-3xl font-bold text-royal-deep tabular-nums mt-1">
                    {stat.count}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white border border-plum-border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-royal-deep flex items-center gap-2">
                  <Snowflake className="w-5 h-5 text-royal" />
                  Sitewide Christmas Mode
                </h2>
                <p className="text-sm text-ink-muted">
                  Toggle brand-curated Royal Purple, Frosting Pink, gold sparkles, gentle snowfall,
                  and a holiday pre-order banner across every storefront page.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(siteConfig.christmasMode)}
                disabled={busy}
                onClick={() => void handleToggleChristmasMode()}
                className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 shrink-0 ${
                  siteConfig.christmasMode
                    ? 'bg-[#35094A] text-[#F5C542] border border-[#F5C542]/50 hover:opacity-95'
                    : 'bg-orchid text-royal border border-plum-border hover:bg-blush-pop'
                }`}
              >
                <Snowflake className="w-4 h-4" />
                {siteConfig.christmasMode ? 'Christmas Mode: ON' : 'Christmas Mode: OFF'}
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-plum-border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-royal-deep flex items-center gap-2">
                  <Database className="w-5 h-5 text-royal" />
                  Sync Default Catalog to Firestore
                </h2>
                <p className="text-sm text-ink-muted">
                  First time setting up or updating from another device? Push all starter cakes,
                  treats, categories, blog posts, flavors, FAQs, and contact settings into Firestore.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeedDatabase()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
                {busy ? 'Syncing...' : 'Sync Starter Data'}
              </button>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-plum-border bg-white p-1">
                <button
                  type="button"
                  onClick={() => {
                    setProductSubTab('treats');
                    setEditingCake(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                    productSubTab === 'treats' ? 'bg-royal text-white' : 'text-ink-muted'
                  }`}
                >
                  Everyday Treats ({treats.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProductSubTab('cakes');
                    setEditingTreat(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                    productSubTab === 'cakes' ? 'bg-royal text-white' : 'text-ink-muted'
                  }`}
                >
                  Celebration Cakes ({cakes.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (productSubTab === 'treats') {
                    setIsExistingTreat(false);
                    setEditingTreat({
                      name: '',
                      description: 'Box of 6',
                      category: treatCategories[0]?.name || 'Donuts & Sweet',
                      priceNgn: 6000,
                      image: '',
                      available: true,
                      sortOrder: treats.length + 1,
                    });
                  } else {
                    setIsExistingCake(false);
                    setEditingCake({
                      id: cakes.length + 1,
                      type: cakeCategories[0]?.name || 'Birthday',
                      tiers: 2,
                      frosting: 'Vanilla Buttercream',
                      hours: 8,
                      priceNgn: 65000,
                      img: '',
                      featured: false,
                    });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-royal text-white text-xs font-semibold hover:bg-royal-dark"
              >
                <Plus className="w-4 h-4" />
                Add {productSubTab === 'treats' ? 'Treat' : 'Cake'}
              </button>
            </div>

            {productSubTab === 'treats' && editingTreat && (
              <form
                onSubmit={(e) => void handleSaveTreat(e)}
                className="rounded-2xl bg-white border border-plum-border p-6 space-y-4"
              >
                <h3 className="font-display text-xl font-bold text-royal-deep">
                  {isExistingTreat ? 'Edit Treat' : 'New Treat Product'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    type="text"
                    placeholder="Product Name"
                    value={editingTreat.name || ''}
                    onChange={(e) => setEditingTreat({ ...editingTreat, name: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Pack Size (e.g. Box of 6)"
                    value={editingTreat.description || ''}
                    onChange={(e) =>
                      setEditingTreat({ ...editingTreat, description: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <select
                    value={editingTreat.category || ''}
                    onChange={(e) =>
                      setEditingTreat({ ...editingTreat, category: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
                  >
                    {treatCategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    min={0}
                    placeholder="Price (NGN)"
                    value={editingTreat.priceNgn ?? 0}
                    onChange={(e) =>
                      setEditingTreat({ ...editingTreat, priceNgn: Number(e.target.value) })
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <div className="sm:col-span-2">
                    <ImageField
                      label="Product Photo"
                      value={editingTreat.image || ''}
                      onChange={(image) => setEditingTreat({ ...editingTreat, image })}
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-royal-deep">
                  <input
                    type="checkbox"
                    checked={editingTreat.available !== false}
                    onChange={(e) =>
                      setEditingTreat({ ...editingTreat, available: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#8A00C2]"
                  />
                  Available for ordering
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold"
                  >
                    Save Treat
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTreat(null)}
                    className="px-5 py-2.5 rounded-xl border border-plum-border text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {productSubTab === 'cakes' && editingCake && (
              <form
                onSubmit={(e) => void handleSaveCake(e)}
                className="rounded-2xl bg-white border border-plum-border p-6 space-y-4"
              >
                <h3 className="font-display text-xl font-bold text-royal-deep">
                  {isExistingCake ? 'Edit Cake Design' : 'New Cake Design'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    type="number"
                    min={1}
                    placeholder="Design #"
                    value={editingCake.id ?? 1}
                    onChange={(e) => setEditingCake({ ...editingCake, id: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <select
                    value={editingCake.type || ''}
                    onChange={(e) => setEditingCake({ ...editingCake, type: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
                  >
                    {cakeCategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    min={1}
                    max={6}
                    placeholder="Tiers"
                    value={editingCake.tiers ?? 1}
                    onChange={(e) =>
                      setEditingCake({ ...editingCake, tiers: Number(e.target.value) })
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Frosting / Finish"
                    value={editingCake.frosting || ''}
                    onChange={(e) =>
                      setEditingCake({ ...editingCake, frosting: e.target.value })
                    }
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <input
                    required
                    type="number"
                    min={0}
                    placeholder="Starting Price (NGN)"
                    value={editingCake.priceNgn ?? 35000}
                    onChange={(e) =>
                      setEditingCake({ ...editingCake, priceNgn: Number(e.target.value) })
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                  <div className="sm:col-span-3">
                    <ImageField
                      label="Cake Photo"
                      value={editingCake.img || ''}
                      onChange={(img) => setEditingCake({ ...editingCake, img })}
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-royal-deep">
                  <input
                    type="checkbox"
                    checked={Boolean(editingCake.featured)}
                    onChange={(e) =>
                      setEditingCake({ ...editingCake, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#8A00C2]"
                  />
                  Feature on Home page
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold"
                  >
                    Save Cake
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCake(null)}
                    className="px-5 py-2.5 rounded-xl border border-plum-border text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {productSubTab === 'treats' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {treats.map((t) => (
                  <div key={t.id} className="rounded-2xl bg-white border border-plum-border p-4 flex gap-3.5">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-orchid shrink-0">
                      <SafeImage src={t.image} alt={t.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-ink-muted truncate">{t.category || 'Treat Box'}</p>
                      <h4 className="font-semibold text-sm text-royal-deep truncate">{t.name}</h4>
                      <p className="text-sm font-bold text-royal tabular-nums mt-0.5">
                        {formatNaira(t.priceNgn)}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsExistingTreat(true);
                            setEditingTreat(t);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeTreat(adminHash, t.id);
                              await refreshCatalog();
                              notify(`Removed ${t.name}.`);
                            } catch (err) {
                              notifyError(err);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cakes.map((c) => (
                  <div key={c.docId} className="rounded-2xl bg-white border border-plum-border p-4 flex gap-3.5">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-orchid shrink-0">
                      <SafeImage src={c.img} alt={c.frosting} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-ink-muted truncate">
                        #{c.id} · {c.type} · {c.tiers}T
                      </p>
                      <h4 className="font-semibold text-sm text-royal-deep truncate">{c.frosting}</h4>
                      <p className="text-sm font-bold text-royal tabular-nums mt-0.5">
                        {formatNaira(c.priceNgn || 35000)}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsExistingCake(true);
                            setEditingCake(c);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeCake(adminHash, c.docId);
                              await refreshCatalog();
                              notify(`Removed Cake #${c.id}.`);
                            } catch (err) {
                              notifyError(err);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => void handleAddCategory(e)}
              className="rounded-2xl bg-white border border-plum-border p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                placeholder="New category name (e.g. Anniversary, Cookies, Recipes)"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
              <select
                value={newCategoryScope}
                onChange={(e) =>
                  setNewCategoryScope(e.target.value as CategoryItem['scope'])
                }
                className="px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
              >
                <option value="treat">Treat Category</option>
                <option value="cake">Cake Category</option>
                <option value="blog">Blog Category</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold"
              >
                Add Category
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(
                [
                  { label: 'Cake Categories', list: cakeCategories },
                  { label: 'Treat Categories', list: treatCategories },
                  { label: 'Blog Categories', list: blogCategories },
                ] as const
              ).map((group) => (
                <div key={group.label} className="rounded-2xl bg-white border border-plum-border p-5 space-y-3">
                  <h3 className="font-display text-lg font-bold text-royal-deep">{group.label}</h3>
                  <ul className="divide-y divide-plum-border">
                    {group.list.map((cat) => (
                      <li key={cat.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-ink">{cat.name}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeCategory(adminHash, cat.id);
                              await refreshCatalog();
                              notify(`Deleted ${cat.name}.`);
                            } catch (err) {
                              notifyError(err);
                            }
                          }}
                          className="text-ink-muted hover:text-red-600"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOM SECTIONS BUILDER */}
        {activeTab === 'sections' && (
          <AdminSectionsManager
            adminHash={adminHash}
            sections={sections}
            categories={categories}
            onRefresh={refreshCatalog}
            onNotify={notify}
            onError={notifyError}
            onOpenCategories={() => setActiveTab('categories')}
          />
        )}

        {/* PROMO TICKER & EVENT POPUP */}
        {activeTab === 'promos' && (
          <AdminPromosManager
            adminHash={adminHash}
            siteConfig={siteConfig}
            onRefresh={refreshCatalog}
            onNotify={notify}
            onError={notifyError}
          />
        )}

        {/* BLOG STUDIO */}
        {activeTab === 'blog' && (
          <div className="space-y-6">
            {blogEditorOpen ? (
              <AdminBlogEditor
                adminHash={adminHash}
                initialPost={editingPost}
                blogCategories={blogCategories}
                onCancel={() => {
                  setBlogEditorOpen(false);
                  setEditingPost(null);
                }}
                onSaved={async () => {
                  setBlogEditorOpen(false);
                  setEditingPost(null);
                  await refreshCatalog();
                  notify('Blog article saved successfully!');
                }}
              />
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-royal-deep">
                    Blog Articles ({blogs.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPost(null);
                      setBlogEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark"
                  >
                    <Plus className="w-4 h-4" />
                    Write New Article
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {blogs.map((post) => (
                    <div key={post.id} className="rounded-2xl bg-white border border-plum-border overflow-hidden flex flex-col">
                      <div className="aspect-[16/9] bg-orchid overflow-hidden">
                        <SafeImage src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-5 flex-1 flex flex-col gap-2">
                        <p className="text-xs text-ink-muted">
                          {post.postKind === 'event' ? 'Event Story · ' : ''}
                          {post.category} · {post.published ? 'Published' : 'Draft'} · {post.publishedAt}
                          {post.gallery && post.gallery.length > 0 ? ` · ${post.gallery.length} photos` : ''}
                        </p>
                        <h3 className="font-display text-lg font-bold text-royal-deep leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-xs text-ink-muted line-clamp-2">{post.excerpt}</p>
                        <div className="mt-auto pt-3 flex items-center gap-3 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPost(post);
                              setBlogEditorOpen(true);
                            }}
                            className="inline-flex items-center gap-1 text-royal hover:underline"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <Link to={`/blog/${post.slug}`} className="text-ink-muted hover:text-royal">
                            Preview
                          </Link>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await removeBlogPost(adminHash, post.id);
                                await refreshCatalog();
                                notify(`Deleted "${post.title}".`);
                              } catch (err) {
                                notifyError(err);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline ml-auto"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* SITE & CMS */}
        {activeTab === 'cms' && (
          <div className="space-y-8">
            <form
              onSubmit={(e) => void handleSaveSiteConfig(e)}
              className="rounded-2xl bg-white border border-plum-border p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-royal-deep">
                Brand Copy, Hero &amp; Global WhatsApp Sync
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-royal-deep mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={siteDraft.heroHeadline || ''}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroHeadline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-royal-deep mb-1">Hero Subheadline</label>
                  <textarea
                    rows={2}
                    value={siteDraft.heroSubheadline || ''}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroSubheadline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-royal-deep mb-1">
                    WhatsApp Number (digits only, e.g. 2348034130714)
                  </label>
                  <input
                    type="text"
                    value={siteDraft.whatsappNumber}
                    onChange={(e) => setSiteDraft({ ...siteDraft, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-royal-deep mb-1">Display Phone</label>
                  <input
                    type="text"
                    value={siteDraft.telephone}
                    onChange={(e) => setSiteDraft({ ...siteDraft, telephone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-royal-deep mb-1">
                    Company Email / Gmail (shown as plain text to copy, not direct mailto)
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. yourbakery@gmail.com (leave blank to hide)"
                    value={siteDraft.publicContactEmail}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, publicContactEmail: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-royal-deep mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={siteDraft.instagramUrl}
                    onChange={(e) => setSiteDraft({ ...siteDraft, instagramUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-plum-border">
                  <div>
                    <label className="block text-xs font-semibold text-royal-deep mb-1">
                      Shop Address (shown sitewide &amp; in WhatsApp messages)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={240}
                      placeholder="247 Ipaja Road, Lagos (by Opeki bus stop, by IKEDC/PHCN Ipaja - Alimosho, Lagos State, Nigeria)"
                      value={siteDraft.shopAddress || ''}
                      onChange={(e) => setSiteDraft({ ...siteDraft, shopAddress: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-royal-deep mb-1">
                      Google Maps Search Query (used for map pin &amp; driving routes)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={240}
                      placeholder="247 Ipaja Road, Ipaja, Alimosho, Lagos, Nigeria"
                      value={siteDraft.shopMapQuery || ''}
                      onChange={(e) => setSiteDraft({ ...siteDraft, shopMapQuery: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
                    />
                  </div>
                </div>

                {/* Additional Social Media Links */}
                <div className="md:col-span-2 space-y-3 pt-2 border-t border-plum-border">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-royal-deep">
                        Additional Social Media Links
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Add TikTok, Facebook, X, YouTube, Pinterest, or website links alongside
                        Instagram.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const current = siteDraft.socialLinks || [];
                        if (current.length >= 10) return;
                        setSiteDraft({
                          ...siteDraft,
                          socialLinks: [
                            ...current,
                            {
                              id: `social-${Date.now()}`,
                              platform: 'tiktok',
                              label: 'TikTok',
                              url: 'https://',
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orchid border border-plum-border text-xs font-semibold text-royal hover:bg-blush-pop shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Link
                    </button>
                  </div>

                  {(siteDraft.socialLinks || []).length === 0 ? (
                    <p className="text-xs text-ink-muted italic">
                      No extra social links added yet. Instagram is already active above.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {(siteDraft.socialLinks || []).map((social, idx) => (
                        <div
                          key={social.id || idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                        >
                          <select
                            value={social.platform}
                            onChange={(e) => {
                              const nextPlatform = e.target.value as SocialLink['platform'];
                              const next = [...(siteDraft.socialLinks || [])];
                              next[idx] = { ...next[idx], platform: nextPlatform };
                              setSiteDraft({ ...siteDraft, socialLinks: next });
                            }}
                            className="sm:col-span-3 px-3 py-2 rounded-xl border border-plum-border text-xs bg-white"
                          >
                            <option value="tiktok">TikTok</option>
                            <option value="facebook">Facebook</option>
                            <option value="x">X (Twitter)</option>
                            <option value="youtube">YouTube</option>
                            <option value="pinterest">Pinterest</option>
                            <option value="instagram">Instagram</option>
                            <option value="website">Website</option>
                            <option value="other">Other</option>
                          </select>
                          <input
                            type="text"
                            maxLength={40}
                            placeholder="Label (e.g. TikTok)"
                            value={social.label}
                            onChange={(e) => {
                              const next = [...(siteDraft.socialLinks || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setSiteDraft({ ...siteDraft, socialLinks: next });
                            }}
                            className="sm:col-span-3 px-3 py-2 rounded-xl border border-plum-border text-xs"
                          />
                          <input
                            type="url"
                            placeholder="https://..."
                            value={social.url}
                            onChange={(e) => {
                              const next = [...(siteDraft.socialLinks || [])];
                              next[idx] = { ...next[idx], url: e.target.value };
                              setSiteDraft({ ...siteDraft, socialLinks: next });
                            }}
                            className="sm:col-span-5 px-3 py-2 rounded-xl border border-plum-border text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (siteDraft.socialLinks || []).filter((_, i) => i !== idx);
                              setSiteDraft({ ...siteDraft, socialLinks: next });
                            }}
                            aria-label={`Remove ${social.label || 'social link'}`}
                            className="sm:col-span-1 p-2 text-ink-muted hover:text-red-600 justify-self-end"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="md:col-span-2 pt-1">
                  <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-royal-deep cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(siteDraft.christmasMode)}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, christmasMode: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#8A00C2]"
                    />
                    <Snowflake className="w-4 h-4 text-royal" />
                    Enable sitewide Christmas Mode (holiday ribbon, snowfall &amp; festive sparkles)
                  </label>
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                Save &amp; Sync Globally
              </button>
            </form>

            {/* Flavors Manager */}
            <div className="rounded-2xl bg-white border border-plum-border p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-royal-deep">Flavors &amp; Fillings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {flavors.map((f) => (
                  <div key={f.id} className="rounded-xl border border-plum-border p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full border border-plum-border shrink-0" style={{ backgroundColor: f.color }} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-royal-deep truncate">{f.name}</p>
                        <p className="text-xs text-ink-muted capitalize">{f.kind}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeFlavor(adminHash, f.id);
                        await refreshCatalog();
                        notify(`Removed ${f.name}.`);
                      }}
                      className="text-ink-muted hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await upsertFlavor(adminHash, { ...newFlavor, id: newFlavor.name }, false);
                  setNewFlavor({ ...newFlavor, name: '', description: '' });
                  await refreshCatalog();
                  notify('Added flavor.');
                }}
                className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2"
              >
                <input required placeholder="Flavor name" value={newFlavor.name} onChange={(e) => setNewFlavor({ ...newFlavor, name: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <select value={newFlavor.kind} onChange={(e) => setNewFlavor({ ...newFlavor, kind: e.target.value as 'sponge' | 'filling' })} className="px-3 py-2 rounded-xl border border-plum-border text-sm bg-white">
                  <option value="sponge">Sponge</option>
                  <option value="filling">Filling</option>
                </select>
                <input type="color" value={newFlavor.color} onChange={(e) => setNewFlavor({ ...newFlavor, color: e.target.value, accentColor: e.target.value })} className="h-10 w-full rounded-xl border border-plum-border" />
                <input required placeholder="Short note" value={newFlavor.description} onChange={(e) => setNewFlavor({ ...newFlavor, description: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-orchid text-royal font-semibold text-sm hover:bg-blush-pop">Add</button>
              </form>
            </div>

            {/* FAQs Manager */}
            <div className="rounded-2xl bg-white border border-plum-border p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-royal-deep">Delivery FAQs</h3>
              <div className="space-y-2.5">
                {faqs.map((faq) => (
                  <div key={faq.id} className="rounded-xl border border-plum-border p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-royal-deep">{faq.question}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{faq.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeFaq(adminHash, faq.id);
                        await refreshCatalog();
                        notify('FAQ deleted.');
                      }}
                      className="text-ink-muted hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await upsertFaq(adminHash, { ...newFaq, id: `faq-${Date.now()}` }, false);
                  setNewFaq({ id: '', question: '', answer: '', sortOrder: faqs.length + 1 });
                  await refreshCatalog();
                  notify('FAQ added.');
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2"
              >
                <input required placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <input required placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-orchid text-royal font-semibold text-sm hover:bg-blush-pop">Add FAQ</button>
              </form>
            </div>

            {/* Testimonials Manager */}
            <div className="rounded-2xl bg-white border border-plum-border p-6 space-y-4">
              <h3 className="font-display text-xl font-bold text-royal-deep">Customer Testimonials</h3>
              <div className="space-y-2.5">
                {testimonials.map((t) => (
                  <div key={t.id} className="rounded-xl border border-plum-border p-3.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-ink">“{t.text}”</p>
                      <p className="text-xs font-semibold text-royal mt-1">{t.author} · {t.rating}/5</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeTestimonial(adminHash, t.id);
                        await refreshCatalog();
                        notify('Review deleted.');
                      }}
                      className="text-ink-muted hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await upsertTestimonial(adminHash, { ...newReview, id: `rev-${Date.now()}` }, false);
                  setNewReview({ id: '', text: '', author: '', rating: 5, sortOrder: testimonials.length + 1 });
                  await refreshCatalog();
                  notify('Review added.');
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2"
              >
                <input required placeholder="Customer quote" value={newReview.text} onChange={(e) => setNewReview({ ...newReview, text: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <input required placeholder="Author name" value={newReview.author} onChange={(e) => setNewReview({ ...newReview, author: e.target.value })} className="px-3 py-2 rounded-xl border border-plum-border text-sm" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-orchid text-royal font-semibold text-sm hover:bg-blush-pop">Add Review</button>
              </form>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-royal-deep">
                Guest Order Inquiries ({orders.length})
              </h2>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-plum-border bg-white text-xs font-semibold text-royal-deep hover:bg-orchid"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-plum-border p-12 text-center text-sm text-ink-muted">
                No WhatsApp order inquiries logged yet.
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-2xl bg-white border border-plum-border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-ink-muted capitalize">
                        {order.kind.replace('_', ' ')} {order.deliveryType ? `· ${order.deliveryType}` : ''} {order.deliveryDate ? `· ${order.deliveryDate}` : ''}
                      </p>
                      <h3 className="font-display text-lg font-bold text-royal-deep">{order.itemName}</h3>
                      <p className="text-xs text-ink-muted max-w-2xl">{order.summary}</p>
                      {typeof order.priceNgn === 'number' && (
                        <p className="text-sm font-bold text-royal tabular-nums">{formatNaira(order.priceNgn)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={order.status}
                        onChange={async (e) => {
                          await updateOrderStatusAdmin(adminHash, order.id, e.target.value as OrderStatus);
                          await loadOrders();
                          notify('Order status updated.');
                        }}
                        className="px-3 py-2 rounded-xl border border-plum-border text-xs font-semibold bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await removeOrderAdmin(adminHash, order.id);
                          await loadOrders();
                          notify('Order deleted.');
                        }}
                        className="p-2 text-ink-muted hover:text-red-600"
                        aria-label="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECURITY / CHANGE PASSCODE */}
        {activeTab === 'security' && (
          <form
            onSubmit={(e) => void handleChangePasscode(e)}
            className="max-w-lg rounded-2xl bg-white border border-plum-border p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-royal-deep">
              Change Admin Passcode
            </h2>
            <p className="text-sm text-ink-muted">
              Passcodes are stored as salted SHA-256 digests in Firestore. Updating it here takes
              effect instantly across every device—no redeployment required.
            </p>
            <input
              required
              type="password"
              placeholder="Current Passcode"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
            <input
              required
              type="password"
              placeholder="New Passcode (min 6 characters)"
              value={nextPass}
              onChange={(e) => setNextPass(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
            <input
              required
              type="password"
              placeholder="Confirm New Passcode"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              {busy ? 'Updating...' : 'Update Passcode Everywhere'}
            </button>
          </form>
        )}

        {/* EXPORT */}
        {activeTab === 'export' && (
          <div className="max-w-xl rounded-2xl bg-white border border-plum-border p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-royal-deep">
              Export SEO Catalog Snapshot
            </h2>
            <p className="text-sm text-ink-muted">
              Download the latest products, categories, blogs, flavors, FAQs, and WhatsApp config
              as <code>catalog.json</code> to commit into your repo for refreshed static search
              indexes on Vercel.
            </p>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark"
            >
              <Download className="w-4 h-4" />
              Download catalog.json
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
