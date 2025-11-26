const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Mock consent data based on your example
const mockConsents = [
  {
    consentId: "283dd8b7-4879-41a9-be63-1f093848474a",
    website: "Flipkart.com",
    platform: "iOS",
    permission: "Camera",
    category: "Device Access",
    purpose: "Capture images for app features",
    grantedOn: "2022-02-28T20:21:26.466496",
    status: "Granted",
    dataFlow: ["ThirdParty CDN", "Analytics Partner", "Stripe"],
    retention_months: 12,
    consentString: "CP17a2c945753146f69aa70a6f68e4c3fe"
  },
  {
    consentId: "fe1ec1b2-43af-4fb6-84de-c79f73b61c04",
    website: "Flipkart.com",
    platform: "iOS",
    permission: "Analytics Cookies",
    category: "Analytics",
    purpose: "Measure site performance",
    grantedOn: "2024-11-25T02:21:26.466631",
    status: "Revoked",
    dataFlow: ["Google Maps API"],
    retention_months: 6,
    consentString: "CP0608d26462044e7b857aecda6fa3f02d"
  }
];

// Get all consents with risk scores
app.get('/api/consents', async (req, res) => {
  try {
    // Add risk scores from ML API
    const consentsWithRisk = await Promise.all(
      mockConsents.map(async (consent) => {
        try {
          const mlResponse = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(consent)
          });
          const riskData = await mlResponse.json();
          return { ...consent, ...riskData };
        } catch (error) {
          return { ...consent, risk_score: 50, risk_level: 'Medium' };
        }
      })
    );
    
    res.json(consentsWithRisk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revoke consent
app.post('/api/consents/:id/revoke', (req, res) => {
  const { id } = req.params;
  res.json({ message: `Consent ${id} revoked`, success: true });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});