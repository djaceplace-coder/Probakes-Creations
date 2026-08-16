import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Builder from './pages/Builder';
import Flavors from './pages/Flavors';
import Delivery from './pages/Delivery';
import Treats from './pages/Treats';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="treats" element={<Treats />} />
          <Route path="builder" element={<Builder />} />
          <Route path="flavors" element={<Flavors />} />
          <Route path="delivery" element={<Delivery />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

