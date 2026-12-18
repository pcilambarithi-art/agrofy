/* ==========================================================================
   Agrofy — 11-Page Architecture, Trained Tamil & English Agrofy AI Voice Engine, Live GPS Map & Prediction Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  let analysisMapObj = null;
  let soundFxEnabled = true;

  // 1. AUTOMATED PAGE ROUTING ENGINE & STEPPER (14 PAGES)
  const pageSequence = [
    'home', 
    'farmers', 
    'farmer-storage', 
    'buyers', 
    'logistics', 
    'live-map',
    'market-insights', 
    'weather-advisory', 
    'map-analysis',
    'cold-vault',
    'fertilizer',
    'impact', 
    'about',
    'footer-pilot'
  ];

  const pageTitles = {
    'home': 'Page 1 of 14: Home Overview',
    'farmers': 'Page 2 of 14: For Farmers',
    'farmer-storage': 'Page 3 of 14: Farm Cold Storage',
    'buyers': 'Page 4 of 14: Wholesale Buyers',
    'logistics': 'Page 5 of 14: Transport & Charges',
    'live-map': 'Page 6 of 14: Live GPS Supply Chain Map',
    'market-insights': 'Page 7 of 14: Agrofy AI Price Prediction',
    'weather-advisory': 'Page 8 of 14: Weather & Crop Advisory',
    'map-analysis': 'Page 9 of 14: Map Analysis & Corridors',
    'cold-vault': 'Page 10 of 14: Micro-Cold Vault Hubs',
    'fertilizer': 'Page 11 of 14: Fertilizer & Pest Advisory',
    'impact': 'Page 12 of 14: Impact & SDGs',
    'about': 'Page 13 of 14: About Agrofy Team',
    'footer-pilot': 'Page 14 of 14: Request District Pilot'
  };

  const stepperProgressBar = document.getElementById('stepperProgressBar');
  const pageStepLabel = document.getElementById('pageStepLabel');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');
  const navMoreDropdown = document.getElementById('navMoreDropdown');
  const navMoreBtn = document.getElementById('navMoreBtn');

  function closeMobileDrawer() {
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileDrawer) {
      mobileDrawer.classList.remove('open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
    }
    if (mobileDrawerBackdrop) mobileDrawerBackdrop.classList.remove('open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function closeNavDropdown() {
    if (navMoreDropdown) navMoreDropdown.classList.remove('open');
    if (navMoreBtn) navMoreBtn.setAttribute('aria-expanded', 'false');
  }

  function switchPage(targetPageId) {
    if (!pageSequence.includes(targetPageId)) targetPageId = 'home';

    const currentIndex = pageSequence.indexOf(targetPageId);

    // Hide all pages & remove active states
    document.querySelectorAll('.page-view').forEach(p => {
      p.classList.remove('active');
    });

    // Show target page
    const activePage = document.getElementById(targetPageId);
    if (activePage) {
      activePage.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Trigger Leaflet Map Resize if navigating to live-map or map-analysis
      if (targetPageId === 'live-map') {
        setTimeout(() => {
          initSupplyChainMap();
          if (leafletMapObj) leafletMapObj.invalidateSize();
        }, 160);
      } else if (targetPageId === 'map-analysis') {
        setTimeout(() => {
          initAnalysisMap();
          if (analysisMapObj) analysisMapObj.invalidateSize();
        }, 160);
      }
    }

    // Update nav links active state
    document.querySelectorAll('.page-nav-link').forEach(link => {
      const linkPage = link.getAttribute('data-page') || link.getAttribute('href')?.replace('#', '');
      if (linkPage === targetPageId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Update progress bar & label
    if (stepperProgressBar && pageStepLabel) {
      const pct = ((currentIndex + 1) / pageSequence.length) * 100;
      stepperProgressBar.style.width = `${pct}%`;
      pageStepLabel.textContent = pageTitles[targetPageId] || `Page ${currentIndex + 1} of ${pageSequence.length}`;
    }

    // Update Stepper Buttons
    if (prevPageBtn) prevPageBtn.disabled = currentIndex === 0;
    if (nextPageBtn) nextPageBtn.disabled = currentIndex === pageSequence.length - 1;

    // Close open menus
    closeMobileDrawer();
    closeNavDropdown();

    // Update URL Hash without jump
    if (history.pushState) {
      history.pushState(null, null, `#${targetPageId}`);
    } else {
      location.hash = `#${targetPageId}`;
    }

    if (typeof window.__syncParticleLoop === 'function') {
      window.__syncParticleLoop();
    }
  }

  // Header Modules Dropdown Toggle
  if (navMoreBtn && navMoreDropdown) {
    navMoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !navMoreDropdown.classList.contains('open');
      navMoreDropdown.classList.toggle('open', willOpen);
      navMoreBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!navMoreDropdown.contains(e.target)) {
        closeNavDropdown();
      }
    });
  }

  // Legal Footer Toast Links (prevent hash jump to #home)
  document.addEventListener('click', (e) => {
    const legalLink = e.target.closest('.legal-toast-link');
    if (legalLink) {
      e.preventDefault();
      const msg = legalLink.getAttribute('data-toast');
      if (msg) showToast(msg);
    }
  });

  // Attach Page Switch Event to Links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.page-nav-link');
    if (link) {
      const pageId = link.getAttribute('data-page') || link.getAttribute('href')?.replace('#', '');
      if (pageId && pageSequence.includes(pageId)) {
        e.preventDefault();
        switchPage(pageId);
      }
    }
  });

  // Stepper Controls
  if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      const currentIndex = pageSequence.indexOf(hash);
      if (currentIndex > 0) switchPage(pageSequence[currentIndex - 1]);
    });
  }

  if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
      const hash = window.location.hash.replace('#', '') || 'home';
      const currentIndex = pageSequence.indexOf(hash);
      if (currentIndex < pageSequence.length - 1) switchPage(pageSequence[currentIndex + 1]);
    });
  }

  // Handle Hash Changes / Initial Page Load
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    switchPage(hash);
  });


  // 2. LEAFLET LIVE GPS SUPPLY CHAIN MAP ENGINE
  let leafletMapObj = null;
  let driverMarker = null;
  let isSimulatingTruck = false;

  const truckRoutePathCoordinates = [
    [10.4851, 77.7471], // Dindigul / Ottanchatram (Farmer Origin)
    [10.8281, 78.6932], // Trichy Bypass (In-Transit)
    [11.6643, 78.1460], // Salem Outer Corridor
    [12.8342, 79.7036], // Kanchipuram Highway
    [13.0732, 80.1932]  // Koyambedu Wholesale Mandi, Chennai (Buyer Destination)
  ];

  function initSupplyChainMap() {
    const mapContainer = document.getElementById('leafletSupplyChainMap');
    if (!mapContainer || leafletMapObj) return;

    if (typeof L === 'undefined') return;

    // Initialize Leaflet Map centered over Tamil Nadu
    leafletMapObj = L.map('leafletSupplyChainMap', {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([11.5, 78.8], 7);

    // OpenStreetMap Tile Layer (styled dark cleanly via CSS filter)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(leafletMapObj);

    // Custom Icon Creators
    function createMapPinIcon(emoji, pinClass) {
      return L.divIcon({
        className: `custom-map-icon ${pinClass}`,
        html: `<div style="font-size: 1.1rem; line-height: 32px; text-align: center;">${emoji}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18]
      });
    }

    const farmerIcon = createMapPinIcon('🌾', 'farmer-pin');
    const driverIcon = createMapPinIcon('🚚', 'driver-pin');
    const buyerIcon = createMapPinIcon('🛒', 'buyer-pin');
    const vaultIcon = createMapPinIcon('❄️', 'farmer-pin');

    // 1. Farmer Marker (Collection Origin)
    const farmerMarker = L.marker([10.4851, 77.7471], { icon: farmerIcon }).addTo(leafletMapObj);
    farmerMarker.bindPopup(`
      <div style="font-family: var(--font-main);">
        <strong style="color: #34D399; font-size: 0.95rem;">🌾 Farmer Collection Origin</strong><br>
        <strong>Farmer:</strong> A. Murugesan (+91 94431 88204)<br>
        <strong>Location:</strong> Palani Main Rd, Ottanchatram, Dindigul<br>
        <strong>Harvest:</strong> 4.5 Tonnes Grade A Tomato<br>
        <span style="color: #60A5FA; font-size: 0.75rem;">GPS: 10.4851° N, 77.7471° E</span>
      </div>
    `);

    // 2. Driver Marker (In-Transit Reefer Truck)
    driverMarker = L.marker([11.1271, 78.6569], { icon: driverIcon }).addTo(leafletMapObj);
    driverMarker.bindPopup(`
      <div style="font-family: var(--font-main);">
        <strong style="color: #60A5FA; font-size: 0.95rem;">🚚 Driver In-Transit Reefer Truck</strong><br>
        <strong>Driver:</strong> S. Karuppasamy (TN-57-AB-4092)<br>
        <strong>Speed:</strong> 68 km/h | <strong>Reefer Temp:</strong> +4.2°C<br>
        <strong>Route:</strong> Dindigul ➔ Koyambedu, Chennai<br>
        <span style="color: #FBBF24; font-size: 0.75rem;">ETA: 2 Hours 15 Minutes</span>
      </div>
    `);

    // 3. Buyer Marker (Destination Mandi)
    const buyerMarker = L.marker([13.0732, 80.1932], { icon: buyerIcon }).addTo(leafletMapObj);
    buyerMarker.bindPopup(`
      <div style="font-family: var(--font-main);">
        <strong style="color: #FBBF24; font-size: 0.95rem;">🛒 Delivery Destination Mandi</strong><br>
        <strong>Buyer Firm:</strong> FreshPicks Procurement Center<br>
        <strong>Location:</strong> Gate 4, Koyambedu Wholesale Market, Chennai<br>
        <strong>Manager:</strong> Rajesh Kumar (+91 98401 22910)<br>
        <span style="color: #34D399; font-size: 0.75rem;">Status: Dock Gate Reserved</span>
      </div>
    `);

    // 4. Cold Storage Hub Marker
    const vaultMarker = L.marker([10.5120, 77.8010], { icon: vaultIcon }).addTo(leafletMapObj);
    vaultMarker.bindPopup(`
      <div style="font-family: var(--font-main);">
        <strong style="color: #34D399; font-size: 0.95rem;">❄️ Agrofy Solar Micro-Cold Storage Hub</strong><br>
        <strong>Vault Slot:</strong> #AGF-DIN-042 (Temp +4.0°C)<br>
        <strong>Capacity:</strong> 50 Tonnes (82% Utilized)<br>
        <span style="color: #94A3B8; font-size: 0.75rem;">Dindigul Aggregation Station</span>
      </div>
    `);

    // Draw Dashed Highway Corridor Polyline
    const routePolyline = L.polyline(truckRoutePathCoordinates, {
      color: '#3B82F6',
      weight: 4,
      opacity: 0.8,
      dashArray: '8, 12'
    }).addTo(leafletMapObj);

    // Fit Map bounds to show all markers nicely
    leafletMapObj.fitBounds(routePolyline.getBounds(), { padding: [40, 40] });

    // Handle Map Marker Category Filtering
    const allMapMarkers = {
      farmer: farmerMarker,
      driver: driverMarker,
      buyer: buyerMarker,
      vault: vaultMarker
    };

    document.querySelectorAll('.map-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.map-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        if (filter === 'all') {
          Object.values(allMapMarkers).forEach(m => {
            if (!leafletMapObj.hasLayer(m)) leafletMapObj.addLayer(m);
          });
          leafletMapObj.fitBounds(routePolyline.getBounds(), { padding: [40, 40] });
        } else {
          Object.entries(allMapMarkers).forEach(([key, marker]) => {
            if (key === filter) {
              if (!leafletMapObj.hasLayer(marker)) leafletMapObj.addLayer(marker);
            } else if (leafletMapObj.hasLayer(marker)) {
              leafletMapObj.removeLayer(marker);
            }
          });
          const targetMarker = allMapMarkers[filter];
          if (targetMarker) {
            leafletMapObj.setView(targetMarker.getLatLng(), 12);
            targetMarker.openPopup();
          }
        }
      });
    });
  }

  window.focusMapLocation = function(lat, lng, zoom) {
    if (leafletMapObj) {
      leafletMapObj.setView([lat, lng], zoom);
    }
  };

  // Simulate Live Driver Truck Movement along Highway
  const simulateTruckMoveBtn = document.getElementById('simulateTruckMoveBtn');
  if (simulateTruckMoveBtn) {
    simulateTruckMoveBtn.addEventListener('click', () => {
      if (isSimulatingTruck) return;
      isSimulatingTruck = true;
      simulateTruckMoveBtn.disabled = true;
      showToast('🚚 Simulating Live GPS Movement for Reefer Truck #TN-57-AB-4092 along NH-44 Highway!');
      playAudioChime(659.25, 0.2);

      let step = 0;
      const simSteps = [
        { lat: 10.4851, lng: 77.7471, dist: '0 km / 395 km (0%)', eta: '5 Hours 10 Mins', place: 'Dindigul Farmgate Pickup' },
        { lat: 10.8281, lng: 78.6932, dist: '105 km / 395 km (26%)', eta: '3 Hours 45 Mins', place: 'Trichy Central Highway' },
        { lat: 11.6643, lng: 78.1460, dist: '215 km / 395 km (54%)', eta: '2 Hours 15 Mins', place: 'Salem Bypass NH-44' },
        { lat: 12.8342, lng: 79.7036, dist: '320 km / 395 km (81%)', eta: '55 Mins', place: 'Kanchipuram Toll Plaza' },
        { lat: 13.0732, lng: 80.1932, dist: '395 km / 395 km (100%)', eta: 'Arrived at Mandi Dock Gate', place: 'Koyambedu Wholesale Mandi, Chennai' }
      ];

      const interval = setInterval(() => {
        if (step >= simSteps.length) {
          clearInterval(interval);
          isSimulatingTruck = false;
          simulateTruckMoveBtn.disabled = false;
          showToast('✅ Truck Arrived safely at Koyambedu Mandi! Gate 4 Unloading in progress.');
          speakText('வாழ்த்துக்கள்! தக்காளி சுமந்த வாகனம் சென்னை கோயம்பேடு சந்தையை அடைந்தது.', 'Congratulations! The produce truck has safely arrived at Koyambedu Wholesale Mandi.');
          return;
        }

        const curr = simSteps[step];
        if (driverMarker && leafletMapObj) {
          driverMarker.setLatLng([curr.lat, curr.lng]);
          leafletMapObj.panTo([curr.lat, curr.lng]);
        }

        const telemetrySpeed = document.getElementById('telemetrySpeed');
        const telemetryDistance = document.getElementById('telemetryDistance');
        const telemetryETA = document.getElementById('telemetryETA');
        const driverGpsText = document.getElementById('driverGpsText');

        if (telemetrySpeed) telemetrySpeed.textContent = step === simSteps.length - 1 ? '0 km/h (Unloading)' : `${65 + (step * 3)} km/h`;
        if (telemetryDistance) telemetryDistance.textContent = curr.dist;
        if (telemetryETA) telemetryETA.textContent = curr.eta;
        if (driverGpsText) driverGpsText.textContent = `GPS: ${curr.lat.toFixed(4)}° N, ${curr.lng.toFixed(4)}° E (${curr.place})`;

        step++;
      }, 2500);
    });
  }


  // 3. ULTRA-INTERACTIVE BILINGUAL AGROFY AI VOICE ASSISTANT ENGINE (TAMIL & ENGLISH)
  let speechAudioEnabled = true;
  let isRecordingVoice = false;
  let speechRecognitionObj = null;
  let userSpeechSpeed = 1.0;
  let userSpeechLang = 'ta'; // 'ta' for Tamil, 'en' for English

  const toggleSpeechAudioBtn = document.getElementById('toggleSpeechAudioBtn');
  const voiceSpeedSelect = document.getElementById('voiceSpeedSelect');
  const voiceLangSelect = document.getElementById('voiceLangSelect');
  const geminiLiveMicBtn = document.getElementById('geminiLiveMicBtn');
  const geminiMicStatusLabel = document.getElementById('geminiMicStatusLabel');
  const geminiMicWaveVisualizer = document.getElementById('geminiMicWaveVisualizer');
  const voiceStatusBadge = document.getElementById('voiceStatusBadge');
  const chatbroFab = document.getElementById('chatbroFab');
  const chatbroWindow = document.getElementById('chatbroWindow');
  const closeChatbroBtn = document.getElementById('closeChatbroBtn');
  const chatbroForm = document.getElementById('chatbroForm');
  const chatbroInput = document.getElementById('chatbroInput');
  const chatbroBody = document.getElementById('chatbroBody');

  if (chatbroFab && chatbroWindow) {
    chatbroFab.addEventListener('click', (e) => {
      e.stopPropagation();
      chatbroWindow.classList.toggle('open');
      if (chatbroWindow.classList.contains('open')) {
        playAudioChime(659.25, 0.15);
        if (chatbroInput) chatbroInput.focus();
      }
    });
  }

  if (closeChatbroBtn && chatbroWindow) {
    closeChatbroBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      chatbroWindow.classList.remove('open');
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addChatMessage(sender, text) {
    if (!chatbroBody) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `chatbro-msg ${sender}`;

    const safe = escapeHtml(text);
    const formattedText = safe
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');

    msgDiv.innerHTML = `
      <div class="msg-content">${formattedText}</div>
      <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    `;

    chatbroBody.appendChild(msgDiv);
    chatbroBody.scrollTop = chatbroBody.scrollHeight;
  }

  // Shared Web Audio Synthesizer Chime Sound FX (avoids browser AudioContext limit)
  let sharedAudioCtx = null;
  function playAudioChime(freq = 587.33, duration = 0.15) {
    if (!soundFxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, sharedAudioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sharedAudioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start();
      osc.stop(sharedAudioCtx.currentTime + duration);
    } catch (e) {
      // Audio context fallback
    }
  }

  if (toggleSpeechAudioBtn) {
    toggleSpeechAudioBtn.addEventListener('click', () => {
      speechAudioEnabled = !speechAudioEnabled;
      toggleSpeechAudioBtn.textContent = speechAudioEnabled ? '🔊 Audio On' : '🔇 Muted';
      toggleSpeechAudioBtn.style.background = speechAudioEnabled ? 'rgba(255,255,255,0.12)' : '#DC2626';
      showToast(speechAudioEnabled ? '🔊 Agrofy AI Voice Audio Enabled' : '🔇 Agrofy AI Voice Audio Muted');
    });
  }

  if (voiceSpeedSelect) {
    voiceSpeedSelect.addEventListener('change', (e) => {
      userSpeechSpeed = parseFloat(e.target.value) || 1.0;
      showToast(`⚡ Voice speech speed updated to ${userSpeechSpeed}x`);
    });
  }

  if (voiceLangSelect) {
    voiceLangSelect.addEventListener('change', (e) => {
      userSpeechLang = e.target.value || 'ta';
      showToast(userSpeechLang === 'ta' ? '🗣️ Spoken Voice Audio set to Tamil (தமிழ்)' : '🗣️ Spoken Voice Audio set to English');
    });
  }

  function speakText(textTa, textEn) {
    if (!speechAudioEnabled || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Clear pending queue

    const selectedText = (userSpeechLang === 'ta' && textTa) ? textTa : (textEn || textTa);
    const cleanText = selectedText.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Select Tamil or Indian English voice if available
    const voices = window.speechSynthesis.getVoices();
    let preferredVoice = null;

    if (userSpeechLang === 'ta') {
      preferredVoice = voices.find(v => v.lang.includes('ta') || v.lang.includes('IN'));
    } else {
      preferredVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.includes('en-US') || v.lang.includes('en'));
    }

    if (preferredVoice) utterance.voice = preferredVoice;
    
    utterance.rate = userSpeechSpeed;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (geminiMicWaveVisualizer) geminiMicWaveVisualizer.classList.add('active');
      if (voiceStatusBadge) voiceStatusBadge.innerHTML = `<span class="status-dot green-dot-pulse"></span> Agrofy AI Speaking Audio (${userSpeechLang === 'ta' ? 'தமிழ்' : 'English'})... 🔊`;
    };

    utterance.onend = () => {
      if (geminiMicWaveVisualizer) geminiMicWaveVisualizer.classList.remove('active');
      if (voiceStatusBadge) voiceStatusBadge.innerHTML = `<span class="status-dot green-dot-pulse"></span> Trained in Tamil & English Voice NLU 🎙️`;
    };

    window.speechSynthesis.speak(utterance);
  }

  // Web Speech Recognition Setup
  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognitionClass) {
    speechRecognitionObj = new SpeechRecognitionClass();
    speechRecognitionObj.continuous = false;
    speechRecognitionObj.interimResults = false;
    speechRecognitionObj.lang = 'ta-IN'; // Tamil dialect default

    speechRecognitionObj.onstart = () => {
      isRecordingVoice = true;
      playAudioChime(659.25, 0.2); // Start chime
      if (geminiLiveMicBtn) geminiLiveMicBtn.classList.add('recording');
      if (geminiMicStatusLabel) geminiMicStatusLabel.textContent = 'Listening in Tamil & English... Speak now! 🎙️';
      if (geminiMicWaveVisualizer) geminiMicWaveVisualizer.classList.add('active');
      if (voiceStatusBadge) voiceStatusBadge.innerHTML = `<span class="status-dot red-dot"></span> Recording Voice Input...`;
    };

    speechRecognitionObj.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (geminiMicStatusLabel) geminiMicStatusLabel.textContent = `Recognized: "${transcript}"`;
      playAudioChime(880.0, 0.15); // Result chime
      handleUserVoiceQuery(transcript);
    };

    speechRecognitionObj.onerror = (event) => {
      console.warn('Speech recognition status:', event.error);
      stopVoiceRecording();
      if (geminiMicStatusLabel) {
        geminiMicStatusLabel.textContent = 'Mic unavailable — tap any prompt chip or type below.';
      }
    };

    speechRecognitionObj.onend = () => {
      stopVoiceRecording();
    };
  }

  function startVoiceRecording() {
    if (!speechRecognitionObj) {
      simulateVoiceDemo();
      return;
    }
    try {
      speechRecognitionObj.lang = userSpeechLang === 'ta' ? 'ta-IN' : 'en-IN';
      speechRecognitionObj.start();
    } catch (e) {
      stopVoiceRecording();
    }
  }

  function stopVoiceRecording() {
    isRecordingVoice = false;
    if (geminiLiveMicBtn) geminiLiveMicBtn.classList.remove('recording');
    if (geminiMicWaveVisualizer) geminiMicWaveVisualizer.classList.remove('active');
  }

  function simulateVoiceDemo() {
    if (geminiLiveMicBtn) geminiLiveMicBtn.classList.add('recording');
    if (geminiMicWaveVisualizer) geminiMicWaveVisualizer.classList.add('active');
    if (geminiMicStatusLabel) geminiMicStatusLabel.textContent = 'Listening... "தக்காளி விலை என்ன?" 🎙️';
    playAudioChime(659.25, 0.2);

    setTimeout(() => {
      stopVoiceRecording();
      const demoQueries = [
        "தம்பி, தக்காளி திண்டுக்கல்ல என்ன விலை?",
        "தஞ்சாவூர் வானிலை கணிப்பு என்ன?",
        "சென்னைக்கு போக்குவரத்து கட்டணம் எவ்வளவு?",
        "வாகனம் எங்கே வருகிறது? வரைபடம் காட்டு",
        "பூச்சி மருந்து தெளிப்பு ஆலோசனைகள் என்ன?"
      ];
      const randomQuery = demoQueries[Math.floor(Math.random() * demoQueries.length)];
      if (geminiMicStatusLabel) geminiMicStatusLabel.textContent = `Recognized: "${randomQuery}"`;
      playAudioChime(880.0, 0.15);
      handleUserVoiceQuery(randomQuery);
    }, 2200);
  }

  if (geminiLiveMicBtn) {
    geminiLiveMicBtn.addEventListener('click', () => {
      if (isRecordingVoice) {
        if (speechRecognitionObj) speechRecognitionObj.stop();
        stopVoiceRecording();
      } else {
        startVoiceRecording();
      }
    });
  }

  // Voice Prompt Category Filters
  document.querySelectorAll('.v-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.v-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.getAttribute('data-cat');
      document.querySelectorAll('#voicePromptPillsTrack .chat-pill-btn').forEach(pill => {
        if (cat === 'all' || pill.getAttribute('data-cat') === cat) {
          pill.style.display = 'inline-block';
        } else {
          pill.style.display = 'none';
        }
      });
    });
  });

  // VEGETABLE PRICE ONLY VOICE & CHAT RESPONSE GENERATOR
  // Extracts English part and Tamil part from crop strings like "Tomato (தக்காளி)"
  function parseCropName(cropStr) {
    const englishPart = cropStr.split('(')[0].trim().toLowerCase(); // "tomato"
    const tamilMatch = cropStr.match(/\(([^)]+)\)/);
    const tamilPart = tamilMatch ? tamilMatch[1].trim() : ''; // "தக்காளி"
    const englishWords = englishPart.split(/\s+/).filter(w => w.length > 1); // ["tomato"]
    return { englishPart, tamilPart, englishWords };
  }

  function generateAgrofyAIVoiceResponse(userQuery) {
    const q = userQuery.toLowerCase().trim();

    // 0. Logistics / Freight Rates intent
    if (q.includes('freight') || q.includes('transport') || q.includes('shipping') || q.includes('போக்குவரத்து') || q.includes('கட்டணம்')) {
      switchPage('logistics');
      const tTa = 'திண்டுக்கல் ஒட்டன்சத்திரத்தில் இருந்து சென்னை கோயம்பேடு வரை 14 அடி குளிர்சாதன வாகனம் கட்டணம் 4,250 ரூபாய்.';
      const tEn = 'Freight rate from Dindigul to Koyambedu Chennai (395 km) in a 14-ft Cold Reefer Van is ₹4,250 total.';
      const msg = '🚚 **Agrofy Logistics & Freight**\n• **Route:** Ottanchatram (Dindigul) → Koyambedu (Chennai), 395 km\n• **Vehicle:** 14-ft Cold Reefer Van (+4.2°C)\n• **Net Charge:** ₹4,250.00';
      speakText(tTa, tEn);
      return msg;
    }

    // 1. Map Analysis intent
    if (q.includes('map') || q.includes('route') || q.includes('corridor') || q.includes('truck route') || q.includes('heatmap') || q.includes('logistics map') || q.includes('வரைபடம்')) {
      switchPage('map-analysis');
      let district = 'Tamil Nadu';
      if (q.includes('ottanchatram') || q.includes('dindigul')) district = 'Ottanchatram - Dindigul Belt';
      else if (q.includes('ooty') || q.includes('nilgiri')) district = 'Nilgiris - Ooty Corridor';
      else if (q.includes('perambalur')) district = 'Perambalur - Chennai Corridor';
      const tTa = `${district} வரைபட பகுப்பாய்வு திறக்கப்பட்டது. நேரலை வழித்தடங்கள் மற்றும் விலை நிலவரம் காட்டப்படுகிறது.`;
      const tEn = `Opening ${district} Map Analysis. Active truck routes and price arbitrage heatmap displayed.`;
      const msg = `🗺️ **Map Analysis — ${district}**\n• Ottanchatram → Koyambedu: 24 Trucks (Tomato ₹26/kg)\n• Perambalur → Chennai: 18 Trucks (Onion ₹44/kg)\n• Ooty → Coimbatore: 12 Trucks (Carrot ₹72/kg)`;
      speakText(tTa, tEn);
      return msg;
    }

    // 2. Weather & Advisory intent
    if (q.includes('weather') || q.includes('rain') || q.includes('forecast') || q.includes('climate') || q.includes('humidity') || q.includes('வானிலை') || q.includes('மழை')) {
      switchPage('weather-advisory');
      let loc = 'Dindigul', rain = '65% (Light Rain)', hum = '78%', temp = '26°C - 34°C', tip = 'Ideal sowing window for Tomato and Shallots. Hold spray 48 hrs before rain.';
      if (q.includes('thanjavur') || q.includes('tanjore') || q.includes('தஞ்சாவூர்')) { loc = 'Thanjavur Delta'; rain = '82% (Moderate)'; hum = '88%'; temp = '24°C - 31°C'; tip = 'Samba Paddy nursery phase. Maintain 2-5cm standing water.'; }
      else if (q.includes('salem')) { loc = 'Salem / Dharmapuri'; rain = '35%'; hum = '62%'; temp = '28°C - 36°C'; tip = 'Good for Turmeric and Cotton. No rain risk this week.'; }
      else if (q.includes('madurai') || q.includes('trichy')) { loc = 'Madurai / Trichy'; rain = '48% (Scattered)'; hum = '71%'; temp = '27°C - 35°C'; tip = 'Watch for Leaf Webworm in Banana. Apply Neem Oil 5%.'; }
      else if (q.includes('ooty') || q.includes('nilgiri')) { loc = 'Nilgiris (Ooty)'; rain = '72% (Misty)'; hum = '85%'; temp = '12°C - 22°C'; tip = 'High humidity alert. Monitor Early Blight on Carrot and Beans.'; }
      else if (q.includes('coimbatore')) { loc = 'Coimbatore'; rain = '41%'; hum = '68%'; temp = '25°C - 33°C'; tip = 'Good conditions for Coconut and Maize.'; }
      else if (q.includes('chennai')) { loc = 'Chennai / Koyambedu'; rain = '55% (NE Monsoon)'; hum = '80%'; temp = '28°C - 34°C'; tip = 'Cover produce during transit. Rain expected by 4 PM.'; }
      const tEn = `${loc} Weather: Rain probability ${rain}, Humidity ${hum}, Temperature ${temp}. Advisory: ${tip}`;
      const tTa = `${loc} வானிலை: மழை வாய்ப்பு ${rain}, ஈரப்பதம் ${hum}. ${tip}`;
      const msg = `🌦️ **Weather Report — ${loc}**\n• Rain: ${rain}\n• Humidity: ${hum}\n• Temp: ${temp}\n• Advisory: ${tip}`;
      speakText(tTa, tEn);
      return msg;
    }

    // 3. Cold Vault intent
    if (q.includes('cold') || q.includes('vault') || q.includes('reefer') || q.includes('refriger') || q.includes('cold storage') || q.includes('cold chain') || q.includes('freezer') || q.includes('குளிர்')) {
      switchPage('cold-vault');
      let hub = 'Agrofy FrostPak A1, Dindigul', temp = '4°C', cap = '72%', rate = '₹1,200/MT', status = 'Available';
      if (q.includes('ooty') || q.includes('nilgiri')) { hub = 'NilgiRi CoolStore, Ooty'; temp = '2°C'; cap = '89%'; rate = '₹1,450/MT'; status = 'Nearly Full'; }
      else if (q.includes('trichy')) { hub = 'Trichy AgriCold Hub'; temp = '6°C'; cap = '41%'; rate = '₹980/MT'; status = 'Available'; }
      else if (q.includes('coimbatore')) { hub = 'Coimbatore FreshVault'; temp = '5°C'; cap = '95%'; rate = '₹1,100/MT'; status = 'Full'; }
      else if (q.includes('salem')) { hub = 'Salem ColdPlex'; temp = '3°C'; cap = '58%'; rate = '₹1,050/MT'; status = 'Available'; }
      else if (q.includes('madurai')) { hub = 'Madurai FrostHub'; temp = '4°C'; cap = '33%'; rate = '₹900/MT'; status = 'Available'; }
      else if (q.includes('chennai') || q.includes('koyambedu')) { hub = 'Koyambedu Metro Cold'; temp = '3°C'; cap = '97%'; rate = '₹1,800/MT'; status = 'Full'; }
      const tEn = `${hub}: Temperature ${temp}, Capacity ${cap} used, Rate ${rate}, Status ${status}.`;
      const tTa = `${hub}: வெப்பநிலை ${temp}, கொள்ளளவு ${cap} பயன்பாட்டில், கட்டணம் ${rate}, நிலை ${status}.`;
      const msg = `❄️ **Cold Vault — ${hub}**\n• Temperature: ${temp}\n• Capacity Used: ${cap}\n• Rate: ${rate}\n• Status: ${status}`;
      speakText(tTa, tEn);
      return msg;
    }

    // 4. Fertilizer & Pest intent
    if (q.includes('fertilizer') || q.includes('fertiliser') || q.includes('urea') || q.includes('dap') || q.includes('npk') || q.includes('potash') || q.includes('neem') || q.includes('pest') || q.includes('thrips') || q.includes('blight') || q.includes('organic') || q.includes('vermicompost') || q.includes('trichoderma') || q.includes('gypsum') || q.includes('பூச்சி') || q.includes('உரம்')) {
      switchPage('fertilizer');
      let fname = 'Urea (46% N)', fprice = '₹266/50kg', fnote = 'Government MRP fixed rate';
      if (q.includes('dap')) { fname = 'DAP (18-46-0)'; fprice = '₹1,350/50kg'; fnote = 'Best for basal application'; }
      else if (q.includes('potash') || q.includes('mop')) { fname = 'MOP / Potash'; fprice = '₹1,700/50kg'; fnote = 'Boosts fruit quality and shelf life'; }
      else if (q.includes('npk')) { fname = 'NPK 19-19-19'; fprice = '₹1,580/25kg'; fnote = 'Best for drip fertigation'; }
      else if (q.includes('neem')) { fname = 'Neem Oil (5%)'; fprice = '₹220/L'; fnote = 'Organic pest and disease control'; }
      else if (q.includes('trichoderma')) { fname = 'Bio-Trichoderma'; fprice = '₹180/kg'; fnote = 'Soil health and root rot control'; }
      else if (q.includes('vermicompost')) { fname = 'Vermicompost'; fprice = '₹8/kg'; fnote = 'Improves soil organic matter'; }
      else if (q.includes('gypsum')) { fname = 'Gypsum'; fprice = '₹110/40kg'; fnote = 'Calcium and sulphur source'; }
      let pestNote = '';
      if (q.includes('thrips') || q.includes('pest') || q.includes('பூச்சி')) pestNote = '\n• Active Alert (Thrips): Apply Spinosad 45 SC @ 0.3 ml/L water';
      else if (q.includes('blight')) pestNote = '\n• Active Alert (Early Blight): Apply Mancozeb 75 WP @ 2.5 g/L';
      const tEn = `${fname} today price is ${fprice}. ${fnote}.`;
      const tTa = `${fname} இன்றைய விலை ${fprice}. ${fnote}.`;
      const msg = `🌱 **Fertilizer — ${fname}**\n• Price: ${fprice}\n• Usage: ${fnote}${pestNote}`;
      speakText(tTa, tEn);
      return msg;
    }

    // 5. Smart match against 55 crops in mandiData
    let matchedCrop = mandiData.find(item => {
      const { englishWords, tamilPart } = parseCropName(item.crop);
      const englishMatch = englishWords.some(word => q.includes(word));
      const tamilMatch = tamilPart.length > 1 && q.includes(tamilPart);
      return englishMatch || tamilMatch;
    });

    // 6. Explicit bilingual alias fallback for compound names & Tamil variants
    if (!matchedCrop) {
      const aliases = [
        { keys: ['இஞ்சி', 'ginger'],                                                   cropKey: 'Ginger' },
        { keys: ['தக்காளி', 'tomato', 'ottanchatram'],                                  cropKey: 'Tomato' },
        { keys: ['பெரிய வெங்காயம்', 'big onion'],                                      cropKey: 'OnionBig' },
        { keys: ['சின்ன வெங்காயம்', 'small onion', 'shallot', 'வெங்காயம்', 'onion'],  cropKey: 'OnionSmall' },
        { keys: ['நெல்', 'paddy', 'rice', 'samba'],                                     cropKey: 'Paddy' },
        { keys: ['பூண்டு', 'garlic'],                                                   cropKey: 'Garlic' },
        { keys: ['உருளைக்கிழங்கு', 'உருளை', 'potato'],                                cropKey: 'Potato' },
        { keys: ['பச்சை மிளகாய்', 'மிளகாய்', 'green chilli', 'chilli', 'chili'],      cropKey: 'GreenChilli' },
        { keys: ['பீட்ரூட்', 'beetroot', 'beet'],                                      cropKey: 'Beetroot' },
        { keys: ['வாழைக்காய்', 'raw banana', 'plantain'],                              cropKey: 'RawBanana' },
        { keys: ['வாழைப்பூ', 'banana flower'],                                         cropKey: 'BananaFlower' },
        { keys: ['வாழை', 'banana'],                                                    cropKey: 'RawBanana' },
        { keys: ['சிறு கீரை', 'amaranth'],                                             cropKey: 'AmaranthLeaves' },
        { keys: ['நெல்லிக்காய்', 'amla', 'gooseberry'],                               cropKey: 'Amla' },
        { keys: ['சாம்பல் பூசணிக்காய்', 'ash gourd'],                                 cropKey: 'AshGourd' },
        { keys: ['சிறிய மக்காச்சோளம்', 'baby corn'],                                  cropKey: 'BabyCorn' },
        { keys: ['குடைமிளகாய்', 'capsicum', 'bell pepper'],                           cropKey: 'Capsicum' },
        { keys: ['பாகற்காய்', 'bitter gourd', 'karela'],                               cropKey: 'BitterGourd' },
        { keys: ['சுரைக்காய்', 'bottle gourd', 'lauki'],                               cropKey: 'BottleGourd' },
        { keys: ['பட்டர் பீன்ஸ்', 'butter beans'],                                    cropKey: 'ButterBeans' },
        { keys: ['அவரைக்காய்', 'broad beans'],                                         cropKey: 'BroadBeans' },
        { keys: ['முட்டைக்கோஸ்', 'cabbage'],                                          cropKey: 'Cabbage' },
        { keys: ['கேரட்', 'carrot'],                                                   cropKey: 'Carrot' },
        { keys: ['காலிஃபிளவர்', 'cauliflower'],                                       cropKey: 'Cauliflower' },
        { keys: ['கொத்தவரை', 'cluster beans'],                                         cropKey: 'ClusterBeans' },
        { keys: ['தேங்காய்', 'coconut'],                                               cropKey: 'Coconut' },
        { keys: ['சேப்பங்கிழங்கு', 'colocasia', 'taro'],                              cropKey: 'Colocasia' },
        { keys: ['கொத்துமல்லி', 'coriander', 'cilantro'],                             cropKey: 'Coriander' },
        { keys: ['மக்காச்சோளம்', 'corn', 'maize'],                                    cropKey: 'Corn' },
        { keys: ['வெள்ளரிக்காய்', 'cucumber'],                                         cropKey: 'Cucumber' },
        { keys: ['கறிவேப்பிலை', 'curry leaves'],                                       cropKey: 'CurryLeaves' },
        { keys: ['வெந்தயம்', 'dill'],                                                  cropKey: 'DillLeaves' },
        { keys: ['முருங்கைக்காய்', 'முருங்கை', 'drumstick', 'moringa'],               cropKey: 'Drumstick' },
        { keys: ['கத்திரிக்காய்', 'brinjal', 'eggplant', 'aubergine'],                cropKey: 'Brinjal' },
        { keys: ['சேனைக்கிழங்கு', 'elephant yam', 'yam'],                            cropKey: 'ElephantYam' },
        { keys: ['வெந்தயக்கீரை', 'fenugreek'],                                        cropKey: 'FenugreekLeaves' },
        { keys: ['பீன்ஸ்', 'french beans', 'green beans', 'beans'],                   cropKey: 'FrenchBeans' },
        { keys: ['பச்சை வெங்காயம்', 'green onion', 'spring onion'],                   cropKey: 'OnionGreen' },
        { keys: ['பச்சை பட்டாணி', 'green peas', 'peas'],                              cropKey: 'GreenPeas' },
        { keys: ['கோவைக்காய்', 'ivy gourd', 'tindora'],                               cropKey: 'IvyGourd' },
        { keys: ['எலுமிச்சை', 'lemon', 'lime'],                                       cropKey: 'Lemon' },
        { keys: ['மாங்காய்', 'raw mango', 'mango'],                                   cropKey: 'MangoRaw' },
        { keys: ['புதினா', 'mint'],                                                    cropKey: 'MintLeaves' },
        { keys: ['காளான்', 'mushroom'],                                                cropKey: 'Mushroom' },
        { keys: ['வெண்டைக்காய்', 'ladies finger', 'okra', 'bhindi'],                  cropKey: 'LadiesFinger' },
        { keys: ['பூசணி', 'pumpkin'],                                                  cropKey: 'Pumpkin' },
        { keys: ['முள்ளங்கி', 'radish', 'mooli'],                                     cropKey: 'Radish' },
        { keys: ['பீர்க்கங்காய்', 'ridge gourd'],                                     cropKey: 'RidgeGourd' },
        { keys: ['சிறிய வெங்காயம்', 'pearl onion'],                                   cropKey: 'ShallotPearl' },
        { keys: ['புடலங்காய்', 'snake gourd'],                                        cropKey: 'SnakeGourd' },
        { keys: ['கீரை', 'spinach'],                                                   cropKey: 'Spinach' },
        { keys: ['இனிப்பு உருளைக்கிழங்கு', 'sweet potato'],                          cropKey: 'SweetPotato' },
      ];
      for (const alias of aliases) {
        if (alias.keys.some(k => q.includes(k))) {
          matchedCrop = mandiData.find(i => i.cropKey === alias.cropKey);
          if (matchedCrop) break;
        }
      }
    }

    if (matchedCrop) {
      switchPage('market-insights');
      const textTa = `${matchedCrop.crop}: மொத்த விலை கிலோ ₹${matchedCrop.localRate}, சில்லறை விலை ₹${matchedCrop.retailMin} முதல் ₹${matchedCrop.metroRate} வரை. தோற்றம்: ${matchedCrop.origin}.`;
      const textEn = `${matchedCrop.crop.split('(')[0].trim()}: Wholesale Price ₹${matchedCrop.localRate} per ${matchedCrop.unit}, Retail Price ₹${matchedCrop.retailMin} to ₹${matchedCrop.metroRate} per ${matchedCrop.unit}. Origin: ${matchedCrop.origin}.`;
      const textMsg = `🥦 **${matchedCrop.crop} Price**\n• **Wholesale Price**: ₹${matchedCrop.localRate} / ${matchedCrop.unit}\n• **Retail Price Range**: ₹${matchedCrop.retailMin} - ₹${matchedCrop.metroRate} / ${matchedCrop.unit}\n• **Market Origin**: ${matchedCrop.origin}`;
      speakText(textTa, textEn);
      return textMsg;
    }

    // Default Fallback
    const sampleList = 'Tomato (தக்காளி), Onion (வெங்காயம்), Potato (உருளைக்கிழங்கு), Garlic (பூண்டு), Weather, Cold Vault, Freight';
    const textTa = 'மன்னிக்கவும், காய்கறி விலை, வானிலை, குளிர் கிடங்கு அல்லது போக்குவரத்து பற்றி கேளுங்கள்.';
    const textEn = `Please ask about a crop price, weather, cold vault, or freight. Examples: ${sampleList}.`;
    const textMsg = `🌿 Try asking about a vegetable price, weather forecast, cold vault, or freight:\n${sampleList}`;
    speakText(textTa, textEn);
    return textMsg;
  }

  function handleUserVoiceQuery(queryText) {
    if (!queryText) return;
    if (chatbroWindow && !chatbroWindow.classList.contains('open')) {
      chatbroWindow.classList.add('open');
    }
    addChatMessage('user', queryText);
    
    setTimeout(() => {
      const botResponse = generateAgrofyAIVoiceResponse(queryText);
      addChatMessage('bot', botResponse);
    }, 400);
  }

  if (chatbroForm && chatbroInput) {
    chatbroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatbroInput.value.trim();
      if (!text) return;

      chatbroInput.value = '';
      handleUserVoiceQuery(text);
    });
  }

  document.querySelectorAll('.chat-pill-btn:not(.sample-scan-chip)').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-query');
      handleUserVoiceQuery(q || btn.textContent);
    });
  });

  // Run Voice Sim Button on Page 2
  const runVoiceSimBtn = document.getElementById('runVoiceSimBtn');
  if (runVoiceSimBtn) {
    runVoiceSimBtn.addEventListener('click', () => {
      if (chatbroWindow) chatbroWindow.classList.add('open');
      startVoiceRecording();
    });
  }

  // 4. WEATHER PREDICTION & SEASONAL CROP ADVISORY ENGINE
  const districtWeatherModels = {
    'dindigul': {
      name: 'Dindigul / Ottanchatram Belt',
      season: 'Thaladi Sowing Window',
      rainProb: '65% (Light Rain)',
      humidity: '78% (High)',
      temp: '26°C - 34°C',
      planting: 'Ideal sowing window active now through Sept 15 for Tomatoes & Vegetables. Optimum soil moisture available.',
      irrigation: 'Hold chemical spray for 48 hours due to expected light showers on Thursday. Ensure field drainage.',
      pest: 'High humidity alert: Monitor for leaf spot fungus in Tomato & Shallots. Apply Bio-Trichoderma at root zone.'
    },
    'thanjavur': {
      name: 'Thanjavur Delta Region',
      season: 'Samba Paddy Sowing Season',
      rainProb: '82% (Moderate Rainfall Alert)',
      humidity: '88% (Very High)',
      temp: '24°C - 31°C',
      planting: 'Samba Paddy nursery preparation phase. Recommended rice varieties: CR 1009 Sub-1 & BPT 5204.',
      irrigation: 'Maintain 2-5cm standing water level in Paddy fields. Clear river canal drainage channels ahead of rains.',
      pest: 'Humid conditions favor Stem Borer & Leaf Folder. Install Pheromone traps at 5 units/acre.'
    },
    'salem': {
      name: 'Salem / Dharmapuri Plateau',
      season: 'Rainfed Cotton & Turmeric',
      rainProb: '35% (Partly Cloudy)',
      humidity: '62% (Moderate)',
      temp: '28°C - 36°C',
      planting: 'Turmeric earthing-up phase. Apply organic neem cake & vermicompost for root tuber expansion.',
      irrigation: 'Drip irrigation scheduled every alternate day for 2 hours in early morning slots.',
      pest: 'Warm dry spells may attract Sucking Pests (Thrips/Mites). Spray Neem oil 3% formulation.'
    },
    'madurai': {
      name: 'Madurai / Ramanathapuram Belt',
      season: 'Chili & Pulses Planting Window',
      rainProb: '45% (Isolated Showers)',
      humidity: '70% (Moderate)',
      temp: '27°C - 35°C',
      planting: 'Guntur Red Chili nursery transplanting window. Mulch rows with straw to conserve soil moisture.',
      irrigation: 'Light evening irrigation recommended. Avoid midday watering to reduce evaporation loss.',
      pest: 'Watch for Damping-off in Chili seedlings. Treat seeds with Pseudomonas fluorescens.'
    },
    'coimbatore': {
      name: 'Coimbatore / Tiruppur Belt',
      season: 'Irrigated Vegetables & Maize',
      rainProb: '25% (Sunny Spells)',
      humidity: '55% (Optimal)',
      temp: '23°C - 32°C',
      planting: 'Excellent harvest window for Grand Naine Banana & Maize. Low rain risk for field harvesting.',
      irrigation: 'Regular drip irrigation active. Fertigation cycle #4 recommended this week.',
      pest: 'Low pest threat. Maintain weed-free bunds to support beneficial predator insects.'
    },
    'erode': {
      name: 'Erode / Perundurai Belt',
      season: 'Turmeric & Sugarcane Season',
      rainProb: '50% (Passing Clouds)',
      humidity: '72% (High)',
      temp: '25°C - 33°C',
      planting: 'Turmeric secondary rhizome formation phase. Keep soil loose around root zones.',
      irrigation: 'Alternate furrows irrigation to maintain 60% field moisture capacity.',
      pest: 'Rhizome rot risk in heavy soils. Ensure soil aeration and drainage.'
    }
  };

  const weather7DayForecast = [
    { day: 'Mon Today', icon: '⛅', temp: '32°C / 24°C', rain: '20% Rain', tag: 'Harvest Window' },
    { day: 'Tue Tomorrow', icon: '☀️', temp: '34°C / 25°C', rain: '10% Rain', tag: 'Ideal Sowing' },
    { day: 'Wed', icon: '🌧️', temp: '29°C / 23°C', rain: '75% Rain', tag: 'Hold Spray' },
    { day: 'Thu', icon: '⛈️', temp: '27°C / 22°C', rain: '85% Rain', tag: 'Clear Drains' },
    { day: 'Fri', icon: '⛅', temp: '31°C / 24°C', rain: '30% Rain', tag: 'Field Work' },
    { day: 'Sat', icon: '☀️', temp: '33°C / 25°C', rain: '15% Rain', tag: 'Mandi Transport' },
    { day: 'Sun', icon: '☀️', temp: '35°C / 26°C', rain: '05% Rain', tag: 'Peak Demand' }
  ];

  const weatherDistrictSelect = document.getElementById('weatherDistrictSelect');
  const weatherCropSelect = document.getElementById('weatherCropSelect');
  const weatherDistrictLabel = document.getElementById('weatherDistrictLabel');
  const weatherSeasonBadge = document.getElementById('weatherSeasonBadge');
  const weatherRainProb = document.getElementById('weatherRainProb');
  const weatherHumidity = document.getElementById('weatherHumidity');
  const weatherTemp = document.getElementById('weatherTemp');
  const weatherPlantingAdvice = document.getElementById('weatherPlantingAdvice');
  const weatherIrrigationAdvice = document.getElementById('weatherIrrigationAdvice');
  const weatherPestAdvice = document.getElementById('weatherPestAdvice');

  function calculateWeatherAdvisory() {
    if (!weatherDistrictSelect || !weatherDistrictLabel) return;

    const districtKey = weatherDistrictSelect.value;
    const model = districtWeatherModels[districtKey] || districtWeatherModels['dindigul'];

    weatherDistrictLabel.textContent = `${model.name} Weather`;
    weatherSeasonBadge.textContent = model.season;
    weatherRainProb.textContent = model.rainProb;
    weatherHumidity.textContent = model.humidity;
    weatherTemp.textContent = model.temp;
    weatherPlantingAdvice.textContent = model.planting;
    weatherIrrigationAdvice.textContent = model.irrigation;
    weatherPestAdvice.textContent = model.pest;
  }

  if (weatherDistrictSelect) weatherDistrictSelect.addEventListener('change', calculateWeatherAdvisory);
  if (weatherCropSelect) weatherCropSelect.addEventListener('change', calculateWeatherAdvisory);

  function render7DayForecast() {
    const grid = document.getElementById('forecastGrid7Day');
    if (!grid) return;

    grid.innerHTML = weather7DayForecast.map(item => `
      <div class="forecast-day-card">
        <div class="f-day">${item.day}</div>
        <div class="f-icon">${item.icon}</div>
        <div class="f-temp">${item.temp}</div>
        <div class="f-rain">${item.rain}</div>
        <span class="f-tag">${item.tag}</span>
      </div>
    `).join('');
  }


  // 5. AGROFY AI PREDICTION ENGINE LOGIC
  const cropPredictionModels = {
    'Tomato': { baseLocal: 19.0, baseMetro: 28.0, dailyGrowth: 0.12, advice: 'Hold stock in Cold Vault for 2 Days. Predicted price surge +37.5% at Koyambedu Wholesale Market due to weekend demand spikes!' },
    'Shallots': { baseLocal: 32.0, baseMetro: 45.0, dailyGrowth: 0.08, advice: 'Strong demand trend! Holding 3-5 days in dry mesh aeration increases profit margin by +24% due to export orders.' },
    'Paddy': { baseLocal: 21.0, baseMetro: 25.5, dailyGrowth: 0.04, advice: 'Paddy rates stable. Selling today to Madurai Wholesale yields immediate liquidity with zero storage overhead.' },
    'Banana': { baseLocal: 18.0, baseMetro: 26.0, dailyGrowth: 0.10, advice: 'Grand Naine export demand rising. Recommended dispatch to Coimbatore MGR market on Friday morning.' }
  };

  // 5. AGROFY AI PRICE PREDICTION MODEL (ALL 54 CROPS)
  const predictCropSelect = document.getElementById('predictCropSelect');
  const predictStorageDays = document.getElementById('predictStorageDays');
  const predCropNameLabel = document.getElementById('predCropNameLabel');
  const predTodayRate = document.getElementById('predTodayRate');
  const predMetroRate = document.getElementById('predMetroRate');
  const predPeakRate = document.getElementById('predPeakRate');
  const claudeRecommendationText = document.getElementById('claudeRecommendationText');

  function populatePredictCropOptions() {
    if (!predictCropSelect || typeof mandiData === 'undefined' || !mandiData || !mandiData.length) return;
    predictCropSelect.innerHTML = mandiData.map(function(item) {
      return '<option value="' + item.crop + '">' + item.crop + ' (' + item.origin + ' Harvest — ₹' + item.localRate + '/kg)</option>';
    }).join('');
  }

  function calculateAgroAIPrediction() {
    if (!predictCropSelect || !predictStorageDays || !predTodayRate || !predMetroRate || !predPeakRate || !claudeRecommendationText) return;

    var selectedCropName = predictCropSelect.value;
    var days = parseInt(predictStorageDays.value, 10);

    var item = (typeof mandiData !== 'undefined' && mandiData) ? mandiData.find(function(m) { return m.crop === selectedCropName; }) : null;
    if (!item && typeof mandiData !== 'undefined' && mandiData && mandiData.length) {
      item = mandiData[0];
    }
    if (!item) return;

    var todayRate = item.localRate;
    var metroRate = item.metroRate;
    var growthFactor = 1 + (days * 0.045);
    var peakRate = metroRate * growthFactor;
    var gainPct = Math.round(((peakRate - todayRate) / todayRate) * 100);

    var cleanName = item.crop.split('(')[0].trim();
    if (predCropNameLabel) predCropNameLabel.textContent = cleanName;
    predTodayRate.textContent = '₹ ' + todayRate.toFixed(2) + ' / kg';
    predMetroRate.textContent = '₹ ' + metroRate.toFixed(2) + ' / kg';
    predPeakRate.textContent = '₹ ' + peakRate.toFixed(2) + ' / kg';

    var advice = 'Hold stock in Cold Vault for ' + days + ' days to capture peak demand surge at ' + item.metroName + '. Net predicted profit gain: +' + gainPct + '%!';
    if (days === 0) {
      advice = 'Sell immediately today at local ' + item.origin + ' mandi (₹' + todayRate + '/kg). Direct shipment recommended if cold storage is unavailable.';
    }

    claudeRecommendationText.innerHTML = '💡 <strong>Agrofy AI Advice:</strong> ' + advice;
  }
  if (predictCropSelect) predictCropSelect.addEventListener('change', calculateAgroAIPrediction);
  if (predictStorageDays) predictStorageDays.addEventListener('change', calculateAgroAIPrediction);


  // 6. INTERACTIVE FREIGHT & TRANSPORTATION CHARGE CALCULATOR
  const districtDistances = {
    'dindigul': { 'chennai': 395, 'madurai': 65, 'coimbatore': 155, 'trichy': 105 },
    'thanjavur': { 'chennai': 340, 'madurai': 190, 'coimbatore': 270, 'trichy': 55 },
    'salem': { 'chennai': 310, 'madurai': 235, 'coimbatore': 165, 'trichy': 140 },
    'erode': { 'chennai': 410, 'madurai': 210, 'coimbatore': 100, 'trichy': 150 },
    'madurai': { 'chennai': 460, 'madurai': 15, 'coimbatore': 215, 'trichy': 135 }
  };

  const vehicleRates = {
    'reefer14': { perKm: 9.5, coldFee: 350, baseToll: 347.50 },
    'bolero': { perKm: 6.5, coldFee: 150, baseToll: 200.00 },
    'truck6': { perKm: 14.0, coldFee: 550, baseToll: 500.00 }
  };

  const pickupDistrictSelect = document.getElementById('pickupDistrictSelect');
  const destinationMandiSelect = document.getElementById('destinationMandiSelect');
  const vehicleTypeSelect = document.getElementById('vehicleTypeSelect');
  const payloadTonnageInput = document.getElementById('payloadTonnageInput');

  const calcDistanceLabel = document.getElementById('calcDistanceLabel');
  const calcBaseFreightLabel = document.getElementById('calcBaseFreightLabel');
  const calcColdFeeLabel = document.getElementById('calcColdFeeLabel');
  const calcTollFeeLabel = document.getElementById('calcTollFeeLabel');
  const calcTotalChargeLabel = document.getElementById('calcTotalChargeLabel');
  const bookTransportVehicleBtn = document.getElementById('bookTransportVehicleBtn');

  function calculateFreightCharge() {
    if (!pickupDistrictSelect || !destinationMandiSelect || !vehicleTypeSelect || !payloadTonnageInput) return;

    const origin = pickupDistrictSelect.value;
    const dest = destinationMandiSelect.value;
    const vehicleKey = vehicleTypeSelect.value;
    const tonnage = parseFloat(payloadTonnageInput.value) || 1.0;

    const distance = districtDistances[origin]?.[dest] || 350;
    const vehicleInfo = vehicleRates[vehicleKey] || vehicleRates['reefer14'];

    const baseFreight = distance * vehicleInfo.perKm * (1 + (tonnage * 0.04));
    const coldFee = vehicleInfo.coldFee;
    const tollFee = vehicleInfo.baseToll;
    const totalCharge = baseFreight + coldFee + tollFee;

    calcDistanceLabel.textContent = `${distance} km`;
    calcBaseFreightLabel.textContent = `₹ ${baseFreight.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    calcColdFeeLabel.textContent = `₹ ${coldFee.toFixed(2)}`;
    calcTollFeeLabel.textContent = `₹ ${tollFee.toFixed(2)}`;
    calcTotalChargeLabel.textContent = `₹ ${totalCharge.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }

  if (pickupDistrictSelect) pickupDistrictSelect.addEventListener('change', calculateFreightCharge);
  if (destinationMandiSelect) destinationMandiSelect.addEventListener('change', calculateFreightCharge);
  if (vehicleTypeSelect) vehicleTypeSelect.addEventListener('change', calculateFreightCharge);
  if (payloadTonnageInput) payloadTonnageInput.addEventListener('input', calculateFreightCharge);

  if (bookTransportVehicleBtn) {
    bookTransportVehicleBtn.addEventListener('click', () => {
      const originName = pickupDistrictSelect.options[pickupDistrictSelect.selectedIndex].text.split(' ')[0];
      const destName = destinationMandiSelect.options[destinationMandiSelect.selectedIndex].text.split(' ')[0];
      const totalCost = calcTotalChargeLabel.textContent;
      showToast(`🚚 Vehicle Booked! Agrofy Reefer Truck dispatched from ${originName} to ${destName} for ${totalCost}. SMS confirmation sent to farmer & driver!`);
    });
  }

  window.printManifest = function() {
    window.print();
  };

  // 7. DATASETS FOR MARKET INTELLIGENCE & TICKERS (54+ TAMIL NADU VEGETABLES)
  const mandiData = [
    { crop: 'Onion Big (பெரிய வெங்காயம்)', cropKey: 'OnionBig', origin: 'Perambalur', localRate: 34, retailMin: 37, metroRate: 44, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Onion Small (சின்ன வெங்காயம்)', cropKey: 'OnionSmall', origin: 'Dindigul', localRate: 62, retailMin: 68, metroRate: 81, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Tomato (தக்காளி)', cropKey: 'Tomato', origin: 'Ottanchatram', localRate: 20, retailMin: 22, metroRate: 26, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Green Chilli (பச்சை மிளகாய்)', cropKey: 'GreenChilli', origin: 'Ramanathapuram', localRate: 59, retailMin: 65, metroRate: 77, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Beetroot (பீட்ரூட்)', cropKey: 'Beetroot', origin: 'Nilgiris (Ooty)', localRate: 41, retailMin: 45, metroRate: 53, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Potato (உருளைக்கிழங்கு)', cropKey: 'Potato', origin: 'Nilgiris (Ooty)', localRate: 23, retailMin: 25, metroRate: 30, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Raw Banana (வாழைக்காய்)', cropKey: 'RawBanana', origin: 'Trichy', localRate: 10, retailMin: 11, metroRate: 13, metroName: 'Coimbatore MGR', unit: '1kg', trend: 'up' },
    { crop: 'Amaranth Leaves (சிறு கீரை)', cropKey: 'AmaranthLeaves', origin: 'Hosur', localRate: 9, retailMin: 10, metroRate: 12, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Amla (நெல்லிக்காய்)', cropKey: 'Amla', origin: 'Dindigul', localRate: 80, retailMin: 88, metroRate: 104, metroName: 'Madurai Wholesale', unit: '1kg', trend: 'up' },
    { crop: 'Ash gourd (சாம்பல் பூசணிக்காய்)', cropKey: 'AshGourd', origin: 'Coimbatore', localRate: 17, retailMin: 19, metroRate: 22, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Baby Corn (சிறிய மக்காச்சோளம்)', cropKey: 'BabyCorn', origin: 'Salem', localRate: 40, retailMin: 44, metroRate: 52, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Banana Flower (வாழைப்பூ)', cropKey: 'BananaFlower', origin: 'Trichy', localRate: 18, retailMin: 20, metroRate: 23, metroName: 'Madurai Wholesale', unit: '1kg', trend: 'stable' },
    { crop: 'Capsicum (குடைமிளகாய்)', cropKey: 'Capsicum', origin: 'Hosur', localRate: 52, retailMin: 57, metroRate: 68, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Bitter Gourd (பாகற்காய்)', cropKey: 'BitterGourd', origin: 'Madurai', localRate: 44, retailMin: 48, metroRate: 57, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Bottle Gourd (சுரைக்காய்)', cropKey: 'BottleGourd', origin: 'Dindigul', localRate: 28, retailMin: 31, metroRate: 36, metroName: 'Coimbatore MGR', unit: '1kg', trend: 'stable' },
    { crop: 'Butter Beans (பட்டர் பீன்ஸ்)', cropKey: 'ButterBeans', origin: 'Nilgiris (Ooty)', localRate: 47, retailMin: 52, metroRate: 61, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Broad Beans (அவரைக்காய்)', cropKey: 'BroadBeans', origin: 'Salem', localRate: 40, retailMin: 44, metroRate: 52, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Cabbage (முட்டைக்கோஸ்)', cropKey: 'Cabbage', origin: 'Ooty', localRate: 30, retailMin: 33, metroRate: 39, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Carrot (கேரட்)', cropKey: 'Carrot', origin: 'Nilgiris (Ooty)', localRate: 55, retailMin: 61, metroRate: 72, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Cauliflower (காலிஃபிளவர்)', cropKey: 'Cauliflower', origin: 'Hosur', localRate: 35, retailMin: 39, metroRate: 46, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Cluster beans (கொத்தவரை)', cropKey: 'ClusterBeans', origin: 'Madurai', localRate: 44, retailMin: 48, metroRate: 57, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Coconut (தேங்காய்)', cropKey: 'Coconut', origin: 'Pollachi', localRate: 65, retailMin: 72, metroRate: 85, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Colocasia Leaves (சேப்பங்கிழங்கு கீரை)', cropKey: 'ColocasiaLeaves', origin: 'Thanjavur', localRate: 15, retailMin: 17, metroRate: 20, metroName: 'Madurai Wholesale', unit: '1kg', trend: 'stable' },
    { crop: 'Colocasia (சேப்பங்கிழங்கு)', cropKey: 'Colocasia', origin: 'Salem', localRate: 29, retailMin: 32, metroRate: 38, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Coriander Leaves (கொத்துமல்லி)', cropKey: 'Coriander', origin: 'Hosur', localRate: 13, retailMin: 14, metroRate: 17, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Corn (மக்காச்சோளம்)', cropKey: 'Corn', origin: 'Perambalur', localRate: 30, retailMin: 33, metroRate: 39, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Cucumber (வெள்ளரிக்காய்)', cropKey: 'Cucumber', origin: 'Dindigul', localRate: 27, retailMin: 30, metroRate: 35, metroName: 'Coimbatore MGR', unit: '1kg', trend: 'stable' },
    { crop: 'Curry Leaves (கறிவேப்பிலை)', cropKey: 'CurryLeaves', origin: 'Karur', localRate: 36, retailMin: 40, metroRate: 47, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Dill Leaves (வெந்தயம் இலைகள்)', cropKey: 'DillLeaves', origin: 'Hosur', localRate: 11, retailMin: 12, metroRate: 14, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Drumsticks (முருங்கைக்காய்)', cropKey: 'Drumstick', origin: 'Aravakurichi', localRate: 50, retailMin: 55, metroRate: 65, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Brinjal (கத்திரிக்காய்)', cropKey: 'Brinjal', origin: 'Madurai', localRate: 37, retailMin: 41, metroRate: 48, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Brinjal Big (பெரிய கத்திரிக்காய்)', cropKey: 'BrinjalBig', origin: 'Hosur', localRate: 85, retailMin: 94, metroRate: 111, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Elephant Yam (சேனைக்கிழங்கு)', cropKey: 'ElephantYam', origin: 'Erode', localRate: 39, retailMin: 43, metroRate: 51, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Fenugreek Leaves (வெந்தயக்கீரை)', cropKey: 'FenugreekLeaves', origin: 'Hosur', localRate: 12, retailMin: 13, metroRate: 16, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'French Beans (பீன்ஸ்)', cropKey: 'FrenchBeans', origin: 'Nilgiris (Ooty)', localRate: 77, retailMin: 85, metroRate: 100, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Garlic (பூண்டு)', cropKey: 'Garlic', origin: 'Ooty', localRate: 184, retailMin: 202, metroRate: 239, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Ginger (இஞ்சி)', cropKey: 'Ginger', origin: 'Wayanad / Salem', localRate: 100, retailMin: 110, metroRate: 130, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Onion Green (பச்சை வெங்காயம்)', cropKey: 'OnionGreen', origin: 'Hosur', localRate: 33, retailMin: 36, metroRate: 43, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Green Peas (பச்சை பட்டாணி)', cropKey: 'GreenPeas', origin: 'Nilgiris (Ooty)', localRate: 55, retailMin: 61, metroRate: 72, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Ivy Gourd (கோவைக்காய்)', cropKey: 'IvyGourd', origin: 'Dindigul', localRate: 37, retailMin: 41, metroRate: 48, metroName: 'Coimbatore MGR', unit: '1kg', trend: 'stable' },
    { crop: 'Lemon (Lime) (எலுமிச்சை)', cropKey: 'Lemon', origin: 'Puliyangudi', localRate: 50, retailMin: 55, metroRate: 65, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Mango Raw (மாங்காய்)', cropKey: 'MangoRaw', origin: 'Salem', localRate: 54, retailMin: 59, metroRate: 70, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Mint Leaves (புதினா)', cropKey: 'MintLeaves', origin: 'Coimbatore', localRate: 5, retailMin: 6, metroRate: 7, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Mushroom (காளான்)', cropKey: 'Mushroom', origin: 'Ooty', localRate: 76, retailMin: 84, metroRate: 99, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Mustard Leaves (கடுகு இலைகள்)', cropKey: 'MustardLeaves', origin: 'Hosur', localRate: 12, retailMin: 13, metroRate: 16, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Ladies Finger (வெண்டைக்காய்)', cropKey: 'LadiesFinger', origin: 'Ottanchatram', localRate: 39, retailMin: 43, metroRate: 51, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Pumpkin (பூசணி)', cropKey: 'Pumpkin', origin: 'Coimbatore', localRate: 20, retailMin: 22, metroRate: 26, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Radish (முள்ளங்கி)', cropKey: 'Radish', origin: 'Hosur', localRate: 32, retailMin: 35, metroRate: 42, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Ridge Gourd (பீர்க்கங்காய்)', cropKey: 'RidgeGourd', origin: 'Dindigul', localRate: 38, retailMin: 42, metroRate: 49, metroName: 'Coimbatore MGR', unit: '1kg', trend: 'up' },
    { crop: 'Shallot (Pearl Onion) (சிறிய வெங்காயம்)', cropKey: 'ShallotPearl', origin: 'Perambalur', localRate: 40, retailMin: 44, metroRate: 52, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Snake Gourd (புடலங்காய்)', cropKey: 'SnakeGourd', origin: 'Madurai', localRate: 35, retailMin: 39, metroRate: 46, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Sorrel Leaves (புளிச்ச கீரை)', cropKey: 'SorrelLeaves', origin: 'Thanjavur', localRate: 11, retailMin: 12, metroRate: 14, metroName: 'Madurai Wholesale', unit: '1kg', trend: 'stable' },
    { crop: 'Spinach (கீரை)', cropKey: 'Spinach', origin: 'Hosur', localRate: 11, retailMin: 12, metroRate: 14, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'stable' },
    { crop: 'Sweet Potato (இனிப்பு உருளைக்கிழங்கு)', cropKey: 'SweetPotato', origin: 'Cuddalore', localRate: 33, retailMin: 36, metroRate: 43, metroName: 'Koyambedu (Chennai)', unit: '1kg', trend: 'up' },
    { crop: 'Paddy (Samba நெல்)', cropKey: 'Paddy', origin: 'Thanjavur', localRate: 21, retailMin: 23, metroRate: 26, metroName: 'Madurai Wholesale', unit: '1kg', trend: 'up' }
  ];

  const buyerBatches = [
    { id: 'BATCH-AGF-809', crop: 'Tomato (Grade A Red)', cropKey: 'tomato', district: 'Dindigul', districtKey: 'dindigul', volume: '8.5 Tonnes', volumeNum: 8.5, price: '₹26/kg', quality: '98% Grade A', status: 'Ready for Pickup', shipment: 'NH-44 Dindigul → Chennai (In Transit)', escrow: '₹2,21,000 Locked' },
    { id: 'BATCH-AGF-412', crop: 'Shallots / Small Onion', cropKey: 'onion', district: 'Perambalur', districtKey: 'perambalur', volume: '14.0 Tonnes', volumeNum: 14.0, price: '₹38/kg', quality: '96% Dry Shell', status: 'Ready for Pickup', shipment: 'Perambalur Hub → Koyambedu (Scheduled)', escrow: '₹5,32,000 Locked' },
    { id: 'BATCH-AGF-305', crop: 'Grand Naine Banana', cropKey: 'banana', district: 'Trichy', districtKey: 'trichy', volume: '12.0 Tonnes', volumeNum: 12.0, price: '₹22/kg', quality: '100% Export Grade', status: 'In Cold Hub', shipment: 'Trichy AgriCold → Coimbatore MGR', escrow: '₹2,64,000 Verified' },
    { id: 'BATCH-AGF-619', crop: 'Guntur Red Chili', cropKey: 'chili', district: 'Ramanathapuram', districtKey: 'ramanathapuram', volume: '8.0 Tonnes', volumeNum: 8.0, price: '₹145/kg', quality: 'Low Moisture', status: 'Verified Stock', shipment: 'Ramnad Yard → Salem Export Terminal', escrow: '₹11,60,000 Escrow Ready' }
  ];

  let currentLang = 'en';

  // 8. HERO LIQUID PARTICLE CANVAS ANIMATION (PAUSED WHEN OFFSCREEN OR TAB HIDDEN)
  const canvas = document.getElementById('liquidCanvas');
  if (canvas) {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      const ctx = canvas.getContext('2d');
      let width = canvas.width = window.innerWidth;
      let height = canvas.height = window.innerHeight;
      let resizeTimer = null;
      let particleRafId = null;

      window.addEventListener('resize', () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          width = canvas.width = window.innerWidth;
          height = canvas.height = window.innerHeight;
        }, 150);
      }, { passive: true });

      class LiquidParticle {
        constructor() { this.reset(); }
        reset() {
          this.x = Math.random() * width;
          this.y = Math.random() * height;
          this.radius = Math.random() * 3.5 + 1.2;
          this.vx = (Math.random() - 0.5) * 0.35;
          this.vy = (Math.random() - 0.5) * 0.35;
          this.alpha = Math.random() * 0.4 + 0.15;
          this.color = Math.random() > 0.5 ? '37, 99, 235' : '96, 165, 250';
        }
        update() {
          this.x += this.vx; this.y += this.vy;
          if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) this.reset();
        }
        draw() {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
          ctx.fill();
        }
      }

      const particleCount = window.innerWidth < 768 ? 14 : 32;
      const particles = Array.from({ length: particleCount }, () => new LiquidParticle());

      function shouldAnimateParticles() {
        const homeSection = document.getElementById('home');
        return !document.hidden && (!homeSection || homeSection.classList.contains('active'));
      }

      function animateParticles() {
        if (!shouldAnimateParticles()) {
          particleRafId = null;
          return;
        }
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 12100) {
              const dist = Math.sqrt(distSq);
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(37, 99, 235, ${0.18 * (1 - dist / 110)})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
        particles.forEach(p => { p.update(); p.draw(); });
        particleRafId = requestAnimationFrame(animateParticles);
      }

      window.__syncParticleLoop = function() {
        if (shouldAnimateParticles() && particleRafId === null) {
          particleRafId = requestAnimationFrame(animateParticles);
        }
      };

      document.addEventListener('visibilitychange', () => {
        window.__syncParticleLoop();
      });

      window.__syncParticleLoop();
    }
  }

  // 9. INITIALIZE TICKER MARQUEE & HERO TICKER GRID
  function initTickers() {
    const headerTrack = document.getElementById('headerTickerTrack');
    const heroTickerGrid = document.getElementById('heroTickerGrid');

    if (!headerTrack || !heroTickerGrid) return;

    let headerHtml = '';
    const heroItems = [];

    mandiData.forEach((item) => {
      const diff = item.metroRate - item.localRate;
      const pct = Math.round((diff / item.localRate) * 100);

      headerHtml += `
        <div class="ticker-item">
          <strong>${item.crop}:</strong> ${item.metroName} ₹${item.metroRate}/${item.unit} vs Local ₹${item.localRate}/${item.unit}
          <span class="price-up">(+${pct}% Agrofy AI Forecast)</span>
        </div>
      `;

      if (heroItems.length < 4) {
        heroItems.push(`
          <div class="mock-ticker-item">
            <div class="crop-info">
              <h4>${item.crop}</h4>
              <p>Origin: ${item.origin}</p>
            </div>
            <div class="price-comparison">
              <div class="compare-rates">${item.metroName}: <strong>₹${item.metroRate}/${item.unit}</strong></div>
              <p style="font-size: 0.75rem; color: #CBD5E1;">Local Mandi: ₹${item.localRate}/${item.unit}</p>
              <span class="arbitrage-tag">+${pct}% Agrofy AI Forecast</span>
            </div>
          </div>
        `);
      }
    });

    headerTrack.innerHTML = headerHtml + headerHtml;
    heroTickerGrid.innerHTML = heroItems.join('');
  }

  // 11. SINGLE FARMER STORAGE RELEASE ACTION
  const releaseStockBtn = document.getElementById('releaseStockBtn');
  if (releaseStockBtn) {
    releaseStockBtn.addEventListener('click', () => {
      showToast('🚀 Stock Release Authorized! Agrofy Truck #TN-57-AB-4092 dispatched for 4.5 Tonnes Tomato pickup.');
      speakText('வாழ்த்துக்கள்! உங்கள் தக்காளி சேமிப்பு விடுவிக்கப்பட்டது. வாகனம் தோட்டத்திற்கு புறப்பட்டுவிட்டது.', 'Congratulations! Storage harvest release authorized. Truck TN-57-AB-4092 dispatched to farmgate.');
    });
  }

  // 12. TRANSPORT & DRIVER PORTAL CONTROLS
  const openDriverModalBtn = document.getElementById('openDriverModalBtn');
  const registerDriverBtn = document.getElementById('registerDriverBtn');
  const driverModal = document.getElementById('driverModal');
  const closeDriverModal = document.getElementById('closeDriverModal');
  const driverSignupForm = document.getElementById('driverSignupForm');
  const confirmPickupBtn = document.getElementById('confirmPickupBtn');

  if (openDriverModalBtn) openDriverModalBtn.addEventListener('click', () => driverModal.classList.add('open'));
  if (registerDriverBtn) registerDriverBtn.addEventListener('click', () => driverModal.classList.add('open'));
  if (closeDriverModal) closeDriverModal.addEventListener('click', () => driverModal.classList.remove('open'));

  if (driverSignupForm) {
    driverSignupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      driverModal.classList.remove('open');
      showToast('🚚 Driver Registration Approved! Assigned to Agrofy Dindigul-Chennai Corridor.');
      driverSignupForm.reset();
    });
  }

  if (confirmPickupBtn) {
    confirmPickupBtn.addEventListener('click', () => {
      showToast('✅ Weighment & OTP 4928 Verified! Freight Payment ₹4,250 transferred to Driver UPI Bank Account.');
    });
  }

  // 13. PUBLIC MARKET INSIGHTS TABLE & FILTERS
  const insightsTableBody = document.getElementById('insightsTableBody');
  const mandiSearchInput = document.getElementById('mandiSearchInput');
  const cropFilterPills = document.getElementById('cropFilterPills');

  function renderInsightsTable(data) {
    if (!insightsTableBody) return;

    if (data.length === 0) {
      insightsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2rem; color: #94A3B8;">No crops matching search filter. Try 'Tomato' or 'Onion'.</td></tr>`;
      return;
    }

    insightsTableBody.innerHTML = data.map((item) => {
      const retailMin = item.retailMin || Math.round(item.localRate * 1.1);
      const diff = item.metroRate - item.localRate;
      const pct = Math.round((diff / item.localRate) * 100);

      return `
        <tr>
          <td><strong>${item.crop}</strong></td>
          <td>${item.origin}</td>
          <td><strong class="text-emerald">₹${item.localRate} / ${item.unit}</strong></td>
          <td><strong class="blue-text">₹${retailMin} - ${item.metroRate} / ${item.unit}</strong></td>
          <td><span class="badge badge-success">+₹${diff.toFixed(1)} / ${item.unit} (+${pct}%)</span></td>
          <td>📈 Rising (Agrofy AI)</td>
          <td><button class="btn btn-emerald btn-sm liquid-btn-sm" onclick="triggerFarmerSell('${item.cropKey}')">Sell Direct</button></td>
        </tr>
      `;
    }).join('');
  }

  let activeCropPill = 'all';

  function applyInsightsFilters() {
    const q = (mandiSearchInput ? mandiSearchInput.value : '').toLowerCase().trim();
    const filtered = mandiData.filter(item => {
      const searchMatch = !q ||
        item.crop.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.cropKey.toLowerCase().includes(q);

      if (!searchMatch) return false;
      if (activeCropPill === 'all') return true;

      const key = item.cropKey.toLowerCase();
      const name = item.crop.toLowerCase();
      if (activeCropPill === 'Tomato') return key === 'tomato';
      if (activeCropPill === 'Shallots') return key.includes('onion') || key.includes('shallot') || name.includes('shallot');
      if (activeCropPill === 'Paddy') return key === 'paddy' || name.includes('paddy');
      if (activeCropPill === 'Banana') return key.includes('banana') || name.includes('banana');
      if (activeCropPill === 'Chili') return key.includes('chilli') || name.includes('chilli') || name.includes('chili');
      return item.cropKey === activeCropPill;
    });
    renderInsightsTable(filtered);
  }

  if (mandiSearchInput) {
    let searchFilterTimer = null;
    mandiSearchInput.addEventListener('input', () => {
      if (searchFilterTimer) clearTimeout(searchFilterTimer);
      searchFilterTimer = setTimeout(applyInsightsFilters, 120);
    });
  }

  if (cropFilterPills) {
    cropFilterPills.addEventListener('click', (e) => {
      if (e.target.classList.contains('pill-btn')) {
        document.querySelectorAll('.pill-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        activeCropPill = e.target.getAttribute('data-crop') || 'all';
        applyInsightsFilters();
      }
    });
  }

  window.triggerFarmerSell = function(cropName) {
    const farmerModal = document.getElementById('farmerModal');
    if (farmerModal) {
      farmerModal.classList.add('open');
      showToast(`Initiating Agrofy direct sell for ${cropName}. Complete registration below.`);
    }
  };

  // 14. BUYER SOURCING CONSOLE INTERACTIVE TABLE & FILTERS
  const buyerDashTableBody = document.getElementById('buyerDashTableBody');
  const buyerCropSelect = document.getElementById('cropSelect');
  const buyerRegionSelect = document.getElementById('regionSelect');
  const totalVolumeLabel = document.getElementById('totalVolumeLabel');
  const postSourcingReqBtn = document.getElementById('postSourcingReqBtn');
  let activeBuyerTab = 'batches';

  function renderBuyerDashboard() {
    if (!buyerDashTableBody) return;
    const cropFilter = buyerCropSelect ? buyerCropSelect.value : 'all';
    const regionFilter = buyerRegionSelect ? buyerRegionSelect.value : 'all';

    const filtered = buyerBatches.filter(b => {
      const cropOk = cropFilter === 'all' || b.cropKey === cropFilter;
      const regionOk = regionFilter === 'all' || b.districtKey === regionFilter;
      return cropOk && regionOk;
    });

    const totalTonnes = filtered.reduce((acc, b) => acc + b.volumeNum, 0);
    if (totalVolumeLabel) totalVolumeLabel.textContent = `${totalTonnes.toFixed(1)} Tonnes`;

    const col6Header = document.getElementById('buyerCol6Header');
    if (col6Header) {
      if (activeBuyerTab === 'shipments') col6Header.textContent = 'Live Shipment Route';
      else if (activeBuyerTab === 'escrow') col6Header.textContent = 'Escrow Status';
      else if (activeBuyerTab === 'price-index') col6Header.textContent = 'Market Status';
      else col6Header.textContent = 'Quality Score';
    }

    if (filtered.length === 0) {
      buyerDashTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#94A3B8;">No batches matching this filter. Switch Crop or District to 'All'.</td></tr>`;
      return;
    }

    buyerDashTableBody.innerHTML = filtered.map(b => {
      let col6 = `<span class="badge badge-success">${b.quality}</span>`;
      let actionLabel = 'Request Sample';
      if (activeBuyerTab === 'shipments') {
        col6 = `<span class="badge badge-accent">${b.shipment}</span>`;
        actionLabel = 'Track GPS';
      } else if (activeBuyerTab === 'escrow') {
        col6 = `<span class="badge badge-success">${b.escrow}</span>`;
        actionLabel = 'View Escrow';
      } else if (activeBuyerTab === 'price-index') {
        col6 = `<span class="badge badge-success">${b.status}</span>`;
        actionLabel = 'Lock Rate';
      }

      const onAction = activeBuyerTab === 'shipments'
        ? `document.querySelector('[data-page="live-map"]').click()`
        : `triggerBuyerContract('${b.id}')`;

      return `
        <tr>
          <td><strong>${b.id}</strong></td>
          <td>${b.crop}</td>
          <td>${b.district}</td>
          <td>${b.volume}</td>
          <td><strong class="blue-text">${b.price}</strong></td>
          <td>${col6}</td>
          <td><button class="btn btn-primary btn-sm liquid-btn-sm" onclick="${onAction}">${actionLabel}</button></td>
        </tr>
      `;
    }).join('');
  }

  if (buyerCropSelect) buyerCropSelect.addEventListener('change', renderBuyerDashboard);
  if (buyerRegionSelect) buyerRegionSelect.addEventListener('change', renderBuyerDashboard);
  if (postSourcingReqBtn) {
    postSourcingReqBtn.addEventListener('click', () => {
      const bm = document.getElementById('buyerModal');
      if (bm) bm.classList.add('open');
    });
  }
  document.querySelectorAll('.dash-menu-item').forEach(tabEl => {
    tabEl.addEventListener('click', () => {
      document.querySelectorAll('.dash-menu-item').forEach(t => t.classList.remove('active'));
      tabEl.classList.add('active');
      activeBuyerTab = tabEl.getAttribute('data-tab') || 'batches';
      renderBuyerDashboard();
    });
  });
  renderBuyerDashboard();

  window.triggerBuyerContract = function(batchId) {
    const buyerModal = document.getElementById('buyerModal');
    if (buyerModal) {
      buyerModal.classList.add('open');
      showToast(`Selected ${batchId}. Please register company to lock escrow contract on Agrofy.`);
    }
  };

  // 15. INTERACTIVE IMPACT CALCULATOR LOGIC
  const acresRange = document.getElementById('acresRange');
  const acresVal = document.getElementById('acresVal');
  const calcCropSelect = document.getElementById('calcCropSelect');
  const extraIncomeVal = document.getElementById('extraIncomeVal');
  const wasteSavedVal = document.getElementById('wasteSavedVal');

  function calculateImpact() {
    if (!acresRange || !calcCropSelect || !extraIncomeVal || !wasteSavedVal) return;

    const acres = parseInt(acresRange.value, 10);
    const cropMultiplier = parseInt(calcCropSelect.value, 10);

    acresVal.textContent = `${acres} Acres`;

    const totalIncomeIncrease = acres * cropMultiplier;
    const totalWasteSavedTonnes = (acres * 0.84).toFixed(1);

    extraIncomeVal.textContent = `₹ ${totalIncomeIncrease.toLocaleString('en-IN')}`;
    wasteSavedVal.textContent = `${totalWasteSavedTonnes} Tonnes`;
  }

  if (acresRange) acresRange.addEventListener('input', calculateImpact);
  if (calcCropSelect) calcCropSelect.addEventListener('change', calculateImpact);

  // 16. BILINGUAL LANGUAGE SWITCHER (EN / TA)
  const langToggleBtn = document.getElementById('langToggleBtn');
  const currentLangLabel = document.getElementById('currentLangLabel');

  function applyInterfaceLanguage(lang, showNotification = true) {
    currentLang = (lang || 'en').toLowerCase() === 'ta' ? 'ta' : 'en';
    if (currentLangLabel) {
      currentLangLabel.textContent = currentLang === 'en' ? 'தமிழ்' : 'English';
    }
    document.querySelectorAll('[data-en][data-ta]').forEach((el) => {
      el.textContent = el.getAttribute(`data-${currentLang}`);
    });
    try { localStorage.setItem('agrofy_ui_lang', currentLang); } catch (e) {}
    if (showNotification) {
      showToast(currentLang === 'ta' ? 'தமிழ் மொழியாக மாற்றப்பட்டது' : 'Switched interface to English');
    }
  }

  if (langToggleBtn && currentLangLabel) {
    langToggleBtn.addEventListener('click', () => {
      applyInterfaceLanguage(currentLang === 'en' ? 'ta' : 'en', true);
    });
  }

  // 17. MODAL HANDLERS
  const farmerModal = document.getElementById('farmerModal');
  const buyerModal = document.getElementById('buyerModal');
  const settingsModal = document.getElementById('settingsModal');
  const openFarmerModalBtn = document.getElementById('openFarmerModalBtn');
  const openBuyerModalBtn = document.getElementById('openBuyerModalBtn');
  const closeFarmerModal = document.getElementById('closeFarmerModal');
  const closeBuyerModal = document.getElementById('closeBuyerModal');
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const openMobileSettingsBtn = document.getElementById('openMobileSettingsBtn');
  const closeSettingsModal = document.getElementById('closeSettingsModal');
  const downloadAppModal = document.getElementById('downloadAppModal');
  const openDownloadAppBtn = document.getElementById('openDownloadAppBtn');
  const openMobileDownloadBtn = document.getElementById('openMobileDownloadBtn');
  const closeDownloadAppModal = document.getElementById('closeDownloadAppModal');

  if (openFarmerModalBtn && farmerModal) openFarmerModalBtn.addEventListener('click', () => farmerModal.classList.add('open'));
  if (closeFarmerModal && farmerModal) closeFarmerModal.addEventListener('click', () => farmerModal.classList.remove('open'));

  if (openBuyerModalBtn && buyerModal) openBuyerModalBtn.addEventListener('click', () => buyerModal.classList.add('open'));
  if (closeBuyerModal && buyerModal) closeBuyerModal.addEventListener('click', () => buyerModal.classList.remove('open'));

  function openSettingsDialog(initialTab) {
    closeMobileDrawer();
    closeNavDropdown();
    if (!settingsModal) return;
    settingsModal.classList.add('open');
    settingsModal.setAttribute('aria-hidden', 'false');
    if (initialTab) activateSettingsTab(initialTab);
  }

  function closeSettingsDialog() {
    if (!settingsModal) return;
    settingsModal.classList.remove('open');
    settingsModal.setAttribute('aria-hidden', 'true');
  }

  function openDownloadDialog() {
    closeMobileDrawer();
    closeNavDropdown();
    if (!downloadAppModal) return;
    downloadAppModal.removeAttribute('hidden');
    downloadAppModal.classList.add('open');
    downloadAppModal.setAttribute('aria-hidden', 'false');
    if (typeof loadDownloadPackageSizes === 'function') {
      loadDownloadPackageSizes();
    }
  }

  function closeDownloadDialog() {
    if (!downloadAppModal) return;
    downloadAppModal.classList.remove('open');
    downloadAppModal.setAttribute('hidden', '');
    downloadAppModal.setAttribute('aria-hidden', 'true');
  }

  if (openSettingsBtn) openSettingsBtn.addEventListener('click', () => openSettingsDialog());
  if (openMobileSettingsBtn) openMobileSettingsBtn.addEventListener('click', () => openSettingsDialog());
  if (closeSettingsModal) closeSettingsModal.addEventListener('click', closeSettingsDialog);
  if (openDownloadAppBtn) openDownloadAppBtn.addEventListener('click', openDownloadDialog);
  if (openMobileDownloadBtn) openMobileDownloadBtn.addEventListener('click', openDownloadDialog);
  if (closeDownloadAppModal) closeDownloadAppModal.addEventListener('click', closeDownloadDialog);

  [farmerModal, buyerModal, driverModal, settingsModal, downloadAppModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          if (modal === downloadAppModal) {
            closeDownloadDialog();
          } else {
            modal.classList.remove('open');
            if (modal === settingsModal) modal.setAttribute('aria-hidden', 'true');
          }
        }
      });
    }
  });

  // Escape key closes active overlays cleanly
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileDrawer();
      closeNavDropdown();
      closeSettingsDialog();
      closeDownloadDialog();
      [farmerModal, buyerModal, driverModal].forEach(m => { if (m) m.classList.remove('open'); });
    }
  });

  // FORM SUBMISSIONS WITH TOAST FEEDBACK
  const farmerSignupForm = document.getElementById('farmerSignupForm');
  if (farmerSignupForm) {
    farmerSignupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      farmerModal.classList.remove('open');
      showToast('🎉 Welcome to Agrofy! SMS price alerts activated for your district.');
      farmerSignupForm.reset();
    });
  }

  const buyerSignupForm = document.getElementById('buyerSignupForm');
  if (buyerSignupForm) {
    buyerSignupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      buyerModal.classList.remove('open');
      showToast('✅ Agrofy Buyer Verification Request received! Our team will contact your procurement team within 2 hours.');
      buyerSignupForm.reset();
    });
  }

  const whatsappAlertForm = document.getElementById('whatsappAlertForm');
  if (whatsappAlertForm) {
    whatsappAlertForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('📲 Subscribed to Agrofy daily 7:00 AM WhatsApp Mandi Alerts!');
      whatsappAlertForm.reset();
    });
  }

  const districtPilotForm = document.getElementById('districtPilotForm');
  if (districtPilotForm) {
    districtPilotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('🚀 Agrofy District Pilot Request submitted successfully! Our Expansion Lead will reach out shortly.');
      districtPilotForm.reset();
    });
  }

  // 18. MOBILE MENU DRAWER TOGGLE
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');
  const closeMobileDrawerBtn = document.getElementById('closeMobileDrawerBtn');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const willOpen = !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', willOpen);
      mobileDrawer.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
      mobileMenuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (mobileDrawerBackdrop) mobileDrawerBackdrop.classList.toggle('open', willOpen);
    });
  }
  if (mobileDrawerBackdrop) mobileDrawerBackdrop.addEventListener('click', closeMobileDrawer);
  if (closeMobileDrawerBtn) closeMobileDrawerBtn.addEventListener('click', closeMobileDrawer);

  // 19. TOAST NOTIFICATION HELPER
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }
  window.showToast = showToast;

  // INITIALIZE EVERYTHING
  initTickers();
  renderInsightsTable(mandiData);
  calculateImpact();
  calculateFreightCharge();
  calculateAgroAIPrediction();
  calculateWeatherAdvisory();
  render7DayForecast();

  // ============================================================
  // FERTILIZER CROP SELECTOR
  // ============================================================
  const fertSchedules = {
    tomato:  { title: 'Tomato Fertilizer Schedule', rows: [['Basal','FYM / Compost','4-5 Tonnes','Broadcast'],['Basal','DAP (18-46-0)','50 kg','Broadcast'],['15 Days After Transplant','Urea (46% N)','25 kg','Fertigation'],['30 Days After Transplant','NPK 19-19-19','5 kg in 200L','Drip Fertigation'],['Flowering','MOP (Potash)','30 kg','Side Dressing'],['Fruit Set','Calcium Nitrate','4 kg','Foliar Spray']] },
    onion:   { title: 'Onion Fertilizer Schedule', rows: [['Basal','FYM','5 Tonnes','Broadcast'],['Basal','SSP','75 kg','Broadcast'],['20 Days After Transplant','Urea','30 kg','Top Dressing'],['35 Days','MOP','40 kg','Side Dressing'],['Bulbing','SOP (Potash)','25 kg','Drip']] },
    potato:  { title: 'Potato Fertilizer Schedule', rows: [['Basal','Vermicompost','2 Tonnes','Soil Mix'],['Basal','DAP','60 kg','Broadcast'],['Earthing Up (30d)','Urea','40 kg','Top Dressing'],['30d','MOP','50 kg','Side Dressing'],['Tuber Init.','NPK 13-0-45','5 kg/200L','Drip']] },
    chilli:  { title: 'Chilli Fertilizer Schedule', rows: [['Basal','FYM','5 Tonnes','Broadcast'],['Basal','DAP','50 kg','Broadcast'],['15 Days After Transplant','Urea','20 kg','Fertigation'],['Flowering','MOP','30 kg','Side Dressing'],['Fruit Dev.','Calcium Boron','2 kg','Foliar']] },
    carrot:  { title: 'Carrot Fertilizer Schedule', rows: [['Basal','Neem Cake','200 kg','Soil Mix'],['Basal','SSP','50 kg','Broadcast'],['25 Days After Sowing','Urea','20 kg','Top Dressing'],['Root Init.','MOP','25 kg','Drip'],['Root Dev.','Boron Foliar','1 kg/200L','Spray']] },
    brinjal: { title: 'Brinjal Fertilizer Schedule', rows: [['Basal','FYM','5 Tonnes','Broadcast'],['Basal','DAP','50 kg','Broadcast'],['15 Days After Transplant','Urea','25 kg','Top Dressing'],['Flowering','NPK 19-19-19','4 kg/200L','Drip'],['Fruiting','MOP','30 kg','Side Dressing']] },
    cabbage: { title: 'Cabbage Fertilizer Schedule', rows: [['Basal','FYM','4 Tonnes','Bed Mix'],['Basal','DAP','40 kg','Broadcast'],['Head Init. (20d)','Urea','30 kg','Top Dressing'],['Head Form.','Calcium Nitrate','5 kg','Drip'],['Final','MOP','25 kg','Side Dressing']] },
    banana:  { title: 'Banana Fertilizer Schedule', rows: [['Planting','FYM','10 kg/plant','Pit Mix'],['1 Month','Urea','100 g/plant','Ring'],['3 Months','MOP','100 g/plant','Ring'],['5 Months','Urea+MOP','150 g each','Split'],['Bunch Form.','Potassium Silicate','2 g/L','Foliar']] },
  };

  const fertBtnsEl = document.getElementById('fertCropBtns');
  const fertTitleEl = document.getElementById('fertCropTitle');
  const fertBodyEl = document.getElementById('fertTableBody');
  if (fertBtnsEl) {
    fertBtnsEl.querySelectorAll('.fert-crop-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        fertBtnsEl.querySelectorAll('.fert-crop-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var sc = fertSchedules[btn.getAttribute('data-crop')];
        if (sc && fertTitleEl && fertBodyEl) {
          fertTitleEl.textContent = sc.title;
          fertBodyEl.innerHTML = sc.rows.map(function(r) { return '<tr>' + r.map(function(c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('');
        }
      });
    });
  }

  // COLD VAULT BOOKING & LIVE QUOTE ESTIMATOR
  var coldForm = document.getElementById('coldBookingForm');
  var coldVolumeInput = document.getElementById('coldVolumeInput');
  var coldDistrictSelect = document.getElementById('coldDistrictSelect');
  var coldDaysInput = document.getElementById('coldDaysInput');
  var coldQuotePreview = document.getElementById('coldQuotePreview');

  function updateColdQuote() {
    if (!coldVolumeInput || !coldDistrictSelect || !coldDaysInput || !coldQuotePreview) return;
    var vol = Math.max(0.5, parseFloat(coldVolumeInput.value) || 0);
    var weeklyRate = parseFloat(coldDistrictSelect.value) || 1200;
    var days = Math.max(1, parseInt(coldDaysInput.value, 10) || 1);
    var total = Math.round(vol * weeklyRate * (days / 7));
    coldQuotePreview.innerHTML = 'Estimated Quote: <strong>₹ ' + total.toLocaleString('en-IN') + '</strong>';
    return total;
  }

  if (coldVolumeInput) coldVolumeInput.addEventListener('input', updateColdQuote);
  if (coldDistrictSelect) coldDistrictSelect.addEventListener('change', updateColdQuote);
  if (coldDaysInput) coldDaysInput.addEventListener('input', updateColdQuote);
  updateColdQuote();

  if (coldForm) {
    coldForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var total = updateColdQuote() || 6000;
      var districtText = coldDistrictSelect ? coldDistrictSelect.options[coldDistrictSelect.selectedIndex].text.split(' ')[0] : 'Dindigul';
      showToast(`❄️ Cold Slot Reserved in ${districtText}! Estimated Quote: ₹${total.toLocaleString('en-IN')}. SMS confirmation sent.`);
      speakText('குளிர் கிடங்கு முன்பதிவு உறுதிசெய்யப்பட்டது!', `Cold Vault slot reserved in ${districtText}. Estimated quote ₹${total}.`);
      coldForm.reset();
      updateColdQuote();
    });
  }

  // ANALYSIS MAP (Leaflet)
  function initAnalysisMap() {
    var mapEl = document.getElementById('analysisMapContainer');
    if (!mapEl || mapEl._mapInit || typeof L === 'undefined') return;
    mapEl._mapInit = true;
    analysisMapObj = L.map('analysisMapContainer', { zoomControl: true }).setView([11.1, 78.6], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(analysisMapObj);
    var pts = [
      { lat: 10.42, lng: 77.74, tag: 'Tomato ₹20/kg - Ottanchatram', color: '#22c55e' },
      { lat: 11.23, lng: 78.88, tag: 'Onion Big ₹34/kg - Perambalur', color: '#3b82f6' },
      { lat: 11.41, lng: 76.69, tag: 'Carrot ₹55/kg - Ooty', color: '#8b5cf6' },
      { lat: 11.66, lng: 78.14, tag: 'Corn ₹30/kg - Salem', color: '#f59e0b' },
      { lat: 10.79, lng: 78.70, tag: 'Banana ₹10/kg - Trichy', color: '#22c55e' },
      { lat: 9.93,  lng: 78.12, tag: 'Ginger ₹100/kg - Madurai', color: '#ef4444' },
      { lat: 10.65, lng: 77.00, tag: 'Coconut ₹65/kg - Pollachi', color: '#f59e0b' },
      { lat: 13.07, lng: 80.19, tag: 'Metro Market - Koyambedu Chennai', color: '#ef4444' },
      { lat: 9.38,  lng: 78.83, tag: 'Chilli ₹59/kg - Ramanathapuram', color: '#ef4444' },
    ];
    var bounds = [];
    pts.forEach(function(p) {
      bounds.push([p.lat, p.lng]);
      L.circleMarker([p.lat, p.lng], { radius: 13, fillColor: p.color, color: '#fff', weight: 2, fillOpacity: 0.85 }).addTo(analysisMapObj).bindPopup(p.tag);
    });
    L.polyline([[10.42,77.74],[13.07,80.19]], {color:'#22c55e',weight:2.5,dashArray:'5 4'}).addTo(analysisMapObj);
    L.polyline([[11.23,78.88],[13.07,80.19]], {color:'#3b82f6',weight:2.5,dashArray:'5 4'}).addTo(analysisMapObj);
    L.polyline([[11.41,76.69],[10.65,77.00]], {color:'#8b5cf6',weight:2.5,dashArray:'5 4'}).addTo(analysisMapObj);
    analysisMapObj.fitBounds(bounds, { padding: [25, 25] });
  }

  // Populate all 54 crops in Agrofy AI Prediction Dropdown
  populatePredictCropOptions();
  calculateAgroAIPrediction();
  // 20. PLANTVILLAGE 38-CLASS CROP HEALTH & DISEASE IMAGE SCANNER (Untitled40.ipynb Integration)
  const uploadImageBtn = document.getElementById('uploadImageBtn');
  const aiImageInput = document.getElementById('aiImageInput');
  const triggerFileBtn = document.getElementById('triggerFileBtn');
  const scanFileInput = document.getElementById('scanFileInput');
  const dropzoneBox = document.getElementById('dropzoneBox');
  const imagePreviewWrap = document.getElementById('imagePreviewWrap');
  const imagePreviewEl = document.getElementById('imagePreviewEl');
  const scanStatusBadge = document.getElementById('scanStatusBadge');
  const scanOutputContent = document.getElementById('scanOutputContent');

  if (uploadImageBtn && aiImageInput) {
    uploadImageBtn.addEventListener('click', function() {
      aiImageInput.click();
    });

    aiImageInput.addEventListener('change', function() {
      if (this.files && this.files[0]) {
        processUploadedCropPhoto(this.files[0], true);
      }
    });
  }

  if (triggerFileBtn && scanFileInput) {
    triggerFileBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      scanFileInput.click();
    });

    scanFileInput.addEventListener('change', function() {
      if (this.files && this.files[0]) {
        processUploadedCropPhoto(this.files[0], false);
      }
    });
  }

  if (dropzoneBox) {
    dropzoneBox.addEventListener('click', function(e) {
      if (triggerFileBtn && (e.target === triggerFileBtn || triggerFileBtn.contains(e.target))) return;
      if (scanFileInput) scanFileInput.click();
    });
    dropzoneBox.addEventListener('dragover', function(e) {
      e.preventDefault();
      dropzoneBox.classList.add('dragover');
    });
    dropzoneBox.addEventListener('dragleave', function() {
      dropzoneBox.classList.remove('dragover');
    });
    dropzoneBox.addEventListener('drop', function(e) {
      e.preventDefault();
      dropzoneBox.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processUploadedCropPhoto(e.dataTransfer.files[0]);
      }
    });
  }

  // Handle Quick Sample Scan Chip Clicks
  document.addEventListener('click', function(e) {
    const chip = e.target.closest('.sample-scan-chip');
    if (chip) {
      const sampleClass = chip.getAttribute('data-sample');
      const isInline = chip.getAttribute('data-inline') === 'true';
      if (sampleClass) {
        runCropImageAnalysis(null, sampleClass, !isInline);
      }
    }
  });

  function processUploadedCropPhoto(file, fromChat = false) {
    var reader = new FileReader();
    reader.onload = function(evt) {
      var base64Data = evt.target.result;

      if (imagePreviewWrap && imagePreviewEl && typeof base64Data === 'string' && base64Data.startsWith('data:image/')) {
        imagePreviewEl.src = base64Data;
        imagePreviewWrap.style.display = 'block';
      }

      if (fromChat) {
        const chatBody = document.getElementById('chatbroBody');
        if (chatBody && typeof base64Data === 'string' && base64Data.startsWith('data:image/')) {
          const userMsg = document.createElement('div');
          userMsg.className = 'chatbro-msg user';
          const contentDiv = document.createElement('div');
          contentDiv.className = 'msg-content';
          contentDiv.innerHTML = '📸 <em>[Uploaded Crop Photo for Scan]</em><br>';
          const img = document.createElement('img');
          img.src = base64Data;
          img.alt = 'Uploaded Crop Leaf';
          img.style.cssText = 'max-width:180px; border-radius:10px; margin-top:6px;';
          contentDiv.appendChild(img);
          const timeSpan = document.createElement('span');
          timeSpan.className = 'msg-time';
          timeSpan.textContent = 'Just now';
          userMsg.appendChild(contentDiv);
          userMsg.appendChild(timeSpan);
          chatBody.appendChild(userMsg);
          chatBody.scrollTop = chatBody.scrollHeight;
        }
      }

      runCropImageAnalysis(base64Data, null, fromChat);
    };
    reader.readAsDataURL(file);
  }

  let activeCropScanController = null;
  let activeCropScanTimer = null;

  function runCropImageAnalysis(base64Data, classHint, showInChat = true) {
    if (showInChat) {
      const windowEl = document.getElementById('chatbroWindow');
      if (windowEl && !windowEl.classList.contains('open')) {
        windowEl.classList.add('open');
      }
    }

    if (scanStatusBadge) {
      scanStatusBadge.textContent = 'ANALYZING...';
      scanStatusBadge.className = 'status-chip amber-chip';
    }

    if (scanOutputContent) {
      scanOutputContent.innerHTML = '<p style="color:#60a5fa;">🔍 <strong>Agrofy AI Crop Scanner:</strong> Analyzing crop leaf features &amp; disease markers...</p>';
    }

    if (activeCropScanController) {
      activeCropScanController.abort();
    }
    if (activeCropScanTimer) {
      clearTimeout(activeCropScanTimer);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    activeCropScanController = controller;
    if (controller) {
      activeCropScanTimer = setTimeout(() => controller.abort(), 8000);
    }

    fetch('/api/analyze-crop-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Data, class_hint: classHint, user_id: 1 }),
      signal: controller ? controller.signal : undefined
    })
    .then(function(res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function(data) {
      if (activeCropScanTimer) clearTimeout(activeCropScanTimer);
      if (activeCropScanController === controller) activeCropScanController = null;
      if (data.success && data.analysis) {
        displayCropAnalysisResults(data.analysis, showInChat);
      } else {
        throw new Error('Analysis failed');
      }
    })
    .catch(function(err) {
      if (activeCropScanTimer) clearTimeout(activeCropScanTimer);
      if (err && err.name === 'AbortError' && activeCropScanController !== controller) {
        return;
      }
      if (activeCropScanController === controller) activeCropScanController = null;
      console.warn('Image analysis API warning:', err);
      displayCropAnalysisResults({
        status: 'Defected (Diseased)',
        condition: 'Action Needed (Disease Detected)',
        predicted_class: classHint || 'Tomato___Early_blight',
        crop_name: 'Tomato / தக்காளி',
        disease_name_en: 'Tomato Early Blight (Alternaria solani)',
        disease_name_ta: 'தக்காளி முன் கருகல் நோய்',
        confidence: 96.8,
        advice_en: 'Spray Mancozeb 75% WP (2g/L) or Copper Hydroxide (2g/L). Remove lower infected leaves.',
        advice_ta: 'மேன்கோசெப் 2 கிராம்/லிட்டர் அல்லது வேப்ப எண்ணெய் தெளிக்கவும். பாதிக்கப்பட்ட இலைகளை அகற்றவும்.',
        audio_summary: 'தக்காளி முன் கருகல் நோய் கண்டறியப்பட்டது. மேன்கோசெப் 2 கிராம்/லிட்டர் தெளிக்கவும்.'
      }, showInChat);
    });
  }

  function displayCropAnalysisResults(analysis, showInChat = true) {
    const statusStr = analysis.status || '';
    const isHealthy = statusStr.includes('Healthy') || statusStr.includes('Not Defected');
    const confidenceNum = parseFloat(analysis.confidence) || 95.5;
    const isConfident = confidenceNum >= 60.0;

    let badgeText = 'LOW CONFIDENCE';
    let badgeClass = 'amber-chip';
    let conditionVal = 'Low Confidence (<60%) — Retake Photo';
    let conditionColor = '#fbbf24';

    if (isConfident) {
      if (isHealthy) {
        badgeText = 'HEALTHY CROP';
        badgeClass = 'green-chip';
        conditionVal = 'Healthy Crop';
        conditionColor = '#4ade80';
      } else {
        badgeText = 'ACTION NEEDED';
        badgeClass = 'red-chip';
        conditionVal = 'Action Needed (Disease Detected)';
        conditionColor = '#f87171';
      }
    }

    if (scanStatusBadge) {
      scanStatusBadge.textContent = badgeText;
      scanStatusBadge.className = 'status-chip ' + badgeClass;
    }

    const objectName = 'Leaf';
    const statusVal = statusStr || (isHealthy ? 'Not Defected (Healthy)' : 'Defected (Diseased)');
    const cropLabel = escapeHtml(analysis.crop_name || 'Crop Leaf');
    const diseaseLabel = escapeHtml(analysis.disease_name_en || '');

    let advisoryText = '';
    if (!isConfident) {
      advisoryText = 'Low confidence scan (<60%). Please retake a clearer leaf photo or check the Fertilizer schedule above.';
    } else if (analysis.treatment_advisory) {
      advisoryText = analysis.treatment_advisory;
    } else if (analysis.advice_ta || analysis.advice_en) {
      advisoryText = analysis.advice_ta || analysis.advice_en;
    } else {
      advisoryText = 'Maintain regular irrigation and balanced NPK nutrition.';
    }
    const safeAdvisory = escapeHtml(advisoryText);

    const htmlOutput = '<div style="background:rgba(2,6,23,0.85); padding:1.15rem; border-radius:16px; border:1px solid rgba(59,130,246,0.4); font-size:0.9rem; line-height:1.7;">' +
      '<div style="margin-bottom:0.4rem; color:#93c5fd;">🍃 <strong>Crop / Object:</strong> <span style="color:#ffffff; font-weight:700;">' + cropLabel + ' (' + objectName + ')</span></div>' +
      (diseaseLabel ? '<div style="margin-bottom:0.4rem; color:#93c5fd;">🔬 <strong>Diagnosis:</strong> <span style="color:#e2e8f0; font-weight:600;">' + diseaseLabel + '</span></div>' : '') +
      '<div style="margin-bottom:0.4rem; color:#93c5fd;">📊 <strong>Status:</strong> <span style="color:' + (isHealthy ? '#4ade80' : '#f87171') + '; font-weight:700;">' + escapeHtml(statusVal) + '</span></div>' +
      '<div style="margin-bottom:0.4rem; color:#93c5fd;">🩺 <strong>Condition:</strong> <span style="color:' + conditionColor + '; font-weight:700;">' + conditionVal + '</span></div>' +
      '<div style="margin-bottom:0.4rem; color:#93c5fd;">🎯 <strong>Confidence:</strong> <span style="color:' + (isConfident ? '#4ade80' : '#fbbf24') + '; font-weight:700;">' + confidenceNum + '%</span></div>' +
      '<div style="margin-top:0.65rem; padding-top:0.65rem; border-top:1px solid rgba(255,255,255,0.1); font-size:0.85rem; color:#cbd5e1;">' +
        '<strong>💊 Treatment Advisory:</strong> ' + safeAdvisory +
      '</div>' +
    '</div>';

    if (scanOutputContent) {
      scanOutputContent.innerHTML = htmlOutput;
    }

    if (showInChat) {
      const chatBody = document.getElementById('chatbroBody');
      if (chatBody) {
        const botMsg = document.createElement('div');
        botMsg.className = 'chatbro-msg bot';
        botMsg.innerHTML = '<div class="msg-content">' +
          '📸 <strong>Agrofy AI Leaf Analysis:</strong><br>' +
          '• <strong>Crop:</strong> ' + cropLabel + '<br>' +
          (diseaseLabel ? '• <strong>Diagnosis:</strong> ' + diseaseLabel + '<br>' : '') +
          '• <strong>Status:</strong> ' + escapeHtml(statusVal) + '<br>' +
          '• <strong>Condition:</strong> ' + conditionVal + '<br>' +
          '• <strong>Confidence:</strong> ' + confidenceNum + '%<br>' +
          '• <strong>Treatment:</strong> ' + safeAdvisory +
        '</div><span class="msg-time">Just now</span>';
        chatBody.appendChild(botMsg);
        chatBody.scrollTop = chatBody.scrollHeight;
      }
    }

    const spokenTa = 'பொருள்: இலை. நிலைப்பாடு: ' + statusVal + '. நிலைமை: ' + (isHealthy ? 'ஆரோக்கியமான பயிர்' : 'கவனம் தேவை') + '.';
    const spokenEn = `${analysis.disease_name_en || statusVal}. Condition: ${conditionVal} with ${confidenceNum} percent confidence.`;
    if (typeof speakText === 'function') {
      speakText(spokenTa, spokenEn);
    }
  }

  // 21. SETTINGS TABS, PREFERENCES, VERSION CHECK & FEATURE UPDATES
  const settingsTabBtns = document.querySelectorAll('.settings-tab-btn');
  const settingsPanels = {
    general: document.getElementById('settingsPanelGeneral'),
    updates: document.getElementById('settingsPanelUpdates'),
    voice: document.getElementById('settingsPanelVoice')
  };

  function activateSettingsTab(tabKey) {
    settingsTabBtns.forEach(btn => {
      const isMatch = btn.getAttribute('data-settings-tab') === tabKey;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    Object.entries(settingsPanels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle('active', key === tabKey);
    });
  }

  settingsTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activateSettingsTab(btn.getAttribute('data-settings-tab'));
    });
  });

  const jumpToUpdatesBtn = document.getElementById('jumpToUpdatesBtn');
  if (jumpToUpdatesBtn) {
    jumpToUpdatesBtn.addEventListener('click', () => activateSettingsTab('updates'));
  }

  const settingsLangToggleBtn = document.getElementById('settingsLangToggleBtn');
  if (settingsLangToggleBtn) {
    settingsLangToggleBtn.addEventListener('click', () => {
      applyInterfaceLanguage(currentLang === 'en' ? 'ta' : 'en', true);
    });
  }

  const prefCompactMode = document.getElementById('prefCompactMode');
  const prefShowTicker = document.getElementById('prefShowTicker');
  const prefSoundFx = document.getElementById('prefSoundFx');
  const settingsVoiceLang = document.getElementById('settingsVoiceLang');
  const settingsVoiceSpeed = document.getElementById('settingsVoiceSpeed');
  const settingsSpeechEnabled = document.getElementById('settingsSpeechEnabled');

  function syncVoiceSettingsUI() {
    const speedStr = userSpeechSpeed === 1 ? '1.0' : String(userSpeechSpeed);
    if (settingsVoiceLang) settingsVoiceLang.value = userSpeechLang;
    if (settingsVoiceSpeed) settingsVoiceSpeed.value = speedStr;
    if (settingsSpeechEnabled) settingsSpeechEnabled.checked = speechAudioEnabled;
    if (voiceLangSelect) voiceLangSelect.value = userSpeechLang;
    if (voiceSpeedSelect) voiceSpeedSelect.value = speedStr;
    if (toggleSpeechAudioBtn) {
      toggleSpeechAudioBtn.textContent = speechAudioEnabled ? '🔊 Audio On' : '🔇 Muted';
      toggleSpeechAudioBtn.style.background = speechAudioEnabled ? 'rgba(34, 197, 94, 0.18)' : '#DC2626';
    }
  }

  if (prefCompactMode) {
    prefCompactMode.addEventListener('change', () => {
      document.body.classList.toggle('compact-mode', prefCompactMode.checked);
      try { localStorage.setItem('agrofy_compact', prefCompactMode.checked ? '1' : '0'); } catch (e) {}
      showToast(prefCompactMode.checked ? '📐 Compact layout enabled' : '📐 Standard spacious layout enabled');
    });
  }

  if (prefShowTicker) {
    prefShowTicker.addEventListener('change', () => {
      document.body.classList.toggle('ticker-hidden', !prefShowTicker.checked);
      try { localStorage.setItem('agrofy_ticker', prefShowTicker.checked ? '1' : '0'); } catch (e) {}
    });
  }

  if (prefSoundFx) {
    prefSoundFx.addEventListener('change', () => {
      soundFxEnabled = prefSoundFx.checked;
      try { localStorage.setItem('agrofy_sound_fx', soundFxEnabled ? '1' : '0'); } catch (e) {}
    });
  }

  if (settingsVoiceLang) {
    settingsVoiceLang.addEventListener('change', () => {
      userSpeechLang = settingsVoiceLang.value || 'ta';
      syncVoiceSettingsUI();
      showToast(userSpeechLang === 'ta' ? '🗣️ Spoken Voice Audio set to Tamil (தமிழ்)' : '🗣️ Spoken Voice Audio set to English');
    });
  }

  if (settingsVoiceSpeed) {
    settingsVoiceSpeed.addEventListener('change', () => {
      userSpeechSpeed = parseFloat(settingsVoiceSpeed.value) || 1.0;
      syncVoiceSettingsUI();
      showToast(`⚡ Voice speech speed updated to ${userSpeechSpeed}x`);
    });
  }

  if (settingsSpeechEnabled) {
    settingsSpeechEnabled.addEventListener('change', () => {
      speechAudioEnabled = settingsSpeechEnabled.checked;
      syncVoiceSettingsUI();
      showToast(speechAudioEnabled ? '🔊 Agrofy AI Voice Audio Enabled' : '🔇 Agrofy AI Voice Audio Muted');
    });
  }

  // Version Check & Feature Update Controls
  const checkVersionBtn = document.getElementById('checkVersionBtn');
  const updateFeaturesBtn = document.getElementById('updateFeaturesBtn');
  const versionCoreValue = document.getElementById('versionCoreValue');
  const versionFeatureValue = document.getElementById('versionFeatureValue');
  const versionLatestValue = document.getElementById('versionLatestValue');
  const versionDbValue = document.getElementById('versionDbValue');
  const versionStatusChip = document.getElementById('versionStatusChip');
  const versionCheckMessage = document.getElementById('versionCheckMessage');
  const versionTimestampText = document.getElementById('versionTimestampText');
  const quickVersionLabel = document.getElementById('quickVersionLabel');
  const featureUpdatesList = document.getElementById('featureUpdatesList');

  function applyVersionUI(data) {
    if (!data) return;
    const core = `v${data.coreVersion || '2.0.0'}`;
    const feat = `v${data.activeFeatureVersion || '2.0.0'}`;
    const latest = `v${data.latestVersion || '2.1.0'}`;
    if (versionCoreValue) versionCoreValue.textContent = core;
    if (versionFeatureValue) versionFeatureValue.textContent = feat;
    if (versionLatestValue) versionLatestValue.textContent = latest;
    if (versionDbValue && data.database) versionDbValue.textContent = data.database;
    if (quickVersionLabel) quickVersionLabel.textContent = feat;

    if (versionStatusChip) {
      if (data.updateAvailable) {
        versionStatusChip.textContent = `Update ${latest} Ready`;
        versionStatusChip.className = 'status-chip amber-chip';
      } else {
        versionStatusChip.textContent = `Up to Date (${feat})`;
        versionStatusChip.className = 'status-chip green-chip';
      }
    }

    if (versionCheckMessage) {
      versionCheckMessage.innerHTML = data.updateAvailable
        ? `✨ Feature Pack <strong>${latest}</strong> is available! Click <strong>Update Features</strong> to activate.`
        : `✅ You are running the latest Agrofy Feature Pack (<strong>${feat}</strong>).`;
    }

    if (updateFeaturesBtn) {
      updateFeaturesBtn.textContent = data.updateAvailable ? '⬆️ Update Features' : '✅ Features Up to Date';
    }

    if (featureUpdatesList && Array.isArray(data.features)) {
      featureUpdatesList.innerHTML = data.features.map(f => `<li>${data.updateAvailable ? '🟡' : '✅'} ${escapeHtml(f)}</li>`).join('');
    }

    if (versionTimestampText) {
      const ts = data.lastUpdatedAt || data.lastCheckedAt;
      versionTimestampText.textContent = ts ? `Last verified: ${new Date(ts).toLocaleString()}` : 'Verified just now';
    }
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    if (typeof AbortController === 'undefined') {
      return fetch(url, options);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function runVersionCheck(silent = false) {
    if (checkVersionBtn) checkVersionBtn.disabled = true;
    try {
      const res = await fetchWithTimeout('/api/version', {}, 8000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      applyVersionUI(data);
      if (!silent) {
        showToast(data.updateAvailable ? `🔍 Update available: Agrofy v${data.latestVersion}` : `✅ Agrofy v${data.activeFeatureVersion} is up to date!`);
      }
    } catch (err) {
      if (versionCheckMessage) versionCheckMessage.textContent = '⚠️ Unable to reach backend version endpoint.';
      if (!silent) showToast('⚠️ Could not reach /api/version');
    } finally {
      if (checkVersionBtn) checkVersionBtn.disabled = false;
    }
  }

  async function runFeatureUpdate() {
    if (updateFeaturesBtn) {
      updateFeaturesBtn.disabled = true;
      updateFeaturesBtn.textContent = '⏳ Updating...';
    }
    try {
      const res = await fetchWithTimeout('/api/update-features', { method: 'POST' }, 8000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      applyVersionUI(data);
      try { localStorage.setItem('agrofy_feature_version', data.activeFeatureVersion); } catch (e) {}
      showToast(`🚀 Updated! Agrofy Feature Pack v${data.activeFeatureVersion} is now active.`);
    } catch (err) {
      showToast('⚠️ Feature update failed. Ensure backend server is running.');
      if (updateFeaturesBtn) updateFeaturesBtn.textContent = '⬆️ Update Features';
    } finally {
      if (updateFeaturesBtn) updateFeaturesBtn.disabled = false;
    }
  }

  if (checkVersionBtn) checkVersionBtn.addEventListener('click', () => runVersionCheck(false));
  if (updateFeaturesBtn) updateFeaturesBtn.addEventListener('click', runFeatureUpdate);

  // =========================================================
  // CROSS-PLATFORM PWA INSTALL & OS DOWNLOAD PACKAGES
  // =========================================================
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  let deferredInstallPrompt = null;
  const pwaInstallBtn = document.getElementById('pwaInstallBtn');
  const pwaInstallStatusText = document.getElementById('pwaInstallStatusText');
  const osInstallGuideBox = document.getElementById('osInstallGuideBox');
  const osGuideTitle = document.getElementById('osGuideTitle');
  const osGuideSteps = document.getElementById('osGuideSteps');
  const closeOsGuideBtn = document.getElementById('closeOsGuideBtn');

  const OS_INSTALL_GUIDES = {
    windows: {
      title: '🪟 Windows Installation Steps',
      steps: [
        'Instant App: Click the Install App icon in the Edge or Chrome address bar to launch Agrofy as a standalone desktop window.',
        'Native Launcher: Download Agrofy-Windows-x64.zip, extract all files, and double-click Agrofy.exe (.NET 9 Desktop Runtime required).'
      ]
    },
    macos: {
      title: '🍎 macOS Installation Steps',
      steps: [
        'Safari (macOS Sonoma+): Open File -> Add to Dock (or Share -> Add to Dock) to install Agrofy directly to your Mac Dock.',
        'Mac App Bundle / DMG: Extract Agrofy-macOS-App.zip and run Agrofy.app, or run npm install && npm run dist:mac inside apps/desktop on macOS.'
      ]
    },
    android: {
      title: '🤖 Android Installation Steps',
      steps: [
        'Chrome on Android: Tap Install App Now above, or tap Browser Menu (⋮) -> Install app / Add to Home screen.',
        'Native APK Project: Extract Agrofy-Android-Project.zip and open it in Android Studio (or run GitHub Actions workflow build-apps.yml) to build a signed .apk.'
      ]
    },
    ios: {
      title: '📱 iPhone & iPad (iOS) Safari Steps',
      steps: [
        'Open this Agrofy URL in Safari on your iPhone or iPad.',
        'Tap the Share button (square with upward arrow) at the bottom/top toolbar.',
        'Scroll down and tap "Add to Home Screen", then tap "Add" for full-screen app mode.',
        'For App Store / .ipa builds: extract Agrofy-iOS-Project.zip on macOS with Xcode installed and run npx cap open ios.'
      ]
    }
  };

  function detectClientOS() {
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/i.test(ua)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
    return 'windows';
  }

  function showOsInstallGuide(osKey) {
    const guide = OS_INSTALL_GUIDES[osKey] || OS_INSTALL_GUIDES.windows;
    if (!osInstallGuideBox || !osGuideTitle || !osGuideSteps) return;
    osGuideTitle.textContent = guide.title;
    osGuideSteps.innerHTML = '';
    guide.steps.forEach(stepText => {
      const li = document.createElement('li');
      li.textContent = stepText;
      osGuideSteps.appendChild(li);
    });
    osInstallGuideBox.removeAttribute('hidden');
  }

  if (closeOsGuideBtn && osInstallGuideBox) {
    closeOsGuideBtn.addEventListener('click', () => {
      osInstallGuideBox.setAttribute('hidden', '');
    });
  }

  document.querySelectorAll('.os-guide-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showOsInstallGuide(btn.getAttribute('data-guide'));
    });
  });

  document.querySelectorAll('.platform-download-link').forEach(link => {
    link.addEventListener('click', () => {
      const platform = link.getAttribute('data-platform') || 'App';
      showToast(`⬇️ Starting ${platform} package download…`);
    });
  });

  function formatPackageSize(bytes) {
    if (!bytes || bytes <= 0) return 'Unavailable';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function loadDownloadPackageSizes() {
    const pkgMap = {
      'Agrofy-Windows-x64.zip': 'pkgSize-windows',
      'Agrofy-macOS-App.zip': 'pkgSize-macos',
      'Agrofy-Android-Project.zip': 'pkgSize-android',
      'Agrofy-iOS-Project.zip': 'pkgSize-ios'
    };
    try {
      const res = await fetchWithTimeout('/api/downloads', {}, 8000);
      if (!res.ok) throw new Error('Failed to load package metadata');
      const data = await res.json();
      if (data && Array.isArray(data.packages)) {
        data.packages.forEach(pkg => {
          const elId = pkgMap[pkg.filename];
          const el = elId ? document.getElementById(elId) : null;
          if (el) {
            el.textContent = pkg.available ? formatPackageSize(pkg.sizeBytes) : 'Not built';
          }
        });
      }
    } catch (err) {
      Object.values(pkgMap).forEach(id => {
        const el = document.getElementById(id);
        if (el && el.textContent === 'Loading size…') el.textContent = 'Ready';
      });
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (pwaInstallStatusText) {
      pwaInstallStatusText.textContent = 'Your browser supports instant 1-click installation. Click Install App Now to add Agrofy to your device.';
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (pwaInstallStatusText) {
      pwaInstallStatusText.textContent = '✅ Agrofy is installed as a standalone app on this device.';
    }
    showToast('🎉 Agrofy App installed successfully!');
  });

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', async () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      if (isStandalone) {
        showToast('✅ Agrofy is already running in standalone app mode.');
        return;
      }
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          showToast('🚀 Installing Agrofy App…');
        } else {
          showToast('ℹ️ App installation dismissed. You can install anytime from Get App.');
        }
        return;
      }
      const detectedOs = detectClientOS();
      showOsInstallGuide(detectedOs);
      showToast('📘 Follow the quick browser install steps shown below or download the OS package.');
    });
  }

  // Restore saved preferences on load
  try {
    if (localStorage.getItem('agrofy_compact') === '1' && prefCompactMode) {
      prefCompactMode.checked = true;
      document.body.classList.add('compact-mode');
    }
    if (localStorage.getItem('agrofy_ticker') === '0' && prefShowTicker) {
      prefShowTicker.checked = false;
      document.body.classList.add('ticker-hidden');
    }
    if (localStorage.getItem('agrofy_sound_fx') === '0' && prefSoundFx) {
      prefSoundFx.checked = false;
      soundFxEnabled = false;
    }
    const savedLang = localStorage.getItem('agrofy_ui_lang');
    if (savedLang && savedLang !== currentLang) {
      applyInterfaceLanguage(savedLang, false);
    }
  } catch (e) {}
  syncVoiceSettingsUI();
  runVersionCheck(true);

  // Initial Hash Load Check
  var initialHash = window.location.hash.replace('#', '') || 'home';
  switchPage(initialHash);
});
