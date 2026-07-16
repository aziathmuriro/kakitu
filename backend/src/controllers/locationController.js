const axios = require('axios');
const db = require('../config/database');

const searchLocation = async (req, res) => {
  try {
    const { query, country } = req.body;

    if (!query) {
      return res.status(400).json({ error: '❌ Search query required' });
    }

    // Using Nominatim (OpenStreetMap) for geocoding
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: query,
        countrycodes: country,
        format: 'json',
        limit: 10
      },
      headers: {
        'User-Agent': 'KAKITU-App/1.0'
      }
    });

    const results = response.data.map(location => ({
      displayName: location.display_name,
      latitude: parseFloat(location.lat),
      longitude: parseFloat(location.lon),
      boundingBox: location.boundingbox,
      type: location.type,
      address: location.address
    }));

    res.json({
      message: '✅ Location search completed',
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Search location error:', error);
    res.status(500).json({ error: '❌ Location search failed' });
  }
};

const verifyLocation = async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: '❌ Latitude and longitude required' });
    }

    // Verify location using reverse geocoding
    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        lat: latitude,
        lon: longitude,
        format: 'json'
      },
      headers: {
        'User-Agent': 'KAKITU-App/1.0'
      }
    });

    const verified = response.data.display_name;

    res.json({
      verified: true,
      message: '✅ Location verified',
      coordinates: { latitude, longitude },
      verifiedAddress: verified,
      country: response.data.address?.country,
      city: response.data.address?.city || response.data.address?.town
    });
  } catch (error) {
    console.error('Verify location error:', error);
    res.status(500).json({ error: '❌ Location verification failed' });
  }
};

const getCountryInfo = async (req, res) => {
  try {
    const { code } = req.params;

    const result = await db.query(
      `SELECT * FROM countries WHERE code = $1`,
      [code.toUpperCase()]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: '❌ Country not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get country info error:', error);
    res.status(500).json({ error: '❌ Internal server error' });
  }
};

const geocodeAddress = async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({ error: '❌ Address required' });
    }

    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 5
      },
      headers: {
        'User-Agent': 'KAKITU-App/1.0'
      }
    });

    if (response.data.length === 0) {
      return res.status(404).json({ error: '❌ Address not found' });
    }

    const results = response.data.map(location => ({
      latitude: parseFloat(location.lat),
      longitude: parseFloat(location.lon),
      fullAddress: location.display_name,
      type: location.type
    }));

    res.json({
      message: '✅ Geocoding completed',
      results,
      primaryResult: results[0]
    });
  } catch (error) {
    console.error('Geocode address error:', error);
    res.status(500).json({ error: '❌ Geocoding failed' });
  }
};

module.exports = {
  searchLocation,
  verifyLocation,
  getCountryInfo,
  geocodeAddress
};
