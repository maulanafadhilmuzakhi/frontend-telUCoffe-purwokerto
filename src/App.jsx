import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import KasirView from './components/KasirView';
import BaristaView from './components/BaristaView';
import StokView from './components/StokView';
import ForecastView from './components/ForecastView';
import LoginView from './components/LoginView';
import { CoffeeApiService } from './services/api';

const canCashier = (user) => user?.role === 'cashier' || user?.role === 'manager';
const canBarista = (user) => user?.role === 'barista' || user?.role === 'manager';
const canManager = (user) => user?.role === 'manager';

function tabForUser(tab, currentUser) {
  if (tab === 'forecast' && !canManager(currentUser)) return 'kasir';
  if (tab === 'barista' && !canBarista(currentUser)) return 'kasir';
  if (tab === 'kasir' && !canCashier(currentUser)) return canBarista(currentUser) ? 'barista' : 'stok';
  return tab;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('kasir');
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dataError, setDataError] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [menus, setMenus] = useState([]);
  const [orders, setOrders] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [forecastError, setForecastError] = useState('');
  const [cart, setCart] = useState({});
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const toastTimer = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3500);
  }, []);

  const loadData = useCallback(async (currentUser) => {
    if (!currentUser) return;
    setRefreshing(true);
    try {
      const [ingredientList, menuList] = await Promise.all([
        CoffeeApiService.fetchIngredients(),
        CoffeeApiService.fetchMenus(),
      ]);
      setIngredients(ingredientList);
      setMenus(menuList);

      if (canBarista(currentUser)) {
        setOrders(await CoffeeApiService.fetchOrders());
      }

      if (canManager(currentUser)) {
        try {
          setForecast(await CoffeeApiService.fetchForecast());
          setForecastError('');
        } catch (error) {
          setForecast(null);
          setForecastError(
            error.code === 'FORECAST_NOT_CONFIGURED'
              ? 'Layanan forecasting belum dikonfigurasi di backend (DS_FORECAST_URL).'
              : error.message,
          );
        }
      }
      setDataError('');
    } catch (error) {
      if (error.status === 401) {
        setUser(null);
        setAuthError('Sesi berakhir. Silakan masuk kembali.');
      } else {
        setDataError(error.message);
      }
    } finally {
      setRefreshing(false);
      setDataLoading(false);
    }
  }, []);

  // Cek sesi yang tersimpan di cookie saat halaman dibuka.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await CoffeeApiService.initCsrf();
        const currentUser = await CoffeeApiService.me();
        if (cancelled) return;
        setUser(currentUser);
        setActiveTab((tab) => tabForUser(tab, currentUser));
        await loadData(currentUser);
      } catch (error) {
        if (!cancelled && error.status !== 401) setAuthError(error.message);
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
          setDataLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadData]);

  // Sinkronisasi berkala dari database backend (bukan state lokal).
  useEffect(() => {
    if (!user) return undefined;
    const timer = setInterval(() => loadData(user), 20000);
    return () => clearInterval(timer);
  }, [user, loadData]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const authenticate = async (action) => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const currentUser = await action();
      setUser(currentUser);
      setActiveTab((tab) => tabForUser(tab, currentUser));
      await loadData(currentUser);
      showToast(`👋 Selamat datang, ${currentUser.fullName}`);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = (email, password) => authenticate(() => CoffeeApiService.login(email, password));
  const handleRegister = (payload) => authenticate(() => CoffeeApiService.register(payload));

  const handleLogout = async () => {
    setBusy(true);
    try {
      await CoffeeApiService.logout();
      setUser(null);
      setActiveTab('kasir');
      setIngredients([]);
      setMenus([]);
      setOrders([]);
      setForecast(null);
      setForecastError('');
      setCart({});
      showToast('👋 Berhasil keluar.');
    } catch (error) {
      showToast(`⚠️ ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const getMaxServings = (menu) => {
    const recipe = menu?.recipe || {};
    let minimum = Infinity;
    let missing = null;

    for (const [ingredientId, amount] of Object.entries(recipe)) {
      const ingredient = ingredients.find((item) => item.id === ingredientId);
      if (!ingredient || !amount) continue;
      const possible = Math.floor(ingredient.stock / amount);
      if (possible < minimum) minimum = possible;
      if (possible === 0 && !missing) missing = ingredient.name;
    }

    const computed = minimum === Infinity ? 0 : minimum;
    return {
      max: typeof menu?.maxPortions === 'number' ? menu.maxPortions : computed,
      missing,
    };
  };

  const handleAddToCart = (menuId) => {
    const menu = menus.find((item) => item.id === menuId);
    const { max } = getMaxServings(menu);
    const currentQty = cart[menuId] || 0;
    if (currentQty < max) {
      setCart({ ...cart, [menuId]: currentQty + 1 });
    } else {
      showToast('⚠️ Jumlah pesanan sudah mencapai batas stok bahan baku!');
    }
  };

  const handleUpdateQty = (menuId, delta) => {
    const menu = menus.find((item) => item.id === menuId);
    const { max } = getMaxServings(menu);
    const nextQty = (cart[menuId] || 0) + delta;
    const updated = { ...cart };
    if (nextQty <= 0) {
      delete updated[menuId];
    } else if (nextQty <= max) {
      updated[menuId] = nextQty;
    } else {
      showToast('⚠️ Jumlah pesanan melebihi stok yang tersedia!');
    }
    setCart(updated);
  };

  const handleCheckout = async (paymentMethod, notes) => {
    if (!canCashier(user) || Object.keys(cart).length === 0) return;
    setBusy(true);
    try {
      const result = await CoffeeApiService.submitTransaction({
        items: cart,
        paymentMethod,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      setCart({});
      showToast(`✅ Transaksi ${result.transaction_id} berhasil. Stok terpotong otomatis.`);
      await loadData(user);
    } catch (error) {
      showToast(`⚠️ ${error.message}`);
      if (error.status === 401) {
        setUser(null);
        setAuthError('Sesi berakhir. Silakan masuk kembali.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRestock = async (ingredientId, amount) => {
    setBusy(true);
    try {
      const result = await CoffeeApiService.restockIngredient(ingredientId, amount);
      showToast(`📦 Restock berhasil. Stok sekarang ${result.updated_stock}.`);
      await loadData(user);
    } catch (error) {
      showToast(`⚠️ ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAdvanceOrder = async (orderId, status) => {
    setBusy(true);
    try {
      await CoffeeApiService.updateOrderStatus(orderId, status);
      showToast(`✅ Status ${orderId} diperbarui menjadi ${status}.`);
      await loadData(user);
    } catch (error) {
      showToast(`⚠️ ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-sm font-semibold text-gray-600">
        Memeriksa sesi...
      </div>
    );
  }

  if (!user) {
    return <LoginView onLogin={handleLogin} onRegister={handleRegister} busy={authBusy} error={authError} />;
  }

  const criticalIngredients = ingredients.filter((ingredient) => ingredient.stock <= ingredient.min);
  const activeBaristaCount = orders.filter((order) => order.status !== 'Selesai').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeBaristaCount={activeBaristaCount}
        user={user}
        onLogout={handleLogout}
        onRefresh={() => loadData(user)}
        refreshing={refreshing}
      />

      {dataError && (
        <div className="bg-red-100 border-b border-red-300 px-4 sm:px-6 py-2.5 text-xs font-semibold text-red-800">
          {dataError} ·{' '}
          <button className="underline" onClick={() => loadData(user)}>
            coba lagi
          </button>
        </div>
      )}

      {criticalIngredients.length > 0 && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-medium">
              <span className="px-2 py-0.5 rounded bg-amber-600 text-white font-bold text-[10px]">PERINGATAN STOK</span>
              <span>
                Bahan kritis:{' '}
                <strong>{criticalIngredients.map((item) => `${item.name} (${item.stock} ${item.unit})`).join(', ')}</strong>
              </span>
            </div>
            <button
              onClick={() => setActiveTab('stok')}
              className="font-bold text-amber-900 underline hover:text-amber-700"
            >
              Cek Dasbor Stok →
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#2C1E16] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl border border-amber-500/40 max-w-[90vw] text-center">
          {toast}
        </div>
      )}

      {dataLoading ? (
        <div className="flex-1 flex items-center justify-center text-sm font-semibold text-gray-500">Memuat data...</div>
      ) : (
        <>
          {activeTab === 'kasir' &&
            (canCashier(user) ? (
              <KasirView
                menus={menus}
                cart={cart}
                getMaxServings={getMaxServings}
                onAddToCart={handleAddToCart}
                onUpdateQty={handleUpdateQty}
                onClearCart={() => setCart({})}
                onCheckout={handleCheckout}
                busy={busy}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                Halaman kasir hanya untuk Kasir dan Manajer.
              </div>
            ))}

          {activeTab === 'barista' && canBarista(user) && (
            <BaristaView
              queue={orders}
              onAdvanceOrder={handleAdvanceOrder}
              onRefresh={() => loadData(user)}
              refreshing={refreshing}
              busy={busy}
            />
          )}

          {activeTab === 'stok' && (
            <StokView
              ingredients={ingredients}
              onRestock={handleRestock}
              canRestock={canManager(user)}
              onRefresh={() => loadData(user)}
              refreshing={refreshing}
              busy={busy}
            />
          )}

          {activeTab === 'forecast' && canManager(user) && (
            forecast ? (
              <ForecastView forecast={forecast} />
            ) : (
              <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5">
                <div className="bg-white rounded-2xl border border-amber-300 p-8 text-center">
                  <h2 className="font-bold text-lg text-[#2C1E16]">Prediksi Kebutuhan Stok</h2>
                  <p className="text-sm text-gray-500 mt-2">{forecastError || 'Data prediksi belum tersedia.'}</p>
                  <button
                    onClick={() => loadData(user)}
                    className="mt-4 px-4 py-2 rounded-xl bg-[#C87D4B] text-white text-xs font-bold"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
