import { useState, useEffect } from 'react';
import { getProfile, saveProfile, isProfileComplete, addToHistory } from './utils/profile';
import Landing from './components/Landing';
import ProfileSetup from './components/ProfileSetup';
import SearchScreen from './components/SearchScreen';
import ResultCard from './components/ResultCard';
import History from './components/History';
import BarcodeScanner from './components/BarcodeScanner';
import ProductNotFound from './components/ProductNotFound';
import CompareView from './components/CompareView';
import './App.css';

function App() {
  const [screen, setScreen] = useState('landing');
  const [profile, setProfile] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [notFoundBarcode, setNotFoundBarcode] = useState(null);
  const [screenStack, setScreenStack] = useState([]);

  useEffect(() => {
    const stored = getProfile();
    if (isProfileComplete(stored)) {
      setProfile(stored);
      setScreen('search');
    }
  }, []);

  function navigate(to) {
    setScreenStack(prev => [...prev, screen]);
    setScreen(to);
  }

  function goBack() {
    const prev = screenStack[screenStack.length - 1] || 'search';
    setScreenStack(s => s.slice(0, -1));
    setScreen(prev);
  }

  function handleGetStarted() {
    if (isProfileComplete(profile)) {
      setScreen('search');
    } else {
      setScreen('profile');
    }
  }

  function handleProfileComplete(newProfile) {
    saveProfile(newProfile);
    setProfile(newProfile);
    setScreen('search');
    setScreenStack([]);
  }

  function handleSelectProduct(product) {
    setSelectedProduct(product);
    addToHistory(profile, product.id);
    setProfile({ ...profile });
    navigate('result');
  }

  function handleScanResult(product) {
    setSelectedProduct(product);
    addToHistory(profile, product.id);
    setProfile({ ...profile });
    // Replace scanner screen with result
    setScreen('result');
  }

  function handleScanNotFound(barcode) {
    setNotFoundBarcode(barcode);
    setScreen('notfound');
  }

  switch (screen) {
    case 'landing':
      return <Landing onGetStarted={handleGetStarted} />;

    case 'profile':
      return <ProfileSetup onComplete={handleProfileComplete} />;

    case 'search':
      return (
        <SearchScreen
          profile={profile}
          onSelectProduct={handleSelectProduct}
          onOpenHistory={() => navigate('history')}
          onOpenScanner={() => navigate('scanner')}
        />
      );

    case 'result':
      return (
        <ResultCard
          product={selectedProduct}
          profile={profile}
          onBack={goBack}
          onSelectProduct={handleSelectProduct}
          onCompare={() => navigate('compare')}
        />
      );

    case 'history':
      return (
        <History
          profile={profile}
          onBack={goBack}
          onSelectProduct={handleSelectProduct}
        />
      );

    case 'scanner':
      return (
        <BarcodeScanner
          onProductFound={handleScanResult}
          onNotFound={handleScanNotFound}
          onClose={goBack}
        />
      );

    case 'notfound':
      return (
        <ProductNotFound
          barcode={notFoundBarcode}
          onClose={() => { setScreen('search'); setScreenStack([]); }}
        />
      );

    case 'compare':
      return (
        <CompareView
          product={selectedProduct}
          profile={profile}
          onBack={goBack}
          onSelectProduct={handleSelectProduct}
        />
      );

    default:
      return <Landing onGetStarted={handleGetStarted} />;
  }
}

export default App;
