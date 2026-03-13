// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { MediaProvider } from './contexts/MediaContext';
import { CommunityProvider } from './contexts/CommunityContext';
import { FirebaseProvider } from './contexts/FirebaseContext'; // ADD THIS IMPORT
import Navbar from './components/Layout/Navbar/Navbar';
import Footer from './components/Layout/Footer/Footer';
import Home from './pages/Home/Home';
import Bible from './pages/Bible/Bible';
import LiveStream from './pages/LiveStream/LiveStream';
// import JoinStream from './pages/JoinStream/JoinStream';
import Media from './pages/Media/Media';
import Devotions from './pages/Devotions/Devotions';
import Giving from './pages/Giving/Giving';
import Prayer from './pages/Prayer/Prayer';
import Community from './pages/Community/Community';
import Events from './pages/Events/Events';
import Settings from './pages/Settings/Settings';
import Help from './pages/Help/Help';
import Admin from './pages/Admin/Admin';
import Auth from './pages/Auth/Auth';
import './styles/global.css';

function App() {
  return (
    <FirebaseProvider>
      <AuthProvider>
        {/* <StreamProvider> */}
        <MediaProvider>
          <CommunityProvider>
            <Router>
              <div className="app">
                <Navbar />
                <main className="main-content">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/bible" element={<Bible />} />
                    <Route path="/live" element={<LiveStream />} />
                    {/* <Route path="/live/:streamId" element={<JoinStream />} /> */}
                    <Route path="/media" element={<Media />} />
                    <Route path="/devotions" element={<Devotions />} />
                    <Route path="/giving" element={<Giving />} />
                    <Route path="/prayer" element={<Prayer />} />
                    <Route path="/community" element={<Community />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/help" element={<Help />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/auth" element={<Auth />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </Router>
          </CommunityProvider>
        </MediaProvider>
        {/* </StreamProvider> */}
      </AuthProvider>
    </FirebaseProvider>
  );
}

export default App;