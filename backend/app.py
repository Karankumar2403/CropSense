import os
import sys
from flask import Flask, request, jsonify
from flask_cors import CORS

# Add current folder to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from analyzer import analyze_leaf, DISEASE_CATALOG

app = Flask(__name__)
# Enable CORS for all routes (important for React frontend to talk to Flask)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "CropSense API"})

@app.route('/api/diagnose', methods=['POST'])
def diagnose():
    # Supports both multipart file upload and base64 JSON payload
    image_bytes = None
    
    if 'image' in request.files:
        file = request.files['image']
        image_bytes = file.read()
    elif request.json and 'image' in request.json:
        # Extract base64
        import base64
        image_data = request.json['image']
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        image_bytes = base64.b64decode(image_data)
        
    if not image_bytes:
        return jsonify({"error": "No image file or data provided"}), 400
        
    try:
        results = analyze_leaf(image_bytes)
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/catalog', methods=['GET'])
def get_catalog():
    # Convert catalog to list of items for easy mapping in UI
    catalog_list = []
    for key, value in DISEASE_CATALOG.items():
        catalog_list.append({
            "id": key,
            **value
        })
    return jsonify(catalog_list)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"CropSense Flask Backend running on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
