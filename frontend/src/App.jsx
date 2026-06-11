import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Custom SVG Icons to avoid external package dependencies
const ScanIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"></path></svg>;
const BookIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>;
const DashboardIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>;
const UploadCloudIcon = () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"></path></svg>;
const CameraIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>;
const SparklesIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707-.707M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"></path></svg>;
const InfoIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>;

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [uploadMode, setUploadMode] = useState('upload'); // 'upload' or 'camera'
  
  // Scanner States
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Camera States
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Encyclopedia States
  const [catalog, setCatalog] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedDiseaseDetail, setSelectedDiseaseDetail] = useState(null);

  // Mock Dashboard Stats
  const [stats, setStats] = useState({
    totalScans: 284,
    criticalCases: 42,
    healthIndex: 87.2
  });

  const BACKEND_URL = 'http://127.0.0.1:5000';

  // Fetch catalog on mount
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/catalog`)
      .then(res => res.json())
      .then(data => setCatalog(data))
      .catch(err => console.error("Error fetching disease catalog:", err));
  }, []);

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
      setScanResult(null);
    };
    reader.readAsDataURL(file);
  };

  // Camera Handlers
  const startCamera = async () => {
    setUploadMode('camera');
    setCameraActive(true);
    setScanResult(null);
    setPreviewUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check camera permissions or try file upload instead.");
      setCameraActive(false);
      setUploadMode('upload');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPreviewUrl(dataUrl);
      stopCamera();
      
      // Convert base64 dataUrl back to a Blob file for sending
      fetch(dataUrl)
        .then(res => res.blob())
        .then(blob => {
          setSelectedFile(new File([blob], "capture.jpg", { type: "image/jpeg" }));
        });
    }
  };

  // Run Diagnosis
  const handleDiagnose = async () => {
    if (!selectedFile) return;
    setIsScanning(true);
    
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await fetch(`${BACKEND_URL}/api/diagnose`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (data.error) {
        alert("Server error: " + data.error);
      } else {
        setScanResult(data);
        // Increment dashboard scans
        setStats(prev => ({
          ...prev,
          totalScans: prev.totalScans + 1,
          criticalCases: data.severity > 15 ? prev.criticalCases + 1 : prev.criticalCases
        }));
      }
    } catch (err) {
      console.error("Error diagnosing leaf:", err);
      alert("Failed to connect to the CropSense backend. Make sure the Flask server is running.");
    } finally {
      setIsScanning(false);
    }
  };

  const resetScanner = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanResult(null);
    stopCamera();
  };

  // Unique list of crops for filter
  const cropsList = ['All', ...new Set(catalog.map(item => item.crop))];

  // Filtered encyclopedia catalog
  const filteredCatalog = catalog.filter(item => {
    const matchesSearch = item.disease.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.crop.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCrop = selectedCrop === 'All' || item.crop === selectedCrop;
    return matchesSearch && matchesCrop;
  });

  return (
    <div className="app-container">
      {/* Dynamic Background Glows */}
      <div className="bg-glow-container">
        <div className="glow-orb orb-1"></div>
        <div className="glow-orb orb-2"></div>
        <div className="glow-orb orb-3"></div>
      </div>

      {/* Premium Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">C</div>
          <span className="logo-text">CropSense</span>
        </div>
        <nav className="header-nav">
          <button 
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); stopCamera(); }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <DashboardIcon /> Dashboard
            </span>
          </button>
          <button 
            className={`nav-btn ${activeTab === 'scanner' ? 'active' : ''}`}
            onClick={() => { setActiveTab('scanner'); }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ScanIcon /> Leaf Scanner
            </span>
          </button>
          <button 
            className={`nav-btn ${activeTab === 'encyclopedia' ? 'active' : ''}`}
            onClick={() => { setActiveTab('encyclopedia'); stopCamera(); }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookIcon /> Encyclopedia
            </span>
          </button>
        </nav>
      </header>

      {/* Main Container */}
      <main className="app-main">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Stats row */}
            <div className="stats-cards-row">
              <div className="glass-panel stat-card">
                <div className="stat-icon"><ScanIcon /></div>
                <div className="stat-info">
                  <p>Total Scans Performed</p>
                  <h3>{stats.totalScans}</h3>
                </div>
              </div>
              <div className="glass-panel stat-card orange">
                <div className="stat-icon"><SparklesIcon /></div>
                <div className="stat-info">
                  <p>Active Anomalies Detected</p>
                  <h3>{stats.criticalCases}</h3>
                </div>
              </div>
              <div className="glass-panel stat-card blue">
                <div className="stat-icon"><InfoIcon /></div>
                <div className="stat-info">
                  <p>Crop Health Index</p>
                  <h3>{stats.healthIndex}%</h3>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              {/* Left Column */}
              <div className="glass-panel hero-card">
                <div className="hero-glow"></div>
                <h1>Empowering Farmers with <span style={{ color: 'var(--color-primary)' }}>AI Agriculture</span></h1>
                <p>
                  Upload or snap a high-resolution photo of a crop leaf. Our dual OpenCV Computer Vision engine 
                  and CNN classification models analyze pixel deviations, segment infected contours, and output 
                  instant organic & chemical remedies.
                </p>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="btn-primary" onClick={() => setActiveTab('scanner')}>
                    <ScanIcon /> Start Diagnostics Scan
                  </button>
                  <button className="btn-secondary" onClick={() => setActiveTab('encyclopedia')}>
                    Learn about Crop Diseases
                  </button>
                </div>
              </div>

              {/* Right Column (Quick Tips) */}
              <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h3 style={{ borderBottom: '1px solid var(--bg-card-border)', paddingBottom: '0.75rem' }}>Pro Diagnostics Tips</h3>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-primary)', marginTop: '2px' }}><SparklesIcon /></div>
                  <div>
                    <h5 style={{ color: 'white', marginBottom: '2px' }}>Proper Lighting</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Capture leaf images in bright, diffused natural light to reduce shadows.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-secondary)', marginTop: '2px' }}><SparklesIcon /></div>
                  <div>
                    <h5 style={{ color: 'white', marginBottom: '2px' }}>Close-Up Focus</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Keep the leaf centered and fill 70% of the camera frame for optimal contour mapping.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--color-accent)', marginTop: '2px' }}><SparklesIcon /></div>
                  <div>
                    <h5 style={{ color: 'white', marginBottom: '2px' }}>Single Leaf</h5>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Isolate a single leaf on a neutral background to prevent background vegetation noise.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCANNER TAB */}
        {activeTab === 'scanner' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--bg-card-border)', paddingBottom: '1rem' }}>
              <div>
                <h2>Crop Health Scanner</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Provide a leaf image to diagnose health anomalies in real time.</p>
              </div>
              
              {!scanResult && !isScanning && (
                <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-dark)', padding: '4px', borderRadius: '8px', border: '1px solid var(--bg-card-border)' }}>
                  <button 
                    className={`nav-btn ${uploadMode === 'upload' ? 'active' : ''}`}
                    onClick={() => { setUploadMode('upload'); stopCamera(); }}
                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  >
                    File Upload
                  </button>
                  <button 
                    className={`nav-btn ${uploadMode === 'camera' ? 'active' : ''}`}
                    onClick={startCamera}
                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  >
                    Live Camera
                  </button>
                </div>
              )}
            </div>

            {/* Scanning State */}
            {isScanning && (
              <div className="glass-panel loading-overlay">
                <div className="radar-spinner"></div>
                <div style={{ textAlign: 'center' }}>
                  <h3>Analyzing Plant Tissue...</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px' }}>
                    Segmenting leaf contours, mapping pixel discoloration and executing CNN classification.
                  </p>
                </div>
              </div>
            )}

            {/* Input & Upload Interface */}
            {!isScanning && !scanResult && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2.5rem' }}>
                  {uploadMode === 'upload' ? (
                    <div>
                      {!previewUrl ? (
                        <div 
                          className={`dropzone-container ${dragActive ? 'drag-active' : ''}`}
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                        >
                          <div className="upload-icon"><UploadCloudIcon /></div>
                          <div>
                            <h4>Drag & Drop Leaf Image</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                              Supports JPG, PNG formats
                            </p>
                          </div>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>or</span>
                          <label className="btn-primary" style={{ cursor: 'pointer' }}>
                            Browse Files
                            <input 
                              type="file" 
                              accept="image/*" 
                              style={{ display: 'none' }}
                              onChange={handleFileChange} 
                            />
                          </label>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                          <div className="image-panel" style={{ maxWidth: '400px', width: '100%' }}>
                            <img src={previewUrl} alt="Preview" />
                          </div>
                          <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn-primary" onClick={handleDiagnose}>
                              <SparklesIcon /> Run Diagnostics Analysis
                            </button>
                            <button className="btn-secondary" onClick={resetScanner}>
                              Reset
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      {cameraActive ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                          <div className="camera-view-container">
                            <video 
                              ref={videoRef} 
                              autoPlay 
                              playsInline 
                              className="camera-stream"
                            />
                            <div className="scanner-overlay">
                              <div className="scan-line"></div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn-primary" onClick={capturePhoto}>
                              <CameraIcon /> Capture Leaf Image
                            </button>
                            <button className="btn-secondary" onClick={() => { stopCamera(); setUploadMode('upload'); }}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                          <button className="btn-primary" onClick={startCamera}>
                            <CameraIcon /> Activate Camera Stream
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Diagnosis Result View */}
            {!isScanning && scanResult && (
              <div className="results-grid">
                
                {/* Visual Analysis Panel */}
                <div className="image-compare-container">
                  <div className="glass-panel image-panel">
                    <span className="panel-label">Original Crop Leaf</span>
                    <img src={previewUrl} alt="Original Upload" />
                  </div>
                  <div className="glass-panel image-panel" style={{ borderColor: 'hsla(150, 84%, 39%, 0.4)' }}>
                    <span className="panel-label" style={{ background: 'var(--color-primary)' }}>OpenCV Tissue Segmentation</span>
                    <img src={scanResult.analyzed_image} alt="OpenCV Segmented" />
                  </div>
                </div>

                {/* Report Panel */}
                <div className="glass-panel report-card">
                  <div className="report-header">
                    <span className={`disease-badge ${scanResult.class_id.includes('Healthy') ? 'healthy' : ''}`}>
                      {scanResult.class_id.includes('Healthy') ? 'Healthy Leaf' : 'Anomaly Detected'}
                    </span>
                    <h2 style={{ fontSize: '1.8rem', color: 'white' }}>{scanResult.disease}</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Crop: <strong style={{ color: 'var(--color-secondary)' }}>{scanResult.crop}</strong> | Confidence: <strong>{scanResult.confidence}%</strong>
                    </p>
                  </div>

                  {/* Severity Meter */}
                  <div className="severity-meter-container">
                    <div className="severity-info">
                      <span>Leaf Damage Severity</span>
                      <span style={{ fontWeight: '600', color: scanResult.severity > 15 ? 'var(--color-danger)' : 'var(--color-primary)' }}>
                        {scanResult.severity}%
                      </span>
                    </div>
                    <div className="severity-bar">
                      <div 
                        className={`severity-fill ${scanResult.class_id.includes('Healthy') ? 'healthy' : ''}`} 
                        style={{ width: `${scanResult.severity}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Symptoms & Cause */}
                  <div className="symptoms-causes-grid">
                    <div className="info-block">
                      <h4><InfoIcon /> Key Symptoms</h4>
                      <p>{scanResult.symptoms}</p>
                    </div>
                    <div className="info-block">
                      <h4><SparklesIcon /> Diagnostic Cause</h4>
                      <p>{scanResult.cause}</p>
                    </div>
                  </div>

                  {/* Treatment Plan */}
                  <div className="treatment-panel">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><SparklesIcon /> Actionable Treatment Plan</h4>
                    <div className="treatment-tab">
                      <div className="treatment-option">
                        <h5>Organic & Cultural Remediation</h5>
                        <p>{scanResult.treatment_organic}</p>
                      </div>
                      <div className="treatment-option chemical">
                        <h5>Targeted Chemical Treatment</h5>
                        <p>{scanResult.treatment_chemical}</p>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--bg-card-border)' }}>
                    <button className="btn-secondary" style={{ flex: 1 }} onClick={resetScanner}>
                      Scan Another Leaf
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ENCYCLOPEDIA TAB */}
        {activeTab === 'encyclopedia' && (
          <div className="catalog-container">
            <div>
              <h2>Crop Disease Encyclopedia</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
                Browse full diagnostic documentation, organic treatments, and chemical remedies for known crop diseases.
              </p>
            </div>

            <div className="catalog-search-bar">
              <input 
                type="text" 
                className="input-field" 
                placeholder="Search diseases (e.g. Blight, Leaf mold, Tomato)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              
              <select 
                className="input-field" 
                style={{ maxWidth: '180px' }}
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
              >
                {cropsList.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>

            <div className="catalog-grid">
              {filteredCatalog.map(item => {
                const isHealthy = item.id.includes('Healthy');
                return (
                  <div 
                    key={item.id} 
                    className="glass-panel catalog-card"
                    onClick={() => setSelectedDiseaseDetail(item)}
                  >
                    <div className="catalog-card-header">
                      <div>
                        <span className="catalog-crop-tag">{item.crop}</span>
                        <h4 style={{ marginTop: '6px', color: 'white' }}>{item.disease}</h4>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineStyle: 'none', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {item.symptoms}
                    </p>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '500', marginTop: 'auto' }}>
                      Read Treatment Guide →
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Encyclopedia Detail Modal */}
        {selectedDiseaseDetail && (
          <div className="modal-overlay" onClick={() => setSelectedDiseaseDetail(null)}>
            <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close-btn" onClick={() => setSelectedDiseaseDetail(null)}>×</button>
              
              <div className="report-header" style={{ marginBottom: '1.5rem' }}>
                <span className="catalog-crop-tag" style={{ fontSize: '0.85rem', padding: '4px 12px' }}>{selectedDiseaseDetail.crop}</span>
                <h2 style={{ fontSize: '2rem', color: 'white', marginTop: '10px' }}>{selectedDiseaseDetail.disease}</h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="info-block">
                  <h4 style={{ color: 'white' }}><InfoIcon /> Symptoms Description</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginTop: '6px' }}>
                    {selectedDiseaseDetail.symptoms}
                  </p>
                </div>

                <div className="info-block">
                  <h4 style={{ color: 'white' }}><SparklesIcon /> Underlying Pathogen / Cause</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginTop: '6px' }}>
                    {selectedDiseaseDetail.cause}
                  </p>
                </div>

                <div className="treatment-panel">
                  <h4 style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <SparklesIcon /> Targeted Remedies
                  </h4>
                  <div className="treatment-tab">
                    <div className="treatment-option" style={{ background: 'hsla(150, 84%, 39%, 0.08)' }}>
                      <h5 style={{ fontSize: '1rem', color: 'var(--color-primary)' }}>Organic Management</h5>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                        {selectedDiseaseDetail.treatment_organic}
                      </p>
                    </div>
                    <div className="treatment-option chemical" style={{ background: 'hsla(190, 90%, 45%, 0.08)' }}>
                      <h5 style={{ fontSize: '1rem', color: 'var(--color-secondary)' }}>Chemical Control</h5>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                        {selectedDiseaseDetail.treatment_chemical}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
