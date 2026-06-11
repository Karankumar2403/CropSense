# 🌿 CropSense – Crop Disease Detection & Diagnostics

CropSense is an AI-powered agricultural diagnostic application that enables farmers to identify crop leaf anomalies in real time. It uses a **dual-engine computer vision architecture** consisting of:
1. **OpenCV Leaf Segmentation & Severity Analysis**: Real-time pixel masking and contour outlines that highlight infected leaf lesions (spots/yellowing) and calculate the precise percentage of leaf damage.
2. **CNN Disease Classifier**: A convolutional neural network design mapped to the PlantVillage dataset (54,000+ images, 38 classes) that suggests targeted organic and chemical treatments.

---

## 🚀 Key Features

* **📷 Dual-Input Diagnostics**: Upload leaf photos directly from your device or snap them in real time using your device's camera.
* **🔬 Tissue Segmentation Visuals**: Side-by-side display of the original leaf alongside an OpenCV-analyzed image highlighting infected zones.
* **📊 Damage Severity Meter**: Pixel-ratio analytics measuring leaf surface area damage to estimate threat level.
* **📖 Crop Disease Encyclopedia**: Browse, search, and filter detailed descriptions, pathogen details, and treatments (organic vs. chemical) for 10+ common diseases.
* **🎨 Responsive Dark Mode UI**: A premium, responsive glassmorphic dashboard built using Outfit and Inter typography for desktop and mobile devices.

---

## 🛠️ Technology Stack

* **Frontend**: React.js, Vite, Vanilla CSS (Custom Variable tokens, Glassmorphism, Micro-animations)
* **Backend**: Python, Flask, Flask-CORS
* **Image Processing**: OpenCV (Open Source Computer Vision Library), NumPy
* **Deep Learning Model Configuration**: TensorFlow, Keras (CNN Classifier Reference Code)

---

## 📂 Project Structure

```text
├── backend/
│   ├── app.py             # Flask API router & routes
│   ├── analyzer.py        # OpenCV image processing & diagnostic simulator
│   ├── train_model.py     # TensorFlow/Keras CNN training reference script
│   └── requirements.txt   # Python dependency list
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main React dashboard layout
│   │   ├── App.css        # Responsive layouts & animations
│   │   ├── index.css      # Core theme colors & resets
│   │   └── main.jsx       # React DOM entrypoint
│   ├── package.json       # React dependencies (Vite)
│   └── index.html         # Document HTML & Google Fonts
├── package.json           # Root workspace scripts
├── start.js               # Cross-process runner script
└── README.md              # Project documentation
```

---

## ⚡ Quick Start Guide (Concurrently Run Both Servers)

Follow these simple steps to set up and run CropSense locally on your computer.

### Prerequisites

Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v18+)
* [Python 3.8+](https://www.python.org/)
* `pip` (Python package manager)

### Installation & Execution

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Karankumar2403/CropSense.git
   cd CropSense
   ```

2. **Install all dependencies** (installs both Python and React node packages in one step):
   ```bash
   npm run install:all
   ```

3. **Run the application**:
   ```bash
   npm start
   ```

   Once running:
   * **React Dashboard**: Open [http://localhost:5173/](http://localhost:5173/) in your web browser.
   * **Flask Backend**: Accessible on [http://127.0.0.1:5000](http://127.0.0.1:5000)

---

## 💡 Manual Server Launch (Alternative)

If you prefer starting the backend and frontend in separate terminals:

### 🐍 Backend setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### ⚛️ Frontend setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🧠 Behind the Scenes: How OpenCV Segmenter Works

When a leaf image is uploaded:
1. The backend downscales the image to optimize processing and converts it to **HSV (Hue, Saturation, Value)** color space.
2. We mask out healthy green foliage (`Hue 35-85`) and isolate necrotic brown, yellow, or spotty lesions (`Hue 5-35`).
3. OpenCV's `findContours` outlines the outer edge of the leaf to compute the total leaf pixel area.
4. Lesions within the leaf contour boundary are mapped, and their pixel count is divided by the total leaf area to calculate the **Damage Severity percentage**.
5. The processed image is returned to React as a base64 string and rendered dynamically alongside organic and chemical remedies.

---

## 🤖 Deep Learning Reference (`train_model.py`)

The project includes `backend/train_model.py` which shows the exact TensorFlow configuration used to build and train the transfer-learning model:
* **Base Architecture**: MobileNetV2 pre-trained on ImageNet.
* **Data Augmentation**: Shear, zoom, rotation, and horizontal flips.
* **Loss Function**: Categorical Crossentropy over 38 classes.
* **Training Callbacks**: Checkpoint saves, Early Stopping, and Learning Rate Reduction on plateau.
