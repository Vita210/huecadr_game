import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import HueSwap from './pages/HueSwap.jsx';
import Huedle from './pages/Huedle.jsx';
import OffHue from './pages/OffHue.jsx';
import HueEcho from './pages/HueEcho.jsx';
import HueHunt from './pages/HueHunt.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hue-swap" element={<HueSwap />} />
        <Route path="/huedle" element={<Huedle />} />
        <Route path="/off-hue" element={<OffHue />} />
        <Route path="/hue-echo" element={<HueEcho />} />
        <Route path="/hue-hunt" element={<HueHunt />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
